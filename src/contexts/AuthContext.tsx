import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Usuario, UsuarioPerfil, TipoPerfil } from '../types/database';

interface AuthContextType {
  user: User | null;
  usuario: Usuario | null;
  perfis: UsuarioPerfil[];
  perfilAtual: UsuarioPerfil | null;
  perfil: UsuarioPerfil | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string, userData: Partial<Usuario>) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  selecionarPerfil: (perfilId: string) => void;
  temPermissao: (modulo: string, acao: string) => Promise<boolean>;
  isPerfil: (tipo: TipoPerfil) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [perfis, setPerfis] = useState<UsuarioPerfil[]>([]);
  const [perfilAtual, setPerfilAtual] = useState<UsuarioPerfil | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        carregarUsuario(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        carregarUsuario(session.user.id);
      } else {
        setUsuario(null);
        setPerfis([]);
        setPerfilAtual(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function carregarUsuario(userId: string) {
    try {
      const { data: usuarioData, error: usuarioError } = await supabase
        .from('usuarios')
        .select(`
          *,
          escola:escolas(*)
        `)
        .eq('id', userId)
        .maybeSingle();

      if (usuarioError) throw usuarioError;
      setUsuario(usuarioData as Usuario);

      // Sistema simplificado: 1 usuário = 1 perfil
      if (usuarioData && usuarioData.perfil_id) {
        const { data: perfilData } = await supabase
          .from('perfis')
          .select('*')
          .eq('id', usuarioData.perfil_id)
          .maybeSingle();

        if (perfilData) {
          const perfilSimulado = {
            id: `${userId}-${perfilData.id}`,
            usuario_id: userId,
            perfil_id: perfilData.id,
            perfil: perfilData,
            ativo: true
          } as UsuarioPerfil;
          setPerfis([perfilSimulado]);
          setPerfilAtual(perfilSimulado);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
    } finally {
      setLoading(false);
    }
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  }

  async function signUp(email: string, password: string, userData: Partial<Usuario>) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
      },
    });

    if (!error && data.user) {
      await supabase.from('usuarios').insert({
        id: data.user.id,
        email,
        ...userData,
      });
    }

    return { error };
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUsuario(null);
    setPerfis([]);
    setPerfilAtual(null);
    localStorage.removeItem('perfilAtualId');
  }

  function selecionarPerfil(perfilId: string) {
    const perfil = perfis.find(p => p.id === perfilId);
    if (perfil) {
      setPerfilAtual(perfil);
      localStorage.setItem('perfilAtualId', perfilId);
    }
  }

  async function temPermissao(modulo: string, acao: string): Promise<boolean> {
    if (!user) return false;

    try {
      const { data, error } = await supabase.rpc('has_permission', {
        user_id: user.id,
        module_name: modulo,
        action_name: acao,
      });

      if (error) throw error;
      return data || false;
    } catch (error) {
      console.error('Erro ao verificar permissão:', error);
      return false;
    }
  }

  function isPerfil(tipo: TipoPerfil): boolean {
    if (!perfilAtual) return false;
    return (perfilAtual.perfil as any)?.tipo === tipo;
  }

  const value = {
    user,
    usuario,
    perfis,
    perfilAtual,
    perfil: perfilAtual,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    selecionarPerfil,
    temPermissao,
    isPerfil,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
