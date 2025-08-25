'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Download, Loader2, AlertCircle, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AnalyticsDashboard } from '@/components/features/analytics/analytics-dashboard';

interface AnalyticsClientWrapperProps {
  eventId: string;
}

export function AnalyticsClientWrapper({ eventId }: AnalyticsClientWrapperProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [event, setEvent] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  
  useEffect(() => {
    const fetchEvent = async () => {
      setIsLoading(true);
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
        setEvent(data);
      } catch (err: any) {
        console.error('Failed to fetch event:', err);
        setError(err.message || 'Failed to fetch event details. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchEvent();
  }, [eventId]);
  
  const [isExporting, setIsExporting] = useState(false);
  
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(`/api/events/${eventId}/export?format=csv`);
      
      if (!response.ok) {
        throw new Error('Failed to export attendees');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event?.title || 'Event'} - Attendees.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Failed to export attendees:', err);
      alert(err.message || 'Failed to export attendees. Please try again.');
    } finally {
      setIsExporting(false);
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
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-3 animate-fade-in">
            <BarChart3 className="mr-2 h-4 w-4" /> Event Analytics
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">
            Analytics Dashboard
          </h1>
          {event && (
            <p className="text-gray-600 mt-2">
              Performance metrics for <span className="font-medium">{event.title}</span>
            </p>
          )}
        </div>
        <Button 
          onClick={handleExport} 
          disabled={isExporting || isLoading || !!error}
          className="rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-sm hover:shadow-md transition-all duration-200"
        >
          {isExporting ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <Download className="mr-2 h-5 w-5" />
          )}
          {isExporting ? 'Exporting...' : 'Export Attendees'}
        </Button>
      </div>
      
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="relative w-16 h-16 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
          <p className="text-lg text-muted-foreground">Loading analytics data...</p>
        </div>
      ) : error ? (
        <Alert variant="destructive" className="mb-8 rounded-xl border-red-200 bg-red-50/50 shadow-sm">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <AlertTitle className="text-red-600 font-medium text-lg">Error</AlertTitle>
          <AlertDescription className="text-red-600">{error}</AlertDescription>
          <Button 
            variant="outline" 
            className="mt-6 rounded-lg border-red-200 hover:bg-red-100/50 transition-colors flex items-center gap-2" 
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>
        </Alert>
      ) : (
        <AnalyticsDashboard eventId={eventId} />
      )}
    </div>
  );
}