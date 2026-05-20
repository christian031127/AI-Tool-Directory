import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

interface User {
  id: string;
  username: string;
  email: string;
}

interface AuthResponse {
  success: boolean;
  msg?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (username: string, email: string, password: string) => Promise<AuthResponse>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  updateProfile: (username: string, email: string) => Promise<AuthResponse>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (savedUser && token) {
      setUser(JSON.parse(savedUser));

      axios.defaults.headers.common['x-auth-token'] = token;
    }
    setIsLoading(false);
  }, []);

  // Login 
  const login = async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      const { token, user: userData } = response.data;

      // Persist data in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));

      axios.defaults.headers.common['x-auth-token'] = token;

      setUser(userData);
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        msg: err.response?.data?.msg || 'Login failed'
      };
    }
  };

  // Register 
  const register = async (username: string, email: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await axios.post(`${API_URL}/register`, { username, email, password });
      const { token, user: userData } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));

      axios.defaults.headers.common['x-auth-token'] = token;

      setUser(userData);
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        msg: err.response?.data?.msg || 'Registration failed'
      };
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['x-auth-token'];
    setUser(null);
  };

  const updateProfile = async (username: string, email: string): Promise<AuthResponse> => {
    try {
      const response = await axios.put(`${API_URL}/update`, { username, email });
      const updatedUser = response.data;

      // Update state and local storage
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        msg: err.response?.data?.msg || 'Update failed'
      };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isAuthenticated: !!user,
      isLoading,
      updateProfile
    }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}