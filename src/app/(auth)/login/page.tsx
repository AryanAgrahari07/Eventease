'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, RefreshCw, Mail, Lock, Calendar, ArrowRight } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { ProtectedAuthRoute } from '@/components/auth/protected-auth-route';
import { useAuth } from '@/components/providers/auth-provider';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const router = useRouter();
  const { setUser, refreshSession } = useAuth();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setIsLoading(true);
    setError(null);
    setUserEmail(values.email);

    try {
      // Use the Better Auth client to sign in
      await authClient.signIn.email(
        {
          email: values.email,
          password: values.password,
          dontRememberMe: false
        },
        {
          onSuccess: async (result) => {
            try {
              // Get user data from API response
              const response = await fetch('/api/auth/get-session', {
                headers: {
                  'Cache-Control': 'no-cache, no-store, must-revalidate',
                  'Pragma': 'no-cache',
                  'Expires': '0'
                }
              });
              
              if (response.ok) {
                const data = await response.json();
                if (data.user) {
                  // Update auth state immediately with the user data
                  setUser(data.user);
                  
                  // Notify other tabs about the auth state change
                  localStorage.setItem('auth_state_changed', Date.now().toString());
                  
                  // Redirect to dashboard after setting user
                  router.push('/dashboard');
                  router.refresh();
                }
              } else {
                // If we can't get the session, refresh it
                await refreshSession();
                router.push('/dashboard');
                router.refresh();
              }
            } catch (sessionError) {
              console.error('Error fetching session after login:', sessionError);
              // Still redirect even if there's an error
              router.push('/dashboard');
              router.refresh();
            }
          },
          onError: (ctx) => {
            // Handle specific errors
            if (ctx.error.status === 403) {
              setError('Email not verified.');
              return;
            } 
            setError(ctx.error.message || 'Invalid email or password. Please try again.');
          }
        }
      );
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <ProtectedAuthRoute>
      <div className="container flex min-h-screen w-screen flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-white px-4 py-8">
        <div className="mx-auto flex w-full max-w-md flex-col justify-center space-y-6">
          <div className="flex flex-col items-center space-y-2 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-md">
              <Calendar className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-center">Welcome back</h1>
            <p className="text-muted-foreground text-center max-w-xs">Sign in to your account to continue</p>
          </div>
        <Card className="border-none shadow-xl shadow-gray-200/50 rounded-xl">
          <CardHeader className="space-y-1 pb-2">
            <CardTitle className="text-xl font-semibold">Log in to your account</CardTitle>
            <CardDescription>
              Enter your credentials to continue
            </CardDescription>
          </CardHeader>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm flex items-start">
                  <span className="mr-2 mt-0.5">⚠️</span>
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    className="pl-10 h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
                    {...form.register('email')}
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-10 h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
                    {...form.register('password')}
                  />
                </div>
                {form.formState.errors.password && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col pt-6">
              <Button 
                type="submit" 
                className="w-full h-11 rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-md hover:shadow-lg transition-all duration-200 font-medium" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <ArrowRight className="mr-2 h-5 w-5" />
                )}
                Sign in to your account
              </Button>
              
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">Or</span>
                </div>
              </div>
              
              <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link
                  href="/register"
                  className="text-primary font-medium hover:text-primary-600 hover:underline transition-colors"
                >
                  Create an account
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
        <p className="mt-8 text-center text-xs text-gray-500">
          By continuing, you agree to our{' '}
          <Link href="/terms" className="hover:underline text-gray-700">Terms of Service</Link>{' '}
          and{' '}
          <Link href="/privacy" className="hover:underline text-gray-700">Privacy Policy</Link>
        </p>
      </div>
    </ProtectedAuthRoute>
  );
}