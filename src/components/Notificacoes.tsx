import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  X,
  MessageSquare,
  Award,
  BookOpen,
  DollarSign,
  AlertCircle,
  Info,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Badge } from './ui';
import type { Notificacao } from '../types/database';

export function Notificacoes() {
  const { usuario } = useAuth();
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [aberto, setAberto] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);

  useEffect(() => {
    if (usuario) {
      carregarNotificacoes();

      const intervalo = setInterval(carregarNotificacoes, 30000);
      return () => clearInterval(intervalo);
    }
  }, [usuario]);

  async function carregarNotificacoes() {
    try {
      const { data } = await supabase
        .from('notificacoes')
        .select('*')
        .eq('usuario_id', usuario!.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (data) {
        setNotificacoes(data);
        setNaoLidas(data.filter((n) => !n.lida).length);
      }
    } catch (error) {
      console.error('Erro ao carregar notificações:', error);
    }
  }

  async function marcarComoLida(id: string) {
    try {
      await supabase.from('notificacoes').update({ lida: true }).eq('id', id);
      await carregarNotificacoes();
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  }

  async function marcarTodasComoLidas() {
    try {
      await supabase
        .from('notificacoes')
        .update({ lida: true })
        .eq('usuario_id', usuario!.id)
        .eq('lida', false);
      await carregarNotificacoes();
    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);
    }
  }

  async function deletarNotificacao(id: string) {
    try {
      await supabase.from('notificacoes').delete().eq('id', id);
      await carregarNotificacoes();
    } catch (error) {
      console.error('Erro ao deletar notificação:', error);
    }
  }

  function getTipoIcon(tipo: string) {
    switch (tipo) {
      case 'mensagem':
        return <MessageSquare className="w-5 h-5 text-blue-600" />;
      case 'conquista':
        return <Award className="w-5 h-5 text-amber-600" />;
      case 'conteudo':
        return <BookOpen className="w-5 h-5 text-emerald-600" />;
      case 'financeiro':
        return <DollarSign className="w-5 h-5 text-green-600" />;
      case 'alerta':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-600" />;
      case 'sucesso':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-600" />;
    }
  }

  function getTipoBgColor(tipo: string) {
    switch (tipo) {
      case 'mensagem':
        return 'bg-blue-100';
      case 'conquista':
        return 'bg-amber-100';
      case 'conteudo':
        return 'bg-emerald-100';
      case 'financeiro':
        return 'bg-green-100';
      case 'alerta':
        return 'bg-red-100';
      case 'info':
        return 'bg-blue-100';
      case 'sucesso':
        return 'bg-green-100';
      default:
        return 'bg-slate-100';
    }
  }

  function formatarDataRelativa(data: string) {
    const agora = new Date();
    const notifData = new Date(data);
    const diffMs = agora.getTime() - notifData.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHoras = Math.floor(diffMs / 3600000);
    const diffDias = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Agora';
    if (diffMins < 60) return `Há ${diffMins} min`;
    if (diffHoras < 24) return `Há ${diffHoras}h`;
    if (diffDias === 1) return 'Ontem';
    if (diffDias < 7) return `Há ${diffDias} dias`;
    return notifData.toLocaleDateString('pt-BR');
  }

  return (
    <div className="relative">
      <button
        onClick={() => setAberto(!aberto)}
        className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors"
      >
        <Bell className="w-6 h-6 text-slate-700" />
        {naoLidas > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {naoLidas > 9 ? '9+' : naoLidas}
          </span>
        )}
      </button>

      {aberto && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setAberto(false)}
          />

          <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border-2 border-slate-100 z-50 max-h-[600px] flex flex-col">
            <div className="p-4 border-b-2 border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notificações
                {naoLidas > 0 && (
                  <Badge variant="primary" size="sm">
                    {naoLidas}
                  </Badge>
                )}
              </h3>
              {naoLidas > 0 && (
                <button
                  onClick={marcarTodasComoLidas}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Marcar todas como lidas
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              {notificacoes.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h4 className="font-semibold text-slate-900 mb-2">
                    Nenhuma notificação
                  </h4>
                  <p className="text-sm text-slate-600">
                    Você está em dia!
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notificacoes.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-4 hover:bg-slate-50 transition-colors ${
                        !notif.lida ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getTipoBgColor(
                            notif.tipo
                          )}`}
                        >
                          {getTipoIcon(notif.tipo)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <h4 className="font-semibold text-slate-900 text-sm">
                              {notif.titulo}
                            </h4>
                            {!notif.lida && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 ml-2 mt-1" />
                            )}
                          </div>

                          <p className="text-sm text-slate-600 mb-2">
                            {notif.conteudo}
                          </p>

                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-500">
                              {formatarDataRelativa(notif.created_at)}
                            </span>

                            <div className="flex items-center gap-2">
                              {!notif.lida && (
                                <button
                                  onClick={() => marcarComoLida(notif.id)}
                                  className="p-1 hover:bg-slate-100 rounded transition-colors"
                                  title="Marcar como lida"
                                >
                                  <Check className="w-4 h-4 text-slate-600" />
                                </button>
                              )}
                              <button
                                onClick={() => deletarNotificacao(notif.id)}
                                className="p-1 hover:bg-red-100 rounded transition-colors"
                                title="Remover"
                              >
                                <X className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
