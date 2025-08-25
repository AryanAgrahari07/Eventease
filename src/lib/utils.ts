import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isToday, isPast, isFuture } from "date-fns";

/**
 * Combines class names using clsx and tailwind-merge
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a date and time for display
 */
export function formatDateTime(date: Date | string) {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "MMM d, yyyy 'at' h:mm a");
}

/**
 * Formats a date for display
 */
export function formatDate(date: Date | string) {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "MMM d, yyyy");
}

/**
 * Returns a relative time string (e.g., "2 days ago")
 */
export function formatRelativeTime(date: Date | string) {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
}

/**
 * Generates a URL-friendly slug from a string
 */
export function generateSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with single hyphen
    .trim();
}

/**
 * Returns the status of an event based on its start date
 */
export function formatEventStatus(startDateTime: Date | string) {
  const dateObj = typeof startDateTime === "string" ? new Date(startDateTime) : startDateTime;
  
  if (isToday(dateObj)) return "Today";
  if (isPast(dateObj)) return "Past";
  if (isFuture(dateObj)) return "Upcoming";
  
  return "Unknown";
}

/**
 * Truncates text to a specified length and adds ellipsis
 */
export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

/**
 * Generates a calendar link for an event
 */
export function generateCalendarLink(event: { 
  title: string; 
  startDateTime: Date | string; 
  endDateTime?: Date | string; 
  description?: string;
  location: string;
}) {
  const startDate = new Date(event.startDateTime).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const endDate = new Date(event.endDateTime || event.startDateTime).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${startDate}/${endDate}`,
    details: event.description || '',
    location: event.location
  });
  
  return `https://calendar.google.com/calendar/render?${params}`;
}
