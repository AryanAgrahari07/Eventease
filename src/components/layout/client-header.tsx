'use client';

import { useEffect } from 'react';
import { useAuth } from "@/components/providers/auth-provider";
import { Header } from "./header";
import { usePathname } from 'next/navigation';

export function ClientHeader() {
  const { user, refreshSession, isLoading } = useAuth();
  const pathname = usePathname();
  
  // Refresh session when route changes
  useEffect(() => {
    // Only refresh if we're not on auth routes
    if (!pathname.includes('/login') && !pathname.includes('/register')) {
      refreshSession();
    }
  }, [pathname, refreshSession]);
  
  return <Header user={user} isLoading={isLoading} />;
}
