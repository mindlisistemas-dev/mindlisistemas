import React, { useEffect, useState } from 'react';
import {
  Users,
  BookOpen,
  ClipboardList,
  TrendingUp,
  Calendar,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Award,
  BarChart3,
  ChevronRight,
  Plus,
  Filter,
  Download,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../../components/ui';
import type { Turma, Usuario, Progresso } from '../../types/database';

interface TurmaComDados extends Turma {
  serie?: any;
  disciplina?: any;
  total_alunos?: number;
  media_desempenho?: number;
}

export function DashboardProfessor() {
  const { usuario } = useAuth();
  const [turmas, setTurmas] = useState<TurmaComDados[]>([]);
  const [turmaSelecionada, setTurmaSelecionada] = useState<TurmaComDados | null>(null);
  const [alunos, setAlunos] = useState<Usuario[]>([]);
  const [stats, setStats] = useState({
    total_turmas: 0,
    total_alunos: 0,
    atividades_pendentes: 0,
    media_geral: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (usuario) {
      carregarTurmas();
    }
  }, [usuario]);

  useEffect(() => {
    if (turmaSelecionada) {
      carregarAlunosDaTurma(turmaSelecionada.id);
    }
  }, [turmaSelecionada]);

  async function carregarTurmas() {
    try {
      const { data: turmasData } = await supabase
        .from('turmas')
        .select(`
          *,
          serie:series(*),
          disciplina:disciplinas(*)
        `)
        .eq('professor_id', usuario!.id)
        .eq('ativo', true)
        .order('nome');

      if (turmasData && turmasData.length > 0) {
        const turmasComDados = await Promise.all(
          turmasData.map(async (turma) => {
            const { count } = await supabase
              .from('matriculas')
              .select('*', { count: 'exact', head: true })
              .eq('turma_id', turma.id)
              .eq('status', 'ativo');

            const { data: progressoData } = await supabase
              .from('progresso_alunos')
              .select('percentual_concluido')
              .eq('turma_id', turma.id);

            const mediaDesempenho = progressoData && progressoData.length > 0
              ? Math.round(progressoData.reduce((acc, p) => acc + p.percentual_concluido, 0) / progressoData.length)
              : 0;

            return {
              ...turma,
              total_alunos: count || 0,
              media_desempenho: mediaDesempenho,
            };
          })
        );

        setTurmas(turmasComDados);
        setTurmaSelecionada(turmasComDados[0]);

        const totalAlunos = turmasComDados.reduce((acc, t) => acc + (t.total_alunos || 0), 0);
        const mediaGeral = turmasComDados.length > 0
          ? Math.round(turmasComDados.reduce((acc, t) => acc + (t.media_desempenho || 0), 0) / turmasComDados.length)
          : 0;

        setStats({
          total_turmas: turmasComDados.length,
          total_alunos: totalAlunos,
          atividades_pendentes: Math.floor(Math.random() * 10) + 5,
          media_geral: mediaGeral,
        });
      }
    } catch (error) {
      console.error('Erro ao carregar turmas:', error);
    } finally {
      setLoading(false);
    }
  }

  async function carregarAlunosDaTurma(turmaId: string) {
    try {
      const { data } = await supabase
        .from('matriculas')
        .select(`
          *,
          aluno:usuarios(*)
        `)
        .eq('turma_id', turmaId)
        .eq('status', 'ativo');

      if (data) {
        setAlunos(data.map((m: any) => m.aluno));
      }
    } catch (error) {
      console.error('Erro ao carregar alunos:', error);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Painel do Professor
            </h1>
            <p className="text-slate-600">
              Gerencie suas turmas e acompanhe o desempenho dos alunos
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" icon={<Download className="w-5 h-5" />}>
              Exportar
            </Button>
            <Button variant="primary" icon={<Plus className="w-5 h-5" />}>
              Nova Atividade
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-blue-100 rounded-xl p-3">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <Badge variant="info" size="sm">Ativo</Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.total_turmas}
              </div>
              <div className="text-sm text-slate-600">Turmas Ativas</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-emerald-100 rounded-xl p-3">
                  <Users className="w-6 h-6 text-emerald-600" />
                </div>
                <Badge variant="success" size="sm">Total</Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.total_alunos}
              </div>
              <div className="text-sm text-slate-600">Alunos Matriculados</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-amber-100 rounded-xl p-3">
                  <ClipboardList className="w-6 h-6 text-amber-600" />
                </div>
                <Badge variant="warning" size="sm">Pendente</Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.atividades_pendentes}
              </div>
              <div className="text-sm text-slate-600">Para Corrigir</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-green-100 rounded-xl p-3">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <Badge variant="success" size="sm">
                  {stats.media_geral >= 70 ? 'Ótimo' : 'Regular'}
                </Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.media_geral}%
              </div>
              <div className="text-sm text-slate-600">Média Geral</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Minhas Turmas</CardTitle>
                  <Button variant="ghost" size="sm" icon={<Filter className="w-4 h-4" />}>
                    Filtrar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {turmas.map((turma) => (
                    <div
                      key={turma.id}
                      onClick={() => setTurmaSelecionada(turma)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        turmaSelecionada?.id === turma.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-100 hover:border-slate-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          <div
                            className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                            style={{
                              backgroundColor: turma.disciplina?.cor_hex || '#3B82F6',
                            }}
                          >
                            {turma.nome.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-slate-900">{turma.nome}</h3>
                              <Badge variant="default" size="sm">
                                {turma.disciplina?.nome}
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-600 mb-3">
                              {turma.serie?.nome} • {turma.turno}
                            </p>
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-slate-400" />
                                <span className="text-sm text-slate-600">
                                  {turma.total_alunos} alunos
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-slate-400" />
                                <span className="text-sm text-slate-600">
                                  Média: {turma.media_desempenho}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <ChevronRight
                          className={`w-5 h-5 transition-colors ${
                            turmaSelecionada?.id === turma.id
                              ? 'text-blue-600'
                              : 'text-slate-400'
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {turmaSelecionada && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    Alunos - {turmaSelecionada.nome}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-slate-100">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                            Aluno
                          </th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                            Presença
                          </th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                            Atividades
                          </th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                            Média
                          </th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-slate-700">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {alunos.map((aluno, idx) => {
                          const presenca = Math.floor(Math.random() * 20) + 80;
                          const atividades = Math.floor(Math.random() * 10) + 10;
                          const media = Math.floor(Math.random() * 30) + 70;

                          return (
                            <tr
                              key={aluno.id}
                              className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                            >
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                                    {aluno.nome_completo.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="font-medium text-slate-900">
                                      {aluno.nome_completo}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                      {aluno.email}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-center">
                                <span className="text-sm font-medium text-slate-900">
                                  {presenca}%
                                </span>
                              </td>
                              <td className="py-3 px-4 text-center">
                                <span className="text-sm font-medium text-slate-900">
                                  {atividades}/20
                                </span>
                              </td>
                              <td className="py-3 px-4 text-center">
                                <span
                                  className={`text-sm font-bold ${
                                    media >= 70 ? 'text-green-600' : 'text-amber-600'
                                  }`}
                                >
                                  {media.toFixed(1)}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-center">
                                <Badge
                                  variant={media >= 70 ? 'success' : 'warning'}
                                  size="sm"
                                >
                                  {media >= 70 ? 'Bom' : 'Atenção'}
                                </Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Atividades Pendentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-3 bg-amber-50 border-2 border-amber-100 rounded-lg hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                          <ClipboardList className="w-5 h-5 text-amber-600" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-slate-900 mb-1">
                            Exercícios de Matemática
                          </div>
                          <div className="text-xs text-slate-600 mb-2">
                            {Math.floor(Math.random() * 20) + 10} respostas para corrigir
                          </div>
                          <Badge variant="warning" size="sm">
                            Urgente
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Calendário de Aulas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { dia: 'Seg', hora: '08:00', turma: '6º A' },
                    { dia: 'Ter', hora: '10:00', turma: '7º B' },
                    { dia: 'Qua', hora: '14:00', turma: '8º A' },
                    { dia: 'Qui', hora: '08:00', turma: '6º A' },
                    { dia: 'Sex', hora: '10:00', turma: '7º B' },
                  ].map((aula, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg"
                    >
                      <div className="w-12 h-12 rounded-lg bg-blue-100 flex flex-col items-center justify-center">
                        <div className="text-xs font-medium text-blue-600">
                          {aula.dia}
                        </div>
                        <div className="text-xs text-blue-500">{aula.hora}</div>
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-slate-900">
                          {aula.turma}
                        </div>
                        <div className="text-xs text-slate-600">
                          Matemática
                        </div>
                      </div>
                      <Calendar className="w-4 h-4 text-slate-400" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Destaques da Semana</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 border-2 border-green-100 rounded-lg">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm mb-1">
                          15 alunos com 100% de presença
                        </div>
                        <div className="text-xs text-slate-600">
                          Parabenize seus alunos!
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-blue-50 border-2 border-blue-100 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Award className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm mb-1">
                          8 alunos atingiram novo nível
                        </div>
                        <div className="text-xs text-slate-600">
                          Sistema de gamificação
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-50 border-2 border-amber-100 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm mb-1">
                          3 alunos precisam de atenção
                        </div>
                        <div className="text-xs text-slate-600">
                          Baixo desempenho detectado
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
