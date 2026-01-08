import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Brain,
  Home,
  BookOpen,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  GraduationCap,
  FileText,
  DollarSign,
  School,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Notificacoes } from './Notificacoes';
import { Badge } from './ui';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, perfis, perfilAtual, selecionarPerfil, signOut } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const [perfilMenuAberto, setPerfilMenuAberto] = useState(false);

  const menuItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/exercicios', icon: BookOpen, label: 'Exercícios' },
    { path: '/exercicios/gerenciar', icon: FileText, label: 'Gerenciar Exercícios', perfis: ['admin_master', 'gestor', 'professor'] },
    { path: '/avaliacoes', icon: GraduationCap, label: 'Avaliações', perfis: ['admin_master', 'gestor', 'professor'] },
    { path: '/turmas', icon: School, label: 'Turmas', perfis: ['admin_master', 'gestor', 'diretor'] },
    { path: '/usuarios', icon: Users, label: 'Usuários', perfis: ['admin_master', 'gestor', 'diretor'] },
    { path: '/biblioteca', icon: FileText, label: 'Biblioteca', perfis: ['admin_master', 'gestor', 'professor'] },
    { path: '/mensagens', icon: MessageSquare, label: 'Mensagens' },
    { path: '/configuracoes', icon: Settings, label: 'Configurações' },
  ];

  function temPermissao(item: typeof menuItems[0]) {
    if (!item.perfis) return true;
    if (!perfilAtual) return false;
    return item.perfis.includes((perfilAtual.perfil as any)?.tipo);
  }

  function getPerfilIcon(tipo: string) {
    switch (tipo) {
      case 'admin_master':
        return Brain;
      case 'gestor':
      case 'diretor':
        return School;
      case 'professor':
        return GraduationCap;
      case 'pedagogo':
        return FileText;
      case 'aluno':
        return BookOpen;
      default:
        return Users;
    }
  }

  function getPerfilLabel(tipo: string) {
    const labels: Record<string, string> = {
      admin_master: 'Admin Master',
      gestor: 'Gestor Escolar',
      diretor: 'Diretor',
      professor: 'Professor',
      pedagogo: 'Pedagogo',
      aluno: 'Aluno',
      pais: 'Pais/Responsável',
    };
    return labels[tipo] || tipo;
  }

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  function handlePerfilChange(perfilId: string) {
    selecionarPerfil(perfilId);
    setPerfilMenuAberto(false);
    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <nav className="bg-white border-b-2 border-slate-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
                <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl p-2">
                  <Brain className="w-7 h-7 text-white" strokeWidth={1.5} />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent hidden sm:block">
                  MINDLI
                </span>
              </div>

              <div className="hidden lg:flex items-center gap-2">
                {menuItems.filter(temPermissao).map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                        isActive
                          ? 'bg-blue-50 text-blue-600 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Notificacoes />

              <div className="relative">
                <button
                  onClick={() => setPerfilMenuAberto(!perfilMenuAberto)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="hidden sm:block text-right">
                    <div className="text-sm font-semibold text-slate-900">
                      {usuario?.nome_completo.split(' ')[0]}
                    </div>
                    {perfilAtual && (
                      <div className="text-xs text-slate-600">
                        {getPerfilLabel((perfilAtual.perfil as any)?.tipo)}
                      </div>
                    )}
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                    {usuario?.nome_completo.charAt(0)}
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-600 hidden sm:block" />
                </button>

                {perfilMenuAberto && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setPerfilMenuAberto(false)}
                    />

                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border-2 border-slate-100 z-50">
                      <div className="p-4 border-b-2 border-slate-100">
                        <div className="font-semibold text-slate-900 mb-1">
                          {usuario?.nome_completo}
                        </div>
                        <div className="text-sm text-slate-600">{usuario?.email}</div>
                      </div>

                      {perfis.length > 1 && (
                        <div className="p-2 border-b-2 border-slate-100">
                          <div className="text-xs font-semibold text-slate-500 px-3 py-2">
                            MUDAR PERFIL
                          </div>
                          {perfis.map((perfil) => {
                            const Icon = getPerfilIcon((perfil.perfil as any)?.tipo);
                            const isAtual = perfil.id === perfilAtual?.id;

                            return (
                              <button
                                key={perfil.id}
                                onClick={() => handlePerfilChange(perfil.id)}
                                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                                  isAtual
                                    ? 'bg-blue-50 text-blue-600'
                                    : 'hover:bg-slate-50 text-slate-700'
                                }`}
                              >
                                <Icon className="w-5 h-5" />
                                <span className="text-sm flex-1 text-left">
                                  {getPerfilLabel((perfil.perfil as any)?.tipo)}
                                </span>
                                {isAtual && (
                                  <Badge variant="primary" size="sm">
                                    Atual
                                  </Badge>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="p-2">
                        <button
                          onClick={() => navigate('/configuracoes')}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 transition-colors"
                        >
                          <Settings className="w-5 h-5" />
                          <span className="text-sm">Configurações</span>
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                        >
                          <LogOut className="w-5 h-5" />
                          <span className="text-sm">Sair</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button
                onClick={() => setMenuAberto(!menuAberto)}
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                {menuAberto ? (
                  <X className="w-6 h-6 text-slate-700" />
                ) : (
                  <Menu className="w-6 h-6 text-slate-700" />
                )}
              </button>
            </div>
          </div>
        </div>

        {menuAberto && (
          <div className="lg:hidden border-t-2 border-slate-100 p-4 space-y-2">
            {menuItems.filter(temPermissao).map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setMenuAberto(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </nav>

      <main>{children}</main>
    </div>
  );
}
