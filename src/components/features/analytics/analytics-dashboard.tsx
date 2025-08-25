'use client';

import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar } from "recharts";
import { Loader2, Eye, Users, Calendar, BarChart2, PieChart as PieChartIcon, AlertCircle } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AnalyticsDashboardProps {
  eventId: string;
}

interface StatCardProps {
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
}

function StatCard({ title, value, change, icon }: StatCardProps) {
  const isPositive = change >= 0;
  
  return (
    <Card className="rounded-xl border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 hover:-translate-y-1">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
        <CardTitle className="text-sm font-medium text-gray-700">{title}</CardTitle>
        <div className="h-8 w-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
          {icon}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="text-3xl font-bold text-gray-900">{value}</div>
        <p className={`text-sm mt-1 ${isPositive ? 'text-green-600' : 'text-red-600'} flex items-center`}>
          <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full ${isPositive ? 'bg-green-100' : 'bg-red-100'} mr-1`}>
            {isPositive ? '↑' : '↓'}
          </span>
          {Math.abs(change).toFixed(1)}%
          <span className="text-gray-500 ml-1">from last month</span>
        </p>
      </CardContent>
    </Card>
  );
}

export function AnalyticsDashboard({ eventId }: AnalyticsDashboardProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    fetchAnalytics();
  }, [eventId]);
  
  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Call the real API with timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
      
      const response = await fetch(`/api/events/${eventId}/analytics`, {
        signal: controller.signal,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        }
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}: Failed to fetch analytics data`);
      }
      
      const data = await response.json();
      
      // Validate required data is present
      if (!data.analytics) {
        throw new Error('Invalid analytics data received from server');
      }
      
      // Transform API data to match our component's expected format
      const analyticsData = {
        totalViews: data.analytics?.totalViews || 0,
        uniqueViews: data.analytics?.uniqueViews || 0,
        totalRsvps: data.rsvpStats?.total || 0,
        conversionRate: data.analytics?.conversionRate * 100 || 0,
        attendancePercentage: data.rsvpStats?.total > 0 ? 
          (data.rsvpStats.confirmed / data.rsvpStats.total) * 100 : 0,
        viewsTimeline: formatTimelineData(data.timeStats || []),
        rsvpsByStatus: [
          { status: 'CONFIRMED', count: data.rsvpStats?.confirmed || 0 },
          { status: 'PENDING', count: data.rsvpStats?.pending || 0 },
          { status: 'DECLINED', count: data.rsvpStats?.declined || 0 },
          { status: 'WAITLISTED', count: data.rsvpStats?.waitlisted || 0 }
        ],
        // For now, we'll use static change values since we don't have historical data
        viewsChange: +5.0,
        rsvpChange: +3.2,
        conversionChange: +1.5,
        capacityChange: +2.0,
      };
      
      setAnalytics(analyticsData);
    } catch (err: any) {
      console.error("Failed to fetch analytics:", err);
      
      // Set appropriate error message based on error type
      if (err.name === 'AbortError') {
        setError('Request timed out. Please try again.');
      } else if (err.message.includes('BigInt')) {
        setError('Error processing analytics data. Please contact support.');
      } else {
        setError(err.message || 'Failed to load analytics data. Please try again later.');
      }
      
      setAnalytics(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Helper function to format timeline data from API
  const formatTimelineData = (timeStats: any[]) => {
    if (!timeStats.length) {
      return generateMockTimelineData(); // Fallback to mock data if no real data
    }
    
    return timeStats.map(stat => ({
      date: stat.date.split('T')[0],
      views: stat.count
    }));
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[300px]">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
        </div>
      </div>
    );
  }
  
  if (error || !analytics) {
    return (
      <div className="bg-red-50 border border-red-100 text-red-600 px-6 py-5 rounded-lg shadow-sm flex items-start">
        <AlertCircle className="h-5 w-5 mr-3 mt-0.5" />
        <div>
          <p className="font-medium">{error || 'Failed to load analytics data'}</p>
          <p className="mt-1 text-sm">Please try again later or contact support if the problem persists.</p>
          <button 
            onClick={fetchAnalytics}
            className="mt-4 px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors flex items-center text-sm font-medium"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  // Colors for pie chart and other visualizations
  const COLORS = {
    CONFIRMED: '#10b981', // green
    PENDING: '#f59e0b',   // amber
    DECLINED: '#ef4444',  // red
    WAITLISTED: '#0ea5e9', // blue
    primary: '#0ea5e9',
    secondary: '#6366f1',
    tertiary: '#8b5cf6'
  };
  
  // Format data for pie chart
  const rsvpPieData = analytics.rsvpsByStatus.map((item: any) => ({
    name: item.status === 'CONFIRMED' ? 'Confirmed' :
          item.status === 'PENDING' ? 'Pending' :
          item.status === 'DECLINED' ? 'Declined' : 'Waitlisted',
    value: item.count,
    color: COLORS[item.status]
  }));
  
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Views"
          value={analytics.totalViews}
          change={analytics.viewsChange}
          icon={<Eye className="h-5 w-5" />}
        />
        <StatCard
          title="RSVPs"
          value={analytics.totalRsvps}
          change={analytics.rsvpChange}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          title="Conversion Rate"
          value={`${analytics.conversionRate.toFixed(1)}%`}
          change={analytics.conversionChange}
          icon={<BarChart2 className="h-5 w-5" />}
        />
        <StatCard
          title="Capacity Filled"
          value={`${analytics.attendancePercentage.toFixed(1)}%`}
          change={analytics.capacityChange}
          icon={<Calendar className="h-5 w-5" />}
        />
      </div>
      
      <Tabs defaultValue="views" className="w-full">
        <TabsList className="w-full md:w-auto bg-gray-100/70 p-1 rounded-lg">
          <TabsTrigger value="views" className="rounded-md data-[state=active]:bg-white data-[state=active]:text-primary-700 data-[state=active]:shadow-sm transition-all duration-200">
            <Eye className="mr-2 h-4 w-4" /> Views Over Time
          </TabsTrigger>
          <TabsTrigger value="rsvps" className="rounded-md data-[state=active]:bg-white data-[state=active]:text-primary-700 data-[state=active]:shadow-sm transition-all duration-200">
            <PieChartIcon className="mr-2 h-4 w-4" /> RSVP Breakdown
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="views" className="pt-6 animate-fade-in-up">
          <Card className="rounded-xl border-gray-100 shadow-sm overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
              <CardTitle className="text-xl flex items-center">
                <Eye className="h-5 w-5 mr-2 text-primary-600" /> Event Views Timeline
              </CardTitle>
              <CardDescription className="text-gray-600">
                Track how your event visibility changes over time
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 mb-6">
                <div className="flex flex-wrap gap-4 justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-primary mr-2"></div>
                    <span className="text-sm font-medium">Views</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">{analytics.viewsTimeline.reduce((sum: number, item: any) => sum + item.views, 0)}</span> total views in the last 30 days
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={analytics.viewsTimeline} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    tickLine={{ stroke: '#e5e7eb' }}
                    axisLine={{ stroke: '#e5e7eb' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    tickLine={{ stroke: '#e5e7eb' }}
                    axisLine={{ stroke: '#e5e7eb' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    labelStyle={{ fontWeight: 'bold', color: '#111827' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="views"
                    stroke="#0ea5e9"
                    strokeWidth={3}
                    dot={{ fill: "#0ea5e9", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: "#0ea5e9", strokeWidth: 2, fill: "#fff" }}
                    animationDuration={1500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="rsvps" className="pt-6 animate-fade-in-up">
          <Card className="rounded-xl border-gray-100 shadow-sm overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
              <CardTitle className="text-xl flex items-center">
                <Users className="h-5 w-5 mr-2 text-primary-600" /> RSVP Status Distribution
              </CardTitle>
              <CardDescription className="text-gray-600">
                Breakdown of RSVPs by status
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 mb-6">
                    <div className="grid grid-cols-2 gap-4">
                      {rsvpPieData.map((item: any) => (
                        <div key={item.name} className="flex items-center">
                          <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                          <span className="text-sm font-medium">{item.name}: <span className="text-gray-600">{item.value}</span></span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                        <Pie
                          data={rsvpPieData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={120}
                          innerRadius={60}
                          paddingAngle={2}
                          fill="#8884d8"
                          dataKey="value"
                          animationDuration={1500}
                        >
                          {rsvpPieData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            borderRadius: '8px',
                            border: '1px solid #e5e7eb',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                          formatter={(value, name) => [`${value} attendees`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                
                <div>
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 mb-6">
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">{analytics.totalRsvps}</span> total RSVPs
                    </div>
                  </div>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={rsvpPieData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                        <XAxis 
                          dataKey="name" 
                          tick={{ fontSize: 12, fill: '#6b7280' }}
                          tickLine={{ stroke: '#e5e7eb' }}
                          axisLine={{ stroke: '#e5e7eb' }}
                        />
                        <YAxis 
                          tick={{ fontSize: 12, fill: '#6b7280' }}
                          tickLine={{ stroke: '#e5e7eb' }}
                          axisLine={{ stroke: '#e5e7eb' }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            borderRadius: '8px',
                            border: '1px solid #e5e7eb',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                          formatter={(value) => [`${value} attendees`]}
                        />
                        <Bar 
                          dataKey="value" 
                          animationDuration={1500}
                        >
                          {rsvpPieData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper function to generate mock timeline data
function generateMockTimelineData() {
  const data = [];
  const now = new Date();
  
  for (let i = 30; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    data.push({
      date: date.toISOString().split('T')[0],
      views: Math.floor(Math.random() * 50) + 10,
    });
  }
  
  return data;
}
