'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to the landing page after a short delay
    const redirectTimeout = setTimeout(() => {
      router.push('/');
    }, 100);
    
    // Clean up the timeout if the component unmounts
    return () => clearTimeout(redirectTimeout);
  }, [router]);
  
  // This component won't render anything visible as it redirects immediately
  return null;
}
