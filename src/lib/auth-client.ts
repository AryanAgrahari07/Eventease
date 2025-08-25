'use client';

import { createAuthClient } from "better-auth/react";

// Use absolute URL for baseURL
const baseURL = typeof window !== 'undefined' 
  ? `${window.location.origin}/api/auth` 
  : 'http://localhost:3000/api/auth';

export const authClient = createAuthClient({
  // Client configuration
  baseURL, // This should match the route you set up in the API handler
});

// Helper function for logging out
export const logout = async () => {
  try {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      return true;
    }
    return false;
  } catch (error) {
    console.error('Logout failed:', error);
    return false;
  }
};
