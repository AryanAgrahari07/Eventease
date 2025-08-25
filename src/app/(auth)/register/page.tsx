'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, CheckCircle2, RefreshCw, Mail, Lock, User, Calendar, ArrowRight } from 'lucide-react';
import { ProtectedAuthRoute } from '@/components/auth/protected-auth-route';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const registerSchema = z
  .object({
    name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
    email: z.string().email({ message: 'Please enter a valid email address' }),
    password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const otpSchema = z.object({
  otp: z.string().length(6, { message: 'OTP must be 6 digits' }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;
type OtpFormValues = z.infer<typeof otpSchema>;

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [otp, setOtp] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [registeredName, setRegisteredName] = useState('');
  const router = useRouter();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setIsLoading(true);
    setError(null);

    try {
      // Call our custom registration API
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          password: values.password,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Store the registration info for OTP verification
        setRegisteredEmail(values.email);
        setRegisteredName(values.name);
        
        // Show OTP form
        setShowOtpForm(true);
        
        // Update URL with query params but don't navigate
        const url = new URL(window.location.href);
        url.searchParams.set('email', values.email);
        url.searchParams.set('from', 'register');
        window.history.replaceState({}, '', url);
        

        
        if (!data.verificationEmailSent) {
          setError('Failed to send verification code. Please request a new one.');
        }
      } else {
        setError(data.error || 'Registration failed. Please try again.');
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.message || 'An error occurred during registration. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6 || !registeredEmail) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }
    
    setVerifyingOtp(true);
    setError(null);
    
    try {
      // Use the verify-and-login endpoint
      const response = await fetch('/api/auth/verify-and-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: registeredEmail,
          otp
        }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        setSuccess(true);
        
        // Redirect to dashboard after successful verification
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      } else {
        console.error('Verification failed:', data);
        setError(data.error || 'Invalid or expired OTP. Please try again.');
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      setError('Failed to verify OTP. Please try again.');
    } finally {
      setVerifyingOtp(false);
    }
  };
  
  const handleResendOTP = async () => {
    if (!registeredEmail) return;
    
    setResendingOtp(true);
    setError(null);
    
    try {
      const response = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: registeredEmail
        }),
      });
      
      if (!response.ok) {
        const data = await response.json();
        setError(data.error || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      setError('Failed to send OTP. Please try again.');
    } finally {
      setResendingOtp(false);
    }
  };
  
  // Handle OTP input change
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow digits
    if (/^\d*$/.test(value) && value.length <= 6) {
      setOtp(value);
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
            <h1 className="text-2xl font-bold text-center">Create an account</h1>
            <p className="text-muted-foreground text-center max-w-xs">Sign up to get started with EventEase</p>
          </div>
        <Card className="border-none shadow-xl shadow-gray-200/50 rounded-xl">
          <CardHeader className="space-y-1 pb-2">
            <CardTitle className="text-xl font-semibold">
              {showOtpForm ? 'Verify Your Account' : 'Sign up'}
            </CardTitle>
            <CardDescription>
              {showOtpForm 
                ? 'Enter the verification code sent to your email' 
                : 'Fill in your details to create your account'}
            </CardDescription>
          </CardHeader>
          
          {showOtpForm ? (
            <CardContent className="space-y-4">
              {success ? (
                <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md flex items-start">
                  <CheckCircle2 className="h-5 w-5 mr-2 mt-0.5" />
                  <div>
                    <p className="font-medium">Email verified successfully!</p>
                    <p className="text-sm mt-1">Your account has been created. Redirecting to dashboard...</p>
                  </div>
                </div>
              ) : (
                <>
                                  <div className="bg-blue-50 border border-blue-100 text-blue-700 px-4 py-3 rounded-lg flex items-start">
                  <Mail className="h-5 w-5 mr-3 mt-0.5 text-blue-600" />
                  <div>
                    <p className="font-medium">Verification code sent</p>
                    <p className="text-sm mt-1">
                      We've sent a 6-digit verification code to <span className="font-medium">{registeredEmail}</span>
                    </p>
                  </div>
                </div>
                  
                  {error && (
                                      <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm flex items-start">
                    <span className="mr-2 mt-0.5">⚠️</span>
                    {error}
                  </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="otp" className="text-sm font-medium">6-Digit Verification Code</Label>
                    <Input
                      id="otp"
                      value={otp}
                      onChange={handleOtpChange}
                      placeholder="000000"
                      maxLength={6}
                      className="text-center text-xl tracking-widest font-medium h-12 rounded-lg border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
                      autoComplete="one-time-code"
                    />
                  </div>
                  
                  <Button 
                    onClick={handleVerifyOTP}
                    disabled={verifyingOtp || !otp || otp.length !== 6}
                    className="w-full h-11 rounded-lg bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-md hover:shadow-lg transition-all duration-200 font-medium"
                  >
                    {verifyingOtp ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="mr-2 h-5 w-5" />
                        Verify Account
                      </>
                    )}
                  </Button>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-500 mb-2">
                      Didn't receive the code?
                    </p>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleResendOTP}
                      disabled={resendingOtp}
                    >
                      {resendingOtp ? (
                        <>
                          <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="mr-2 h-3 w-3" />
                          Resend Code
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                {error && (
                                  <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg text-sm flex items-start">
                  <span className="mr-2 mt-0.5">⚠️</span>
                  {error}
                </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <Input
                      id="name"
                      placeholder="John Doe"
                      className="pl-10 h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
                      {...form.register('name')}
                    />
                  </div>
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-500 mt-1">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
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
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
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
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10 h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
                      {...form.register('confirmPassword')}
                    />
                  </div>
                  {form.formState.errors.confirmPassword && (
                    <p className="text-sm text-red-500 mt-1">
                      {form.formState.errors.confirmPassword.message}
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
                  Create Account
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
                  Already have an account?{' '}
                  <Link
                    href="/login"
                    className="text-primary font-medium hover:text-primary-600 hover:underline transition-colors"
                  >
                    Sign in
                  </Link>
                </p>
              </CardFooter>
            </form>
          )}
        </Card>
      </div>
        <p className="mt-8 text-center text-xs text-gray-500">
          By signing up, you agree to our{' '}
          <Link href="/terms" className="hover:underline text-gray-700">Terms of Service</Link>{' '}
          and{' '}
          <Link href="/privacy" className="hover:underline text-gray-700">Privacy Policy</Link>
        </p>
      </div>
    </ProtectedAuthRoute>
  );
}