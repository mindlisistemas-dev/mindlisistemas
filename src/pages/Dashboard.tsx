import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export function Dashboard() {
  const { perfilAtual, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && perfilAtual) {
      const perfil = (perfilAtual.perfil as any)?.tipo;

      switch (perfil) {
        case 'admin_master':
          navigate('/dashboard/admin');
          break;
        case 'gestor_escolar':
        case 'diretor':
          navigate('/dashboard/gestor');
          break;
        case 'professor':
          navigate('/dashboard/professor');
          break;
        case 'pedagogo':
          navigate('/dashboard/pedagogo');
          break;
        case 'aluno':
          navigate('/dashboard/aluno');
          break;
        case 'pais':
          navigate('/dashboard/pais');
          break;
        default:
          navigate('/login');
      }
    }
  }, [perfilAtual, loading, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
        <p className="text-slate-600">Carregando dashboard...</p>
      </div>
    </div>
  );
}
