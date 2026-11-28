import { createContext, useEffect, useState } from 'react';
import { supabase, supabaseConfigError } from '../lib/supabase.js';

export const AuthContext = createContext({
  user: null,
  session: null,
  loading: true,
  configError: '',
  login: async () => {},
  register: async () => {},
  logout: async () => {},
});

function formatAuthError(error) {
  const message = error?.message || '';
  if (message.includes('Invalid login credentials')) {
    return 'Correo o contraseña incorrectos.';
  }
  if (message.includes('Email not confirmed')) {
    return 'Debes confirmar tu correo antes de iniciar sesión.';
  }
  if (message.includes('User already registered')) {
    return 'Ya existe una cuenta registrada con este correo.';
  }
  if (message.includes('Password should be at least')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  return message || 'No se pudo completar la operación de autenticación.';
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(!supabaseConfigError);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setLoading(false);
    }).catch(() => {
      if (active) setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function login(email, password) {
    if (!supabase) throw new Error(supabaseConfigError);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(formatAuthError(error));
    return data;
  }

  async function register(email, password) {
    if (!supabase) throw new Error(supabaseConfigError);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(formatAuthError(error));
    return data;
  }

  async function logout() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(formatAuthError(error));
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        loading,
        configError: supabaseConfigError,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
