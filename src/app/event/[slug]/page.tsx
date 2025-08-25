'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Users, Share2, Clock, Loader2, AlertCircle, ChevronRight, Globe, ArrowLeft } from 'lucide-react';
import { formatDateTime, generateCalendarLink } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RSVPForm } from '@/components/forms/rsvp-form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface EventDetailPageProps {
  params: {
    slug: string;
  };
}

interface Event {
  id: string;
  title: string;
  description?: string | null;
  startDateTime: string | Date;
  endDateTime?: string | Date | null;
  location: string;
  capacity?: number | null;
  isPublic: boolean;
  slug: string;
  coverImage?: string | null;
  creator: {
    id: string;
    name: string;
    avatar?: string | null;
  };
  _count: {
    rsvps: number;
  };
}

export default function EventDetailPage({ params }: EventDetailPageProps) {
  const { slug } = params;
  const [showRsvpForm, setShowRsvpForm] = useState(false);
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  
  // Fetch event data
  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/event/${slug}`);
        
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
  }, [slug]);

  const handleRSVP = async (values: any) => {
    if (!event) return;
    
    setRsvpError(null);
    try {
      const response = await fetch(`/api/events/${event.id}/rsvp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit RSVP');
      }
      
      // Refresh event data to update attendee count
      const updatedEventResponse = await fetch(`/api/event/${slug}`);
      if (updatedEventResponse.ok) {
        const updatedEventData = await updatedEventResponse.json();
        
        // Convert date strings to Date objects
        if (updatedEventData.startDateTime) {
          updatedEventData.startDateTime = new Date(updatedEventData.startDateTime);
        }
        if (updatedEventData.endDateTime) {
          updatedEventData.endDateTime = new Date(updatedEventData.endDateTime);
        }
        
        setEvent(updatedEventData);
      }
      
      return Promise.resolve();
    } catch (err: any) {
      console.error('Error submitting RSVP:', err);
      setRsvpError(err.message || 'Failed to submit RSVP');
      throw err;
    }
  };

  const handleShare = () => {
    if (!event) return;
    
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: `Check out this event: ${event.title}`,
        url: window.location.href,
      }).catch(err => {
        console.error('Error sharing:', err);
      });
    } else {
      // Fallback for browsers that don't support the Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto flex flex-col items-center justify-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="relative w-16 h-16 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
          <p className="text-lg text-muted-foreground">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <Alert variant="destructive" className="rounded-xl border-red-200 bg-red-50/50 shadow-sm">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <AlertTitle className="text-red-600 font-medium text-lg">Error</AlertTitle>
            <AlertDescription className="text-red-600">{error || 'Event not found'}</AlertDescription>
            <Button 
              variant="outline" 
              className="mt-6 rounded-lg border-red-200 hover:bg-red-100/50 transition-colors flex items-center gap-2" 
              asChild
            >
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Return to Home
              </Link>
            </Button>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-gradient-to-b from-gray-50 to-white min-h-screen">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => window.history.back()}
        className="mb-4 sm:mb-6 rounded-full hover:bg-primary-50 transition-colors flex items-center gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>
      <div className="max-w-4xl mx-auto">
        {/* RSVP Error Message */}
        {rsvpError && (
          <Alert variant="destructive" className="mb-8 rounded-xl border-red-200 bg-red-50/50 shadow-sm">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <AlertTitle className="text-red-600 font-medium">RSVP Error</AlertTitle>
            <AlertDescription className="text-red-600">{rsvpError}</AlertDescription>
          </Alert>
        )}
        
        {/* Event Header */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 sm:gap-6 mb-4 sm:mb-6">
            <div>
              <div className="inline-flex items-center px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-3 animate-fade-in shadow-sm">
                <Calendar className="mr-2 h-4 w-4" /> Event Details
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500 leading-tight">
                {event.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 sm:mt-4">
                <Badge 
                  variant={new Date(event.startDateTime) > new Date() ? "secondary" : "outline"}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${new Date(event.startDateTime) > new Date() ? 'bg-primary-100 text-primary-700 hover:bg-primary-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {new Date(event.startDateTime) > new Date() ? 'Upcoming' : 'Past'}
                </Badge>
                <div className="flex items-center gap-2 text-gray-600">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xs shadow-sm">
                    {event.creator.name.charAt(0).toUpperCase()}
                  </div>
                  <p className="text-sm">
                    Organized by <span className="font-medium">{event.creator.name}</span>
                  </p>
                </div>
                <span className="inline-flex items-center px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                  {event.isPublic ? (
                    <>
                      <Globe className="h-3 w-3 mr-1 text-primary-600" /> Public
                    </>
                  ) : (
                    <>
                      <Users className="h-3 w-3 mr-1 text-primary-600" /> Private
                    </>
                  )}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3 mt-2 md:mt-0">
              <Button 
                variant="outline" 
                onClick={handleShare}
                className="rounded-lg border-gray-200 hover:border-primary-200 hover:bg-primary-50 transition-all duration-200 shadow-sm"
              >
                <Share2 className="mr-2 h-4 w-4 text-primary-600" />
                Share Event
              </Button>
              <Button 
                onClick={() => setShowRsvpForm(true)}
                disabled={new Date(event.startDateTime) < new Date()}
                className="rounded-lg shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600"
              >
                RSVP Now
              </Button>
            </div>
          </div>

          {/* Cover Image */}
          <div className="aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden rounded-lg sm:rounded-xl mb-6 sm:mb-8 shadow-md sm:shadow-lg border border-gray-100">
            {event.coverImage ? (
              <img
                src={event.coverImage}
                alt={event.title}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
            ) : (
              <div className="w-full h-full relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-primary-100/70"></div>
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg mb-3 sm:mb-4 border border-primary-100">
                    <Calendar className="h-10 w-10 text-primary-600" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-medium text-primary-800 mb-1 sm:mb-2 text-shadow">{event.title}</h3>
                  <p className="text-sm sm:text-base text-primary-700/90 max-w-md bg-white/50 backdrop-blur-sm py-1 px-2 sm:px-3 rounded-full shadow-sm">
                    {formatDateTime(event.startDateTime)} • {event.location}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Event Details and RSVP Form */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
          <div className="md:col-span-2">
            <div className="prose max-w-none">
              <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 flex items-center">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary-100 flex items-center justify-center text-primary-600 mr-2 sm:mr-3 shadow-sm">
                  <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                About This Event
              </h2>
              <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
                <p className="text-gray-700 leading-relaxed text-base">{event.description || 'No description provided.'}</p>
              </div>
            </div>

            <div className="mt-10">
              <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 flex items-center">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary-100 flex items-center justify-center text-primary-600 mr-2 sm:mr-3 shadow-sm">
                  <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                Event Details
              </h2>
              <Card className="rounded-xl border-gray-100 shadow-md overflow-hidden hover:shadow-lg transition-all duration-300">
                <CardContent className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 md:space-y-6">
                  <div className="flex items-start gap-3 sm:gap-4 bg-primary-50/30 p-3 sm:p-4 md:p-5 rounded-lg border border-primary-100/50 hover:shadow-md transition-all duration-300 hover:bg-primary-50/50">
                    <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Date & Time</h3>
                      <p className="text-gray-700 mt-1 text-xs sm:text-sm">
                        {formatDateTime(event.startDateTime)}
                        {event.endDateTime && (
                          <>
                            {' '}- {formatDateTime(event.endDateTime)}
                          </>
                        )}
                      </p>
                      <Button 
                        variant="link" 
                        className="p-0 h-auto text-primary-600 hover:text-primary-700 mt-1 sm:mt-2 font-medium flex items-center group text-xs sm:text-sm"
                        asChild
                      >
                        <a 
                          href={generateCalendarLink({
                            title: event.title,
                            startDateTime: event.startDateTime,
                            endDateTime: event.endDateTime || undefined,
                            description: event.description || undefined,
                            location: event.location
                          })} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          Add to Calendar
                          <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                        </a>
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-4 bg-primary-50/30 p-3 sm:p-4 md:p-5 rounded-lg border border-primary-100/50 hover:shadow-md transition-all duration-300 hover:bg-primary-50/50">
                    <MapPin className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Location</h3>
                      <p className="text-gray-700 mt-1 text-xs sm:text-sm">{event.location}</p>
                      <Button 
                        variant="link" 
                        className="p-0 h-auto text-primary-600 hover:text-primary-700 mt-1 sm:mt-2 font-medium flex items-center group text-xs sm:text-sm"
                        asChild
                      >
                        <a 
                          href={`https://maps.google.com/?q=${encodeURIComponent(event.location)}`}
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          View on Map
                          <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                        </a>
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:gap-4 bg-primary-50/30 p-3 sm:p-4 md:p-5 rounded-lg border border-primary-100/50 hover:shadow-md transition-all duration-300 hover:bg-primary-50/50">
                    <Users className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Attendees</h3>
                      <p className="text-gray-700 mt-1 text-xs sm:text-sm">
                        <span className="font-medium">{event._count.rsvps}</span> attending
                        {event.capacity && (
                          <> / <span className="font-medium">${event.capacity}</span> capacity</>
                        )}
                      </p>
                      {event.capacity && (
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${Math.min(100, (event._count.rsvps / event.capacity) * 100)}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div>
            {showRsvpForm ? (
              <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden animate-fade-in-up hover:shadow-lg transition-all duration-300">
                <div className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 p-3 sm:p-4">
                  <h3 className="font-semibold text-base sm:text-lg flex items-center">
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-primary-600" />
                    RSVP for {event.title}
                  </h3>
                </div>
                <div className="p-4 sm:p-6">
                  <RSVPForm 
                    eventId={event.id} 
                    eventTitle={event.title} 
                    onSubmit={handleRSVP} 
                  />
                  <div className="mt-6">
                    <Button 
                      variant="outline" 
                      className="w-full rounded-lg border-gray-200 hover:bg-gray-50 transition-colors h-10 sm:h-12 text-sm sm:text-base"
                      onClick={() => setShowRsvpForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <Card className="rounded-xl border-gray-100 shadow-md overflow-hidden sticky top-4 sm:top-6 hover:shadow-lg transition-all duration-300">
                <div className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 p-3 sm:p-4">
                  <h3 className="font-semibold text-base sm:text-lg flex items-center">
                    <Clock className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-primary-600" />
                    Event Status
                  </h3>
                </div>
                <CardContent className="p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 md:space-y-5">
                  <div className="bg-primary-50/30 p-3 sm:p-4 md:p-5 rounded-lg border border-primary-100/50 flex items-center gap-2 sm:gap-3 hover:bg-primary-50/50 transition-all duration-300">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${new Date(event.startDateTime) > new Date() ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {new Date(event.startDateTime) > new Date() 
                          ? 'Registration Open' 
                          : 'Event Ended'}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(event.startDateTime) > new Date() 
                          ? `Event starts ${formatDateTime(event.startDateTime)}` 
                          : `Event was on ${formatDateTime(event.startDateTime)}`}
                      </p>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full rounded-lg shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 h-10 sm:h-12 md:h-14 text-base sm:text-lg font-medium animate-pulse-subtle" 
                    onClick={() => setShowRsvpForm(true)}
                    disabled={new Date(event.startDateTime) < new Date() || 
                             (event.capacity !== null && event.capacity !== undefined && event._count.rsvps >= event.capacity)}
                  >
                    {new Date(event.startDateTime) < new Date() 
                      ? 'Event Ended' 
                      : event.capacity !== null && event.capacity !== undefined && event._count.rsvps >= event.capacity
                        ? 'Event Full'
                        : 'RSVP Now'}
                  </Button>
                  
                  <div className="bg-gray-50 p-3 sm:p-4 md:p-5 rounded-lg border border-gray-100 text-center hover:bg-gray-100/50 transition-all duration-300">
                    <p className="text-sm font-medium text-gray-700">
                      {event.capacity !== null && event.capacity !== undefined && event._count.rsvps >= event.capacity
                        ? 'Event is at capacity. Join the waitlist.'
                        : <>
                            <span className="text-lg font-semibold text-primary-700">{event._count.rsvps}</span> people attending
                          </>
                      }
                    </p>
                    {event.capacity && (
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${Math.min(100, (event._count.rsvps / event.capacity) * 100)}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500 bg-gray-50/70 py-1 sm:py-2 px-2 sm:px-3 rounded-lg">
                    <Calendar className="h-4 w-4" />
                    <span>Last updated: {new Date().toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
