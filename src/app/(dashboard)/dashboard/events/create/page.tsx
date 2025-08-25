'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EventForm } from '@/components/forms/event-form';
import { z } from 'zod';
import { eventSchema } from '@/lib/validations';

export default function CreateEventPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  
  const handleSubmit = async (values: z.infer<typeof eventSchema>) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Call the API to create the event
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create event');
      }
      
      // Redirect to the events dashboard on success
      router.push('/dashboard/events');
    } catch (err: any) {
      console.error('Failed to create event:', err);
      
      // Check if it's a validation error
      if (err.message?.includes('Validation')) {
        setError(err.message || 'Please check your form inputs and try again.');
      } else {
        setError('An error occurred while creating the event. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>
      
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create Event</h1>
        <p className="text-muted-foreground">
          Fill out the form below to create a new event
        </p>
      </div>
      
      {error && (
        <div className="bg-red-50 text-red-500 px-4 py-3 rounded-md">
          {error}
        </div>
      )}
      
      <EventForm onSubmit={handleSubmit} />
    </div>
  );
}
