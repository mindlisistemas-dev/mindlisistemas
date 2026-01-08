import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle,
  XCircle,
  Clock,
  Trophy,
  Star,
  ArrowRight,
  ArrowLeft,
  Send,
  RotateCcw,
  Lightbulb,
  Target,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../components/ui';
import type { Exercicio, RespostaExercicio } from '../types/database';

interface ExercicioComDados extends Exercicio {
  conteudo?: any;
  disciplina?: any;
}

interface AlternativaExercicio {
  id: string;
  texto: string;
  correta: boolean;
}

export function Exercicios() {
  const { usuario } = useAuth();
  const [exercicios, setExercicios] = useState<ExercicioComDados[]>([]);
  const [exercicioAtual, setExercicioAtual] = useState<ExercicioComDados | null>(null);
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [respostaSelecionada, setRespostaSelecionada] = useState<string | null>(null);
  const [respostaEnviada, setRespostaEnviada] = useState(false);
  const [acertou, setAcertou] = useState(false);
  const [pontos, setPontos] = useState(0);
  const [tempo, setTempo] = useState(0);
  const [inicioTempo, setInicioTempo] = useState<Date | null>(null);
  const [estatisticas, setEstatisticas] = useState({
    total: 0,
    acertos: 0,
    erros: 0,
    percentual: 0,
  });
  const [loading, setLoading] = useState(true);
  const [modo, setModo] = useState<'lista' | 'resolver'>('lista');

  useEffect(() => {
    if (usuario) {
      carregarExercicios();
      carregarEstatisticas();
    }
  }, [usuario]);

  useEffect(() => {
    let intervalo: NodeJS.Timeout;
    if (modo === 'resolver' && exercicioAtual && !respostaEnviada) {
      intervalo = setInterval(() => {
        setTempo((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(intervalo);
  }, [modo, exercicioAtual, respostaEnviada]);

  async function carregarExercicios() {
    try {
      const { data } = await supabase
        .from('exercicios')
        .select(`
          *,
          conteudo:conteudos(*),
          disciplina:disciplinas(*)
        `)
        .is('ativo', true)
        .order('created_at', { ascending: false })
        .limit(20);

      setExercicios(data || []);
    } catch (error) {
      console.error('Erro ao carregar exercícios:', error);
    } finally {
      setLoading(false);
    }
  }

  async function carregarEstatisticas() {
    try {
      const { data } = await supabase
        .from('respostas_alunos')
        .select('acerto')
        .eq('aluno_id', usuario!.id);

      if (data) {
        const acertos = data.filter((r) => r.acerto).length;
        const erros = data.length - acertos;
        const percentual = data.length > 0 ? Math.round((acertos / data.length) * 100) : 0;

        setEstatisticas({
          total: data.length,
          acertos,
          erros,
          percentual,
        });
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  }

  function iniciarExercicio(exercicio: ExercicioComDados, indice: number) {
    setExercicioAtual(exercicio);
    setIndiceAtual(indice);
    setModo('resolver');
    setRespostaSelecionada(null);
    setRespostaEnviada(false);
    setAcertou(false);
    setTempo(0);
    setInicioTempo(new Date());
  }

  async function enviarResposta() {
    if (!respostaSelecionada || !exercicioAtual) return;

    const alternativas = exercicioAtual.alternativas as AlternativaExercicio[];
    const alternativaCorreta = alternativas.find((a) => a.correta);
    const correta = respostaSelecionada === alternativaCorreta?.id;

    setAcertou(correta);
    setRespostaEnviada(true);

    if (correta) {
      const pontosGanhos = 10;
      setPontos(pontos + pontosGanhos);
    }

    try {
      await supabase.from('respostas_alunos').insert({
        aluno_id: usuario!.id,
        exercicio_id: exercicioAtual.id,
        resposta_dada: respostaSelecionada,
        acerto: correta,
        pontos_obtidos: correta ? 10 : 0,
        tempo_resposta_seg: tempo,
      });

      await carregarEstatisticas();
    } catch (error) {
      console.error('Erro ao salvar resposta:', error);
    }
  }

  function proximoExercicio() {
    if (indiceAtual < exercicios.length - 1) {
      iniciarExercicio(exercicios[indiceAtual + 1], indiceAtual + 1);
    } else {
      setModo('lista');
    }
  }

  function exercicioAnterior() {
    if (indiceAtual > 0) {
      iniciarExercicio(exercicios[indiceAtual - 1], indiceAtual - 1);
    }
  }

  function formatarTempo(segundos: number) {
    const mins = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function getDificuldadeBadge(dificuldade: string) {
    switch (dificuldade) {
      case 'facil':
        return <Badge variant="success" size="sm">Fácil</Badge>;
      case 'medio':
        return <Badge variant="warning" size="sm">Médio</Badge>;
      case 'dificil':
        return <Badge variant="error" size="sm">Difícil</Badge>;
      default:
        return <Badge variant="default" size="sm">{dificuldade}</Badge>;
    }
  }

  if (modo === 'resolver' && exercicioAtual) {
    const alternativas = exercicioAtual.alternativas as AlternativaExercicio[];
    const alternativaCorreta = alternativas.find((a) => a.correta);

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              icon={<ArrowLeft className="w-5 h-5" />}
              onClick={() => setModo('lista')}
            >
              Voltar
            </Button>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="font-mono font-bold text-slate-900">
                  {formatarTempo(tempo)}
                </span>
              </div>

              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm">
                <Trophy className="w-5 h-5 text-amber-600" />
                <span className="font-bold text-slate-900">{pontos} pts</span>
              </div>
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{
                      backgroundColor: exercicioAtual.disciplina?.cor_hex + '20' || '#3B82F620',
                    }}
                  >
                    <BookOpen
                      className="w-6 h-6"
                      style={{ color: exercicioAtual.disciplina?.cor_hex || '#3B82F6' }}
                    />
                  </div>
                  <div>
                    <Badge variant="default" size="sm">
                      {exercicioAtual.disciplina?.nome}
                    </Badge>
                    <div className="text-xs text-slate-600 mt-1">
                      Questão {indiceAtual + 1} de {exercicios.length}
                    </div>
                  </div>
                </div>
                {getDificuldadeBadge(exercicioAtual.dificuldade)}
              </div>

              <div className="mb-6 p-6 bg-slate-50 rounded-xl border-2 border-slate-100">
                <h2 className="text-xl font-bold text-slate-900 mb-4">
                  {exercicioAtual.enunciado}
                </h2>
                {exercicioAtual.contexto && (
                  <p className="text-slate-700 leading-relaxed">
                    {exercicioAtual.contexto}
                  </p>
                )}
              </div>

              <div className="space-y-3 mb-6">
                {alternativas.map((alternativa, idx) => {
                  const isSelected = respostaSelecionada === alternativa.id;
                  const isCorrect = alternativa.correta;
                  const showResult = respostaEnviada;

                  let borderColor = 'border-slate-200';
                  let bgColor = 'bg-white';

                  if (showResult) {
                    if (isCorrect) {
                      borderColor = 'border-green-500';
                      bgColor = 'bg-green-50';
                    } else if (isSelected && !isCorrect) {
                      borderColor = 'border-red-500';
                      bgColor = 'bg-red-50';
                    }
                  } else if (isSelected) {
                    borderColor = 'border-blue-500';
                    bgColor = 'bg-blue-50';
                  }

                  return (
                    <button
                      key={alternativa.id}
                      onClick={() => !respostaEnviada && setRespostaSelecionada(alternativa.id)}
                      disabled={respostaEnviada}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${borderColor} ${bgColor} ${
                        !respostaEnviada ? 'hover:shadow-md cursor-pointer' : 'cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 font-bold ${
                          showResult && isCorrect
                            ? 'bg-green-500 border-green-500 text-white'
                            : showResult && isSelected && !isCorrect
                            ? 'bg-red-500 border-red-500 text-white'
                            : isSelected
                            ? 'bg-blue-500 border-blue-500 text-white'
                            : 'border-slate-300 text-slate-600'
                        }`}>
                          {showResult && isCorrect ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : showResult && isSelected && !isCorrect ? (
                            <XCircle className="w-5 h-5" />
                          ) : (
                            String.fromCharCode(65 + idx)
                          )}
                        </div>
                        <span className="text-slate-900 flex-1">{alternativa.texto}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {respostaEnviada && (
                <div className={`p-6 rounded-xl border-2 mb-6 ${
                  acertou
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start gap-4">
                    {acertou ? (
                      <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-7 h-7 text-white" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                        <XCircle className="w-7 h-7 text-white" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className={`text-lg font-bold mb-2 ${
                        acertou ? 'text-green-900' : 'text-red-900'
                      }`}>
                        {acertou ? 'Parabéns! Resposta Correta! 🎉' : 'Ops! Resposta Incorreta'}
                      </h3>
                      {exercicioAtual.explicacao && (
                        <div className={`text-sm ${acertou ? 'text-green-800' : 'text-red-800'}`}>
                          <div className="flex items-center gap-2 mb-2">
                            <Lightbulb className="w-4 h-4" />
                            <span className="font-semibold">Explicação:</span>
                          </div>
                          <p>{exercicioAtual.explicacao}</p>
                        </div>
                      )}
                      {acertou && (
                        <div className="mt-3 flex items-center gap-2 text-green-700">
                          <Star className="w-5 h-5 fill-current" />
                          <span className="font-semibold">+10 pontos ganhos!</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  icon={<ArrowLeft className="w-5 h-5" />}
                  onClick={exercicioAnterior}
                  disabled={indiceAtual === 0}
                >
                  Anterior
                </Button>

                {!respostaEnviada ? (
                  <Button
                    variant="primary"
                    size="lg"
                    icon={<Send className="w-5 h-5" />}
                    onClick={enviarResposta}
                    disabled={!respostaSelecionada}
                  >
                    Enviar Resposta
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    icon={<ArrowRight className="w-5 h-5" />}
                    onClick={proximoExercicio}
                  >
                    {indiceAtual < exercicios.length - 1 ? 'Próxima Questão' : 'Finalizar'}
                  </Button>
                )}

                <Button
                  variant="ghost"
                  icon={<ArrowRight className="w-5 h-5" />}
                  onClick={proximoExercicio}
                  disabled={indiceAtual === exercicios.length - 1}
                >
                  Próxima
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Exercícios</h1>
          <p className="text-slate-600">Pratique e aprimore seus conhecimentos</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-blue-100 rounded-xl p-3">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {estatisticas.total}
              </div>
              <div className="text-sm text-slate-600">Total Realizados</div>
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
                {estatisticas.acertos}
              </div>
              <div className="text-sm text-slate-600">Acertos</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-red-100 rounded-xl p-3">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {estatisticas.erros}
              </div>
              <div className="text-sm text-slate-600">Erros</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-amber-100 rounded-xl p-3">
                  <Trophy className="w-6 h-6 text-amber-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {estatisticas.percentual}%
              </div>
              <div className="text-sm text-slate-600">Taxa de Acerto</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Exercícios Disponíveis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exercicios.map((exercicio, idx) => (
                <div
                  key={exercicio.id}
                  className="group border-2 border-slate-100 rounded-xl p-4 hover:border-blue-200 hover:shadow-lg transition-all cursor-pointer"
                  onClick={() => iniciarExercicio(exercicio, idx)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: exercicio.disciplina?.cor_hex + '20' || '#3B82F620',
                      }}
                    >
                      <BookOpen
                        className="w-6 h-6"
                        style={{ color: exercicio.disciplina?.cor_hex || '#3B82F6' }}
                      />
                    </div>
                    {getDificuldadeBadge(exercicio.dificuldade)}
                  </div>

                  <h3 className="font-bold text-slate-900 mb-2 line-clamp-2">
                    {exercicio.enunciado}
                  </h3>

                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="default" size="sm">
                      {exercicio.disciplina?.nome}
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {exercicio.pontos_valor} pts
                    </span>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    icon={<ArrowRight className="w-4 h-4" />}
                    className="w-full group-hover:shadow-md transition-all"
                  >
                    Resolver
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
