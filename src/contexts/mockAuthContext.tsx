"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Role = 'owner' | 'admin' | 'lecturer' | 'student';

interface User {
  name: string;
  email: string;
  role: Role;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  // In a real app, you'd have login/logout functions here
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// !!MOCK IMPLEMENTATION!!
// In a real application, this would fetch user data from an API
const getMockUser = (): Promise<User> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        name: 'Mock Admin User',
        email: 'admin@university.edu',
        role: 'admin', // <-- CHANGE THIS to 'owner', 'lecturer', or 'student' to test other views
      });
    }, 500); // Simulate network delay
  });
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const mockUser = await getMockUser();
        setUser(mockUser);
      } catch (error) {
        console.error("Failed to fetch mock user", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const value = { user, loading };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
