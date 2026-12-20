import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import api from '@/utils/api';
import { onAuthStateChanged } from 'firebase/auth';

interface User {
  _id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'admin' | 'police' | 'citizen';
  status: 'pending' | 'approved' | 'rejected';
  phone?: string;
  address?: string;
}

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (firebaseUser: any) => {
        try {
      const token = await firebaseUser.getIdToken(true);
          localStorage.setItem('token', token);
          localStorage.removeItem('refreshToken');

          const response = await api.get('/auth/me');
          setUser(response.data);
        } catch (error) {
          console.error('Erreur lors de la récupération des informations utilisateur:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
      localStorage.removeItem('userData');
      window.location.href = '/';
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        await fetchUserData(firebaseUser);
      } else {
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userData');
      }
      setLoading(false);
    });

    const tokenRefreshInterval = setInterval(async () => {
      const currentUser = auth.currentUser;
      if (currentUser) {
        try {
          const token = await currentUser.getIdToken(true);
          localStorage.setItem('token', token);
          localStorage.removeItem('refreshToken');
          await fetchUserData(currentUser);
        } catch (error) {
          console.error('Erreur lors du rafraîchissement du token:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('userData');
          window.location.href = '/';
        }
      }
    }, 50 * 60 * 1000);

    return () => {
      unsubscribe();
      clearInterval(tokenRefreshInterval);
    };
  }, []);

  const updateProfile = async (data: Partial<User>) => {
    try {
      const response = await api.put('/auth/profile', data);
      setUser(response.data);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
      throw error;
    }
  };

  return { user, loading, updateProfile };
}; 