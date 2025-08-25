'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { UserRole } from '@prisma/client';
import { AccessDenied } from '@/components/ui/access-denied';
import { useAuthRedirect } from '@/lib/hooks/use-auth-redirect';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
  checkOwnership?: boolean;
  resourceOwnerId?: string;
}

// This component redirects users without appropriate role permissions
export function RoleProtectedRoute({ 
  children, 
  allowedRoles, 
  redirectTo = '/',
  checkOwnership = false,
  resourceOwnerId
}: RoleProtectedRouteProps) {
  const router = useRouter();
  const [accessDenied, setAccessDenied] = useState(false);
  
  // Use our custom hook to handle authentication redirects
  const { user, isLoading, isAuthenticated } = useAuthRedirect({
    redirectIfUnauthenticated: true,
    redirectUnauthenticatedTo: '/login'
  });

  useEffect(() => {
    // Skip role checks if still loading or user not authenticated
    if (isLoading || !user) return;
    
    // If user is authenticated, check role permissions
    const userRole = user.role as string;
    const hasRequiredRole = allowedRoles.some(role => role === userRole);
    
    // Check if user has the required role
    if (!hasRequiredRole) {
      setAccessDenied(true);
      return;
    }
    
    // If ownership check is required (for EVENT_OWNER role)
    if (checkOwnership && 
        userRole === 'EVENT_OWNER' && 
        resourceOwnerId && 
        user.id !== resourceOwnerId) {
      setAccessDenied(true);
      return;
    }
    
    // Reset access denied if previously set
    setAccessDenied(false);
  }, [user, isLoading, allowedRoles, checkOwnership, resourceOwnerId]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Checking permissions...</p>
        </div>
      </div>
    );
  }

  // If access is denied, redirect silently
  if (accessDenied) {
    // Redirect without showing access denied message
    router.push(redirectTo);
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  // If user has the required role, show the children
  return <>{children}</>;
}
