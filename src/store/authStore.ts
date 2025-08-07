// src/store/authStore.ts
import { create } from 'zustand';
import { supabase } from '../lib/supabase'; // Asegúrate de que esta ruta sea correcta

// Definir la interfaz AuthUser directamente aquí
interface AuthUser {
  id: string;
  email: string | null;
  first_name?: string;
  last_name?: string;
}

// Definir la interfaz AuthState directamente aquí
interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string) => Promise<any>; // Para login con OTP (si lo usas)
  signIn: (email: string, password: string) => Promise<any>; // Para login con email/password
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<any>; // Para registro
  logout: () => Promise<void>;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  signIn: async (email, password) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });
      if (error) throw error;
      set({ user: data.user as AuthUser, loading: false });
      return { success: true, user: data.user };
    } catch (error: any) {
      set({ loading: false });
      console.error('Login error:', error);
      throw new Error(error.message || 'Login failed');
    }
  },

  signUp: async (email, password, firstName, lastName) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
        },
      });
      if (error) throw error;
      set({ user: data.user as AuthUser, loading: false });
      return { success: true, user: data.user };
    } catch (error: any) {
      set({ loading: false });
      console.error('Registration error:', error);
      throw new Error(error.message || 'Registration failed');
    }
  },

  logout: async () => {
    set({ loading: true });
    await supabase.auth.signOut();
    set({ user: null, loading: false });
  },

  checkAuth: () => {
    // Este listener de Supabase se encarga de actualizar el estado del usuario
    // cada vez que el estado de autenticación cambia (login, logout, etc.).
    // Esto evita que tengamos que llamar a checkAuth en cada renderizado.
    supabase.auth.onAuthStateChange((event, session) => {
      set({ loading: false });
      if (session) {
        set({ user: session.user as AuthUser });
      } else {
        set({ user: null });
      }
    });
  },

  login: async (email) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signInWithOtp({
        email: email,
      });
      if (error) throw error;
      set({ loading: false });
      return { success: true, data };
    } catch (error: any) {
      set({ loading: false });
      console.error('Login OTP error:', error);
      throw new Error(error.message || 'Login failed via OTP');
    }
  },
}));
