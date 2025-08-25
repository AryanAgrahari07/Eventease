import Link from "next/link";
import { Bell, Menu, LogOut, Settings, Calendar, User, ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { APP_NAME } from "@/lib/constants";
import { NotificationCenter } from "../features/notifications/notification-center";

interface HeaderProps {
  onMenuClick?: () => void;
  user?: {
    name: string;
    email: string;
    role: string;
  } | null;
  isLoading?: boolean;
}

export function Header({ onMenuClick, user, isLoading = false }: HeaderProps) {
  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        },
      });
      
      if (response.ok) {
        // Notify other tabs about the auth state change
        localStorage.setItem('auth_state_changed', Date.now().toString());
        
        // Refresh the page to update auth state
        window.location.href = '/';
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground group-hover:scale-105 transition-transform">
              <Calendar className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">{APP_NAME}</span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {isLoading ? (
            // Show loading skeleton when authentication state is being checked
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse"></div>
              <div className="hidden md:block">
                <div className="h-3 w-20 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-2 w-16 bg-gray-200 rounded mt-1 animate-pulse"></div>
              </div>
            </div>
          ) : user ? (
            <>
              {/* Only show notifications for non-PUBLIC users */}
              {user.role !== 'PUBLIC' && <NotificationCenter />}
              
              {/* Show dashboard link only for appropriate roles */}
              {(user.role === 'ADMIN' || user.role === 'STAFF' || user.role === 'EVENT_OWNER') && (
                <div className="hidden md:block mr-2">
                  <Link 
                    href="/dashboard" 
                    className="text-sm font-medium px-3 py-2 rounded-full hover:bg-primary-100/50 transition-colors flex items-center gap-1"
                  >
                    <Calendar className="h-4 w-4 text-primary-600 mr-1" />
                    Dashboard
                  </Link>
                </div>
              )}
              
              {/* User dropdown menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-primary-100/50 transition-all duration-200 border border-transparent hover:border-gray-200"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-primary-foreground shadow-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="hidden md:block text-left">
                      <div className="text-sm font-medium">{user.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{user.role.toLowerCase().replace('_', ' ')}</div>
                    </div>
                    <ChevronDown className="h-4 w-4 text-muted-foreground ml-1 hidden md:block" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl p-2 shadow-lg animate-fade-in-down">
                  <DropdownMenuLabel className="font-medium px-2 py-1.5">My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator className="my-1" />
                  
                  {/* Show different menu items based on user role - no access denied messages */}
                  {(user.role === 'ADMIN' || user.role === 'STAFF' || user.role === 'EVENT_OWNER') && (
                    <DropdownMenuItem asChild className="rounded-lg focus:bg-primary-50">
                      <Link href="/dashboard" className="w-full cursor-pointer py-1.5 px-2">
                        <Calendar className="mr-2 h-4 w-4 text-primary-600" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  
                  {/* Only show settings for non-PUBLIC users */}
                  {(user.role === 'ADMIN' || user.role === 'STAFF' || user.role === 'EVENT_OWNER') && (
                    <DropdownMenuItem asChild className="rounded-lg focus:bg-primary-50">
                      <Link href="/dashboard/settings" className="w-full cursor-pointer py-1.5 px-2">
                        <Settings className="mr-2 h-4 w-4 text-primary-600" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  
                  <DropdownMenuItem asChild className="rounded-lg focus:bg-primary-50">
                    <Link href="/events" className="w-full cursor-pointer py-1.5 px-2">
                      <Calendar className="mr-2 h-4 w-4 text-primary-600" />
                      <span>Browse Events</span>
                    </Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator className="my-1" />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer rounded-lg focus:bg-primary-50 hover:bg-red-50 py-1.5 px-2">
                    <LogOut className="mr-2 h-4 w-4 text-red-500" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Link href="/login">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="rounded-full px-4 hover:bg-primary-100/50 transition-colors"
                >
                  Log in
                </Button>
              </Link>
              <Link href="/register">
                <Button 
                  size="sm" 
                  className="rounded-full px-4 shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
                >
                  Sign up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
