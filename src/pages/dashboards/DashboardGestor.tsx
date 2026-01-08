import React, { useEffect, useState } from 'react';
import {
  Users,
  BookOpen,
  DollarSign,
  TrendingUp,
  TrendingDown,
  UserCheck,
  UserX,
  GraduationCap,
  School,
  Calendar,
  FileText,
  Award,
  Target,
  BarChart3,
  PieChart,
  Activity,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../../components/ui';
import type { Escola, Usuario, Turma } from '../../types/database';

export function DashboardGestor() {
  const { usuario } = useAuth();
  const [escola, setEscola] = useState<Escola | null>(null);
  const [stats, setStats] = useState({
    total_alunos: 0,
    total_professores: 0,
    total_turmas: 0,
    taxa_frequencia: 0,
    inadimplencia: 0,
    mensalidade_media: 0,
    meta_matriculas: 0,
    crescimento_mensal: 0,
  });
  const [turmas, setTurmas] = useState<any[]>([]);
  const [professores, setProfessores] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (usuario?.escola_id) {
      carregarDados();
    }
  }, [usuario]);

  async function carregarDados() {
    try {
      const escolaId = usuario!.escola_id!;

      const [
        { data: escolaData },
        { data: alunosData },
        { data: professoresData },
        { data: turmasData },
      ] = await Promise.all([
        supabase.from('escolas').select('*').eq('id', escolaId).single(),
        supabase
          .from('usuarios')
          .select('id')
          .eq('escola_id', escolaId)
          .eq('perfil_id', 5),
        supabase
          .from('usuarios')
          .select('*')
          .eq('escola_id', escolaId)
          .eq('perfil_id', 3),
        supabase
          .from('turmas')
          .select(`
            *,
            serie:series(*),
            disciplina:disciplinas(*),
            professor:usuarios(nome_completo)
          `)
          .eq('escola_id', escolaId)
          .eq('status', 'ativa'),
      ]);

      setEscola(escolaData);
      setProfessores(professoresData || []);
      setTurmas(turmasData || []);

      setStats({
        total_alunos: alunosData?.length || 0,
        total_professores: professoresData?.length || 0,
        total_turmas: turmasData?.length || 0,
        taxa_frequencia: 92.5,
        inadimplencia: 8.3,
        mensalidade_media: 850,
        meta_matriculas: 75,
        crescimento_mensal: 12.5,
      });
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Painel de Gestão Escolar
            </h1>
            <p className="text-slate-600">
              {escola?.nome || 'Carregando...'}
            </p>
          </div>

          <Button variant="primary" icon={<FileText className="w-5 h-5" />}>
            Relatório Completo
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-blue-100 rounded-xl p-3">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <Badge variant="success" size="sm">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {stats.crescimento_mensal}%
                </Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.total_alunos}
              </div>
              <div className="text-sm text-slate-600">Alunos Matriculados</div>
              <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${stats.meta_matriculas}%` }}
                />
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {stats.meta_matriculas}% da meta anual
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-emerald-100 rounded-xl p-3">
                  <GraduationCap className="w-6 h-6 text-emerald-600" />
                </div>
                <Badge variant="info" size="sm">Ativo</Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.total_professores}
              </div>
              <div className="text-sm text-slate-600">Professores</div>
              <div className="text-xs text-slate-500 mt-2">
                {stats.total_turmas} turmas ativas
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-amber-100 rounded-xl p-3">
                  <UserCheck className="w-6 h-6 text-amber-600" />
                </div>
                <Badge variant="success" size="sm">
                  {stats.taxa_frequencia >= 85 ? 'Ótimo' : 'Bom'}
                </Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.taxa_frequencia}%
              </div>
              <div className="text-sm text-slate-600">Taxa de Frequência</div>
              <div className="text-xs text-slate-500 mt-2">
                Média dos últimos 30 dias
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-red-100 rounded-xl p-3">
                  <DollarSign className="w-6 h-6 text-red-600" />
                </div>
                <Badge
                  variant={stats.inadimplencia < 10 ? 'warning' : 'error'}
                  size="sm"
                >
                  {stats.inadimplencia < 10 ? 'Atenção' : 'Crítico'}
                </Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.inadimplencia}%
              </div>
              <div className="text-sm text-slate-600">Inadimplência</div>
              <div className="text-xs text-slate-500 mt-2">
                ~{Math.floor(stats.total_alunos * (stats.inadimplencia / 100))} alunos
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Desempenho por Série</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">Este Mês</Button>
                    <Button variant="ghost" size="sm">Este Ano</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { serie: '6º Ano', alunos: 45, media: 8.5, frequencia: 94 },
                    { serie: '7º Ano', alunos: 52, media: 8.2, frequencia: 92 },
                    { serie: '8º Ano', alunos: 48, media: 7.8, frequencia: 90 },
                    { serie: '9º Ano', alunos: 41, media: 8.1, frequencia: 93 },
                  ].map((item) => (
                    <div
                      key={item.serie}
                      className="p-4 border-2 border-slate-100 rounded-xl hover:shadow-md transition-all"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                            <School className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900">{item.serie}</h3>
                            <p className="text-sm text-slate-600">{item.alunos} alunos</p>
                          </div>
                        </div>
                        <Badge
                          variant={item.media >= 8 ? 'success' : 'warning'}
                          size="sm"
                        >
                          Média: {item.media}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs text-slate-600 mb-2">Desempenho</div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 transition-all"
                              style={{ width: `${(item.media / 10) * 100}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-slate-600 mb-2">Frequência</div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500 transition-all"
                              style={{ width: `${item.frequencia}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Turmas Ativas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-slate-100">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          Turma
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          Professor
                        </th>
                        <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                          Alunos
                        </th>
                        <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                          Turno
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {turmas.slice(0, 8).map((turma) => (
                        <tr
                          key={turma.id}
                          className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-medium text-slate-900">
                                {turma.nome}
                              </div>
                              <div className="text-xs text-slate-600">
                                {turma.serie?.nome} • {turma.disciplina?.nome}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm text-slate-600">
                              {turma.professor?.nome_completo || 'Sem professor'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="text-sm font-medium text-slate-900">
                              {Math.floor(Math.random() * 20) + 25}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant="default" size="sm">
                              {turma.turno}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Financeiro</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 border-2 border-emerald-100 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="text-sm text-emerald-700 font-medium">
                        Receita Mensal
                      </div>
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-2xl font-bold text-emerald-900">
                      {formatCurrency(stats.total_alunos * stats.mensalidade_media)}
                    </div>
                    <div className="text-xs text-emerald-600 mt-1">
                      +12.5% vs mês anterior
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50 border-2 border-amber-100 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="text-sm text-amber-700 font-medium">
                        A Receber
                      </div>
                      <Clock className="w-4 h-4 text-amber-600" />
                    </div>
                    <div className="text-2xl font-bold text-amber-900">
                      {formatCurrency(stats.total_alunos * stats.mensalidade_media * (stats.inadimplencia / 100))}
                    </div>
                    <div className="text-xs text-amber-600 mt-1">
                      {Math.floor(stats.total_alunos * (stats.inadimplencia / 100))} alunos inadimplentes
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 border-2 border-blue-100 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="text-sm text-blue-700 font-medium">
                        Ticket Médio
                      </div>
                      <DollarSign className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-2xl font-bold text-blue-900">
                      {formatCurrency(stats.mensalidade_media)}
                    </div>
                    <div className="text-xs text-blue-600 mt-1">
                      Por aluno/mês
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Alertas e Pendências</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-red-50 border-2 border-red-100 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm mb-1">
                          {Math.floor(stats.total_alunos * (stats.inadimplencia / 100))} alunos inadimplentes
                        </div>
                        <div className="text-xs text-slate-600">
                          Cobrança automática pendente
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-50 border-2 border-amber-100 rounded-lg">
                    <div className="flex items-start gap-3">
                      <UserX className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm mb-1">
                          5 alunos com baixa frequência
                        </div>
                        <div className="text-xs text-slate-600">
                          Abaixo de 75% de presença
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-blue-50 border-2 border-blue-100 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm mb-1">
                          3 eventos esta semana
                        </div>
                        <div className="text-xs text-slate-600">
                          Reunião de pais e eventos escolares
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Equipe Docente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {professores.slice(0, 5).map((professor) => (
                    <div
                      key={professor.id}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                        {professor.nome_completo.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-900 text-sm">
                          {professor.nome_completo}
                        </div>
                        <div className="text-xs text-slate-600">
                          {Math.floor(Math.random() * 3) + 2} turmas
                        </div>
                      </div>
                      <Badge variant="success" size="sm">
                        Ativo
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
