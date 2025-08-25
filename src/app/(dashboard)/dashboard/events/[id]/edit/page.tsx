'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EventForm } from '@/components/forms/event-form';
import { z } from 'zod';
import { eventSchema } from '@/lib/validations';

interface EditEventPageProps {
  params: {
    id: string;
  };
}

export default function EditEventPage({ params }: EditEventPageProps) {
  const { id } = params;
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [event, setEvent] = useState<any>(null);
  const router = useRouter();
  
  useEffect(() => {
    const fetchEvent = async () => {
      setIsLoading(true);
      try {
        // In a real app, this would call the API
        // const response = await fetch(`/api/events/${id}`);
        // const data = await response.json();
        
        // Mock data for demonstration
        const mockEvent = {
          id: '1',
          title: 'Tech Conference 2024',
          description: 'Annual technology conference featuring the latest innovations and trends.',
          startDateTime: new Date('2024-06-15T09:00:00Z').toISOString(),
          endDateTime: new Date('2024-06-17T17:00:00Z').toISOString(),
          location: 'Convention Center, New York',
          capacity: 500,
          isPublic: true,
        };
        
        setEvent(mockEvent);
      } catch (err) {
        console.error('Failed to fetch event:', err);
        setError('Failed to fetch event details. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchEvent();
  }, [id]);
  
  const handleSubmit = async (values: z.infer<typeof eventSchema>) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      // In a real app, this would call the API
      // await fetch(`/api/events/${id}`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(values),
      // });
      
      // Mock successful update
      setTimeout(() => {
        router.push(`/events/${id}`);
      }, 1000);
    } catch (err) {
      console.error('Failed to update event:', err);
      setError('An error occurred while updating the event. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (error && !event) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        
        <div className="bg-red-50 text-red-500 px-4 py-3 rounded-md">
          {error}
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>
      
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit Event</h1>
        <p className="text-muted-foreground">
          Update your event details
        </p>
      </div>
      
      {error && (
        <div className="bg-red-50 text-red-500 px-4 py-3 rounded-md">
          {error}
        </div>
      )}
      
      {event && (
        <EventForm 
          defaultValues={event} 
          onSubmit={handleSubmit} 
          isEdit={true} 
        />
      )}
    </div>
  );
}
