'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, Users, BarChart3, Clock, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface DashboardStats {
  totalEvents: number;
  totalRsvps: number;
  conversionRate: string;
  upcomingEvents: number;
}

interface RecentEvent {
  id: string;
  title: string;
  startDateTime: string;
  location: string;
  _count: { rsvps: number };
}

interface UpcomingRSVP {
  id: string;
  event: {
    id: string;
    title: string;
    startDateTime: string;
    location: string;
  };
}

interface DashboardData {
  stats: DashboardStats;
  recentEvents: RecentEvent[];
  upcomingRsvps: UpcomingRSVP[];
}

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/dashboard/stats');
        
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }
        
        const data = await response.json();
        setDashboardData(data);
      } catch (err: any) {
        console.error('Error fetching dashboard data:', err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Define stats with real data or placeholders while loading
  const stats = [
    {
      title: "Total Events",
      value: dashboardData?.stats.totalEvents.toString() || "0",
      description: "Events you've created",
      icon: <CalendarIcon className="h-5 w-5 text-muted-foreground" />,
    },
    {
      title: "Total RSVPs",
      value: dashboardData?.stats.totalRsvps.toString() || "0",
      description: "Across all events",
      icon: <Users className="h-5 w-5 text-muted-foreground" />,
    },
    {
      title: "Conversion Rate",
      value: dashboardData ? `${dashboardData.stats.conversionRate}%` : "0%",
      description: "Views to RSVPs",
      icon: <BarChart3 className="h-5 w-5 text-muted-foreground" />,
    },
    {
      title: "Upcoming Events",
      value: dashboardData?.stats.upcomingEvents.toString() || "0",
      description: "In the next 30 days",
      icon: <Clock className="h-5 w-5 text-muted-foreground" />,
    },
  ];

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's an overview of your events.
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  {stat.icon}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Recent Events</CardTitle>
                <CardDescription>
                  Your most recently created events
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dashboardData?.recentEvents && dashboardData.recentEvents.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.recentEvents.map(event => (
                      <div key={event.id} className="flex items-center justify-between border-b pb-2">
                        <div>
                          <Link href={`/dashboard/events/${event.id}`} className="font-medium hover:underline">
                            {event.title}
                          </Link>
                          <div className="text-sm text-muted-foreground">
                            {formatDate(event.startDateTime)}
                          </div>
                        </div>
                        <div className="text-sm">
                          {event._count.rsvps} RSVPs
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-4">
                      No events created yet.
                    </p>
                    <Button asChild>
                      <Link href="/dashboard/events/create">Create Event</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Upcoming RSVPs</CardTitle>
                <CardDescription>
                  Events you're attending soon
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dashboardData?.upcomingRsvps && dashboardData.upcomingRsvps.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.upcomingRsvps.map(rsvp => (
                      <div key={rsvp.id} className="border-b pb-2">
                        <Link href={`/events/${rsvp.event.id}`} className="font-medium hover:underline">
                          {rsvp.event.title}
                        </Link>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(rsvp.event.startDateTime)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {rsvp.event.location}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No upcoming RSVPs found.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
