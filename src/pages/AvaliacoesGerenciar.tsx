import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Clock,
  Users,
  Calendar,
  CheckCircle,
  Search,
  FileText,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import type { Avaliacao, Disciplina, Serie } from '../types/database';

interface AvaliacaoComRelacoes extends Avaliacao {
  disciplina?: Disciplina;
  serie?: Serie;
  _count?: {
    exercicios: number;
    resultados: number;
  };
}

export function AvaliacoesGerenciar() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [avaliacoes, setAvaliacoes] = useState<AvaliacaoComRelacoes[]>([]);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todos');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (usuario) {
      carregarAvaliacoes();
    }
  }, [usuario]);

  async function carregarAvaliacoes() {
    try {
      const { data: avaliacoesData } = await supabase
        .from('avaliacoes')
        .select(`
          *,
          disciplina:disciplinas(*),
          serie:series_escolares(*)
        `)
        .order('created_at', { ascending: false });

      if (avaliacoesData) {
        const avaliacoesComContagem = await Promise.all(
          avaliacoesData.map(async (avaliacao) => {
            const [{ count: exercicios }, { count: resultados }] = await Promise.all([
              supabase
                .from('avaliacao_exercicios')
                .select('*', { count: 'exact', head: true })
                .eq('avaliacao_id', avaliacao.id),
              supabase
                .from('resultado_avaliacoes')
                .select('*', { count: 'exact', head: true })
                .eq('avaliacao_id', avaliacao.id),
            ]);

            return {
              ...avaliacao,
              _count: {
                exercicios: exercicios || 0,
                resultados: resultados || 0,
              },
            };
          })
        );

        setAvaliacoes(avaliacoesComContagem);
      }
    } catch (error) {
      console.error('Erro ao carregar avaliações:', error);
    } finally {
      setLoading(false);
    }
  }

  async function deletarAvaliacao(id: string) {
    if (!confirm('Tem certeza que deseja deletar esta avaliação?')) return;

    try {
      await supabase.from('avaliacoes').delete().eq('id', id);
      await carregarAvaliacoes();
    } catch (error) {
      console.error('Erro ao deletar avaliação:', error);
      alert('Erro ao deletar avaliação. Tente novamente.');
    }
  }

  async function publicarAvaliacao(id: string) {
    try {
      await supabase
        .from('avaliacoes')
        .update({ status: 'publicada' })
        .eq('id', id);

      await carregarAvaliacoes();
    } catch (error) {
      console.error('Erro ao publicar avaliação:', error);
      alert('Erro ao publicar avaliação. Tente novamente.');
    }
  }

  const avaliacoesFiltradas = avaliacoes.filter((avaliacao) => {
    const matchBusca =
      !busca ||
      avaliacao.titulo.toLowerCase().includes(busca.toLowerCase());

    const matchStatus =
      filtroStatus === 'todos' || avaliacao.status === filtroStatus;

    return matchBusca && matchStatus;
  });

  function getStatusBadge(status: string) {
    const variants: Record<string, 'default' | 'success' | 'warning' | 'info'> = {
      rascunho: 'default',
      publicada: 'success',
      em_andamento: 'info',
      finalizada: 'warning',
    };

    return (
      <Badge variant={variants[status] || 'default'} size="sm">
        {status}
      </Badge>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Gerenciar Avaliações
            </h1>
            <p className="text-slate-600">
              Crie provas, simulados e aplique online
            </p>
          </div>

          <Button
            variant="primary"
            icon={<Plus className="w-5 h-5" />}
            onClick={() => navigate('/avaliacao/nova')}
          >
            Nova Avaliação
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <Input
                type="text"
                placeholder="Buscar avaliações..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                icon={<Search className="w-5 h-5" />}
                className="flex-1"
              />

              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                className="px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-purple-500 transition-all"
              >
                <option value="todos">Todos os Status</option>
                <option value="rascunho">Rascunho</option>
                <option value="publicada">Publicada</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="finalizada">Finalizada</option>
              </select>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {avaliacoesFiltradas.map((avaliacao) => (
                <div
                  key={avaliacao.id}
                  className="border-2 border-slate-100 rounded-xl p-4 hover:border-purple-200 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-slate-900 text-lg">
                          {avaliacao.titulo}
                        </h3>
                        {getStatusBadge(avaliacao.status)}
                      </div>
                      {avaliacao.descricao && (
                        <p className="text-sm text-slate-600 mb-2">
                          {avaliacao.descricao}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                        <div className="flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          {avaliacao.disciplina?.nome}
                        </div>
                        {avaliacao.serie && (
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {avaliacao.serie.nome}
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {avaliacao.duracao_minutos} min
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          {avaliacao._count?.exercicios} questões
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {avaliacao._count?.resultados} realizações
                        </div>
                      </div>
                    </div>
                  </div>

                  {(avaliacao.data_inicio || avaliacao.data_fim) && (
                    <div className="flex items-center gap-4 mb-3 text-xs text-slate-600">
                      {avaliacao.data_inicio && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Início: {new Date(avaliacao.data_inicio).toLocaleDateString('pt-BR')}
                        </div>
                      )}
                      {avaliacao.data_fim && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Fim: {new Date(avaliacao.data_fim).toLocaleDateString('pt-BR')}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    {avaliacao.status === 'rascunho' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => publicarAvaliacao(avaliacao.id)}
                      >
                        Publicar
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Eye className="w-4 h-4" />}
                      onClick={() => navigate(`/avaliacao/${avaliacao.id}/resultados`)}
                    >
                      Resultados
                    </Button>
                    <button
                      onClick={() => navigate(`/avaliacao/editar/${avaliacao.id}`)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit className="w-4 h-4 text-slate-600" />
                    </button>
                    <button
                      onClick={() => deletarAvaliacao(avaliacao.id)}
                      className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                      title="Deletar"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {avaliacoesFiltradas.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  Nenhuma avaliação encontrada
                </h3>
                <p className="text-slate-600 mb-4">
                  {busca
                    ? 'Tente ajustar sua busca'
                    : 'Comece criando sua primeira avaliação'}
                </p>
                <Button
                  variant="primary"
                  icon={<Plus className="w-5 h-5" />}
                  onClick={() => navigate('/avaliacao/nova')}
                >
                  Criar Avaliação
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
