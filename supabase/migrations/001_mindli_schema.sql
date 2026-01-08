/*
  # MINDLI - Schema Completo do Banco de Dados

  ## Descrição
  Este arquivo contém o schema completo da plataforma educacional MINDLI.
  Para executar, copie e cole no SQL Editor do Supabase Dashboard.

  ## Estrutura
  1. Tipos Enumerados (ENUMs)
  2. Tabelas Core (Escolas, Usuários, Perfis)
  3. Tabelas Acadêmicas (Séries, Disciplinas, Turmas, Conteúdo)
  4. Tabelas Financeiras (Contratos, Transações, Splits)
  5. Tabelas de Aprendizagem (Exercícios, Respostas, Progresso)
  6. Tabelas de Comunicação (Mensagens, Notificações, Feedback)
  7. Tabelas de IA (Logs, Recomendações, Analytics)
  8. Políticas RLS (Row Level Security)

  ## IMPORTANTE
  Execute este SQL no Supabase Dashboard → SQL Editor
*/

-- =====================================================
-- LIMPAR BANCO (CUIDADO - APENAS EM DESENVOLVIMENTO)
-- =====================================================

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'DROP TABLE IF EXISTS public.' || quote_ident(r.tablename) || ' CASCADE';
    END LOOP;

    FOR r IN (SELECT typname FROM pg_type WHERE typnamespace = 'public'::regnamespace AND typtype = 'e') LOOP
        EXECUTE 'DROP TYPE IF EXISTS public.' || quote_ident(r.typname) || ' CASCADE';
    END LOOP;
END $$;

-- =====================================================
-- TIPOS ENUMERADOS (ENUMS)
-- =====================================================

CREATE TYPE tipo_contrato AS ENUM ('percentual', 'revenda', 'flat_fee', 'hibrido');
CREATE TYPE status_contrato AS ENUM ('ativo', 'suspenso', 'cancelado', 'trial');
CREATE TYPE tipo_perfil AS ENUM ('admin_master', 'gestor_escolar', 'diretor', 'professor', 'pedagogo', 'aluno', 'pais');
CREATE TYPE nivel_ensino_tipo AS ENUM ('maternal', 'fundamental_1', 'fundamental_2', 'medio');
CREATE TYPE status_usuario AS ENUM ('ativo', 'inativo', 'suspenso', 'pendente');
CREATE TYPE tipo_conteudo AS ENUM ('microlearning', 'video', 'texto', 'quiz', 'exercicio', 'projeto', 'simulacao', 'ra', 'rv');
CREATE TYPE status_conteudo AS ENUM ('rascunho', 'revisao', 'aprovado', 'publicado', 'arquivado');
CREATE TYPE tipo_exercicio AS ENUM ('multipla_escolha', 'verdadeiro_falso', 'dissertativa', 'associacao', 'preencher_lacunas');
CREATE TYPE status_transacao AS ENUM ('pendente', 'aprovada', 'recusada', 'estornada', 'cancelada');
CREATE TYPE tipo_notificacao AS ENUM ('info', 'alerta', 'sucesso', 'erro', 'tarefa');
CREATE TYPE status_feedback AS ENUM ('novo', 'em_analise', 'resolvido', 'rejeitado');

-- =====================================================
-- TABELAS CORE
-- =====================================================

-- Escolas (Multi-tenant)
CREATE TABLE escolas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(255) NOT NULL,
  nome_fantasia VARCHAR(255),
  cnpj VARCHAR(18) UNIQUE,
  email VARCHAR(255) NOT NULL,
  telefone VARCHAR(20),
  endereco TEXT,
  cidade VARCHAR(100),
  estado VARCHAR(2),
  cep VARCHAR(10),
  logo_url TEXT,
  cor_primaria VARCHAR(7) DEFAULT '#3B82F6',
  cor_secundaria VARCHAR(7) DEFAULT '#06B6D4',
  status status_contrato DEFAULT 'trial',
  data_inicio DATE DEFAULT CURRENT_DATE,
  data_fim DATE,
  configuracoes JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- Modelos de Comissão (Flexível)
CREATE TABLE modelos_comissao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(100) NOT NULL,
  tipo tipo_contrato NOT NULL,
  percentual_editora DECIMAL(5,2),
  percentual_escola DECIMAL(5,2),
  valor_fixo_editora DECIMAL(10,2),
  valor_fixo_escola DECIMAL(10,2),
  valor_por_aluno DECIMAL(10,2),
  descricao TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT check_percentuais CHECK (
    (tipo = 'percentual' AND percentual_editora + percentual_escola = 100) OR
    tipo != 'percentual'
  )
);

-- Contratos Comerciais
CREATE TABLE contratos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_id UUID NOT NULL REFERENCES escolas(id) ON DELETE CASCADE,
  modelo_comissao_id UUID REFERENCES modelos_comissao(id),
  numero_contrato VARCHAR(50) UNIQUE,
  data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
  data_fim DATE,
  valor_mensal DECIMAL(10,2),
  max_alunos INTEGER,
  observacoes TEXT,
  documento_url TEXT,
  status status_contrato DEFAULT 'ativo',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Perfis do Sistema
CREATE TABLE perfis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(50) NOT NULL UNIQUE,
  tipo tipo_perfil NOT NULL UNIQUE,
  descricao TEXT,
  nivel_hierarquia INTEGER DEFAULT 0,
  cor_hex VARCHAR(7),
  icone VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Permissões Granulares
CREATE TABLE permissoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  modulo VARCHAR(50) NOT NULL,
  acao VARCHAR(50) NOT NULL,
  descricao TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(modulo, acao)
);

-- Perfil <> Permissões (RBAC)
CREATE TABLE perfil_permissoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id UUID NOT NULL REFERENCES perfis(id) ON DELETE CASCADE,
  permissao_id UUID NOT NULL REFERENCES permissoes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(perfil_id, permissao_id)
);

-- Usuários
CREATE TABLE usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  nome_completo VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  cpf VARCHAR(14) UNIQUE,
  telefone VARCHAR(20),
  data_nascimento DATE,
  avatar_url TEXT,
  bio TEXT,
  status status_usuario DEFAULT 'ativo',
  ultimo_acesso TIMESTAMPTZ,
  preferencias JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- Usuário <> Perfis (Multi-perfil)
CREATE TABLE usuario_perfis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  perfil_id UUID NOT NULL REFERENCES perfis(id) ON DELETE CASCADE,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(usuario_id, perfil_id, escola_id)
);

-- =====================================================
-- TABELAS ACADÊMICAS
-- =====================================================

-- Níveis de Ensino
CREATE TABLE niveis_ensino (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(50) NOT NULL UNIQUE,
  tipo nivel_ensino_tipo NOT NULL,
  ordem INTEGER NOT NULL,
  descricao TEXT,
  icone VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Séries/Anos
CREATE TABLE series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nivel_ensino_id UUID NOT NULL REFERENCES niveis_ensino(id) ON DELETE CASCADE,
  nome VARCHAR(50) NOT NULL,
  ordem INTEGER NOT NULL,
  idade_minima INTEGER,
  idade_maxima INTEGER,
  cor_hex VARCHAR(7),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(nivel_ensino_id, nome)
);

-- Disciplinas
CREATE TABLE disciplinas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(100) NOT NULL UNIQUE,
  codigo VARCHAR(20) UNIQUE,
  descricao TEXT,
  cor_hex VARCHAR(7),
  icone VARCHAR(50),
  ordem INTEGER,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Turmas
CREATE TABLE turmas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_id UUID NOT NULL REFERENCES escolas(id) ON DELETE CASCADE,
  serie_id UUID NOT NULL REFERENCES series(id) ON DELETE CASCADE,
  nome VARCHAR(50) NOT NULL,
  ano_letivo INTEGER NOT NULL,
  turno VARCHAR(20),
  sala VARCHAR(20),
  max_alunos INTEGER DEFAULT 30,
  professor_responsavel_id UUID REFERENCES usuarios(id),
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Matrícula de Alunos
CREATE TABLE turma_alunos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id UUID NOT NULL REFERENCES turmas(id) ON DELETE CASCADE,
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  numero_chamada INTEGER,
  data_matricula DATE DEFAULT CURRENT_DATE,
  data_saida DATE,
  status VARCHAR(20) DEFAULT 'ativo',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(turma_id, aluno_id)
);

-- Aluno <> Responsáveis
CREATE TABLE aluno_responsaveis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  responsavel_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo_responsavel VARCHAR(20) DEFAULT 'pai_mae',
  principal BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(aluno_id, responsavel_id)
);

-- =====================================================
-- TABELAS DE CONTEÚDO
-- =====================================================

-- Conteúdos Educacionais
CREATE TABLE conteudos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  serie_id UUID REFERENCES series(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES disciplinas(id) ON DELETE CASCADE,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  tipo tipo_conteudo NOT NULL,
  duracao_minutos INTEGER,
  thumbnail_url TEXT,
  conteudo_url TEXT,
  conteudo_json JSONB,
  alinhamento_bncc TEXT[],
  palavras_chave TEXT[],
  ordem INTEGER,
  dificuldade INTEGER DEFAULT 3 CHECK (dificuldade BETWEEN 1 AND 5),
  status status_conteudo DEFAULT 'rascunho',
  criador_id UUID REFERENCES usuarios(id),
  aprovador_id UUID REFERENCES usuarios(id),
  versao INTEGER DEFAULT 1,
  conteudo_pai_id UUID REFERENCES conteudos(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  publicado_em TIMESTAMPTZ
);

-- Exercícios
CREATE TABLE exercicios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conteudo_id UUID REFERENCES conteudos(id) ON DELETE CASCADE,
  serie_id UUID REFERENCES series(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES disciplinas(id) ON DELETE CASCADE,
  enunciado TEXT NOT NULL,
  tipo tipo_exercicio NOT NULL,
  dificuldade INTEGER DEFAULT 3 CHECK (dificuldade BETWEEN 1 AND 5),
  pontos INTEGER DEFAULT 10,
  tempo_estimado_segundos INTEGER,
  alinhamento_bncc TEXT[],
  opcoes JSONB,
  resposta_correta JSONB,
  explicacao TEXT,
  dicas JSONB,
  ordem INTEGER,
  ativo BOOLEAN DEFAULT true,
  criador_id UUID REFERENCES usuarios(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Respostas dos Alunos
CREATE TABLE respostas_alunos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exercicio_id UUID NOT NULL REFERENCES exercicios(id) ON DELETE CASCADE,
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  resposta JSONB NOT NULL,
  correta BOOLEAN,
  pontos_obtidos INTEGER DEFAULT 0,
  tempo_resposta_segundos INTEGER,
  tentativa INTEGER DEFAULT 1,
  feedback_ia TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- TABELAS DE APRENDIZAGEM
-- =====================================================

-- Progresso do Aluno
CREATE TABLE progresso_alunos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  conteudo_id UUID REFERENCES conteudos(id) ON DELETE CASCADE,
  serie_id UUID REFERENCES series(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES disciplinas(id) ON DELETE CASCADE,
  percentual_concluido INTEGER DEFAULT 0 CHECK (percentual_concluido BETWEEN 0 AND 100),
  tempo_total_segundos INTEGER DEFAULT 0,
  ultima_interacao TIMESTAMPTZ DEFAULT now(),
  concluido_em TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(aluno_id, conteudo_id)
);

-- Gamificação - Pontos
CREATE TABLE pontos_alunos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES disciplinas(id) ON DELETE CASCADE,
  pontos INTEGER DEFAULT 0,
  nivel INTEGER DEFAULT 1,
  xp_atual INTEGER DEFAULT 0,
  xp_proximo_nivel INTEGER DEFAULT 100,
  ranking_turma INTEGER,
  ranking_escola INTEGER,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(aluno_id, disciplina_id)
);

-- Gamificação - Badges/Conquistas
CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(100) NOT NULL UNIQUE,
  descricao TEXT,
  icone VARCHAR(50),
  cor_hex VARCHAR(7),
  criterio JSONB NOT NULL,
  raro BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Badges Conquistadas
CREATE TABLE aluno_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  conquistado_em TIMESTAMPTZ DEFAULT now(),
  UNIQUE(aluno_id, badge_id)
);

-- =====================================================
-- TABELAS FINANCEIRAS
-- =====================================================

-- Assinaturas
CREATE TABLE assinaturas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_id UUID NOT NULL REFERENCES escolas(id) ON DELETE CASCADE,
  contrato_id UUID REFERENCES contratos(id),
  status VARCHAR(20) DEFAULT 'ativa',
  valor_mensal DECIMAL(10,2) NOT NULL,
  dia_vencimento INTEGER DEFAULT 5 CHECK (dia_vencimento BETWEEN 1 AND 31),
  data_inicio DATE DEFAULT CURRENT_DATE,
  data_fim DATE,
  renovacao_automatica BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Transações Financeiras
CREATE TABLE transacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assinatura_id UUID REFERENCES assinaturas(id) ON DELETE CASCADE,
  escola_id UUID NOT NULL REFERENCES escolas(id) ON DELETE CASCADE,
  valor_bruto DECIMAL(10,2) NOT NULL,
  split_editora DECIMAL(10,2) NOT NULL,
  split_escola DECIMAL(10,2) NOT NULL,
  taxa_gateway DECIMAL(10,2) DEFAULT 0,
  valor_liquido DECIMAL(10,2) NOT NULL,
  status status_transacao DEFAULT 'pendente',
  gateway_transacao_id VARCHAR(255),
  gateway_nome VARCHAR(50),
  metodo_pagamento VARCHAR(50),
  data_vencimento DATE,
  data_pagamento DATE,
  descricao TEXT,
  competencia_mes INTEGER,
  competencia_ano INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- TABELAS DE COMUNICAÇÃO
-- =====================================================

-- Mensagens entre Usuários
CREATE TABLE mensagens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  remetente_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  destinatario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  assunto VARCHAR(255),
  corpo TEXT NOT NULL,
  lida BOOLEAN DEFAULT false,
  respondida BOOLEAN DEFAULT false,
  mensagem_pai_id UUID REFERENCES mensagens(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Notificações
CREATE TABLE notificacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo tipo_notificacao DEFAULT 'info',
  titulo VARCHAR(255) NOT NULL,
  mensagem TEXT NOT NULL,
  link_url TEXT,
  lida BOOLEAN DEFAULT false,
  lida_em TIMESTAMPTZ,
  dados_extras JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Feedback do Sistema
CREATE TABLE feedbacks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria VARCHAR(50),
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT NOT NULL,
  pagina_url TEXT,
  anexos TEXT[],
  prioridade INTEGER DEFAULT 3 CHECK (prioridade BETWEEN 1 AND 5),
  status status_feedback DEFAULT 'novo',
  resposta TEXT,
  respondido_por_id UUID REFERENCES usuarios(id),
  respondido_em TIMESTAMPTZ,
  votos_positivos INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- TABELAS DE IA E ANALYTICS
-- =====================================================

-- Logs de IA Adaptativa
CREATE TABLE logs_ia_adaptativa (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  acao VARCHAR(100) NOT NULL,
  dados JSONB NOT NULL,
  resultado JSONB,
  confianca DECIMAL(5,2),
  modelo_versao VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Recomendações de IA
CREATE TABLE recomendacoes_ia (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  conteudo_id UUID REFERENCES conteudos(id) ON DELETE CASCADE,
  motivo TEXT,
  pontuacao DECIMAL(5,2),
  aceita BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT now(),
  expira_em TIMESTAMPTZ
);

-- Analytics de Uso
CREATE TABLE analytics_sessoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  escola_id UUID REFERENCES escolas(id) ON DELETE CASCADE,
  duracao_segundos INTEGER,
  paginas_visitadas INTEGER,
  acoes_realizadas INTEGER,
  dispositivo VARCHAR(50),
  navegador VARCHAR(50),
  sistema_operacional VARCHAR(50),
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- ÍNDICES PARA PERFORMANCE
-- =====================================================

CREATE INDEX idx_escolas_cnpj ON escolas(cnpj) WHERE deleted_at IS NULL;
CREATE INDEX idx_escolas_status ON escolas(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_usuarios_escola ON usuarios(escola_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_usuarios_email ON usuarios(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_turmas_escola_ano ON turmas(escola_id, ano_letivo);
CREATE INDEX idx_conteudos_serie_disciplina ON conteudos(serie_id, disciplina_id);
CREATE INDEX idx_conteudos_status ON conteudos(status);
CREATE INDEX idx_exercicios_conteudo ON exercicios(conteudo_id);
CREATE INDEX idx_respostas_aluno_exercicio ON respostas_alunos(aluno_id, exercicio_id);
CREATE INDEX idx_progresso_aluno ON progresso_alunos(aluno_id, serie_id, disciplina_id);
CREATE INDEX idx_transacoes_escola_competencia ON transacoes(escola_id, competencia_ano, competencia_mes);
CREATE INDEX idx_notificacoes_usuario_lida ON notificacoes(usuario_id, lida);
CREATE INDEX idx_mensagens_destinatario_lida ON mensagens(destinatario_id, lida);

-- =====================================================
-- DADOS INICIAIS
-- =====================================================

-- Perfis
INSERT INTO perfis (nome, tipo, descricao, nivel_hierarquia, cor_hex, icone) VALUES
  ('Admin Master', 'admin_master', 'Administrador global da plataforma MINDLI', 100, '#EF4444', 'shield'),
  ('Gestor Escolar', 'gestor_escolar', 'Gestor administrativo da escola', 80, '#F59E0B', 'briefcase'),
  ('Diretor', 'diretor', 'Diretor pedagógico da escola', 70, '#8B5CF6', 'award'),
  ('Professor', 'professor', 'Professor de disciplinas', 50, '#3B82F6', 'book-open'),
  ('Pedagogo', 'pedagogo', 'Criador de conteúdo educacional', 60, '#10B981', 'edit'),
  ('Aluno', 'aluno', 'Estudante da escola', 10, '#06B6D4', 'user'),
  ('Pais/Responsáveis', 'pais', 'Responsáveis pelo aluno', 20, '#EC4899', 'users');

-- Permissões (sample)
INSERT INTO permissoes (modulo, acao, descricao) VALUES
  ('escolas', 'criar', 'Criar novas escolas'),
  ('escolas', 'editar', 'Editar dados de escolas'),
  ('escolas', 'visualizar', 'Visualizar dados de escolas'),
  ('usuarios', 'criar', 'Criar novos usuários'),
  ('usuarios', 'editar', 'Editar usuários'),
  ('usuarios', 'visualizar', 'Visualizar usuários'),
  ('conteudo', 'criar', 'Criar novo conteúdo'),
  ('conteudo', 'editar', 'Editar conteúdo'),
  ('conteudo', 'publicar', 'Publicar conteúdo'),
  ('financeiro', 'visualizar', 'Visualizar dados financeiros'),
  ('aprendizagem', 'visualizar_propria', 'Visualizar próprio progresso');

-- Níveis de Ensino
INSERT INTO niveis_ensino (nome, tipo, ordem, descricao, icone) VALUES
  ('Maternal', 'maternal', 1, 'Educação Infantil - Maternal', 'baby'),
  ('Fundamental I', 'fundamental_1', 2, 'Ensino Fundamental - Anos Iniciais (1º ao 5º ano)', 'book'),
  ('Fundamental II', 'fundamental_2', 3, 'Ensino Fundamental - Anos Finais (6º ao 9º ano)', 'book-open'),
  ('Ensino Médio', 'medio', 4, 'Ensino Médio (1ª à 3ª série)', 'graduation-cap');

-- Disciplinas
INSERT INTO disciplinas (nome, codigo, cor_hex, icone, ordem) VALUES
  ('Matemática', 'MAT', '#3B82F6', 'calculator', 1),
  ('Português', 'POR', '#EF4444', 'book-a', 2),
  ('Ciências', 'CIE', '#10B981', 'microscope', 3),
  ('História', 'HIS', '#F59E0B', 'landmark', 4),
  ('Geografia', 'GEO', '#8B5CF6', 'globe', 5),
  ('Inglês', 'ING', '#EC4899', 'languages', 6),
  ('Educação Física', 'EDF', '#06B6D4', 'dumbbell', 7),
  ('Arte', 'ART', '#F97316', 'palette', 8),
  ('Filosofia', 'FIL', '#6366F1', 'brain', 9),
  ('Sociologia', 'SOC', '#14B8A6', 'users', 10);

-- Modelos de Comissão (Exemplos)
INSERT INTO modelos_comissao (nome, tipo, percentual_editora, percentual_escola, descricao, ativo) VALUES
  ('Padrão 70/30', 'percentual', 70.00, 30.00, 'MINDLI fica com 70%, escola com 30%', true),
  ('Escola Iniciante 60/40', 'percentual', 60.00, 40.00, 'Modelo promocional para novas escolas', true),
  ('Enterprise 50/50', 'percentual', 50.00, 50.00, 'Divisão igualitária para grandes escolas', true);

-- =====================================================
-- HABILITAR RLS
-- =====================================================

ALTER TABLE escolas ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE conteudos ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE respostas_alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE progresso_alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensagens ENABLE ROW LEVEL SECURITY;
ALTER TABLE notificacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacoes ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLÍTICAS RLS
-- =====================================================

-- ESCOLAS: Admin Master vê todas
CREATE POLICY "Admin Master vê todas escolas"
  ON escolas FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM usuario_perfis up
      JOIN perfis p ON up.perfil_id = p.id
      WHERE up.usuario_id = auth.uid() AND p.tipo = 'admin_master'
    )
  );

-- ESCOLAS: Usuários veem própria escola
CREATE POLICY "Usuários veem própria escola"
  ON escolas FOR SELECT TO authenticated
  USING (
    id IN (SELECT escola_id FROM usuarios WHERE id = auth.uid())
  );

-- USUÁRIOS: Veem usuários da mesma escola
CREATE POLICY "Usuários veem da mesma escola"
  ON usuarios FOR SELECT TO authenticated
  USING (
    escola_id IN (SELECT escola_id FROM usuarios WHERE id = auth.uid())
    OR id = auth.uid()
  );

-- NOTIFICAÇÕES: Usuário vê próprias notificações
CREATE POLICY "Usuários veem próprias notificações"
  ON notificacoes FOR SELECT TO authenticated
  USING (usuario_id = auth.uid());

-- PROGRESSO: Aluno vê próprio progresso
CREATE POLICY "Alunos veem próprio progresso"
  ON progresso_alunos FOR SELECT TO authenticated
  USING (aluno_id = auth.uid());

-- RESPOSTAS: Aluno vê próprias respostas
CREATE POLICY "Alunos veem próprias respostas"
  ON respostas_alunos FOR SELECT TO authenticated
  USING (aluno_id = auth.uid());

-- =====================================================
-- TRIGGERS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_escolas_updated_at BEFORE UPDATE ON escolas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_conteudos_updated_at BEFORE UPDATE ON conteudos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================
-- FUNÇÕES AUXILIARES
-- =====================================================

-- Função para verificar se usuário tem permissão
CREATE OR REPLACE FUNCTION has_permission(user_id UUID, module_name VARCHAR, action_name VARCHAR)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM usuario_perfis up
    JOIN perfil_permissoes pp ON pp.perfil_id = up.perfil_id
    JOIN permissoes p ON p.id = pp.permissao_id
    WHERE up.usuario_id = user_id
      AND up.ativo = true
      AND p.modulo = module_name
      AND p.acao = action_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para calcular pontos do aluno
CREATE OR REPLACE FUNCTION calcular_pontos_aluno(aluno_uuid UUID, disciplina_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
  total_pontos INTEGER;
BEGIN
  SELECT COALESCE(SUM(pontos_obtidos), 0)
  INTO total_pontos
  FROM respostas_alunos ra
  JOIN exercicios e ON e.id = ra.exercicio_id
  WHERE ra.aluno_id = aluno_uuid
    AND (disciplina_uuid IS NULL OR e.disciplina_id = disciplina_uuid);

  RETURN total_pontos;
END;
$$ LANGUAGE plpgsql;
