import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  X,
  Plus,
  Check,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, Button, Input, Badge } from '../components/ui';
import type { Exercicio, Disciplina, Serie, Conteudo } from '../types/database';

interface Alternativa {
  id: string;
  texto: string;
  correta: boolean;
}

interface ExercicioFormData {
  conteudo_id?: string;
  disciplina_id: string;
  serie_id: string;
  enunciado: string;
  contexto?: string;
  tipo_questao: string;
  nivel_dificuldade: number;
  alternativas: Alternativa[];
  explicacao?: string;
  pontos_valor: number;
  tempo_limite_minutos?: number;
  ordem: number;
  ativo: boolean;
}

export function ExercicioForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [loading, setLoading] = useState(false);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [series, setSeries] = useState<Serie[]>([]);
  const [conteudos, setConteudos] = useState<Conteudo[]>([]);
  const [formData, setFormData] = useState<ExercicioFormData>({
    conteudo_id: undefined,
    disciplina_id: '',
    serie_id: '',
    enunciado: '',
    contexto: '',
    tipo_questao: 'multipla_escolha',
    nivel_dificuldade: 2,
    alternativas: [
      { id: '1', texto: '', correta: false },
      { id: '2', texto: '', correta: false },
      { id: '3', texto: '', correta: false },
      { id: '4', texto: '', correta: false },
    ],
    explicacao: '',
    pontos_valor: 10,
    tempo_limite_minutos: 5,
    ordem: 1,
    ativo: true,
  });

  useEffect(() => {
    carregarDisciplinas();
    carregarSeries();
    carregarConteudos();
    if (id) {
      carregarExercicio(id);
    }
  }, [id]);

  async function carregarDisciplinas() {
    const { data } = await supabase
      .from('disciplinas')
      .select('*')
      .eq('ativo', true)
      .order('nome');
    setDisciplinas(data || []);
  }

  async function carregarSeries() {
    const { data } = await supabase
      .from('series_escolares')
      .select('*')
      .eq('ativo', true)
      .order('ordem');
    setSeries(data || []);
  }

  async function carregarConteudos() {
    const { data } = await supabase
      .from('conteudos')
      .select('*')
      .eq('status', 'publicado')
      .order('titulo');
    setConteudos(data || []);
  }

  async function carregarExercicio(exercicioId: string) {
    const { data } = await supabase
      .from('exercicios')
      .select('*')
      .eq('id', exercicioId)
      .single();

    if (data) {
      setFormData({
        conteudo_id: data.conteudo_id || undefined,
        disciplina_id: data.disciplina_id,
        serie_id: data.serie_id,
        enunciado: data.enunciado,
        contexto: data.contexto || '',
        tipo_questao: data.tipo_questao,
        nivel_dificuldade: data.nivel_dificuldade,
        alternativas: data.alternativas as Alternativa[],
        explicacao: data.explicacao || '',
        pontos_valor: data.pontos_valor,
        tempo_limite_minutos: data.tempo_limite_minutos || undefined,
        ordem: data.ordem,
        ativo: data.ativo,
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const alternativaCorreta = formData.alternativas.find(a => a.correta);
    if (!alternativaCorreta) {
      alert('Você precisa marcar pelo menos uma alternativa como correta!');
      return;
    }

    const alternativasVazias = formData.alternativas.some(a => !a.texto.trim());
    if (alternativasVazias) {
      alert('Todas as alternativas precisam ter texto!');
      return;
    }

    setLoading(true);

    try {
      const dataToSave = {
        ...formData,
        conteudo_id: formData.conteudo_id || null,
      };

      if (id) {
        await supabase
          .from('exercicios')
          .update(dataToSave)
          .eq('id', id);
      } else {
        await supabase
          .from('exercicios')
          .insert(dataToSave);
      }

      navigate(-1);
    } catch (error) {
      console.error('Erro ao salvar exercício:', error);
      alert('Erro ao salvar exercício. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  function adicionarAlternativa() {
    const novoId = (formData.alternativas.length + 1).toString();
    setFormData({
      ...formData,
      alternativas: [
        ...formData.alternativas,
        { id: novoId, texto: '', correta: false },
      ],
    });
  }

  function removerAlternativa(id: string) {
    if (formData.alternativas.length <= 2) {
      alert('Você precisa ter pelo menos 2 alternativas!');
      return;
    }
    setFormData({
      ...formData,
      alternativas: formData.alternativas.filter((a) => a.id !== id),
    });
  }

  function atualizarAlternativa(id: string, campo: 'texto' | 'correta', valor: any) {
    setFormData({
      ...formData,
      alternativas: formData.alternativas.map((a) =>
        a.id === id
          ? campo === 'correta'
            ? { ...a, [campo]: valor, texto: a.texto }
            : { ...a, [campo]: valor }
          : campo === 'correta'
          ? { ...a, correta: false }
          : a
      ),
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Button
              variant="ghost"
              icon={<ArrowLeft className="w-5 h-5" />}
              onClick={() => navigate(-1)}
            >
              Voltar
            </Button>
            <h1 className="text-3xl font-bold text-slate-900 mt-4">
              {id ? 'Editar Exercício' : 'Novo Exercício'}
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 mb-4">
                    Informações Básicas
                  </h2>

                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Disciplina *
                        </label>
                        <select
                          value={formData.disciplina_id}
                          onChange={(e) =>
                            setFormData({ ...formData, disciplina_id: e.target.value })
                          }
                          className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                          required
                        >
                          <option value="">Selecione...</option>
                          {disciplinas.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.nome}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Série *
                        </label>
                        <select
                          value={formData.serie_id}
                          onChange={(e) =>
                            setFormData({ ...formData, serie_id: e.target.value })
                          }
                          className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                          required
                        >
                          <option value="">Selecione...</option>
                          {series.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.nome}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Conteúdo Relacionado (Opcional)
                      </label>
                      <select
                        value={formData.conteudo_id || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            conteudo_id: e.target.value || undefined,
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all"
                      >
                        <option value="">Nenhum</option>
                        {conteudos.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.titulo}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Enunciado *
                      </label>
                      <textarea
                        value={formData.enunciado}
                        onChange={(e) =>
                          setFormData({ ...formData, enunciado: e.target.value })
                        }
                        rows={3}
                        required
                        className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                        placeholder="Digite o enunciado da questão..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Contexto (Opcional)
                      </label>
                      <textarea
                        value={formData.contexto}
                        onChange={(e) =>
                          setFormData({ ...formData, contexto: e.target.value })
                        }
                        rows={2}
                        className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all"
                        placeholder="Texto de apoio ou contexto para a questão..."
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t-2 border-slate-100 pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-900">
                      Alternativas
                    </h2>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      icon={<Plus className="w-4 h-4" />}
                      onClick={adicionarAlternativa}
                    >
                      Adicionar
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {formData.alternativas.map((alternativa, idx) => (
                      <div
                        key={alternativa.id}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          alternativa.correta
                            ? 'border-green-500 bg-green-50'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex items-center gap-2 flex-shrink-0 pt-1">
                            <div className="w-8 h-8 rounded-full border-2 border-slate-300 flex items-center justify-center font-bold text-slate-600">
                              {String.fromCharCode(65 + idx)}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                atualizarAlternativa(
                                  alternativa.id,
                                  'correta',
                                  !alternativa.correta
                                )
                              }
                              className={`p-2 rounded-lg transition-all ${
                                alternativa.correta
                                  ? 'bg-green-500 text-white'
                                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                              }`}
                              title="Marcar como correta"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </div>

                          <textarea
                            value={alternativa.texto}
                            onChange={(e) =>
                              atualizarAlternativa(
                                alternativa.id,
                                'texto',
                                e.target.value
                              )
                            }
                            rows={2}
                            required
                            className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all"
                            placeholder={`Alternativa ${String.fromCharCode(65 + idx)}...`}
                          />

                          {formData.alternativas.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removerAlternativa(alternativa.id)}
                              className="p-2 hover:bg-red-100 rounded-lg transition-colors flex-shrink-0"
                              title="Remover alternativa"
                            >
                              <X className="w-5 h-5 text-red-600" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 p-4 bg-blue-50 border-2 border-blue-100 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-900">
                      <strong>Dica:</strong> Clique no ícone de check para marcar a
                      alternativa correta. Apenas uma alternativa pode ser correta.
                    </div>
                  </div>
                </div>

                <div className="border-t-2 border-slate-100 pt-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4">
                    Explicação da Resposta
                  </h2>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-600" />
                      Explicação Detalhada
                    </label>
                    <textarea
                      value={formData.explicacao}
                      onChange={(e) =>
                        setFormData({ ...formData, explicacao: e.target.value })
                      }
                      rows={4}
                      className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all"
                      placeholder="Explique por que a resposta está correta e ajude o aluno a entender..."
                    />
                  </div>
                </div>

                <div className="border-t-2 border-slate-100 pt-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4">
                    Configurações
                  </h2>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Dificuldade
                      </label>
                      <select
                        value={formData.nivel_dificuldade}
                        onChange={(e) =>
                          setFormData({ ...formData, nivel_dificuldade: parseInt(e.target.value) })
                        }
                        className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all"
                      >
                        <option value="1">Muito Fácil</option>
                        <option value="2">Fácil</option>
                        <option value="3">Médio</option>
                        <option value="4">Difícil</option>
                        <option value="5">Muito Difícil</option>
                      </select>
                    </div>

                    <Input
                      label="Pontos"
                      type="number"
                      value={formData.pontos_valor}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          pontos_valor: parseInt(e.target.value) || 0,
                        })
                      }
                      min="0"
                      required
                    />

                    <Input
                      label="Tempo Limite (min)"
                      type="number"
                      value={formData.tempo_limite_minutos || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          tempo_limite_minutos: parseInt(e.target.value) || undefined,
                        })
                      }
                      min="1"
                      placeholder="Opcional"
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="ativo"
                      checked={formData.ativo}
                      onChange={(e) =>
                        setFormData({ ...formData, ativo: e.target.checked })
                      }
                      className="w-5 h-5 rounded border-2 border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500/20"
                    />
                    <label htmlFor="ativo" className="text-sm font-medium text-slate-700">
                      Exercício ativo e visível para os alunos
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                icon={<Save className="w-5 h-5" />}
                disabled={loading}
              >
                {loading ? 'Salvando...' : 'Salvar Exercício'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
