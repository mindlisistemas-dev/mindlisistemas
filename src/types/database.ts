export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type TipoPerfil =
  | 'admin_master'
  | 'gestor_escolar'
  | 'diretor'
  | 'professor'
  | 'pedagogo'
  | 'aluno'
  | 'pais';

export type StatusUsuario = 'ativo' | 'inativo' | 'suspenso' | 'pendente';
export type StatusContrato = 'ativo' | 'suspenso' | 'cancelado' | 'trial';
export type TipoContrato = 'percentual' | 'revenda' | 'flat_fee' | 'hibrido';
export type NivelEnsinoTipo = 'maternal' | 'fundamental_1' | 'fundamental_2' | 'medio';
export type TipoConteudo = 'microlearning' | 'video' | 'texto' | 'quiz' | 'exercicio' | 'projeto' | 'simulacao' | 'ra' | 'rv';
export type StatusConteudo = 'rascunho' | 'revisao' | 'aprovado' | 'publicado' | 'arquivado';
export type TipoExercicio = 'multipla_escolha' | 'verdadeiro_falso' | 'dissertativa' | 'associacao' | 'preencher_lacunas';
export type StatusTransacao = 'pendente' | 'aprovada' | 'recusada' | 'estornada' | 'cancelada';
export type TipoNotificacao = 'info' | 'alerta' | 'sucesso' | 'erro' | 'tarefa';
export type StatusFeedback = 'novo' | 'em_analise' | 'resolvido' | 'rejeitado';

export interface Database {
  public: {
    Tables: {
      escolas: {
        Row: {
          id: string;
          nome: string;
          nome_fantasia: string | null;
          cnpj: string | null;
          email: string;
          telefone: string | null;
          endereco: string | null;
          cidade: string | null;
          estado: string | null;
          cep: string | null;
          logo_url: string | null;
          cor_primaria: string;
          cor_secundaria: string;
          status: StatusContrato;
          data_inicio: string;
          data_fim: string | null;
          configuracoes: Json;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: Omit<Database['public']['Tables']['escolas']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['escolas']['Insert']>;
      };
      usuarios: {
        Row: {
          id: string;
          escola_id: string | null;
          nome_completo: string;
          email: string;
          cpf: string | null;
          telefone: string | null;
          data_nascimento: string | null;
          avatar_url: string | null;
          bio: string | null;
          status: StatusUsuario;
          ultimo_acesso: string | null;
          preferencias: Json;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: Omit<Database['public']['Tables']['usuarios']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['usuarios']['Insert']>;
      };
      perfis: {
        Row: {
          id: string;
          nome: string;
          tipo: TipoPerfil;
          descricao: string | null;
          nivel_hierarquia: number;
          cor_hex: string | null;
          icone: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['perfis']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['perfis']['Insert']>;
      };
      usuario_perfis: {
        Row: {
          id: string;
          usuario_id: string;
          perfil_id: string;
          escola_id: string | null;
          ativo: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['usuario_perfis']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['usuario_perfis']['Insert']>;
      };
      niveis_ensino: {
        Row: {
          id: string;
          nome: string;
          tipo: NivelEnsinoTipo;
          ordem: number;
          descricao: string | null;
          icone: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['niveis_ensino']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['niveis_ensino']['Insert']>;
      };
      series: {
        Row: {
          id: string;
          nivel_ensino_id: string;
          nome: string;
          ordem: number;
          idade_minima: number | null;
          idade_maxima: number | null;
          cor_hex: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['series']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['series']['Insert']>;
      };
      disciplinas: {
        Row: {
          id: string;
          nome: string;
          codigo: string | null;
          descricao: string | null;
          cor_hex: string | null;
          icone: string | null;
          ordem: number | null;
          ativo: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['disciplinas']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['disciplinas']['Insert']>;
      };
      turmas: {
        Row: {
          id: string;
          escola_id: string;
          serie_id: string;
          nome: string;
          ano_letivo: number;
          turno: string | null;
          sala: string | null;
          max_alunos: number;
          professor_responsavel_id: string | null;
          ativo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['turmas']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['turmas']['Insert']>;
      };
      conteudos: {
        Row: {
          id: string;
          serie_id: string | null;
          disciplina_id: string | null;
          titulo: string;
          descricao: string | null;
          tipo: TipoConteudo;
          duracao_minutos: number | null;
          thumbnail_url: string | null;
          conteudo_url: string | null;
          conteudo_json: Json | null;
          alinhamento_bncc: string[] | null;
          palavras_chave: string[] | null;
          ordem: number | null;
          dificuldade: number;
          status: StatusConteudo;
          criador_id: string | null;
          aprovador_id: string | null;
          versao: number;
          conteudo_pai_id: string | null;
          created_at: string;
          updated_at: string;
          publicado_em: string | null;
        };
        Insert: Omit<Database['public']['Tables']['conteudos']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['conteudos']['Insert']>;
      };
      exercicios: {
        Row: {
          id: string;
          conteudo_id: string | null;
          serie_id: string | null;
          disciplina_id: string | null;
          enunciado: string;
          tipo: TipoExercicio;
          dificuldade: number;
          pontos: number;
          tempo_estimado_segundos: number | null;
          alinhamento_bncc: string[] | null;
          opcoes: Json | null;
          resposta_correta: Json | null;
          explicacao: string | null;
          dicas: Json | null;
          ordem: number | null;
          ativo: boolean;
          criador_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['exercicios']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['exercicios']['Insert']>;
      };
      respostas_alunos: {
        Row: {
          id: string;
          exercicio_id: string;
          aluno_id: string;
          resposta: Json;
          correta: boolean | null;
          pontos_obtidos: number;
          tempo_resposta_segundos: number | null;
          tentativa: number;
          feedback_ia: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['respostas_alunos']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['respostas_alunos']['Insert']>;
      };
      progresso_alunos: {
        Row: {
          id: string;
          aluno_id: string;
          conteudo_id: string | null;
          serie_id: string | null;
          disciplina_id: string | null;
          percentual_concluido: number;
          tempo_total_segundos: number;
          ultima_interacao: string;
          concluido_em: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['progresso_alunos']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['progresso_alunos']['Insert']>;
      };
      pontos_alunos: {
        Row: {
          id: string;
          aluno_id: string;
          disciplina_id: string | null;
          pontos: number;
          nivel: number;
          xp_atual: number;
          xp_proximo_nivel: number;
          ranking_turma: number | null;
          ranking_escola: number | null;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['pontos_alunos']['Row'], 'id' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['pontos_alunos']['Insert']>;
      };
      badges: {
        Row: {
          id: string;
          nome: string;
          descricao: string | null;
          icone: string | null;
          cor_hex: string | null;
          criterio: Json;
          raro: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['badges']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['badges']['Insert']>;
      };
      notificacoes: {
        Row: {
          id: string;
          usuario_id: string;
          tipo: TipoNotificacao;
          titulo: string;
          mensagem: string;
          link_url: string | null;
          lida: boolean;
          lida_em: string | null;
          dados_extras: Json | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['notificacoes']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['notificacoes']['Insert']>;
      };
      transacoes: {
        Row: {
          id: string;
          assinatura_id: string | null;
          escola_id: string;
          valor_bruto: number;
          split_editora: number;
          split_escola: number;
          taxa_gateway: number;
          valor_liquido: number;
          status: StatusTransacao;
          gateway_transacao_id: string | null;
          gateway_nome: string | null;
          metodo_pagamento: string | null;
          data_vencimento: string | null;
          data_pagamento: string | null;
          descricao: string | null;
          competencia_mes: number | null;
          competencia_ano: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['transacoes']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['transacoes']['Insert']>;
      };
      feedbacks: {
        Row: {
          id: string;
          usuario_id: string;
          categoria: string | null;
          titulo: string;
          descricao: string;
          pagina_url: string | null;
          anexos: string[] | null;
          prioridade: number;
          status: StatusFeedback;
          resposta: string | null;
          respondido_por_id: string | null;
          respondido_em: string | null;
          votos_positivos: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['feedbacks']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['feedbacks']['Insert']>;
      };
      modelos_comissao: {
        Row: {
          id: string;
          nome: string;
          tipo: TipoContrato;
          percentual_editora: number | null;
          percentual_escola: number | null;
          valor_fixo_editora: number | null;
          valor_fixo_escola: number | null;
          valor_por_aluno: number | null;
          descricao: string | null;
          ativo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['modelos_comissao']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['modelos_comissao']['Insert']>;
      };
    };
    Views: {};
    Functions: {
      has_permission: {
        Args: {
          user_id: string;
          module_name: string;
          action_name: string;
        };
        Returns: boolean;
      };
      calcular_pontos_aluno: {
        Args: {
          aluno_uuid: string;
          disciplina_uuid: string | null;
        };
        Returns: number;
      };
    };
    Enums: {
      tipo_perfil: TipoPerfil;
      status_usuario: StatusUsuario;
      status_contrato: StatusContrato;
      tipo_contrato: TipoContrato;
      nivel_ensino_tipo: NivelEnsinoTipo;
      tipo_conteudo: TipoConteudo;
      status_conteudo: StatusConteudo;
      tipo_exercicio: TipoExercicio;
      status_transacao: StatusTransacao;
      tipo_notificacao: TipoNotificacao;
      status_feedback: StatusFeedback;
    };
  };
}

export interface Usuario extends Database['public']['Tables']['usuarios']['Row'] {
  perfis?: UsuarioPerfil[];
  escola?: Escola;
}

export interface UsuarioPerfil extends Database['public']['Tables']['usuario_perfis']['Row'] {
  perfil?: Perfil;
}

export interface Perfil extends Database['public']['Tables']['perfis']['Row'] {}

export interface Escola extends Database['public']['Tables']['escolas']['Row'] {}

export interface Disciplina extends Database['public']['Tables']['disciplinas']['Row'] {}

export interface Serie extends Database['public']['Tables']['series']['Row'] {
  nivel_ensino?: NivelEnsino;
}

export interface NivelEnsino extends Database['public']['Tables']['niveis_ensino']['Row'] {}

export interface Conteudo extends Database['public']['Tables']['conteudos']['Row'] {
  disciplina?: Disciplina;
  serie?: Serie;
}

export interface Exercicio extends Database['public']['Tables']['exercicios']['Row'] {
  disciplina?: Disciplina;
  serie?: Serie;
}

export interface Progresso extends Database['public']['Tables']['progresso_alunos']['Row'] {}

export interface Notificacao extends Database['public']['Tables']['notificacoes']['Row'] {}
