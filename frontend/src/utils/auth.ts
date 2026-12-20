import api from './api';
import { User, UserRole } from '../types';
import { FirebaseError } from 'firebase/app';

export const login = async (idToken: string, role: UserRole): Promise<{ 
  token: string; 
  user: User 
}> => {
  try {
    console.log('Starting login process...');
    console.log('Role:', role);

    if (!idToken || !role) {
      console.error('Missing token or role:', { idToken: !!idToken, role });
      throw new Error('Token and role are required');
    }

    console.log('Sending login request to backend...');
    const response = await api.post('/auth/login', { 
      token: idToken,
      role 
    });

    console.log('Backend response:', response.data);

    if (!response.data?.token || !response.data?.user) {
      console.error('Invalid response format:', response.data);
      throw new Error('Invalid response format');
    }

    // Store the token and user data
    console.log('Storing token and user data...');
    localStorage.setItem('token', response.data.token);
    localStorage.removeItem('refreshToken');
    localStorage.setItem('userData', JSON.stringify(response.data.user));

    console.log('Login successful');
    return response.data;
  } catch (error) {
    console.error('Login error:', error);
    if (error instanceof FirebaseError) {
      throw error;
    }
    if (error.response) {
      console.error('Backend error:', {
        status: error.response.status,
        data: error.response.data
      });
      throw new Error(error.response.data.message || 'Authentication failed');
    }
    throw new Error('Authentication failed');
  }
};

export const logout = () => {
  console.log('Logging out...');
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userData');
  window.location.href = '/';
};

export const getCurrentUser = async (): Promise<User> => {
  try {
    console.log('Fetching current user...');
    const response = await api.get('/auth/me');
    console.log('Current user:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching current user:', error);
    throw error;
  }
};

export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem('token');
  console.log('Checking authentication:', !!token);
  return !!token;
};