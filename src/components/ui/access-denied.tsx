'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Home, LogIn, ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/providers/auth-provider';

interface AccessDeniedProps {
  message?: string;
  redirectTo?: string;
  redirectDelay?: number;
  showLogin?: boolean;
  showBackButton?: boolean;
}

export function AccessDenied({
  message = "You don't have permission to access this page",
  redirectTo = '/',
  redirectDelay = 5,
  showLogin = true,
  showBackButton = true
}: AccessDeniedProps) {
  const router = useRouter();
  const { user } = useAuth();

  // Auto-redirect after delay
  useEffect(() => {
    const timer = setTimeout(() => {
      router.push(redirectTo);
    }, redirectDelay * 1000);

    return () => clearTimeout(timer);
  }, [router, redirectTo, redirectDelay]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-6">
        <ShieldAlert className="h-8 w-8 text-red-500" />
      </div>
      
      <h1 className="text-3xl font-bold mb-2">Access Denied</h1>
      
      <p className="text-muted-foreground mb-6 max-w-md">
        {message}
      </p>
      
      <p className="text-sm text-muted-foreground mb-6">
        You will be redirected to the home page in {redirectDelay} seconds
      </p>
      
      <div className="flex flex-wrap gap-4 justify-center">
        <Button asChild>
          <Link href={redirectTo}>
            <Home className="mr-2 h-4 w-4" />
            Go to Home
          </Link>
        </Button>
        
        {showBackButton && (
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        )}
        
        {showLogin && !user && (
          <Button variant="secondary" asChild>
            <Link href="/login">
              <LogIn className="mr-2 h-4 w-4" />
              Log In
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
