'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Event {
  id: string;
  title: string;
  description: string;
  startDateTime: string;
  location: string;
  coverImage?: string;
  slug: string;
  _count: {
    rsvps: number;
  };
  creator: {
    name: string;
    avatar?: string;
  };
}

export function FeaturedEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('/api/events?limit=3');
        
        if (!response.ok) {
          throw new Error('Failed to fetch events');
        }
        
        const data = await response.json();
        setEvents(data.events);
      } catch (err) {
        console.error('Error fetching events:', err);
        setError('Could not load events. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (isLoading) {
    return (
      <div className="py-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold tracking-tight">Upcoming Events</h2>
          <p className="text-muted-foreground mt-2">Loading events...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-48 bg-muted"></CardHeader>
              <CardContent className="pt-4">
                <div className="h-6 bg-muted rounded-md mb-2"></div>
                <div className="h-4 bg-muted rounded-md w-3/4 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded-md"></div>
                  <div className="h-4 bg-muted rounded-md"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight">Upcoming Events</h2>
          <p className="text-red-500 mt-4">{error}</p>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="py-12">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight">Upcoming Events</h2>
          <p className="text-muted-foreground mt-4">No events found. Check back soon!</p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-12">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Upcoming Events</h2>
        <p className="text-muted-foreground mt-2">Discover and join exciting events in your area</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <Card key={event.id} className="overflow-hidden flex flex-col h-full rounded-xl border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className="aspect-video relative bg-muted">
              {event.coverImage ? (
                <img 
                  src={event.coverImage} 
                  alt={event.title} 
                  className="object-cover w-full h-full transition-transform duration-500 hover:scale-105"
                />
              ) : (
                <div className="w-full h-full relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-primary-100/70"></div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                    <div className="w-12 h-12 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md mb-2">
                      <Calendar className="h-6 w-6 text-primary-600" />
                    </div>
                    <p className="text-xs text-primary-700/80 text-center font-medium">
                      {format(new Date(event.startDateTime), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="line-clamp-2">{event.title}</CardTitle>
              </div>
            </CardHeader>
            
            <CardContent className="pb-4 flex-grow">
              <div className="space-y-2 text-sm">
                <div className="flex items-center text-muted-foreground">
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>{format(new Date(event.startDateTime), 'PPP p')}</span>
                </div>
                <div className="flex items-center text-muted-foreground">
                  <MapPin className="mr-2 h-4 w-4" />
                  <span>{event.location}</span>
                </div>
                <div className="flex items-center text-muted-foreground">
                  <Users className="mr-2 h-4 w-4" />
                  <span>{event._count.rsvps} attending</span>
                </div>
              </div>
              
              <p className="mt-4 text-sm text-muted-foreground line-clamp-2">
                {event.description || 'No description provided'}
              </p>
            </CardContent>
            
            <CardFooter className="pt-0">
              <Button asChild className="w-full">
                <Link href={`/event/${event.slug}`}>
                  View Details
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      
      <div className="flex justify-center mt-8">
        <Button variant="outline" asChild>
          <Link href="/events">
            View All Events
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
