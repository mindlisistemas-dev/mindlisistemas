import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Filter,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import type { Exercicio, Disciplina, Serie } from '../types/database';

interface ExercicioComRelacoes extends Exercicio {
  disciplina?: Disciplina;
  serie?: Serie;
}

export function ExerciciosGerenciar() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [exercicios, setExercicios] = useState<ExercicioComRelacoes[]>([]);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [filtroAtivo, setFiltroAtivo] = useState<string>('todos');
  const [filtroDisciplina, setFiltroDisciplina] = useState<string>('todas');
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (usuario) {
      carregarDados();
    }
  }, [usuario]);

  async function carregarDados() {
    try {
      const [
        { data: exerciciosData },
        { data: disciplinasData },
      ] = await Promise.all([
        supabase
          .from('exercicios')
          .select(`
            *,
            disciplina:disciplinas(*),
            serie:series_escolares(*)
          `)
          .order('created_at', { ascending: false }),
        supabase.from('disciplinas').select('*').eq('ativo', true).order('nome'),
      ]);

      setExercicios(exerciciosData || []);
      setDisciplinas(disciplinasData || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  async function deletarExercicio(id: string) {
    if (!confirm('Tem certeza que deseja deletar este exercício?')) return;

    try {
      await supabase.from('exercicios').delete().eq('id', id);
      await carregarDados();
    } catch (error) {
      console.error('Erro ao deletar exercício:', error);
      alert('Erro ao deletar exercício. Tente novamente.');
    }
  }

  const exerciciosFiltrados = exercicios.filter((exercicio) => {
    const matchBusca =
      !busca ||
      exercicio.enunciado.toLowerCase().includes(busca.toLowerCase());

    const matchAtivo =
      filtroAtivo === 'todos' ||
      (filtroAtivo === 'ativos' && true) ||
      (filtroAtivo === 'inativos' && false);

    const matchDisciplina =
      filtroDisciplina === 'todas' || exercicio.disciplina_id === filtroDisciplina;

    return matchBusca && matchAtivo && matchDisciplina;
  });

  function getDificuldadeBadge(nivel: number) {
    switch (nivel) {
      case 1:
        return (
          <Badge variant="success" size="sm">
            Muito Fácil
          </Badge>
        );
      case 2:
        return (
          <Badge variant="success" size="sm">
            Fácil
          </Badge>
        );
      case 'medio':
        return (
          <Badge variant="warning" size="sm">
            Médio
          </Badge>
        );
      case 'dificil':
        return (
          <Badge variant="error" size="sm">
            Difícil
          </Badge>
        );
      default:
        return (
          <Badge variant="default" size="sm">
            {dificuldade}
          </Badge>
        );
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Gerenciar Exercícios
            </h1>
            <p className="text-slate-600">
              Crie e organize exercícios para suas turmas
            </p>
          </div>

          <Button
            variant="primary"
            icon={<Plus className="w-5 h-5" />}
            onClick={() => navigate('/exercicio/novo')}
          >
            Novo Exercício
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <Input
                type="text"
                placeholder="Buscar exercícios..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                icon={<Search className="w-5 h-5" />}
                className="flex-1"
              />

              <div className="flex items-center gap-3">
                <select
                  value={filtroDisciplina}
                  onChange={(e) => setFiltroDisciplina(e.target.value)}
                  className="px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all"
                >
                  <option value="todas">Todas Disciplinas</option>
                  {disciplinas.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nome}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                  <button
                    onClick={() => setFiltroAtivo('todos')}
                    className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                      filtroAtivo === 'todos'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Todos
                  </button>
                  <button
                    onClick={() => setFiltroAtivo('ativos')}
                    className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                      filtroAtivo === 'ativos'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Ativos
                  </button>
                  <button
                    onClick={() => setFiltroAtivo('inativos')}
                    className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                      filtroAtivo === 'inativos'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Inativos
                  </button>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-3">
              {exerciciosFiltrados.map((exercicio) => (
                <div
                  key={exercicio.id}
                  className="group border-2 border-slate-100 rounded-xl p-4 hover:border-slate-200 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor:
                          exercicio.disciplina?.cor_hex + '20' || '#3B82F620',
                      }}
                    >
                      <BookOpen
                        className="w-6 h-6"
                        style={{ color: exercicio.disciplina?.cor_hex || '#3B82F6' }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-bold text-slate-900 mb-1 line-clamp-2">
                            {exercicio.enunciado}
                          </h3>
                          {exercicio.contexto && (
                            <p className="text-sm text-slate-600 line-clamp-1">
                              {exercicio.contexto}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          {exercicio.ativo ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap mb-3">
                        <Badge variant="default" size="sm">
                          {exercicio.disciplina?.nome}
                        </Badge>
                        <Badge variant="default" size="sm">
                          {exercicio.serie?.nome}
                        </Badge>
                        {getDificuldadeBadge(exercicio.dificuldade)}
                        <span className="text-xs text-slate-500">
                          {exercicio.pontos_valor} pts
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          Criado em {new Date(exercicio.created_at).toLocaleDateString('pt-BR')}
                        </span>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => navigate(`/exercicio/${exercicio.id}`)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4 text-slate-600" />
                          </button>
                          <button
                            onClick={() => navigate(`/exercicio/editar/${exercicio.id}`)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4 text-slate-600" />
                          </button>
                          <button
                            onClick={() => deletarExercicio(exercicio.id)}
                            className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                            title="Deletar"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {exerciciosFiltrados.length === 0 && (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  Nenhum exercício encontrado
                </h3>
                <p className="text-slate-600 mb-4">
                  {busca
                    ? 'Tente ajustar sua busca ou filtros'
                    : 'Comece criando seu primeiro exercício'}
                </p>
                <Button
                  variant="primary"
                  icon={<Plus className="w-5 h-5" />}
                  onClick={() => navigate('/exercicio/novo')}
                >
                  Criar Exercício
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
