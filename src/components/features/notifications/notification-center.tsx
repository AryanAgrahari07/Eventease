'use client';

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Check, X, Calendar, Users, AlertCircle, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Notification {
  id: string;
  type: 'NEW_RSVP' | 'EVENT_REMINDER' | 'CAPACITY_REACHED' | 'EVENT_UPDATED';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  eventId?: string;
  eventTitle?: string;
}

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
}

function NotificationItem({ notification, onMarkAsRead }: NotificationItemProps) {
  // Get icon based on notification type
  const getIcon = () => {
    switch (notification.type) {
      case 'NEW_RSVP':
        return <Users className="h-5 w-5 text-blue-500" />;
      case 'EVENT_REMINDER':
        return <Clock className="h-5 w-5 text-amber-500" />;
      case 'CAPACITY_REACHED':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'EVENT_UPDATED':
        return <Calendar className="h-5 w-5 text-green-500" />;
      default:
        return <Bell className="h-5 w-5 text-primary" />;
    }
  };
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 60) {
      return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };
  
  return (
    <Card 
      className={`mb-2 border-l-4 ${notification.isRead ? 'border-l-gray-200 bg-gray-50/50' : getBorderColor(notification.type)}`}
    >
      <CardContent className="p-3 sm:p-4">
        <div className="flex justify-between items-start">
          <div className="flex gap-2 sm:gap-3 flex-1 min-w-0">
            <div className={`mt-0.5 flex-shrink-0 ${notification.isRead ? 'opacity-50' : ''}`}>
              {getIcon()}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className={`font-medium text-xs sm:text-sm truncate ${notification.isRead ? 'text-gray-600' : 'text-gray-900'}`}>
                {notification.title}
              </h4>
              <p className={`text-xs sm:text-sm mt-0.5 sm:mt-1 line-clamp-2 ${notification.isRead ? 'text-gray-500' : 'text-gray-700'}`}>
                {notification.message}
              </p>
              <p className="text-[10px] sm:text-xs text-gray-500 mt-1 sm:mt-2 flex items-center">
                <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-1" />
                {formatDate(notification.createdAt)}
              </p>
            </div>
          </div>
          {!notification.isRead && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 sm:h-7 sm:w-7 rounded-full hover:bg-green-50 hover:text-green-600 transition-colors flex-shrink-0 ml-1"
              onClick={() => onMarkAsRead(notification.id)}
              aria-label="Mark as read"
            >
              <Check className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="sr-only">Mark as read</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Helper function to get border color based on notification type
function getBorderColor(type: string): string {
  switch (type) {
    case 'NEW_RSVP':
      return 'border-l-blue-500 bg-blue-50/30';
    case 'EVENT_REMINDER':
      return 'border-l-amber-500 bg-amber-50/30';
    case 'CAPACITY_REACHED':
      return 'border-l-red-500 bg-red-50/30';
    case 'EVENT_UPDATED':
      return 'border-l-green-500 bg-green-50/30';
    default:
      return 'border-l-primary bg-primary-50/30';
  }
}

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    
    // Setup real-time notifications - check every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/notifications');
      
      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }
      
      const data = await response.json();
      
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };
  
  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: "POST"
      });
      
      if (!response.ok) {
        throw new Error('Failed to mark notification as read');
      }
      
      // Update local state
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === notificationId
            ? { ...notif, isRead: true }
            : notif
        )
      );
      
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative hover:bg-primary-50/50 rounded-full transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center shadow-sm animate-pulse-subtle"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </motion.span>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-[calc(100vw-32px)] sm:w-80 md:w-96 p-0 rounded-xl shadow-lg border-gray-100" sideOffset={8}>
        <div className="p-3 sm:p-4 border-b bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-base sm:text-lg flex items-center">
              <Bell className="h-4 w-4 sm:h-5 sm:w-5 mr-1.5 sm:mr-2 text-primary-600" />
              Notifications
            </h3>
            {notifications.length > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs sm:text-sm text-gray-600 hover:text-primary hover:bg-primary-50/50 rounded-lg h-7 px-2"
                onClick={() => notifications.forEach(n => !n.isRead && markAsRead(n.id))}
              >
                <Check className="h-3 w-3 mr-1" />
                Mark all read
              </Button>
            )}
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            {unreadCount > 0 ? (
              <span className="flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
                {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
              </span>
            ) : (
              'No unread notifications'
            )}
          </p>
        </div>
        
        <div className="max-h-[60vh] sm:max-h-[400px] overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent -webkit-overflow-scrolling-touch">
          <div className="p-1.5 sm:p-2">
            <AnimatePresence>
              {notifications.map((notification) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                  className="mb-1 last:mb-0"
                >
                  <NotificationItem
                    notification={notification}
                    onMarkAsRead={markAsRead}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
        
        {notifications.length === 0 && (
          <div className="py-8 sm:py-10 px-4 sm:px-10 text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <Bell className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
            </div>
            <p className="text-gray-600 font-medium text-sm sm:text-base">No notifications yet</p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">You'll see notifications about your events here</p>
          </div>
        )}
        

      </DropdownMenuContent>
    </DropdownMenu>
  );
}
