export const APP_NAME = "EventEase";
export const APP_DESCRIPTION = "A comprehensive event management platform";

export const NAV_ITEMS = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
    protected: true,
  },
  {
    title: "Events",
    href: "/dashboard/events",
    icon: "Calendar",
    protected: true,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: "Settings",
    protected: true,
  },
];

export const ADMIN_NAV_ITEMS = [
  {
    title: "Users",
    href: "/dashboard/users",
    icon: "Users",
    roles: ["ADMIN"],
  }
];

export const EVENT_CATEGORIES = [
  "Conference",
  "Workshop",
  "Meetup",
  "Webinar",
  "Party",
  "Concert",
  "Exhibition",
  "Other",
];

export const RSVP_STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-green-100 text-green-800",
  DECLINED: "bg-red-100 text-red-800",
  WAITLISTED: "bg-blue-100 text-blue-800",
};
