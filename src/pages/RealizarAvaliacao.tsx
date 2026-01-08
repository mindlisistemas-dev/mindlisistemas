import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Send,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, Button, Badge } from '../components/ui';

interface Questao {
  id: string;
  ordem: number;
  exercicio: {
    id: string;
    enunciado: string;
    tipo: string;
    pontos: number;
    alternativas: Array<{
      id: string;
      texto: string;
      correta: boolean;
      ordem: number;
    }>;
  };
}

export function RealizarAvaliacao() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [avaliacao, setAvaliacao] = useState<any>(null);
  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [questaoAtual, setQuestaoAtual] = useState(0);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [tempoRestante, setTempoRestante] = useState(0);
  const [iniciada, setIniciada] = useState(false);
  const [finalizada, setFinalizada] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      carregarAvaliacao();
    }
  }, [id]);

  useEffect(() => {
    if (iniciada && tempoRestante > 0 && !finalizada) {
      const timer = setInterval(() => {
        setTempoRestante((prev) => {
          if (prev <= 1) {
            finalizarAvaliacao(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [iniciada, tempoRestante, finalizada]);

  async function carregarAvaliacao() {
    try {
      const { data: avaliacaoData } = await supabase
        .from('avaliacoes')
        .select(`
          *,
          disciplina:disciplinas(nome),
          exercicios:avaliacao_exercicios(
            ordem,
            exercicio:exercicios(
              id,
              enunciado,
              tipo,
              pontos,
              alternativas:alternativas_exercicio(
                id,
                texto,
                correta,
                ordem
              )
            )
          )
        `)
        .eq('id', id)
        .single();

      if (avaliacaoData) {
        setAvaliacao(avaliacaoData);
        const questoesOrdenadas = avaliacaoData.exercicios
          .map((q: any) => ({
            id: q.exercicio.id,
            ordem: q.ordem,
            exercicio: q.exercicio,
          }))
          .sort((a: any, b: any) => a.ordem - b.ordem);

        setQuestoes(questoesOrdenadas);
        setTempoRestante(avaliacaoData.duracao_minutos * 60);
      }
    } catch (error) {
      console.error('Erro ao carregar avaliação:', error);
    } finally {
      setLoading(false);
    }
  }

  function iniciarAvaliacao() {
    setIniciada(true);
  }

  function selecionarResposta(exercicioId: string, alternativaId: string) {
    setRespostas({ ...respostas, [exercicioId]: alternativaId });
  }

  async function finalizarAvaliacao(automatico = false) {
    if (!automatico) {
      if (
        !confirm(
          `Tem certeza que deseja finalizar?\n\nQuestões respondidas: ${
            Object.keys(respostas).length
          }/${questoes.length}`
        )
      ) {
        return;
      }
    }

    setFinalizada(true);

    try {
      let pontuacaoTotal = 0;
      let acertos = 0;

      const respostasParaSalvar = questoes.map((questao) => {
        const respostaId = respostas[questao.exercicio.id];
        const alternativaCorreta = questao.exercicio.alternativas.find(
          (a) => a.correta
        );
        const acertou = respostaId === alternativaCorreta?.id;

        if (acertou) {
          pontuacaoTotal += questao.exercicio.pontos;
          acertos++;
        }

        return {
          avaliacao_id: id,
          aluno_id: usuario!.id,
          exercicio_id: questao.exercicio.id,
          alternativa_selecionada_id: respostaId || null,
          correta: acertou,
          pontos_obtidos: acertou ? questao.exercicio.pontos : 0,
        };
      });

      const pontosTotais = questoes.reduce(
        (acc, q) => acc + q.exercicio.pontos,
        0
      );
      const notaFinal =
        (pontuacaoTotal / pontosTotais) * avaliacao.nota_maxima;

      await supabase.from('resultado_avaliacoes').insert({
        avaliacao_id: id,
        aluno_id: usuario!.id,
        nota_obtida: notaFinal,
        acertos,
        total_questoes: questoes.length,
        tempo_gasto_minutos: Math.ceil(
          (avaliacao.duracao_minutos * 60 - tempoRestante) / 60
        ),
        status: 'finalizado',
      });

      await supabase.from('resposta_avaliacoes').insert(respostasParaSalvar);

      setTimeout(() => {
        navigate(`/avaliacao/${id}/resultado`);
      }, 2000);
    } catch (error) {
      console.error('Erro ao finalizar avaliação:', error);
      alert('Erro ao finalizar avaliação. Tente novamente.');
    }
  }

  function formatTempo(segundos: number) {
    const minutos = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${minutos.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Carregando avaliação...</p>
        </div>
      </div>
    );
  }

  if (!avaliacao) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">Avaliação não encontrada</p>
          <Button variant="primary" onClick={() => navigate('/exercicios')}>
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  if (!iniciada) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 flex items-center justify-center p-6">
        <Card className="max-w-2xl w-full">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                {avaliacao.titulo}
              </h1>
              <p className="text-slate-600">{avaliacao.disciplina.nome}</p>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Questões:</span>
                <span className="font-bold text-slate-900">
                  {questoes.length}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Duração:</span>
                <span className="font-bold text-slate-900">
                  {avaliacao.duracao_minutos} minutos
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Nota Máxima:</span>
                <span className="font-bold text-slate-900">
                  {avaliacao.nota_maxima}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Nota Mínima:</span>
                <span className="font-bold text-slate-900">
                  {avaliacao.nota_minima_aprovacao}
                </span>
              </div>
            </div>

            {avaliacao.descricao && (
              <div className="p-4 bg-blue-50 border-2 border-blue-100 rounded-xl mb-6">
                <p className="text-sm text-blue-900">{avaliacao.descricao}</p>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                icon={<ArrowLeft className="w-5 h-5" />}
                onClick={() => navigate('/exercicios')}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                icon={<ArrowRight className="w-5 h-5" />}
                onClick={iniciarAvaliacao}
                className="flex-1"
              >
                Iniciar Avaliação
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (finalizada) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Avaliação Finalizada!
            </h2>
            <p className="text-slate-600 mb-6">
              Suas respostas foram enviadas com sucesso. Aguarde a correção.
            </p>
            <div className="text-sm text-slate-500">
              Redirecionando para o resultado...
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const questaoAtualData = questoes[questaoAtual];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {avaliacao.titulo}
            </h1>
            <p className="text-slate-600">
              Questão {questaoAtual + 1} de {questoes.length}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold ${
                tempoRestante < 300
                  ? 'bg-red-100 text-red-700'
                  : 'bg-blue-100 text-blue-700'
              }`}
            >
              <Clock className="w-5 h-5" />
              {formatTempo(tempoRestante)}
            </div>
          </div>
        </div>

        <div className="w-full bg-slate-200 rounded-full h-2">
          <div
            className="bg-purple-600 rounded-full h-2 transition-all"
            style={{
              width: `${((questaoAtual + 1) / questoes.length) * 100}%`,
            }}
          />
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="info">
                  {questaoAtualData.exercicio.pontos} pontos
                </Badge>
              </div>
              <h2 className="text-lg font-medium text-slate-900">
                {questaoAtualData.exercicio.enunciado}
              </h2>
            </div>

            <div className="space-y-3">
              {questaoAtualData.exercicio.alternativas
                .sort((a, b) => a.ordem - b.ordem)
                .map((alternativa, index) => {
                  const selecionada =
                    respostas[questaoAtualData.exercicio.id] === alternativa.id;
                  const letra = String.fromCharCode(65 + index);

                  return (
                    <button
                      key={alternativa.id}
                      onClick={() =>
                        selecionarResposta(
                          questaoAtualData.exercicio.id,
                          alternativa.id
                        )
                      }
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                        selecionada
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${
                            selecionada
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {letra}
                        </div>
                        <div className="flex-1 pt-1">{alternativa.texto}</div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            icon={<ArrowLeft className="w-5 h-5" />}
            onClick={() => setQuestaoAtual(questaoAtual - 1)}
            disabled={questaoAtual === 0}
          >
            Anterior
          </Button>

          <div className="text-sm text-slate-600">
            {Object.keys(respostas).length} de {questoes.length} respondidas
          </div>

          {questaoAtual === questoes.length - 1 ? (
            <Button
              variant="primary"
              icon={<Send className="w-5 h-5" />}
              onClick={() => finalizarAvaliacao()}
            >
              Finalizar
            </Button>
          ) : (
            <Button
              variant="primary"
              icon={<ArrowRight className="w-5 h-5" />}
              onClick={() => setQuestaoAtual(questaoAtual + 1)}
            >
              Próxima
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
