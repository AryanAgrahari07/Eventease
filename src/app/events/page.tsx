'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Users, Search, Filter, ChevronLeft, ChevronRight, Loader2, AlertCircle, Clock, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
// Select component is removed temporarily

interface Event {
  id: string;
  title: string;
  description: string | null;
  startDateTime: string;
  endDateTime: string | null;
  location: string;
  coverImage: string | null;
  slug: string;
  _count: {
    rsvps: number;
  };
  creator: {
    name: string;
    avatar: string | null;
  };
}

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, limit, total, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / limit);
  
  return (
    <div className="flex items-center justify-center space-x-3 mt-10">
      <Button
        variant="outline"
        size="icon"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="h-10 w-10 rounded-full border-gray-200 hover:bg-primary-50 hover:text-primary-600 transition-colors"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>
      
      <span className="text-sm font-medium px-4 py-2 rounded-md bg-gray-50">
        Page {page} of {totalPages || 1}
      </span>
      
      <Button
        variant="outline"
        size="icon"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="h-10 w-10 rounded-full border-gray-200 hover:bg-primary-50 hover:text-primary-600 transition-colors"
        aria-label="Next page"
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(9);
  const [total, setTotal] = useState(0);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset to page 1 when search query changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery]);

  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const queryParams = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });
        
        if (debouncedSearchQuery) {
          queryParams.append('search', debouncedSearchQuery);
        }
        
        const response = await fetch(`/api/events?${queryParams}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch events');
        }
        
        const data = await response.json();
        setEvents(data.events);
        setTotal(data.pagination.total);
      } catch (err) {
        console.error('Error fetching events:', err);
        setError('Could not load events. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvents();
  }, [page, limit, debouncedSearchQuery]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 bg-gradient-to-b from-gray-50 to-white min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4 animate-fade-in">
            <Calendar className="mr-2 h-4 w-4" /> Events Calendar
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500 mb-4">
            Explore Events
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover and join exciting events happening around you
          </p>
        </div>
        
        {/* Search and filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-10 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Search events by name, location or date..."
              className="pl-12 h-12 rounded-lg border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            {/* <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-lg border border-gray-200"> */}
              {/* <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setLimit(6);
                  setPage(1);
                }}
                className={`rounded-md px-3 py-1 ${limit === 6 ? "bg-white text-primary-600 shadow-sm" : "text-gray-600 hover:text-primary-600"}`}
              >
                6
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setLimit(9);
                  setPage(1);
                }}
                className={`rounded-md px-3 py-1 ${limit === 9 ? "bg-white text-primary-600 shadow-sm" : "text-gray-600 hover:text-primary-600"}`}
              >
                9
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setLimit(12);
                  setPage(1);
                }}
                className={`rounded-md px-3 py-1 ${limit === 12 ? "bg-white text-primary-600 shadow-sm" : "text-gray-600 hover:text-primary-600"}`}
              >
                12
              </Button> */}
            {/* </div> */}
          </div>
        </div>
        
        {/* Error state */}
        {error && (
          <Alert variant="destructive" className="mb-8 rounded-lg border-red-200 bg-red-50/50">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <AlertTitle className="text-red-600 font-medium">Error</AlertTitle>
            <AlertDescription className="text-red-600">{error}</AlertDescription>
          </Alert>
        )}
        
        {/* Loading state */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative w-16 h-16 mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
            </div>
            <p className="text-lg text-muted-foreground">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm px-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-50 mb-6">
              <Calendar className="h-10 w-10 text-primary-600" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">No events found</h2>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              {debouncedSearchQuery 
                ? `No events match your search for "${debouncedSearchQuery}"`
                : "There are no events available at the moment. Check back soon!"}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 stagger-children">
              {events.map((event) => (
                <Card key={event.id} className="overflow-hidden flex flex-col h-full rounded-xl border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                  <div className="aspect-video relative bg-gray-100 overflow-hidden">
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
                    <div className="absolute top-3 right-3">
                      <Badge 
                        variant={new Date(event.startDateTime) > new Date() ? "secondary" : "outline"}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${new Date(event.startDateTime) > new Date() ? 'bg-primary-100 text-primary-700 hover:bg-primary-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                      >
                        {new Date(event.startDateTime) > new Date() ? 'Upcoming' : 'Past'}
                      </Badge>
                    </div>
                  </div>
                  
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex justify-between items-start">
                      <CardTitle className="line-clamp-2 text-xl font-semibold">{event.title}</CardTitle>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pb-4 flex-grow">
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center text-gray-600">
                        <Calendar className="mr-3 h-4 w-4 text-primary-600 flex-shrink-0" />
                        <span className="text-sm">{format(new Date(event.startDateTime), 'PPP')}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Clock className="mr-3 h-4 w-4 text-primary-600 flex-shrink-0" />
                        <span className="text-sm">{format(new Date(event.startDateTime), 'p')}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <MapPin className="mr-3 h-4 w-4 text-primary-600 flex-shrink-0" />
                        <span className="truncate text-sm">{event.location}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Users className="mr-3 h-4 w-4 text-primary-600 flex-shrink-0" />
                        <span className="text-sm">{event._count.rsvps} attending</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {event.description || 'No description provided'}
                    </p>
                  </CardContent>
                  
                  <CardFooter className="pt-0">
                    <Button 
                      asChild 
                      className="w-full rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-sm hover:shadow-md transition-all duration-200 group"
                    >
                      <Link href={`/event/${event.slug}`} className="flex items-center justify-center">
                        View Details
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
            
            <Pagination 
              page={page} 
              limit={limit} 
              total={total} 
              onPageChange={handlePageChange} 
            />
          </>
        )}
      </div>
    </div>
  );
}
