import { UserRole } from "@prisma/client";

export const permissions = {
  events: {
    create: ["ADMIN", "STAFF", "EVENT_OWNER"],
    read: ["ADMIN", "STAFF", "EVENT_OWNER", "PUBLIC"],
    update: ["ADMIN", "STAFF", "EVENT_OWNER"], // + owner check
    delete: ["ADMIN", "EVENT_OWNER"] // + owner check
  }, 
  users: {
    manage: ["ADMIN"], // Only admin can manage users (including role changes)
    moderate: ["ADMIN", "STAFF"]
  },
  analytics: {
    view: ["ADMIN", "STAFF", "EVENT_OWNER"] // + owner check
  },
  roles: {
    change: ["ADMIN"] // Only admin can change roles
  },
  attendees: {
    view: ["ADMIN", "STAFF", "EVENT_OWNER"] // + owner check
  },
  rsvp: {
    create: ["ADMIN", "STAFF", "EVENT_OWNER", "PUBLIC"]
  }
} as const;

// Middleware implementation
export function hasPermission(
  userRole: UserRole | "PUBLIC",
  resource: keyof typeof permissions,
  action: string,
  resourceOwner?: string,
  userId?: string
): boolean {
  // If user is ADMIN, they have access to everything
  if (userRole === "ADMIN") return true;
  
  // Get allowed roles for this resource and action
  const resourcePermissions = permissions[resource];
  const allowedRoles = resourcePermissions[action as keyof typeof resourcePermissions] as string[] || [];
  
  // If this action allows PUBLIC access, everyone can do it
  if (allowedRoles.includes("PUBLIC")) return true;
  
  // If user's role is not in allowed roles, deny access
  if (!allowedRoles.includes(userRole as string)) return false;
  
  // Owner check for resource-specific permissions
  // EVENT_OWNER can only access their own resources
  if (userRole === "EVENT_OWNER" && resourceOwner && userId && resourceOwner !== userId) {
    return false;
  }
  
  // STAFF can access all resources but can't delete
  if (userRole === "STAFF" && action === "delete") {
    return false;
  }
  
  return true;
}

// Helper function to check if user can manage roles
export function canManageRoles(userRole: UserRole | "PUBLIC"): boolean {
  return userRole === "ADMIN";
}
