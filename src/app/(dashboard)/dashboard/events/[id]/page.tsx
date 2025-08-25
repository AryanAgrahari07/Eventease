'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Calendar, MapPin, Users, Clock, ArrowLeft, Edit, Trash2, Share2, Loader2, AlertCircle, Globe, Eye, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDateTime } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// Define types for our API response
interface Event {
  id: string;
  title: string;
  description?: string | null;
  startDateTime: string | Date;
  endDateTime?: string | Date | null;
  location: string;
  capacity?: number | null;
  coverImage?: string | null;
  slug: string;
  isPublic: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
  creatorId: string;
  creator: {
    id: string;
    name: string;
    avatar?: string | null;
  };
  _count: {
    rsvps: number;
  };
  analytics?: {
    totalViews: number;
    uniqueViews: number;
    conversionRate: number;
  } | null;
}

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Fetch event data from the API
  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`/api/events/${eventId}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Event not found');
          } else {
            throw new Error('Failed to fetch event details');
          }
        }
        
        const data = await response.json();
        
        // Convert date strings to Date objects
        if (data.startDateTime) {
          data.startDateTime = new Date(data.startDateTime);
        }
        if (data.endDateTime) {
          data.endDateTime = new Date(data.endDateTime);
        }
        
        setEvent(data);
      } catch (err: any) {
        console.error('Error fetching event:', err);
        setError(err.message || 'Failed to load event details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchEvent();
  }, [eventId]);
  
  // Handle event deletion
  const handleDeleteEvent = async () => {
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }
    
    setIsDeleting(true);
    
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete event');
      }
      
      // Redirect to events page after successful deletion
      router.push('/dashboard/events');
    } catch (err: any) {
      console.error('Error deleting event:', err);
      alert(err.message || 'Failed to delete event');
      setIsDeleting(false);
    }
  };
  
  // Handle sharing event
  const handleShareEvent = () => {
    if (navigator.share) {
      navigator.share({
        title: event?.title || 'Event Details',
        text: `Check out this event: ${event?.title}`,
        url: window.location.href,
      }).catch(err => {
        console.error('Error sharing:', err);
      });
    } else {
      // Fallback for browsers that don't support the Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('Event link copied to clipboard!');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => router.back()}
          className="rounded-full hover:bg-primary-50 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>
      
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="relative w-16 h-16 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
          <p className="text-lg text-muted-foreground">Loading event details...</p>
        </div>
      ) : error ? (
        <Alert variant="destructive" className="mb-8 rounded-xl border-red-200 bg-red-50/50 shadow-sm">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <AlertTitle className="text-red-600 font-medium text-lg">Error</AlertTitle>
          <AlertDescription className="text-red-600">{error}</AlertDescription>
          <Button variant="outline" className="mt-6 rounded-lg border-red-200 hover:bg-red-100/50 transition-colors" onClick={() => router.back()}>
            Go Back
          </Button>
        </Alert>
      ) : event ? (
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <div className="inline-flex items-center px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-3 animate-fade-in">
                  <Calendar className="mr-2 h-4 w-4" /> Event Details
                </div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">{event.title}</h1>
                <div className="flex items-center gap-2 mt-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm shadow-sm">
                    {event.creator.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-gray-600">
                    Created by <span className="font-medium">{event.creator.name}</span>
                  </span>
                  <span className="inline-flex items-center ml-2 px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                    {event.isPublic ? (
                      <>
                        <Globe className="h-3 w-3 mr-1 text-primary-600" /> Public
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3 mr-1 text-primary-600" /> Private
                      </>
                    )}
                  </span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  asChild
                  className="rounded-lg border-gray-200 hover:border-primary-200 hover:bg-primary-50 transition-all duration-200 shadow-sm"
                >
                  <Link href={`/dashboard/events/${eventId}/edit`}>
                    <Edit className="h-4 w-4 mr-2 text-primary-600" />
                    Edit Event
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleShareEvent}
                  className="rounded-lg border-gray-200 hover:border-primary-200 hover:bg-primary-50 transition-all duration-200 shadow-sm"
                >
                  <Share2 className="h-4 w-4 mr-2 text-primary-600" />
                  Share Event
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleDeleteEvent}
                  disabled={isDeleting}
                  className="rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  {isDeleting ? 'Deleting...' : 'Delete Event'}
                </Button>
              </div>
            </div>
            
            <Card className="rounded-xl border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
                <CardTitle className="text-xl flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-primary-600" /> Event Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <p className="text-gray-600 leading-relaxed">{event.description || 'No description provided'}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                  <div className="flex items-start gap-3 bg-primary-50/30 p-4 rounded-lg border border-primary-100/50">
                    <Calendar className="w-6 h-6 text-primary-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900">Date & Time</p>
                      <p className="text-sm text-gray-700 mt-1">
                        {formatDateTime(event.startDateTime)}
                      </p>
                      {event.endDateTime && (
                        <p className="text-sm text-gray-700 mt-0.5">
                          to {formatDateTime(event.endDateTime)}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 bg-primary-50/30 p-4 rounded-lg border border-primary-100/50">
                    <MapPin className="w-6 h-6 text-primary-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900">Location</p>
                      <p className="text-sm text-gray-700 mt-1">
                        {event.location}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 bg-primary-50/30 p-4 rounded-lg border border-primary-100/50">
                    <Users className="w-6 h-6 text-primary-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900">Capacity</p>
                      <p className="text-sm text-gray-700 mt-1">
                        <span className="font-medium">{event._count.rsvps}</span> attending
                        {event.capacity ? (
                          <> / <span className="font-medium">${event.capacity}</span> capacity</>
                        ) : ''}
                      </p>
                      {event.capacity && (
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${Math.min(100, (event._count.rsvps / event.capacity) * 100)}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 bg-primary-50/30 p-4 rounded-lg border border-primary-100/50">
                    <Clock className="w-6 h-6 text-primary-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900">Duration</p>
                      <p className="text-sm text-gray-700 mt-1">
                        {event.endDateTime 
                          ? `${Math.ceil((new Date(event.endDateTime).getTime() - new Date(event.startDateTime).getTime()) / (1000 * 60 * 60 * 24))} days` 
                          : 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Tabs defaultValue="attendees" className="mt-8">
              <TabsList className="w-full md:w-auto bg-gray-100/70 p-1 rounded-lg">
                <TabsTrigger value="attendees" className="rounded-md data-[state=active]:bg-white data-[state=active]:text-primary-700 data-[state=active]:shadow-sm transition-all duration-200">
                  <Users className="mr-2 h-4 w-4" /> Attendees
                </TabsTrigger>
                <TabsTrigger value="analytics" className="rounded-md data-[state=active]:bg-white data-[state=active]:text-primary-700 data-[state=active]:shadow-sm transition-all duration-200">
                  <Eye className="mr-2 h-4 w-4" /> Analytics
                </TabsTrigger>
              </TabsList>
              <TabsContent value="attendees" className="py-6 animate-fade-in-up">
                <Card className="rounded-xl border-gray-100 shadow-sm overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
                    <CardTitle className="text-xl flex items-center">
                      <Users className="h-5 w-5 mr-2 text-primary-600" /> Attendees
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      Manage people attending your event
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="bg-primary-50/30 p-4 rounded-lg border border-primary-100/50 mb-6">
                      <p className="text-gray-700 flex items-center">
                        <Users className="h-5 w-5 mr-2 text-primary-600" />
                        {event._count.rsvps > 0 
                          ? <><span className="font-semibold">{event._count.rsvps}</span> people are attending this event.</> 
                          : 'No attendees yet.'}
                      </p>
                    </div>
                    
                    {event._count.rsvps > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 mr-3">
                            <Users className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Total RSVPs</p>
                            <p className="text-xl font-bold">{event._count.rsvps}</p>
                          </div>
                        </div>
                        
                        {event.capacity && (
                          <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 mr-3">
                              <Users className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">Capacity</p>
                              <p className="text-xl font-bold">{event.capacity}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="border-t bg-gray-50/50 py-4">
                    <Button 
                      asChild
                      className="rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-sm hover:shadow-md transition-all duration-200 group"
                    >
                      <Link href={`/dashboard/events/${eventId}/attendees`} className="flex items-center">
                        View All Attendees
                        <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>
              <TabsContent value="analytics" className="py-6 animate-fade-in-up">
                <Card className="rounded-xl border-gray-100 shadow-sm overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
                    <CardTitle className="text-xl flex items-center">
                      <Eye className="h-5 w-5 mr-2 text-primary-600" /> Analytics
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      View statistics for your event
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {event.analytics ? (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="p-5 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl border border-blue-200/50 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 mb-3">
                            <Eye className="h-5 w-5" />
                          </div>
                          <p className="text-sm text-blue-700 font-medium">Total Views</p>
                          <p className="text-3xl font-bold text-blue-900 mt-1">{event.analytics.totalViews}</p>
                        </div>
                        <div className="p-5 bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl border border-purple-200/50 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 mb-3">
                            <Users className="h-5 w-5" />
                          </div>
                          <p className="text-sm text-purple-700 font-medium">Unique Views</p>
                          <p className="text-3xl font-bold text-purple-900 mt-1">{event.analytics.uniqueViews}</p>
                        </div>
                        <div className="p-5 bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl border border-green-200/50 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                          <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600 mb-3">
                            <Calendar className="h-5 w-5" />
                          </div>
                          <p className="text-sm text-green-700 font-medium">Conversion Rate</p>
                          <p className="text-3xl font-bold text-green-900 mt-1">{(event.analytics.conversionRate * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 text-center">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mx-auto mb-4">
                          <Eye className="h-8 w-8" />
                        </div>
                        <p className="text-gray-600 font-medium">No analytics data available yet.</p>
                        <p className="text-sm text-gray-500 mt-2">Data will appear once your event receives views.</p>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="border-t bg-gray-50/50 py-4">
                    <Button 
                      asChild
                      className="rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-sm hover:shadow-md transition-all duration-200 group"
                    >
                      <Link href={`/dashboard/events/${eventId}/analytics`} className="flex items-center">
                        View Detailed Analytics
                        <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      ) : (
        <Alert className="rounded-xl border-amber-200 bg-amber-50/50 shadow-sm">
          <AlertCircle className="h-5 w-5 text-amber-600" />
          <AlertTitle className="text-amber-700 font-medium text-lg">Event Not Found</AlertTitle>
          <AlertDescription className="text-amber-700">The event you're looking for doesn't exist or has been removed.</AlertDescription>
          <Button 
            variant="outline" 
            className="mt-6 rounded-lg border-amber-200 hover:bg-amber-100/50 transition-colors flex items-center gap-2" 
            onClick={() => router.push('/dashboard/events')}
          >
            <Calendar className="h-4 w-4" />
            View All Events
          </Button>
        </Alert>
      )}
    </div>
  );
}
