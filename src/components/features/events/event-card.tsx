'use client';

import { motion } from "framer-motion";
import { Calendar, MapPin, Users } from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatEventStatus } from "@/lib/utils";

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
}

interface EventCardProps {
  event: Event & {
    creator: { name: string; avatar?: string };
    _count: { rsvps: number };
  };
}

export function EventCard({ event }: EventCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="group"
    >
      <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
        {event.coverImage && (
          <div className="aspect-video overflow-hidden">
            <img
              src={event.coverImage}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-lg line-clamp-2 group-hover:text-primary-600 transition-colors">
              {event.title}
            </h3>
            <Badge variant="secondary" className="shrink-0">
              {formatEventStatus(event.startDateTime)}
            </Badge>
          </div>
          
          <p className="text-muted-foreground text-sm line-clamp-2">
            {event.description}
          </p>
        </CardHeader>
        
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{formatDateTime(event.startDateTime)}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>
              {event._count.rsvps} attending
              {event.capacity && ` / ${event.capacity} capacity`}
            </span>
          </div>
        </CardContent>
        
        <CardFooter className="pt-2">
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center text-white text-xs">
                {event.creator.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm text-muted-foreground">
                {event.creator.name}
              </span>
            </div>
            
            <Button size="sm" className="ml-auto" asChild>
              <Link href={`/dashboard/events/${event.id}`}>
                View Event
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
