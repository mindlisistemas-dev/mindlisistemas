import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Trophy,
  TrendingUp,
  Target,
  Clock,
  Award,
  Brain,
  Sparkles,
  ChevronRight,
  Play,
  Check,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../../components/ui';
import type { Conteudo, Progresso, Disciplina } from '../../types/database';

export function DashboardAluno() {
  const { usuario } = useAuth();
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [progresso, setProgresso] = useState<Progresso[]>([]);
  const [conteudosRecomendados, setConteudosRecomendados] = useState<Conteudo[]>([]);
  const [pontos, setPontos] = useState({ total: 0, nivel: 1, xp_atual: 0, xp_proximo_nivel: 100 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (usuario) {
      carregarDados();
    }
  }, [usuario]);

  async function carregarDados() {
    try {
      const [
        { data: disciplinasData },
        { data: progressoData },
        { data: pontosData },
        { data: conteudosData },
      ] = await Promise.all([
        supabase.from('disciplinas').select('*').eq('ativo', true).order('ordem'),
        supabase
          .from('progresso_alunos')
          .select('*')
          .eq('aluno_id', usuario!.id)
          .order('ultima_interacao', { ascending: false })
          .limit(5),
        supabase.from('pontos_alunos').select('*').eq('aluno_id', usuario!.id).maybeSingle(),
        supabase
          .from('conteudos')
          .select('*, disciplina:disciplinas(*), serie:series(*)')
          .eq('status', 'publicado')
          .order('created_at', { ascending: false })
          .limit(6),
      ]);

      setDisciplinas(disciplinasData || []);
      setProgresso(progressoData || []);
      setConteudosRecomendados(conteudosData || []);

      if (pontosData) {
        setPontos(pontosData);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  const percentualGeralConcluido = progresso.length > 0
    ? Math.round(progresso.reduce((acc, p) => acc + p.percentual_concluido, 0) / progresso.length)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Olá, {usuario?.nome_completo.split(' ')[0]}! 👋
            </h1>
            <p className="text-slate-600">Continue sua jornada de aprendizado</p>
          </div>

          <div className="flex items-center gap-4">
            <Card className="px-6 py-3" padding="none">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg p-2">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{pontos.pontos}</div>
                  <div className="text-xs text-slate-600">Pontos</div>
                </div>
              </div>
            </Card>

            <Card className="px-6 py-3" padding="none">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg p-2">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">Nível {pontos.nivel}</div>
                  <div className="text-xs text-slate-600">
                    {pontos.xp_atual}/{pontos.xp_proximo_nivel} XP
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Progresso Geral</CardTitle>
                  <Badge variant="info">{percentualGeralConcluido}% concluído</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden mb-4">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-500"
                    style={{ width: `${percentualGeralConcluido}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="text-center">
                    <div className="bg-blue-50 rounded-xl p-4 mb-2">
                      <Target className="w-8 h-8 text-blue-600 mx-auto" />
                    </div>
                    <div className="text-2xl font-bold text-slate-900">12</div>
                    <div className="text-sm text-slate-600">Concluídos</div>
                  </div>
                  <div className="text-center">
                    <div className="bg-amber-50 rounded-xl p-4 mb-2">
                      <Clock className="w-8 h-8 text-amber-600 mx-auto" />
                    </div>
                    <div className="text-2xl font-bold text-slate-900">3h 45m</div>
                    <div className="text-sm text-slate-600">Esta semana</div>
                  </div>
                  <div className="text-center">
                    <div className="bg-emerald-50 rounded-xl p-4 mb-2">
                      <TrendingUp className="w-8 h-8 text-emerald-600 mx-auto" />
                    </div>
                    <div className="text-2xl font-bold text-slate-900">+15%</div>
                    <div className="text-sm text-slate-600">Este mês</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-6 h-6 text-purple-600" />
                    Recomendado pela IA
                  </CardTitle>
                  <Sparkles className="w-5 h-5 text-purple-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {conteudosRecomendados.slice(0, 4).map((conteudo) => (
                    <div
                      key={conteudo.id}
                      className="group border-2 border-slate-100 rounded-xl p-4 hover:border-blue-200 hover:shadow-lg transition-all cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: conteudo.disciplina?.cor_hex || '#3B82F6',
                            opacity: 0.1,
                          }}
                        >
                          <Play
                            className="w-6 h-6"
                            style={{ color: conteudo.disciplina?.cor_hex || '#3B82F6' }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-slate-900 mb-1 line-clamp-1">
                            {conteudo.titulo}
                          </h4>
                          <p className="text-sm text-slate-600 line-clamp-2 mb-2">
                            {conteudo.descricao}
                          </p>
                          <div className="flex items-center gap-2">
                            <Badge variant="default" size="sm">
                              {conteudo.disciplina?.nome}
                            </Badge>
                            <span className="text-xs text-slate-500">
                              {conteudo.duracao_minutos} min
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Disciplinas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {disciplinas.slice(0, 6).map((disciplina) => (
                    <div
                      key={disciplina.id}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: disciplina.cor_hex + '20' }}
                        >
                          <BookOpen
                            className="w-5 h-5"
                            style={{ color: disciplina.cor_hex || '#3B82F6' }}
                          />
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{disciplina.nome}</div>
                          <div className="text-xs text-slate-600">{disciplina.codigo}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Atividades Recentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {progresso.slice(0, 5).map((p) => (
                    <div key={p.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <Check className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-900">
                          Conteúdo concluído
                        </div>
                        <div className="text-xs text-slate-600">
                          {new Date(p.ultima_interacao).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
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
