import { create } from 'zustand';
import { AuthState, User, UserRole } from '@/types';
import { login as apiLogin, getCurrentUser, logout } from '@/utils/auth';
import { FirebaseError } from 'firebase/app';

interface AuthStore extends AuthState {
  login: (idToken: string, role: UserRole) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (idToken: string, role: UserRole) => {
    set({ isLoading: true, error: null });
    try {
      const { user } = await apiLogin(idToken, role);
      set({ 
        user, 
        isAuthenticated: true, 
        isLoading: false,
        error: null
      });
    } catch (error) {
      console.error('Login error:', error);
      set({ 
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof FirebaseError ? error.message : 'Authentication failed'
      });
      throw error;
    }
  },

  logout: () => {
    logout();
    set({ 
      user: null, 
      isAuthenticated: false, 
      isLoading: false,
      error: null
    });
  },

  checkAuth: async () => {
    set({ isLoading: true, error: null });
    try {
      const user = await getCurrentUser();
      set({ 
        user, 
        isAuthenticated: true, 
        isLoading: false,
        error: null
      });
    } catch (error) {
      set({ 
        user: null, 
        isAuthenticated: false, 
        isLoading: false,
        error: null
      });
    }
  },

  setUser: (user) => {
    set({ 
      user, 
      isAuthenticated: !!user,
      error: null
    });
  }
}));

export default useAuthStore;