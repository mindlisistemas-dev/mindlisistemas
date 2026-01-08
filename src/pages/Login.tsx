import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input, Card } from '../components/ui';

export function Login() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await signIn(email, password);
      if (error) {
        setError('Email ou senha inválidos');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Erro ao fazer login. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        <div className="hidden lg:block">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-3xl blur-3xl opacity-20"></div>
            <div className="relative">
              <div className="mb-8">
                <div className="inline-flex items-center gap-3 mb-6">
                  <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl p-4 shadow-xl">
                    <Brain className="w-12 h-12 text-white" strokeWidth={1.5} />
                  </div>
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                    MINDLI
                  </h1>
                </div>
                <p className="text-slate-600 text-xl mb-4">
                  Plataforma Educacional Digital
                </p>
                <p className="text-slate-500 leading-relaxed">
                  Transforme a educação com tecnologia de ponta. Sistema completo de gestão educacional
                  com IA adaptativa, gamificação e conteúdo interativo.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border-2 border-slate-100">
                  <div className="text-3xl font-bold text-blue-600 mb-1">IA</div>
                  <div className="text-sm text-slate-600">Adaptativa</div>
                </div>
                <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border-2 border-slate-100">
                  <div className="text-3xl font-bold text-cyan-600 mb-1">100%</div>
                  <div className="text-sm text-slate-600">Digital</div>
                </div>
                <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border-2 border-slate-100">
                  <div className="text-3xl font-bold text-emerald-600 mb-1">BNCC</div>
                  <div className="text-sm text-slate-600">Alinhado</div>
                </div>
                <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border-2 border-slate-100">
                  <div className="text-3xl font-bold text-purple-600 mb-1">Multi</div>
                  <div className="text-sm text-slate-600">Perfil</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Card className="w-full max-w-md mx-auto" padding="lg">
          <div className="text-center mb-8 lg:hidden">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl p-3">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                MINDLI
              </h1>
            </div>
            <p className="text-slate-600">Plataforma Educacional Digital</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Bem-vindo de volta!</h2>
            <p className="text-slate-600">Entre com suas credenciais para acessar a plataforma</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Input
              type="email"
              label="Email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
              required
            />

            <Input
              type="password"
              label="Senha"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-5 h-5" />}
              required
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-600">Lembrar-me</span>
              </label>
              <button
                type="button"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Esqueceu a senha?
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
            >
              Entrar
            </Button>

            <div className="text-center text-sm text-slate-600">
              Não tem uma conta?{' '}
              <button
                type="button"
                onClick={() => navigate('/cadastro')}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Solicite acesso
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t-2 border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              © 2024 MINDLI. Todos os direitos reservados.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
