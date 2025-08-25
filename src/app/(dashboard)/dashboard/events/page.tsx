'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusCircle, Search, Filter, Calendar as CalendarIcon, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EventCard } from '@/components/features/events/event-card';
// Define types for our API response and events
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
}
type EventWithRelations = Event & {
  creator: { name: string; avatar?: string | undefined };
  _count: { rsvps: number };
};

interface EventsApiResponse {
  events: EventWithRelations[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export default function EventsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState<EventWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);
  const [limit] = useState(9); // Number of events per page
  
  // Fetch events from the API
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Build the query string with search, pagination, etc.
        const queryParams = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          search: searchQuery
        });
        
        const response = await fetch(`/api/events?${queryParams.toString()}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch events');
        }
        
        const data: EventsApiResponse = await response.json();
        setEvents(data.events);
        setTotalEvents(data.pagination.total);
      } catch (err) {
        console.error('Error fetching events:', err);
        setError('Failed to load events. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    // Debounce the search to avoid too many API calls
    const timer = setTimeout(() => {
      fetchEvents();
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchQuery, page, limit]);
  
  // Reset page when search query changes
  useEffect(() => {
    setPage(1);
  }, [searchQuery]);
  
  // No need to filter events locally since the API handles it
  const filteredEvents = events;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Events</h1>
          <p className="text-muted-foreground">
            Create and manage your events
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/events/create">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Event
          </Link>
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" className="md:w-auto">
          <Filter className="mr-2 h-4 w-4" />
          Filter
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <h3 className="font-medium text-lg">Loading events...</h3>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-red-100 p-3 mb-4">
            <CalendarIcon className="h-6 w-6 text-red-500" />
          </div>
          <h3 className="font-medium text-lg">Error</h3>
          <p className="text-muted-foreground mt-1 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      ) : filteredEvents.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          
          {/* Pagination */}
          {totalEvents > limit && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button 
                variant="outline" 
                size="sm"
                disabled={page === 1 || loading}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              
              <span className="text-sm text-muted-foreground px-2">
                Page {page} of {Math.ceil(totalEvents / limit)}
              </span>
              
              <Button 
                variant="outline" 
                size="sm"
                disabled={page >= Math.ceil(totalEvents / limit) || loading}
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-3 mb-4">
            <CalendarIcon className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-lg">No events found</h3>
          <p className="text-muted-foreground mt-1 mb-4">
            {searchQuery
              ? `No events match "${searchQuery}"`
              : "You haven't created any events yet"}
          </p>
          <Button asChild>
            <Link href="/dashboard/events/create">
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Event
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
