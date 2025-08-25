import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart, Calendar, LayoutDashboard, Settings, Users, LogOut, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ADMIN_NAV_ITEMS, NAV_ITEMS } from "@/lib/constants";

interface NavItem {
  title: string;
  href: string;
  icon: string;
  protected?: boolean;
  roles?: string[];
}

interface SidebarProps {
  className?: string;
  user?: {
    name: string;
    role: string;
  } | null;
}

export function Sidebar({ className, user }: SidebarProps) {
  const pathname = usePathname();

  const isAdmin = user?.role === "ADMIN";
  const isStaff = user?.role === "STAFF";
  const isEventOwner = user?.role === "EVENT_OWNER";
  const isPublic = user?.role === "PUBLIC";

  // Don't show sidebar for PUBLIC users
  if (isPublic) {
    return null;
  }

  // Determine which navigation items to show based on user role
  const navItems: NavItem[] = [...NAV_ITEMS];
  
  if (isAdmin || isStaff) {
    navItems.push(
      ...ADMIN_NAV_ITEMS.filter(
        (item) => !item.roles || item.roles.includes(user?.role || "")
      )
    );
  }

  const getIcon = (icon: string) => {
    switch (icon) {
      case "LayoutDashboard":
        return <LayoutDashboard className="h-5 w-5" />;
      case "Calendar":
        return <Calendar className="h-5 w-5" />;
      case "Settings":
        return <Settings className="h-5 w-5" />;
      case "Users":
        return <Users className="h-5 w-5" />;
      // case "BarChart":
      //   return <BarChart className="h-5 w-5" />;
      default:
        return <LayoutDashboard className="h-5 w-5" />;
    }
  };

  return (
    <div className={cn("pb-12 h-full flex flex-col", className)}>
      <div className="flex-1 overflow-auto scrollbar-hide">
        <div className="space-y-6 py-6">
          <div className="px-3">
            <div className="flex items-center px-4 mb-6">
              <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground mr-2">
                <Calendar className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">
                Dashboard
              </h2>
            </div>
          </div>
          <div className="space-y-1.5">
            {navItems.map((item) => {
              // Skip items that require authentication if no user
              if (item.protected && !user) return null;
              
              // Skip items with role restrictions if user doesn't have the role
              if (item.roles && !item.roles.includes(user?.role || "")) return null;

              return (
                <Button
                  key={item.href}
                  variant={pathname === item.href ? "secondary" : "ghost"}
                  size="sm"
                  className={cn(
                    "w-full justify-start rounded-lg px-4 py-2.5 h-auto transition-all duration-200",
                    pathname === item.href
                      ? "bg-primary-100/60 text-primary-700 font-medium shadow-sm"
                      : "font-normal hover:bg-primary-50/50 hover:text-primary-600"
                  )}
                  asChild
                >
                  <Link href={item.href} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={cn(
                        "mr-3 h-5 w-5", 
                        pathname === item.href ? "text-primary-600" : "text-gray-500"
                      )}>
                        {getIcon(item.icon)}
                      </div>
                      <span>{item.title}</span>
                    </div>
                    {pathname === item.href && (
                      <ChevronRight className="h-4 w-4 text-primary-600 animate-slide-in-right" />
                    )}
                  </Link>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
      
      {user && (
        <div className="mt-auto border-t pt-4 px-3">
          <div className="px-4 py-2 mb-2">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-primary-foreground shadow-sm mr-3">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user.role.toLowerCase().replace('_', ' ')}</p>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start rounded-lg px-4 py-2 h-auto text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => {
              // Logout functionality would be implemented here
            }}
          >
            <LogOut className="mr-3 h-4 w-4" />
            <span>Log out</span>
          </Button>
        </div>
      )}
    </div>
  );
}
