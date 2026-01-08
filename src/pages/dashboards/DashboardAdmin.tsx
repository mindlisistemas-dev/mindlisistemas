import React, { useEffect, useState } from 'react';
import {
  School,
  Users,
  DollarSign,
  TrendingUp,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowUp,
  ArrowDown,
  Plus,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../../components/ui';
import type { Escola } from '../../types/database';

interface Stats {
  total_escolas: number;
  escolas_ativas: number;
  total_alunos: number;
  receita_mes: number;
  crescimento: number;
}

export function DashboardAdmin() {
  const [escolas, setEscolas] = useState<Escola[]>([]);
  const [stats, setStats] = useState<Stats>({
    total_escolas: 0,
    escolas_ativas: 0,
    total_alunos: 0,
    receita_mes: 0,
    crescimento: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    try {
      const { data: escolasData } = await supabase
        .from('escolas')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      const { data: usuariosData } = await supabase
        .from('usuarios')
        .select('id')
        .is('deleted_at', null);

      const { data: transacoesData } = await supabase
        .from('transacoes')
        .select('valor_bruto, split_editora')
        .eq('status', 'aprovada')
        .gte('created_at', new Date(new Date().setDate(1)).toISOString());

      const receitaMes = transacoesData?.reduce((acc, t) => acc + (t.split_editora || 0), 0) || 0;
      const escolasAtivas = escolasData?.filter(e => e.status === 'ativo').length || 0;

      setEscolas(escolasData || []);
      setStats({
        total_escolas: escolasData?.length || 0,
        escolas_ativas: escolasAtivas,
        total_alunos: usuariosData?.length || 0,
        receita_mes: receitaMes,
        crescimento: 12.5,
      });
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50 to-orange-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard Admin Master</h1>
            <p className="text-slate-600">Visão geral da plataforma MINDLI</p>
          </div>

          <Button variant="primary" icon={<Plus className="w-5 h-5" />}>
            Nova Escola
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-blue-100 rounded-xl p-3">
                  <School className="w-6 h-6 text-blue-600" />
                </div>
                <Badge variant="success" size="sm">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  {stats.crescimento}%
                </Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.total_escolas}
              </div>
              <div className="text-sm text-slate-600">Escolas Parceiras</div>
              <div className="text-xs text-slate-500 mt-2">
                {stats.escolas_ativas} ativas
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-emerald-100 rounded-xl p-3">
                  <Users className="w-6 h-6 text-emerald-600" />
                </div>
                <Badge variant="success" size="sm">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  8.2%
                </Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {stats.total_alunos.toLocaleString('pt-BR')}
              </div>
              <div className="text-sm text-slate-600">Alunos Ativos</div>
              <div className="text-xs text-slate-500 mt-2">+234 este mês</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-amber-100 rounded-xl p-3">
                  <DollarSign className="w-6 h-6 text-amber-600" />
                </div>
                <Badge variant="success" size="sm">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  15.3%
                </Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">
                {formatCurrency(stats.receita_mes)}
              </div>
              <div className="text-sm text-slate-600">MRR (Receita Recorrente)</div>
              <div className="text-xs text-slate-500 mt-2">Mês atual</div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-purple-100 rounded-xl p-3">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <Badge variant="info" size="sm">
                  <Activity className="w-3 h-3 mr-1" />
                  Live
                </Badge>
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-1">98.5%</div>
              <div className="text-sm text-slate-600">Taxa de Retenção</div>
              <div className="text-xs text-slate-500 mt-2">Últimos 90 dias</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Escolas Parceiras</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-slate-100">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          Escola
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          Cidade
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">
                          Status
                        </th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                          Alunos
                        </th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">
                          MRR
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {escolas.slice(0, 10).map((escola) => (
                        <tr
                          key={escola.id}
                          className="border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                                {escola.nome.charAt(0)}
                              </div>
                              <div>
                                <div className="font-medium text-slate-900">
                                  {escola.nome}
                                </div>
                                <div className="text-xs text-slate-500">{escola.cnpj}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-600">
                            {escola.cidade}, {escola.estado}
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              variant={
                                escola.status === 'ativo'
                                  ? 'success'
                                  : escola.status === 'trial'
                                  ? 'info'
                                  : 'warning'
                              }
                              size="sm"
                            >
                              {escola.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right text-sm font-medium text-slate-900">
                            {Math.floor(Math.random() * 500) + 100}
                          </td>
                          <td className="py-3 px-4 text-right text-sm font-medium text-slate-900">
                            {formatCurrency(Math.random() * 50000 + 10000)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Alertas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        3 escolas com pagamento pendente
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        Verificar inadimplência
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        5 contratos próximos do vencimento
                      </div>
                      <div className="text-xs text-slate-600 mt-1">Renovação necessária</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        12 novos feedbacks positivos
                      </div>
                      <div className="text-xs text-slate-600 mt-1">Última semana</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Atividade Recente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-600" />
                      <div className="flex-1">
                        <div className="text-sm text-slate-900">Nova escola cadastrada</div>
                        <div className="text-xs text-slate-500">Há {i} hora(s)</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
