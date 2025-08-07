// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

// Reemplaza estos valores con tu Project URL y tu clave anon de Supabase
// Puedes obtenerlos de tu panel de control de Supabase -> Project Settings -> API
const supabaseUrl ='https://rimecbsexvnxtawwevhk.supabase.co'; // Ejemplo: 'https://abcdefghijk.supabase.co'
const supabaseAnonKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJpbWVjYnNleHZueHRhd3dldmhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ0NDY4NjYsImV4cCI6MjA3MDAyMjg2Nn0.4Gxelli8XYZ8NXaJAZKzajJ0-UKCEIkl9Iltg8P10Jc'; // Ejemplo: 'eyJ...tu_clave_anon_larga...xyz'
// Crea el cliente de Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Función para inicializar la base de datos (si la usas en App.tsx)
// En este contexto, simplemente asegura que el cliente esté creado.
export const initializeDatabase = async () => {
  console.log('Database initialized successfully');
  // No hay necesidad de lógica adicional aquí si el cliente ya está exportado.
  // Podrías añadir lógica de migración o verificación si fuera necesario.
};