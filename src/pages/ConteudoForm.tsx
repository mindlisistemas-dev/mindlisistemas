import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  X,
  Upload,
  FileText,
  Video,
  Image as ImageIcon,
  Headphones,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, Button, Input, Badge } from '../components/ui';
import type { Conteudo, Disciplina, Serie } from '../types/database';

interface ConteudoFormData {
  titulo: string;
  descricao: string;
  tipo: string;
  conteudo_texto?: string;
  url_video?: string;
  url_arquivo?: string;
  duracao_minutos?: number;
  disciplina_id: string;
  serie_id: string;
  tags: string[];
  nivel_dificuldade: number;
  pontos_valor: number;
  status: string;
}

export function ConteudoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [loading, setLoading] = useState(false);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [series, setSeries] = useState<Serie[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [formData, setFormData] = useState<ConteudoFormData>({
    titulo: '',
    descricao: '',
    tipo: 'texto',
    conteudo_texto: '',
    url_video: '',
    url_arquivo: '',
    duracao_minutos: 0,
    disciplina_id: '',
    serie_id: '',
    tags: [],
    nivel_dificuldade: 3,
    pontos_valor: 10,
    status: 'rascunho',
  });

  const tiposConteudo = [
    { value: 'microlearning', label: 'Microlearning', icon: BookOpen },
    { value: 'video', label: 'Vídeo', icon: Video },
    { value: 'infografico', label: 'Infográfico', icon: ImageIcon },
    { value: 'quiz', label: 'Quiz', icon: FileText },
    { value: 'exercicio', label: 'Exercício', icon: FileText },
  ];

  useEffect(() => {
    carregarDisciplinas();
    carregarSeries();
    if (id) {
      carregarConteudo(id);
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

  async function carregarConteudo(conteudoId: string) {
    const { data } = await supabase
      .from('conteudos')
      .select('*')
      .eq('id', conteudoId)
      .single();

    if (data) {
      setFormData({
        titulo: data.titulo,
        descricao: data.descricao || '',
        tipo: data.tipo,
        conteudo_texto: data.conteudo_texto || '',
        url_video: data.url_video || '',
        url_arquivo: data.url_arquivo || '',
        duracao_minutos: data.duracao_minutos || 0,
        disciplina_id: data.disciplina_id,
        serie_id: data.serie_id,
        tags: data.tags || [],
        nivel_dificuldade: data.nivel_dificuldade || 3,
        pontos_valor: data.pontos_valor,
        status: data.status,
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSave = {
        ...formData,
        criador_id: usuario!.id,
      };

      if (id) {
        await supabase
          .from('conteudos')
          .update(dataToSave)
          .eq('id', id);
      } else {
        await supabase
          .from('conteudos')
          .insert(dataToSave);
      }

      navigate('/dashboard/pedagogo');
    } catch (error) {
      console.error('Erro ao salvar conteúdo:', error);
      alert('Erro ao salvar conteúdo. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  function adicionarTag() {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      });
      setTagInput('');
    }
  }

  function removerTag(tag: string) {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tag),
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
              onClick={() => navigate('/dashboard/pedagogo')}
            >
              Voltar
            </Button>
            <h1 className="text-3xl font-bold text-slate-900 mt-4">
              {id ? 'Editar Conteúdo' : 'Novo Conteúdo'}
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
                    <Input
                      label="Título do Conteúdo"
                      type="text"
                      value={formData.titulo}
                      onChange={(e) =>
                        setFormData({ ...formData, titulo: e.target.value })
                      }
                      required
                      placeholder="Ex: Introdução à Matemática Básica"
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
                        className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                        placeholder="Descreva o conteúdo de forma clara e objetiva..."
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Disciplina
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
                          Série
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
                  </div>
                </div>

                <div className="border-t-2 border-slate-100 pt-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4">
                    Tipo de Conteúdo
                  </h2>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                    {tiposConteudo.map((tipo) => {
                      const Icon = tipo.icon;
                      const isSelected = formData.tipo === tipo.value;

                      return (
                        <button
                          key={tipo.value}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, tipo: tipo.value })
                          }
                          className={`p-4 rounded-xl border-2 transition-all ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <Icon
                            className={`w-8 h-8 mx-auto mb-2 ${
                              isSelected ? 'text-blue-600' : 'text-slate-400'
                            }`}
                          />
                          <p
                            className={`text-sm font-medium ${
                              isSelected ? 'text-blue-900' : 'text-slate-700'
                            }`}
                          >
                            {tipo.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {formData.tipo === 'texto' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Conteúdo (Texto)
                      </label>
                      <textarea
                        value={formData.conteudo_texto}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            conteudo_texto: e.target.value,
                          })
                        }
                        rows={10}
                        className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-mono text-sm"
                        placeholder="Digite ou cole o conteúdo aqui..."
                      />
                    </div>
                  )}

                  {formData.tipo === 'video' && (
                    <Input
                      label="URL do Vídeo"
                      type="url"
                      value={formData.url_video}
                      onChange={(e) =>
                        setFormData({ ...formData, url_video: e.target.value })
                      }
                      placeholder="https://youtube.com/watch?v=..."
                      helperText="Cole o link do YouTube, Vimeo ou outro serviço"
                    />
                  )}

                  {(formData.tipo === 'audio' || formData.tipo === 'imagem') && (
                    <Input
                      label="URL do Arquivo"
                      type="url"
                      value={formData.url_arquivo}
                      onChange={(e) =>
                        setFormData({ ...formData, url_arquivo: e.target.value })
                      }
                      placeholder="https://..."
                      helperText="Cole o link do arquivo hospedado"
                    />
                  )}
                </div>

                <div className="border-t-2 border-slate-100 pt-6">
                  <h2 className="text-xl font-bold text-slate-900 mb-4">
                    Configurações Adicionais
                  </h2>

                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Dificuldade
                      </label>
                      <select
                        value={formData.dificuldade}
                        onChange={(e) =>
                          setFormData({ ...formData, dificuldade: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all"
                      >
                        <option value="facil">Fácil</option>
                        <option value="medio">Médio</option>
                        <option value="dificil">Difícil</option>
                      </select>
                    </div>

                    <Input
                      label="Duração (minutos)"
                      type="number"
                      value={formData.duracao_minutos}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          duracao_minutos: parseInt(e.target.value) || 0,
                        })
                      }
                      min="0"
                    />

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
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Tags
                    </label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            adicionarTag();
                          }
                        }}
                        placeholder="Digite uma tag e pressione Enter"
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={adicionarTag}
                      >
                        Adicionar
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="default"
                          className="flex items-center gap-2"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => removerTag(tag)}
                            className="hover:text-red-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 transition-all"
                    >
                      <option value="rascunho">Rascunho</option>
                      <option value="em_revisao">Em Revisão</option>
                      <option value="publicado">Publicado</option>
                      <option value="arquivado">Arquivado</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/dashboard/pedagogo')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                icon={<Save className="w-5 h-5" />}
                disabled={loading}
              >
                {loading ? 'Salvando...' : 'Salvar Conteúdo'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
