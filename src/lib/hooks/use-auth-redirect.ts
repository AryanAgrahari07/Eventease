'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';

interface UseAuthRedirectOptions {
  redirectIfAuthenticated?: boolean;
  redirectIfUnauthenticated?: boolean;
  redirectTo?: string;
  redirectUnauthenticatedTo?: string;
}

/**
 * A hook to handle authentication-based redirects
 * 
 * @param options Configuration options for redirects
 * @returns An object containing authentication state and loading state
 */
export function useAuthRedirect({
  redirectIfAuthenticated = false,
  redirectIfUnauthenticated = false,
  redirectTo = '/',
  redirectUnauthenticatedTo = '/login',
}: UseAuthRedirectOptions = {}) {
  const { user, isLoading, refreshSession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Skip redirect logic if still loading
    if (isLoading) return;

    // Check if we should redirect authenticated users
    if (redirectIfAuthenticated && user) {
      router.replace(redirectTo);
      return;
    }

    // Check if we should redirect unauthenticated users
    if (redirectIfUnauthenticated && !user) {
      // Store the current URL to redirect back after login
      if (pathname !== '/login' && pathname !== '/register') {
        sessionStorage.setItem('redirectAfterLogin', pathname);
      }
      router.replace(redirectUnauthenticatedTo);
      return;
    }
  }, [
    user,
    isLoading,
    redirectIfAuthenticated,
    redirectIfUnauthenticated,
    redirectTo,
    redirectUnauthenticatedTo,
    router,
    pathname,
  ]);

  // Refresh session when the component mounts
  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
