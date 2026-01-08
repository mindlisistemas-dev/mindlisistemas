import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Image,
  Video,
  Mic,
  Link,
  Search,
  Filter,
  Download,
  Upload,
  Tag,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../../components/ui';
import type { Conteudo, Disciplina, Serie } from '../../types/database';

interface ConteudoComRelacoes extends Conteudo {
  disciplina?: Disciplina;
  serie?: Serie;
  criador?: { nome_completo: string };
}

export function DashboardPedagogo() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [conteudos, setConteudos] = useState<ConteudoComRelacoes[]>([]);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [series, setSeries] = useState<Serie[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');
  const [busca, setBusca] = useState('');
  const [stats, setStats] = useState({
    total_conteudos: 0,
    publicados: 0,
    rascunhos: 0,
    em_revisao: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (usuario) {
      carregarDados();
    }
  }, [usuario]);

  async function carregarDados() {
    try {
      const [
        { data: conteudosData },
        { data: disciplinasData },
        { data: seriesData },
      ] = await Promise.all([
        supabase
          .from('conteudos')
          .select(`
            *,
            disciplina:disciplinas(*),
            serie:series(*),
            criador:usuarios(nome_completo)
          `)
          .order('created_at', { ascending: false }),
        supabase.from('disciplinas').select('*').eq('ativo', true).order('nome'),
        supabase.from('series').select('*').eq('ativo', true).order('ordem'),
      ]);

      setConteudos(conteudosData || []);
      setDisciplinas(disciplinasData || []);
      setSeries(seriesData || []);

      const stats = {
        total_conteudos: conteudosData?.length || 0,
        publicados: conteudosData?.filter(c => c.status === 'publicado').length || 0,
        rascunhos: conteudosData?.filter(c => c.status === 'rascunho').length || 0,
        em_revisao: conteudosData?.filter(c => c.status === 'em_revisao').length || 0,
      };

      setStats(stats);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  const conteudosFiltrados = conteudos.filter(conteudo => {
    const matchBusca = !busca ||
      conteudo.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      conteudo.descricao?.toLowerCase().includes(busca.toLowerCase());

    const matchStatus = filtroStatus === 'todos' || conteudo.status === filtroStatus;

    return matchBusca && matchStatus;
  });

  async function deletarConteudo(id: string) {
    if (!confirm('Tem certeza que deseja deletar este conteúdo?')) return;

    try {
      await supabase.from('conteudos').delete().eq('id', id);
      await carregarDados();
    } catch (error) {
      console.error('Erro ao deletar conteúdo:', error);
      alert('Erro ao deletar conteúdo. Tente novamente.');
    }
  }

  function getTipoIcon(tipo: string) {
    switch (tipo) {
      case 'video': return <Video className="w-5 h-5" />;
      case 'texto': return <FileText className="w-5 h-5" />;
      case 'audio': return <Mic className="w-5 h-5" />;
      case 'imagem': return <Image className="w-5 h-5" />;
      case 'link': return <Link className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case 'publicado':
        return <Badge variant="success" size="sm"><CheckCircle className="w-3 h-3 mr-1" />Publicado</Badge>;
      case 'rascunho':
        return <Badge variant="default" size="sm"><Edit className="w-3 h-3 mr-1" />Rascunho</Badge>;
      case 'em_revisao':
        return <Badge variant="warning" size="sm"><Clock className="w-3 h-3 mr-1" />Em Revisão</Badge>;
      case 'arquivado':
        return <Badge variant="default" size="sm">Arquivado</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Central de Conteúdo
            </h1>
            <p className="text-slate-600">
              Crie e gerencie conteúdos educacionais alinhados à BNCC
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" icon={<Download className="w-5 h-5" />}>
              Exportar
            </Button>
            <Button
              variant="primary"
              icon={<Plus className="w-5 h-5" />}
              onClick={() => navigate('/conteudo/novo')}
            >
              Novo Conteúdo
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-blue-100 rounded-xl p-3">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.total_conteudos}
              </div>
              <div className="text-sm text-slate-600">Total de Conteúdos</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-green-100 rounded-xl p-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.publicados}
              </div>
              <div className="text-sm text-slate-600">Publicados</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-amber-100 rounded-xl p-3">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.em_revisao}
              </div>
              <div className="text-sm text-slate-600">Em Revisão</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-slate-100 rounded-xl p-3">
                  <Edit className="w-6 h-6 text-slate-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.rascunhos}
              </div>
              <div className="text-sm text-slate-600">Rascunhos</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Biblioteca de Conteúdos</CardTitle>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Button
                    variant={filtroStatus === 'todos' ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setFiltroStatus('todos')}
                  >
                    Todos
                  </Button>
                  <Button
                    variant={filtroStatus === 'publicado' ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setFiltroStatus('publicado')}
                  >
                    Publicados
                  </Button>
                  <Button
                    variant={filtroStatus === 'rascunho' ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setFiltroStatus('rascunho')}
                  >
                    Rascunhos
                  </Button>
                  <Button
                    variant={filtroStatus === 'em_revisao' ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setFiltroStatus('em_revisao')}
                  >
                    Em Revisão
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <Input
                type="text"
                placeholder="Buscar conteúdos..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                icon={<Search className="w-5 h-5" />}
              />
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {conteudosFiltrados.map((conteudo) => (
                <div
                  key={conteudo.id}
                  className="group border-2 border-slate-100 rounded-xl p-4 hover:border-slate-200 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: conteudo.disciplina?.cor_hex + '20' || '#3B82F620',
                      }}
                    >
                      <div style={{ color: conteudo.disciplina?.cor_hex || '#3B82F6' }}>
                        {getTipoIcon(conteudo.tipo)}
                      </div>
                    </div>
                    {getStatusBadge(conteudo.status)}
                  </div>

                  <h3 className="font-bold text-slate-900 mb-2 line-clamp-2">
                    {conteudo.titulo}
                  </h3>

                  <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                    {conteudo.descricao}
                  </p>

                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="default" size="sm">
                      {conteudo.disciplina?.nome}
                    </Badge>
                    <Badge variant="default" size="sm">
                      {conteudo.serie?.nome}
                    </Badge>
                  </div>

                  {conteudo.tags && conteudo.tags.length > 0 && (
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      {conteudo.tags.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className="text-xs text-slate-500">
                      {conteudo.duracao_minutos} min
                    </span>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => navigate(`/conteudo/${conteudo.id}`)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Visualizar"
                      >
                        <Eye className="w-4 h-4 text-slate-600" />
                      </button>
                      <button
                        onClick={() => navigate(`/conteudo/editar/${conteudo.id}`)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-slate-600" />
                      </button>
                      <button
                        onClick={() => deletarConteudo(conteudo.id)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                        title="Deletar"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {conteudosFiltrados.length === 0 && (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  Nenhum conteúdo encontrado
                </h3>
                <p className="text-slate-600 mb-4">
                  {busca
                    ? 'Tente ajustar sua busca ou filtros'
                    : 'Comece criando seu primeiro conteúdo'}
                </p>
                <Button
                  variant="primary"
                  icon={<Plus className="w-5 h-5" />}
                  onClick={() => navigate('/conteudo/novo')}
                >
                  Criar Conteúdo
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Disciplinas Ativas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {disciplinas.slice(0, 8).map((disciplina) => {
                  const qtdConteudos = conteudos.filter(
                    c => c.disciplina_id === disciplina.id
                  ).length;

                  return (
                    <div
                      key={disciplina.id}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: disciplina.cor_hex + '20' }}
                        >
                          <BookOpen
                            className="w-5 h-5"
                            style={{ color: disciplina.cor_hex }}
                          />
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">
                            {disciplina.nome}
                          </div>
                          <div className="text-xs text-slate-600">
                            {qtdConteudos} conteúdos
                          </div>
                        </div>
                      </div>
                      <Badge variant="default" size="sm">
                        {disciplina.codigo}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Atividade Recente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {conteudos.slice(0, 6).map((conteudo) => (
                  <div
                    key={conteudo.id}
                    className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="w-2 h-2 rounded-full bg-blue-600 mt-2" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-900 line-clamp-1">
                        {conteudo.titulo}
                      </div>
                      <div className="text-xs text-slate-600">
                        {conteudo.status === 'publicado' ? 'Publicado' : 'Atualizado'} •{' '}
                        {new Date(conteudo.updated_at).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dicas de Criação</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 border-2 border-blue-100 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-900 text-sm mb-1">
                        Alinhe à BNCC
                      </div>
                      <div className="text-xs text-slate-600">
                        Use competências e habilidades corretas
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 border-2 border-emerald-100 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Tag className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-900 text-sm mb-1">
                        Use tags relevantes
                      </div>
                      <div className="text-xs text-slate-600">
                        Facilita a descoberta de conteúdos
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 border-2 border-amber-100 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Upload className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-900 text-sm mb-1">
                        Varie os formatos
                      </div>
                      <div className="text-xs text-slate-600">
                        Vídeos, textos, áudios e imagens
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
  );
}
