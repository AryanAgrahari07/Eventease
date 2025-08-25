import Image from "next/image";
import Link from "next/link";
import { CalendarIcon, Users, ArrowRight, BarChart3, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import { FeaturedEvents } from "@/components/features/events/featured-events";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Hero Section */}
      <section className="py-16 md:py-24 lg:py-32 flex flex-col items-center">
        <div className="space-y-6 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-2 animate-fade-in">
            <span className="mr-1">✨</span> The smarter way to manage events
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary-600 leading-tight">
            Manage Events with Ease
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-[800px] mx-auto leading-relaxed">
            {APP_NAME} is a comprehensive platform for creating, managing, and
            participating in events of all sizes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10 md:mt-12">
            <Button size="lg" className="rounded-full px-8 py-6 h-auto text-base shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300" asChild>
              <Link href="/register">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <div className="py-16 md:py-24 bg-gradient-to-b from-background/50 to-background/90 rounded-3xl mx-4 sm:mx-8">
        <FeaturedEvents />
      </div>

      {/* Features Section */}
      <section className="py-20 md:py-32">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-3 py-1.5 bg-secondary/20 text-secondary-foreground rounded-full text-sm font-medium mb-4">
            <span className="mr-1">🚀</span> Powerful Features
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Everything You Need for Successful Events
          </h2>
          <p className="text-muted-foreground text-lg mt-4 max-w-[700px] mx-auto">
            Our platform provides all the tools necessary to create and manage
            events from start to finish.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          <div className="bg-card rounded-xl border border-border/40 p-8 flex flex-col items-center text-center group hover:border-primary/20 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
              <CalendarIcon className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Easy Event Creation</h3>
            <p className="text-muted-foreground leading-relaxed">
              Create and customize events in minutes with our intuitive interface.
              Set up registration, ticketing, and more with just a few clicks.
            </p>
          </div>

          <div className="bg-card rounded-xl border border-border/40 p-8 flex flex-col items-center text-center group hover:border-primary/20 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">RSVP Management</h3>
            <p className="text-muted-foreground leading-relaxed">
              Collect and manage RSVPs with customizable forms and automated responses.
              Keep track of attendees and communicate with them effortlessly.
            </p>
          </div>

          <div className="bg-card rounded-xl border border-border/40 p-8 flex flex-col items-center text-center group hover:border-primary/20 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Real-time Analytics</h3>
            <p className="text-muted-foreground leading-relaxed">
              Track event performance with detailed analytics and insights.
              Understand attendance patterns and optimize your future events.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 mb-8">
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-10 md:p-16 flex flex-col items-center text-center shadow-xl border border-primary/10">
          <div className="inline-flex items-center px-3 py-1.5 bg-white/90 text-primary rounded-full text-sm font-medium mb-6 shadow-sm">
            <span className="mr-1">🎉</span> Get Started Today
          </div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
            Ready to Host Your Next Event?
          </h2>
          <p className="text-muted-foreground text-lg max-w-[600px] mb-10">
            Join thousands of event organizers who trust {APP_NAME} for their
            event management needs.
          </p>
          <Button size="lg" className="rounded-full px-10 py-7 h-auto text-lg font-medium shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 group" asChild>
            <Link href="/register">
              Create Your First Event
              <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
    </div>
  );
}
