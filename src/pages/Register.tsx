import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Mail, Lock, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input, Card } from '../components/ui';

export function Register() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [formData, setFormData] = useState({
    nome_completo: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  function validateForm() {
    if (formData.password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem');
      return false;
    }

    if (!formData.nome_completo.trim()) {
      setError('Por favor, informe seu nome completo');
      return false;
    }

    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const { error } = await signUp(
        formData.email,
        formData.password,
        {
          nome_completo: formData.nome_completo,
          status: 'ativo',
        }
      );

      if (error) {
        if (error.message.includes('already registered')) {
          setError('Este email já está cadastrado. Faça login.');
        } else {
          setError('Erro ao criar conta. Tente novamente.');
        }
      } else {
        setSuccess(true);
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (err) {
      setError('Erro ao criar conta. Tente novamente.');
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
                  Crie sua conta e tenha acesso completo à plataforma educacional mais inovadora do Brasil.
                  Sistema com IA adaptativa, gamificação e conteúdo interativo alinhado à BNCC.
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
                  <div className="text-3xl font-bold text-orange-600 mb-1">Multi</div>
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
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Criar Conta</h2>
            <p className="text-slate-600">Preencha os dados abaixo para começar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-lg p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-emerald-600 font-medium">Conta criada com sucesso!</p>
                  <p className="text-sm text-emerald-600">Redirecionando para o dashboard...</p>
                </div>
              </div>
            )}

            <Input
              type="text"
              label="Nome Completo"
              placeholder="João Silva"
              value={formData.nome_completo}
              onChange={(e) => setFormData({ ...formData, nome_completo: e.target.value })}
              icon={<User className="w-5 h-5" />}
              required
            />

            <Input
              type="email"
              label="Email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              icon={<Mail className="w-5 h-5" />}
              required
            />

            <Input
              type="password"
              label="Senha"
              placeholder="Mínimo 6 caracteres"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              icon={<Lock className="w-5 h-5" />}
              required
            />

            <Input
              type="password"
              label="Confirmar Senha"
              placeholder="Digite a senha novamente"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              icon={<Lock className="w-5 h-5" />}
              required
            />

            <div className="text-xs text-slate-500 leading-relaxed">
              Ao criar uma conta, você concorda com nossos{' '}
              <button type="button" className="text-blue-600 hover:text-blue-700 font-medium">
                Termos de Uso
              </button>{' '}
              e{' '}
              <button type="button" className="text-blue-600 hover:text-blue-700 font-medium">
                Política de Privacidade
              </button>
              .
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
              disabled={success}
            >
              Criar Conta
            </Button>

            <div className="text-center text-sm text-slate-600">
              Já tem uma conta?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Faça login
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
