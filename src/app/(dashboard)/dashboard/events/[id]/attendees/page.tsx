'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Download, Mail, Phone, User, Calendar, Loader2, AlertCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface RSVP {
  id: string;
  eventId: string;
  userId: string | null;
  status: string;
  attendeeData: {
    name: string;
    email: string;
    phone?: string;
    dietaryRestrictions?: string;
    additionalInfo?: Record<string, any>;
  };
  notes?: string;
  submittedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    avatar?: string | null;
  } | null;
}

export default function EventAttendeesPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch event and RSVPs
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch event details
        const eventResponse = await fetch(`/api/events/${eventId}`);
        if (!eventResponse.ok) {
          throw new Error('Failed to fetch event details');
        }
        const eventData = await eventResponse.json();
        setEvent(eventData);
        
        // Fetch RSVPs
        const rsvpResponse = await fetch(`/api/events/${eventId}/rsvp`);
        if (!rsvpResponse.ok) {
          throw new Error('Failed to fetch RSVPs');
        }
        const rsvpData = await rsvpResponse.json();
        setRsvps(rsvpData.rsvps);
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [eventId]);

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/events/${eventId}/export`);
      if (!response.ok) {
        throw new Error('Failed to export attendee data');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event.title}-attendees.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting data:', err);
      alert('Failed to export attendee data');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading attendees...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error || 'Failed to load data'}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">Attendees for {event.title}</h1>
        </div>
        <Button onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Attendance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Total RSVPs</span>
                <span className="text-2xl font-bold">{rsvps.length}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Capacity</span>
                <span className="text-2xl font-bold">{event.capacity || 'Unlimited'}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Confirmed</span>
                <span className="text-2xl font-bold">
                  {rsvps.filter(rsvp => rsvp.status === 'CONFIRMED').length}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Remaining Spots</span>
                <span className="text-2xl font-bold">
                  {event.capacity ? event.capacity - rsvps.length : 'Unlimited'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Attendee List</CardTitle>
          <CardDescription>
            All RSVPs for this event
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rsvps.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No RSVPs yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {rsvps.map((rsvp) => (
                <div 
                  key={rsvp.id} 
                  className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">{rsvp.attendeeData.name}</h3>
                        <p className="text-sm text-muted-foreground">{rsvp.attendeeData.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={rsvp.status === 'CONFIRMED' ? 'default' : 'outline'}>
                        {rsvp.status}
                      </Badge>
                      <div className="text-sm text-muted-foreground flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(rsvp.submittedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {rsvp.attendeeData.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{rsvp.attendeeData.phone}</span>
                      </div>
                    )}
                    
                    {rsvp.attendeeData.dietaryRestrictions && (
                      <div>
                        <p className="text-sm font-medium">Dietary Restrictions:</p>
                        <p className="text-sm text-muted-foreground">
                          {rsvp.attendeeData.dietaryRestrictions}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  {rsvp.notes && (
                    <div className="mt-2 pt-2 border-t">
                      <p className="text-sm font-medium">Notes:</p>
                      <p className="text-sm text-muted-foreground">{rsvp.notes}</p>
                    </div>
                  )}
                  
                  <div className="mt-4 flex justify-end gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={`mailto:${rsvp.attendeeData.email}`}>
                        <Mail className="h-4 w-4 mr-1" />
                        Email
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}