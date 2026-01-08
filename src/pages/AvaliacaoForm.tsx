import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Clock,
  Calendar,
  Save,
  Eye,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '../components/ui';
import type { Avaliacao, Disciplina, Serie, Exercicio } from '../types/database';

export function AvaliacaoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario, perfilAtual } = useAuth();
  const [loading, setLoading] = useState(false);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [series, setSeries] = useState<Serie[]>([]);
  const [exercicios, setExercicios] = useState<Exercicio[]>([]);
  const [exerciciosSelecionados, setExerciciosSelecionados] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    disciplina_id: '',
    serie_id: '',
    data_inicio: '',
    data_fim: '',
    duracao_minutos: 60,
    nota_maxima: 10,
    nota_minima_aprovacao: 6,
    tentativas_maximas: 1,
    embaralhar_questoes: true,
    mostrar_gabarito: false,
    tipo: 'prova',
    status: 'rascunho',
  });

  useEffect(() => {
    carregarDados();
    if (id) {
      carregarAvaliacao();
    }
  }, [id]);

  async function carregarDados() {
    try {
      const [
        { data: disciplinasData },
        { data: seriesData },
        { data: exerciciosData },
      ] = await Promise.all([
        supabase.from('disciplinas').select('*').eq('ativo', true).order('nome'),
        supabase.from('series_escolares').select('*').eq('ativo', true).order('ordem'),
        supabase.from('exercicios').select('*').eq('ativo', true).order('created_at', { ascending: false }),
      ]);

      setDisciplinas(disciplinasData || []);
      setSeries(seriesData || []);
      setExercicios(exerciciosData || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  }

  async function carregarAvaliacao() {
    try {
      const { data: avaliacaoData } = await supabase
        .from('avaliacoes')
        .select(`
          *,
          exercicios:avaliacao_exercicios(exercicio_id)
        `)
        .eq('id', id)
        .single();

      if (avaliacaoData) {
        setFormData({
          titulo: avaliacaoData.titulo,
          descricao: avaliacaoData.descricao || '',
          disciplina_id: avaliacaoData.disciplina_id,
          serie_id: avaliacaoData.serie_id || '',
          data_inicio: avaliacaoData.data_inicio?.split('T')[0] || '',
          data_fim: avaliacaoData.data_fim?.split('T')[0] || '',
          duracao_minutos: avaliacaoData.duracao_minutos,
          nota_maxima: avaliacaoData.nota_maxima,
          nota_minima_aprovacao: avaliacaoData.nota_minima_aprovacao,
          tentativas_maximas: avaliacaoData.tentativas_maximas,
          embaralhar_questoes: avaliacaoData.embaralhar_questoes,
          mostrar_gabarito: avaliacaoData.mostrar_gabarito,
          tipo: avaliacaoData.tipo,
          status: avaliacaoData.status,
        });

        setExerciciosSelecionados(
          avaliacaoData.exercicios?.map((e: any) => e.exercicio_id) || []
        );
      }
    } catch (error) {
      console.error('Erro ao carregar avaliação:', error);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSave = {
        ...formData,
        criado_por_id: usuario!.id,
        escola_id: perfilAtual?.escola_id,
        data_inicio: formData.data_inicio ? new Date(formData.data_inicio).toISOString() : null,
        data_fim: formData.data_fim ? new Date(formData.data_fim).toISOString() : null,
      };

      let avaliacaoId = id;

      if (id) {
        await supabase.from('avaliacoes').update(dataToSave).eq('id', id);
        await supabase.from('avaliacao_exercicios').delete().eq('avaliacao_id', id);
      } else {
        const { data, error } = await supabase
          .from('avaliacoes')
          .insert(dataToSave)
          .select()
          .single();

        if (error) throw error;
        avaliacaoId = data.id;
      }

      if (exerciciosSelecionados.length > 0) {
        await supabase.from('avaliacao_exercicios').insert(
          exerciciosSelecionados.map((exercicio_id, index) => ({
            avaliacao_id: avaliacaoId,
            exercicio_id,
            ordem: index + 1,
            peso: 1,
          }))
        );
      }

      navigate('/avaliacoes');
    } catch (error) {
      console.error('Erro ao salvar avaliação:', error);
      alert('Erro ao salvar avaliação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  function toggleExercicio(exercicioId: string) {
    if (exerciciosSelecionados.includes(exercicioId)) {
      setExerciciosSelecionados(exerciciosSelecionados.filter((id) => id !== exercicioId));
    } else {
      setExerciciosSelecionados([...exerciciosSelecionados, exercicioId]);
    }
  }

  const exerciciosFiltrados = exercicios.filter(
    (ex) =>
      (!formData.disciplina_id || ex.disciplina_id === formData.disciplina_id) &&
      (!formData.serie_id || ex.serie_id === formData.serie_id)
  );

  const pontosTotais = exerciciosSelecionados.reduce((acc, id) => {
    const ex = exercicios.find((e) => e.id === id);
    return acc + (ex?.pontos || 0);
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <Button
            variant="ghost"
            icon={<ArrowLeft className="w-5 h-5" />}
            onClick={() => navigate('/avaliacoes')}
          >
            Voltar
          </Button>
          <h1 className="text-3xl font-bold text-slate-900 mt-4">
            {id ? 'Editar' : 'Criar'} Avaliação
          </h1>
          <p className="text-slate-600">
            Configure a prova e selecione os exercícios
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  label="Título da Avaliação"
                  type="text"
                  value={formData.titulo}
                  onChange={(e) =>
                    setFormData({ ...formData, titulo: e.target.value })
                  }
                  required
                  placeholder="Ex: Prova Bimestral de Matemática"
                />

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Descrição
                  </label>
                  <textarea
                    value={formData.descricao}
                    onChange={(e) =>
                      setFormData({ ...formData, descricao: e.target.value })
                    }
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-purple-500 transition-all"
                    placeholder="Instruções e informações adicionais..."
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Disciplina
                    </label>
                    <select
                      value={formData.disciplina_id}
                      onChange={(e) =>
                        setFormData({ ...formData, disciplina_id: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-purple-500 transition-all"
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
                      Série
                    </label>
                    <select
                      value={formData.serie_id}
                      onChange={(e) =>
                        setFormData({ ...formData, serie_id: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-purple-500 transition-all"
                    >
                      <option value="">Todas</option>
                      {series.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Tipo
                    </label>
                    <select
                      value={formData.tipo}
                      onChange={(e) =>
                        setFormData({ ...formData, tipo: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-purple-500 transition-all"
                    >
                      <option value="prova">Prova</option>
                      <option value="simulado">Simulado</option>
                      <option value="teste">Teste</option>
                      <option value="trabalho">Trabalho</option>
                    </select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Configurações</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Data de Início"
                  type="date"
                  value={formData.data_inicio}
                  onChange={(e) =>
                    setFormData({ ...formData, data_inicio: e.target.value })
                  }
                  icon={<Calendar className="w-5 h-5" />}
                />

                <Input
                  label="Data de Fim"
                  type="date"
                  value={formData.data_fim}
                  onChange={(e) =>
                    setFormData({ ...formData, data_fim: e.target.value })
                  }
                  icon={<Calendar className="w-5 h-5" />}
                />

                <Input
                  label="Duração (minutos)"
                  type="number"
                  value={formData.duracao_minutos}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      duracao_minutos: parseInt(e.target.value),
                    })
                  }
                  icon={<Clock className="w-5 h-5" />}
                  min="1"
                />

                <Input
                  label="Tentativas Máximas"
                  type="number"
                  value={formData.tentativas_maximas}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      tentativas_maximas: parseInt(e.target.value),
                    })
                  }
                  min="1"
                  max="10"
                />

                <Input
                  label="Nota Máxima"
                  type="number"
                  value={formData.nota_maxima}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      nota_maxima: parseFloat(e.target.value),
                    })
                  }
                  step="0.1"
                  min="0"
                />

                <Input
                  label="Nota Mínima (Aprovação)"
                  type="number"
                  value={formData.nota_minima_aprovacao}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      nota_minima_aprovacao: parseFloat(e.target.value),
                    })
                  }
                  step="0.1"
                  min="0"
                />
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="embaralhar"
                    checked={formData.embaralhar_questoes}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        embaralhar_questoes: e.target.checked,
                      })
                    }
                    className="w-5 h-5 rounded border-2 border-slate-300 text-purple-600"
                  />
                  <label htmlFor="embaralhar" className="text-sm text-slate-700">
                    Embaralhar ordem das questões
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="gabarito"
                    checked={formData.mostrar_gabarito}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        mostrar_gabarito: e.target.checked,
                      })
                    }
                    className="w-5 h-5 rounded border-2 border-slate-300 text-purple-600"
                  />
                  <label htmlFor="gabarito" className="text-sm text-slate-700">
                    Mostrar gabarito após finalização
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Exercícios Selecionados</CardTitle>
                <div className="text-sm text-slate-600">
                  {exerciciosSelecionados.length} questões • {pontosTotais} pontos
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {exerciciosFiltrados.map((exercicio) => (
                  <div
                    key={exercicio.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      exerciciosSelecionados.includes(exercicio.id)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() => toggleExercicio(exercicio.id)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="font-medium text-slate-900 line-clamp-2 mb-1">
                          {exercicio.enunciado}
                        </div>
                        <div className="text-xs text-slate-600">
                          {exercicio.pontos} pontos
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={exerciciosSelecionados.includes(exercicio.id)}
                        onChange={() => {}}
                        className="w-5 h-5 rounded border-2 border-slate-300 text-purple-600"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {exerciciosFiltrados.length === 0 && (
                <div className="text-center py-8 text-slate-600">
                  Nenhum exercício disponível com os filtros selecionados
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/avaliacoes')}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              icon={<Save className="w-5 h-5" />}
              disabled={loading || exerciciosSelecionados.length === 0}
            >
              {loading ? 'Salvando...' : id ? 'Salvar Alterações' : 'Criar Avaliação'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
