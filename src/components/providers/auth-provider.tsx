'use client';

import { ReactNode, createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authClient, logout as logoutFn } from '@/lib/auth-client';
import { UserRole } from '@prisma/client';
import { hasPermission } from '@/lib/permissions';
import { usePathname, useRouter } from 'next/navigation';

// Define user type with role
interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  [key: string]: any; // Allow other properties
}

// Create a context for authentication
const AuthContext = createContext<{
  user: User | null;
  isLoading: boolean;
  logout: () => Promise<boolean>;
  hasPermission: (resource: string, action: string, resourceOwnerId?: string) => boolean;
  refreshSession: () => Promise<void>;
  setUser: (user: User | null) => void;
}>({
  user: null,
  isLoading: true,
  logout: async () => false,
  hasPermission: () => false,
  refreshSession: async () => {},
  setUser: () => {},
});

// Custom hook to use auth context
export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Function to check session and update user state
  const checkSession = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/auth/get-session', {
        // Add cache control to prevent caching
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          // Ensure the user has a role
          let userData = data.user;
          
          // If role is missing, try to get it from the database
          if (!userData.role) {
            try {
              const roleResponse = await fetch('/api/auth/check-role');
              if (roleResponse.ok) {
                const roleData = await roleResponse.json();
                if (roleData.dbUser?.role) {
                  userData = {
                    ...userData,
                    role: roleData.dbUser.role
                  };
                }
              }
            } catch (roleError) {
              console.error("Failed to get role:", roleError);
            }
          }
          
          setUserState(userData as User);
          return userData as User;
        }
      }
      return null;
    } catch (error) {
      console.error('Failed to get session:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Wrapper for setUser to ensure consistent state updates
  const setUser = useCallback((newUser: User | null) => {
    setUserState(newUser);
  }, []);

  // Function to refresh session data
  const refreshSession = useCallback(async () => {
    await checkSession();
  }, [checkSession]);

  useEffect(() => {
    // Check for existing session on mount
    checkSession();
    
    // Set up event listener for storage changes (for multi-tab support)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'auth_state_changed') {
        refreshSession();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [checkSession, refreshSession]);

  // Logout function
  const logout = async () => {
    const success = await logoutFn();
    if (success) {
      setUserState(null);
      // Notify other tabs about the auth state change
      localStorage.setItem('auth_state_changed', Date.now().toString());
      router.refresh();
    }
    return success;
  };

  // Permission check function
  const checkPermission = (resource: string, action: string, resourceOwnerId?: string) => {
    if (!user) return false;
    
    return hasPermission(
      user.role as UserRole,
      resource as any,
      action,
      resourceOwnerId,
      user.id
    );
  };

  // Provide auth context to children
  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      logout,
      hasPermission: checkPermission,
      refreshSession,
      setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}
