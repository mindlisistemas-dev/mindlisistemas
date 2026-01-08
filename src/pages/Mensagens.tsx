import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  Send,
  Search,
  MoreVertical,
  Paperclip,
  Image as ImageIcon,
  Smile,
  Check,
  CheckCheck,
  Clock,
  Circle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, Badge, Button, Input } from '../components/ui';
import type { Mensagem, Usuario } from '../types/database';

interface Conversa {
  id: string;
  outro_usuario: Usuario;
  ultima_mensagem: Mensagem;
  nao_lidas: number;
}

export function Mensagens() {
  const { usuario } = useAuth();
  const [conversas, setConversas] = useState<Conversa[]>([]);
  const [conversaSelecionada, setConversaSelecionada] = useState<Conversa | null>(null);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [novaMensagem, setNovaMensagem] = useState('');
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (usuario) {
      carregarConversas();
    }
  }, [usuario]);

  useEffect(() => {
    if (conversaSelecionada) {
      carregarMensagens(conversaSelecionada.id);
      marcarComoLida(conversaSelecionada.id);
    }
  }, [conversaSelecionada]);

  async function carregarConversas() {
    try {
      const { data } = await supabase
        .from('mensagens')
        .select(`
          *,
          remetente:usuarios!mensagens_remetente_id_fkey(*),
          destinatario:usuarios!mensagens_destinatario_id_fkey(*)
        `)
        .or(`remetente_id.eq.${usuario!.id},destinatario_id.eq.${usuario!.id}`)
        .order('created_at', { ascending: false });

      if (data) {
        const conversasMap = new Map<string, Conversa>();

        data.forEach((msg: any) => {
          const outroUsuarioId =
            msg.remetente_id === usuario!.id ? msg.destinatario_id : msg.remetente_id;
          const outroUsuario =
            msg.remetente_id === usuario!.id ? msg.destinatario : msg.remetente;

          if (!conversasMap.has(outroUsuarioId) ||
              new Date(msg.created_at) > new Date(conversasMap.get(outroUsuarioId)!.ultima_mensagem.created_at)) {
            const naoLidas = data.filter(
              (m: any) =>
                m.destinatario_id === usuario!.id &&
                m.remetente_id === outroUsuarioId &&
                !m.lida
            ).length;

            conversasMap.set(outroUsuarioId, {
              id: outroUsuarioId,
              outro_usuario: outroUsuario,
              ultima_mensagem: msg,
              nao_lidas: naoLidas,
            });
          }
        });

        setConversas(Array.from(conversasMap.values()));
        if (conversasMap.size > 0 && !conversaSelecionada) {
          setConversaSelecionada(Array.from(conversasMap.values())[0]);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar conversas:', error);
    } finally {
      setLoading(false);
    }
  }

  async function carregarMensagens(outroUsuarioId: string) {
    try {
      const { data } = await supabase
        .from('mensagens')
        .select('*')
        .or(
          `and(remetente_id.eq.${usuario!.id},destinatario_id.eq.${outroUsuarioId}),and(remetente_id.eq.${outroUsuarioId},destinatario_id.eq.${usuario!.id})`
        )
        .order('created_at', { ascending: true });

      setMensagens(data || []);
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    }
  }

  async function marcarComoLida(outroUsuarioId: string) {
    try {
      await supabase
        .from('mensagens')
        .update({ lida: true })
        .eq('destinatario_id', usuario!.id)
        .eq('remetente_id', outroUsuarioId);
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  }

  async function enviarMensagem() {
    if (!novaMensagem.trim() || !conversaSelecionada) return;

    try {
      const { data } = await supabase
        .from('mensagens')
        .insert({
          remetente_id: usuario!.id,
          destinatario_id: conversaSelecionada.id,
          conteudo: novaMensagem,
          tipo: 'texto',
          lida: false,
        })
        .select()
        .single();

      if (data) {
        setMensagens([...mensagens, data]);
        setNovaMensagem('');
        await carregarConversas();
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    }
  }

  function formatarHora(data: string) {
    return new Date(data).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function formatarDataRelativa(data: string) {
    const agora = new Date();
    const msgData = new Date(data);
    const diffMs = agora.getTime() - msgData.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHoras = Math.floor(diffMs / 3600000);
    const diffDias = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Agora';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHoras < 24) return `${diffHoras}h`;
    if (diffDias < 7) return `${diffDias}d`;
    return msgData.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }

  const conversasFiltradas = conversas.filter(
    (c) =>
      !busca ||
      c.outro_usuario.nome_completo.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <Card className="overflow-hidden" padding="none">
          <div className="grid lg:grid-cols-12 h-[calc(100vh-8rem)]">
            <div className="lg:col-span-4 border-r-2 border-slate-100 flex flex-col">
              <div className="p-6 border-b-2 border-slate-100">
                <h1 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <MessageSquare className="w-7 h-7 text-blue-600" />
                  Mensagens
                </h1>
                <Input
                  type="text"
                  placeholder="Buscar conversas..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  icon={<Search className="w-5 h-5" />}
                />
              </div>

              <div className="flex-1 overflow-y-auto">
                {conversasFiltradas.length === 0 ? (
                  <div className="p-6 text-center">
                    <MessageSquare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600">Nenhuma conversa encontrada</p>
                  </div>
                ) : (
                  conversasFiltradas.map((conversa) => (
                    <div
                      key={conversa.id}
                      onClick={() => setConversaSelecionada(conversa)}
                      className={`p-4 border-b border-slate-100 cursor-pointer transition-all ${
                        conversaSelecionada?.id === conversa.id
                          ? 'bg-blue-50 border-l-4 border-l-blue-600'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative flex-shrink-0">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">
                            {conversa.outro_usuario.nome_completo.charAt(0)}
                          </div>
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-slate-900 truncate">
                              {conversa.outro_usuario.nome_completo}
                            </h3>
                            <span className="text-xs text-slate-500 flex-shrink-0 ml-2">
                              {formatarDataRelativa(conversa.ultima_mensagem.created_at)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-600 truncate">
                              {conversa.ultima_mensagem.remetente_id === usuario!.id && (
                                <CheckCheck className="w-4 h-4 inline mr-1 text-blue-600" />
                              )}
                              {conversa.ultima_mensagem.conteudo}
                            </p>
                            {conversa.nao_lidas > 0 && (
                              <Badge variant="primary" size="sm" className="ml-2">
                                {conversa.nao_lidas}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col">
              {conversaSelecionada ? (
                <>
                  <div className="p-6 border-b-2 border-slate-100 flex items-center justify-between bg-white">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">
                        {conversaSelecionada.outro_usuario.nome_completo.charAt(0)}
                      </div>
                      <div>
                        <h2 className="font-bold text-slate-900">
                          {conversaSelecionada.outro_usuario.nome_completo}
                        </h2>
                        <p className="text-sm text-slate-600 flex items-center gap-1">
                          <Circle className="w-2 h-2 fill-green-500 text-green-500" />
                          Online
                        </p>
                      </div>
                    </div>

                    <Button variant="ghost" size="sm" icon={<MoreVertical className="w-5 h-5" />} />
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
                    {mensagens.map((msg) => {
                      const isMine = msg.remetente_id === usuario!.id;

                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-md px-4 py-3 rounded-2xl ${
                              isMine
                                ? 'bg-blue-600 text-white rounded-br-sm'
                                : 'bg-white text-slate-900 rounded-bl-sm shadow-sm'
                            }`}
                          >
                            <p className="text-sm leading-relaxed">{msg.conteudo}</p>
                            <div
                              className={`flex items-center gap-1 mt-1 text-xs ${
                                isMine ? 'text-blue-100 justify-end' : 'text-slate-500'
                              }`}
                            >
                              <span>{formatarHora(msg.created_at)}</span>
                              {isMine && (
                                msg.lida ? (
                                  <CheckCheck className="w-3 h-3" />
                                ) : (
                                  <Check className="w-3 h-3" />
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-6 border-t-2 border-slate-100 bg-white">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Paperclip className="w-5 h-5" />}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<ImageIcon className="w-5 h-5" />}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Smile className="w-5 h-5" />}
                      />

                      <Input
                        type="text"
                        placeholder="Digite sua mensagem..."
                        value={novaMensagem}
                        onChange={(e) => setNovaMensagem(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            enviarMensagem();
                          }
                        }}
                        className="flex-1"
                      />

                      <Button
                        variant="primary"
                        icon={<Send className="w-5 h-5" />}
                        onClick={enviarMensagem}
                        disabled={!novaMensagem.trim()}
                      >
                        Enviar
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center bg-slate-50">
                  <div className="text-center">
                    <MessageSquare className="w-24 h-24 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">
                      Selecione uma conversa
                    </h3>
                    <p className="text-slate-600">
                      Escolha uma conversa para começar a enviar mensagens
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
