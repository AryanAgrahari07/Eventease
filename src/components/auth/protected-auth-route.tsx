'use client';

import { useAuthRedirect } from '@/lib/hooks/use-auth-redirect';

interface ProtectedAuthRouteProps {
  children: React.ReactNode;
}

// This component redirects authenticated users away from auth pages
export function ProtectedAuthRoute({ children }: ProtectedAuthRouteProps) {
  const { isLoading, isAuthenticated } = useAuthRedirect({
    redirectIfAuthenticated: true,
    redirectTo: '/dashboard'
  });

  // Show loading state while checking authentication
  if (isLoading || isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show the children (login/register form)
  return <>{children}</>;
}
