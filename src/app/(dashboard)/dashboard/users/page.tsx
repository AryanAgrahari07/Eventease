'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, MoreHorizontal, Shield, ShieldAlert, UserCog, Mail } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
      >
        Previous
      </Button>
      
      <span className="text-sm">
        Page {currentPage} of {totalPages || 1}
      </span>
      
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
      >
        Next
      </Button>
    </div>
  );
}

export default function UsersManagementPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);
  
  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // First check if the user has the admin role by getting the session
        const sessionResponse = await fetch('/api/auth/get-session');
        const sessionData = await sessionResponse.json();
        
        if (!sessionData.user || sessionData.user.role !== 'ADMIN') {
          throw new Error('You must be an admin to access this page');
        }
        
        // Build query parameters
        const queryParams = new URLSearchParams({
          page: currentPage.toString(),
          limit: limit.toString()
        });
        
        if (searchQuery) queryParams.append('search', searchQuery);
        if (roleFilter) queryParams.append('role', roleFilter);
        
        // Call the real API endpoint
        const response = await fetch(`/api/users?${queryParams}`);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch users');
        }
        
        const data = await response.json();
        setUsers(data.users);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        console.error('Failed to fetch users:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch users. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUsers();
  }, [searchQuery, roleFilter, currentPage, limit]);
  
  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      // Call our role management API
      const response = await fetch(`/api/users/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newRole }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update user role');
      }
      
      const data = await response.json();
      
      if (data.success) {
        // Refresh the user list to get updated data
        const queryParams = new URLSearchParams();
        if (searchQuery) queryParams.append('search', searchQuery);
        if (roleFilter) queryParams.append('role', roleFilter);
        
        const refreshResponse = await fetch(`/api/users?${queryParams}`);
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          setUsers(refreshData.users);
        } else {
          // If refresh fails, just update the local state
          setUsers(prev => 
            prev.map(user => 
              user.id === userId 
                ? { ...user, role: newRole } 
                : user
            )
          );
        }
      } else {
        throw new Error(data.error || 'Failed to update user role');
      }
    } catch (err) {
      console.error('Failed to update user role:', err);
      setError(err instanceof Error ? err.message : 'Failed to update user role. Please try again.');
      
      // Clear error after 5 seconds
      setTimeout(() => {
        setError(null);
      }, 5000);
    }
  };
  
  const handleSendEmail = async (email: string) => {
    // In a real app, this would open an email compose modal or integrate with an email service
    window.open(`mailto:${email}`, '_blank');
  };
  
  // Reset to page 1 when search query or role filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);
  
  // Filtering is now handled by the API
  
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'destructive';
      case 'STAFF': return 'warning';
      case 'EVENT_OWNER': return 'default';
      case 'PUBLIC': return 'secondary';
      default: return 'secondary';
    }
  };
  
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN': return <ShieldAlert className="h-4 w-4 mr-2" />;
      case 'STAFF': return <Shield className="h-4 w-4 mr-2" />;
      case 'EVENT_OWNER': return <UserCog className="h-4 w-4 mr-2" />;
      case 'PUBLIC': return <Mail className="h-4 w-4 mr-2" />;
      default: return null;
    }
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Users Management</h1>
        <p className="text-muted-foreground">
          Manage users and their roles
        </p>
      </div>
      
      {error ? (
        <div className="bg-red-50 text-red-500 px-4 py-3 rounded-md">
          {error}
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="md:w-auto">
                  <Filter className="mr-2 h-4 w-4" />
                  {roleFilter || 'All Roles'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setRoleFilter(null)}>
                  All Roles
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setRoleFilter('ADMIN')}>
                  Admin
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setRoleFilter('STAFF')}>
                  Staff
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setRoleFilter('EVENT_OWNER')}>
                  Event Owner
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setRoleFilter('PUBLIC')}>
                  Public
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>User List</CardTitle>
              <CardDescription>
                {users.length} users found
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Name</th>
                      <th className="text-left py-3 px-4">Email</th>
                      <th className="text-left py-3 px-4">Role</th>
                      <th className="text-left py-3 px-4">Events</th>
                      <th className="text-left py-3 px-4">Joined</th>
                      <th className="text-left py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <span>{user.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">{user.email}</td>
                        <td className="py-3 px-4">
                          <Badge variant={getRoleBadgeVariant(user.role)}>
                            {user.role}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">{user._count.events}</td>
                        <td className="py-3 px-4">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleSendEmail(user.email)}
                            >
                              <Mail className="h-4 w-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuItem 
                                  onClick={() => handleUpdateRole(user.id, 'ADMIN')}
                                  disabled={user.role === 'ADMIN'}
                                >
                                  {getRoleIcon('ADMIN')}
                                  Make Admin
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleUpdateRole(user.id, 'STAFF')}
                                  disabled={user.role === 'STAFF'}
                                >
                                  {getRoleIcon('STAFF')}
                                  Make Staff
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleUpdateRole(user.id, 'EVENT_OWNER')}
                                  disabled={user.role === 'EVENT_OWNER'}
                                >
                                  {getRoleIcon('EVENT_OWNER')}
                                  Make Event Owner
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleUpdateRole(user.id, 'PUBLIC')}
                                  disabled={user.role === 'PUBLIC'}
                                >
                                  {getRoleIcon('PUBLIC')}
                                  Make Public User
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col items-center">
              <div className="text-sm text-muted-foreground mb-4">
                Showing {users.length} users
              </div>
              <Pagination 
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </CardFooter>
          </Card>
        </>
      )}
    </div>
  );
}
