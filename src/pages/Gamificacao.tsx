import React, { useEffect, useState } from 'react';
import {
  Trophy,
  Award,
  Target,
  TrendingUp,
  Flame,
  Star,
  Crown,
  Zap,
  Medal,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '../components/ui';

export function Gamificacao() {
  const { usuario } = useAuth();
  const [pontos, setPontos] = useState<any>(null);
  const [badges, setBadges] = useState<any[]>([]);
  const [ranking, setRanking] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (usuario) {
      carregarDados();
    }
  }, [usuario]);

  async function carregarDados() {
    try {
      const [{ data: pontosData }, { data: badgesData }, { data: rankingData }] = await Promise.all([
        supabase.from('pontos_alunos').select('*').eq('aluno_id', usuario!.id).maybeSingle(),
        supabase
          .from('conquistas_alunos')
          .select(`
            *,
            badge:conquistas(*)
          `)
          .eq('aluno_id', usuario!.id)
          .order('desbloqueado_em', { ascending: false }),
        supabase
          .from('pontos_alunos')
          .select(`
            *,
            aluno:usuarios(nome_completo)
          `)
          .order('total_pontos', { ascending: false })
          .limit(10),
      ]);

      setPontos(pontosData || { total_pontos: 0, nivel: 1, estrelas: 0 });
      setBadges(badgesData || []);
      setRanking(rankingData || []);

      const diasConsecutivos = pontosData?.dias_consecutivos || 0;
      setStreak(diasConsecutivos);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  function getNivelInfo(nivel: number) {
    const niveis = {
      1: { nome: 'Iniciante', cor: 'from-slate-500 to-slate-600' },
      2: { nome: 'Aprendiz', cor: 'from-green-500 to-green-600' },
      3: { nome: 'Estudante', cor: 'from-blue-500 to-blue-600' },
      4: { nome: 'Dedicado', cor: 'from-purple-500 to-purple-600' },
      5: { nome: 'Expert', cor: 'from-orange-500 to-orange-600' },
      6: { nome: 'Mestre', cor: 'from-red-500 to-red-600' },
      7: { nome: 'Lenda', cor: 'from-yellow-500 to-yellow-600' },
    };

    return niveis[nivel as keyof typeof niveis] || niveis[1];
  }

  const nivelInfo = getNivelInfo(pontos?.nivel || 1);
  const proximoNivel = (pontos?.nivel || 1) + 1;
  const pontosParaProximoNivel = proximoNivel * 1000;
  const progresso = ((pontos?.total_pontos || 0) % 1000) / 10;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50 to-orange-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Gamificação
          </h1>
          <p className="text-slate-600">
            Seu progresso, conquistas e ranking
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Seu Perfil</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6 mb-6">
                <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${nivelInfo.cor} flex items-center justify-center`}>
                  <Crown className="w-12 h-12 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-slate-900 mb-1">
                    {usuario?.nome_completo}
                  </h3>
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant="success" size="sm">
                      Nível {pontos?.nivel || 1}
                    </Badge>
                    <span className="text-sm text-slate-600">
                      {nivelInfo.nome}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <div className="flex items-center gap-1">
                      <Trophy className="w-4 h-4" />
                      {pontos?.total_pontos || 0} pontos
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      {pontos?.estrelas || 0} estrelas
                    </div>
                    <div className="flex items-center gap-1">
                      <Flame className="w-4 h-4" />
                      {streak} dias
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">
                    Progresso para Nível {proximoNivel}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {progresso.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-4">
                  <div
                    className={`bg-gradient-to-r ${nivelInfo.cor} rounded-full h-4 transition-all`}
                    style={{ width: `${progresso}%` }}
                  />
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  {pontosParaProximoNivel - (pontos?.total_pontos || 0)} pontos restantes
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-xl">
                  <Trophy className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-slate-900">
                    {pontos?.total_pontos || 0}
                  </div>
                  <div className="text-xs text-slate-600">Pontos Totais</div>
                </div>

                <div className="text-center p-4 bg-purple-50 rounded-xl">
                  <Award className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-slate-900">
                    {badges.length}
                  </div>
                  <div className="text-xs text-slate-600">Badges</div>
                </div>

                <div className="text-center p-4 bg-amber-50 rounded-xl">
                  <Flame className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-slate-900">
                    {streak}
                  </div>
                  <div className="text-xs text-slate-600">Dias Seguidos</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Conquistas Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {badges.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center">
                      <Medal className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-900 truncate">
                        {item.badge.nome}
                      </div>
                      <div className="text-xs text-slate-600">
                        {new Date(item.desbloqueado_em).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                    <Zap className="w-5 h-5 text-amber-500" />
                  </div>
                ))}

                {badges.length === 0 && (
                  <div className="text-center py-8 text-slate-600">
                    <Medal className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-sm">
                      Complete exercícios para<br />desbloquear conquistas!
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Ranking Global</CardTitle>
              <Badge variant="info" size="sm">
                Top 10
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {ranking.map((item, index) => {
                const isUsuario = item.aluno_id === usuario?.id;
                const medalha = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}º`;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
                      isUsuario
                        ? 'bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200'
                        : 'bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className={`text-2xl font-bold w-12 text-center ${
                      index < 3 ? 'text-amber-600' : 'text-slate-600'
                    }`}>
                      {medalha}
                    </div>

                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                      {item.aluno.nome_completo.charAt(0)}
                    </div>

                    <div className="flex-1">
                      <div className={`font-semibold ${
                        isUsuario ? 'text-blue-900' : 'text-slate-900'
                      }`}>
                        {item.aluno.nome_completo}
                        {isUsuario && (
                          <span className="ml-2 text-xs text-blue-600">(Você)</span>
                        )}
                      </div>
                      <div className="text-sm text-slate-600">
                        Nível {item.nivel}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-slate-900">
                        {item.total_pontos.toLocaleString('pt-BR')}
                      </div>
                      <div className="text-xs text-slate-600">pontos</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {ranking.length === 0 && (
              <div className="text-center py-12 text-slate-600">
                <Trophy className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p>Nenhum dado de ranking disponível ainda</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
