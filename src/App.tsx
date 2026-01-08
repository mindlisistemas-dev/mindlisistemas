import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { DashboardAluno } from './pages/dashboards/DashboardAluno';
import { DashboardAdmin } from './pages/dashboards/DashboardAdmin';
import { DashboardProfessor } from './pages/dashboards/DashboardProfessor';
import { DashboardPedagogo } from './pages/dashboards/DashboardPedagogo';
import { DashboardGestor } from './pages/dashboards/DashboardGestor';
import { Exercicios } from './pages/Exercicios';
import { Mensagens } from './pages/Mensagens';
import { ConteudoForm } from './pages/ConteudoForm';
import { ExercicioForm } from './pages/ExercicioForm';
import { ExerciciosGerenciar } from './pages/ExerciciosGerenciar';
import { AvaliacaoForm } from './pages/AvaliacaoForm';
import { AvaliacoesGerenciar } from './pages/AvaliacoesGerenciar';
import { RealizarAvaliacao } from './pages/RealizarAvaliacao';
import { Gamificacao } from './pages/Gamificacao';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return user ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/aluno"
        element={
          <PrivateRoute>
            <DashboardAluno />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/admin"
        element={
          <PrivateRoute>
            <DashboardAdmin />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/professor"
        element={
          <PrivateRoute>
            <DashboardProfessor />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/pedagogo"
        element={
          <PrivateRoute>
            <DashboardPedagogo />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/gestor"
        element={
          <PrivateRoute>
            <DashboardGestor />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/pais"
        element={
          <PrivateRoute>
            <DashboardAluno />
          </PrivateRoute>
        }
      />
      <Route
        path="/exercicios"
        element={
          <PrivateRoute>
            <Exercicios />
          </PrivateRoute>
        }
      />
      <Route
        path="/mensagens"
        element={
          <PrivateRoute>
            <Mensagens />
          </PrivateRoute>
        }
      />
      <Route
        path="/conteudo/novo"
        element={
          <PrivateRoute>
            <ConteudoForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/conteudo/editar/:id"
        element={
          <PrivateRoute>
            <ConteudoForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/exercicios/gerenciar"
        element={
          <PrivateRoute>
            <ExerciciosGerenciar />
          </PrivateRoute>
        }
      />
      <Route
        path="/exercicio/novo"
        element={
          <PrivateRoute>
            <ExercicioForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/exercicio/editar/:id"
        element={
          <PrivateRoute>
            <ExercicioForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/avaliacoes"
        element={
          <PrivateRoute>
            <AvaliacoesGerenciar />
          </PrivateRoute>
        }
      />
      <Route
        path="/avaliacao/nova"
        element={
          <PrivateRoute>
            <AvaliacaoForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/avaliacao/editar/:id"
        element={
          <PrivateRoute>
            <AvaliacaoForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/avaliacao/:id/realizar"
        element={
          <PrivateRoute>
            <RealizarAvaliacao />
          </PrivateRoute>
        }
      />
      <Route
        path="/gamificacao"
        element={
          <PrivateRoute>
            <Gamificacao />
          </PrivateRoute>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
