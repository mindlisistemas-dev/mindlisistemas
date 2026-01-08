/*
  # Sistema de Avaliações Online
  
  ## Descrição
  Implementa o sistema completo de avaliações/provas online com questões,
  respostas dos alunos e correção automática.
  
  ## Novas Tabelas
  
  ### 1. avaliacoes
  Provas/avaliações criadas pelos professores
  - Armazena metadados da avaliação (título, datas, configurações)
  - Relaciona com disciplina (INTEGER), serie (INTEGER), turma (UUID)
  
  ### 2. avaliacao_exercicios
  Relacionamento N:N entre avaliacoes e exercicios
  - Ordem das questões na prova
  - Pontuação específica de cada questão
  
  ### 3. resultado_avaliacoes  
  Resultado geral do aluno na avaliação
  - Pontuação total obtida
  - Tempo gasto
  - Status (em andamento, concluída)
  
  ### 4. resposta_avaliacoes
  Respostas individuais de cada questão
  - Resposta em formato JSONB
  - Se acertou ou errou
  - Pontos obtidos
  
  ## Segurança (RLS)
  - Professores criam e gerenciam suas avaliações
  - Alunos acessam avaliações da sua turma
  - Alunos só veem seus próprios resultados
  - Professores veem todos resultados de suas avaliações
*/

-- =====================================================
-- TABELA: avaliacoes
-- =====================================================

CREATE TABLE IF NOT EXISTS avaliacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  disciplina_id INTEGER REFERENCES disciplinas(id) ON DELETE CASCADE,
  serie_id INTEGER REFERENCES series_escolares(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES turmas(id) ON DELETE CASCADE,
  professor_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  data_inicio TIMESTAMPTZ,
  data_fim TIMESTAMPTZ,
  duracao_minutos INTEGER DEFAULT 60,
  pontuacao_total INTEGER DEFAULT 100,
  tentativas_permitidas INTEGER DEFAULT 1,
  mostrar_gabarito BOOLEAN DEFAULT false,
  embaralhar_questoes BOOLEAN DEFAULT false,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- TABELA: avaliacao_exercicios (N:N)
-- =====================================================

CREATE TABLE IF NOT EXISTS avaliacao_exercicios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  avaliacao_id UUID NOT NULL REFERENCES avaliacoes(id) ON DELETE CASCADE,
  exercicio_id UUID NOT NULL REFERENCES exercicios(id) ON DELETE CASCADE,
  ordem INTEGER NOT NULL DEFAULT 1,
  pontos INTEGER DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(avaliacao_id, exercicio_id)
);

-- =====================================================
-- TABELA: resultado_avaliacoes
-- =====================================================

CREATE TABLE IF NOT EXISTS resultado_avaliacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  avaliacao_id UUID NOT NULL REFERENCES avaliacoes(id) ON DELETE CASCADE,
  aluno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  pontuacao_obtida INTEGER DEFAULT 0,
  percentual_acerto DECIMAL(5,2) DEFAULT 0,
  tempo_gasto_minutos INTEGER,
  data_inicio TIMESTAMPTZ DEFAULT now(),
  data_conclusao TIMESTAMPTZ,
  tentativa INTEGER DEFAULT 1,
  status VARCHAR(20) DEFAULT 'em_andamento',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- TABELA: resposta_avaliacoes
-- =====================================================

CREATE TABLE IF NOT EXISTS resposta_avaliacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resultado_avaliacao_id UUID NOT NULL REFERENCES resultado_avaliacoes(id) ON DELETE CASCADE,
  exercicio_id UUID NOT NULL REFERENCES exercicios(id) ON DELETE CASCADE,
  resposta JSONB NOT NULL,
  correta BOOLEAN DEFAULT false,
  pontos_obtidos INTEGER DEFAULT 0,
  tempo_segundos INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(resultado_avaliacao_id, exercicio_id)
);

-- =====================================================
-- ÍNDICES PARA PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_avaliacoes_professor ON avaliacoes(professor_id);
CREATE INDEX IF NOT EXISTS idx_avaliacoes_turma ON avaliacoes(turma_id);
CREATE INDEX IF NOT EXISTS idx_avaliacoes_ativo ON avaliacoes(ativo);
CREATE INDEX IF NOT EXISTS idx_avaliacao_exercicios_avaliacao ON avaliacao_exercicios(avaliacao_id);
CREATE INDEX IF NOT EXISTS idx_resultado_avaliacoes_aluno ON resultado_avaliacoes(aluno_id);
CREATE INDEX IF NOT EXISTS idx_resultado_avaliacoes_avaliacao ON resultado_avaliacoes(avaliacao_id);
CREATE INDEX IF NOT EXISTS idx_resposta_avaliacoes_resultado ON resposta_avaliacoes(resultado_avaliacao_id);

-- =====================================================
-- HABILITAR RLS
-- =====================================================

ALTER TABLE avaliacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE avaliacao_exercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE resultado_avaliacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE resposta_avaliacoes ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLÍTICAS RLS - avaliacoes
-- =====================================================

CREATE POLICY "Professores podem criar avaliacoes"
  ON avaliacoes FOR INSERT
  TO authenticated
  WITH CHECK (professor_id = auth.uid());

CREATE POLICY "Professores veem suas avaliacoes"
  ON avaliacoes FOR SELECT
  TO authenticated
  USING (professor_id = auth.uid());

CREATE POLICY "Professores podem editar suas avaliacoes"
  ON avaliacoes FOR UPDATE
  TO authenticated
  USING (professor_id = auth.uid())
  WITH CHECK (professor_id = auth.uid());

CREATE POLICY "Professores podem deletar suas avaliacoes"
  ON avaliacoes FOR DELETE
  TO authenticated
  USING (professor_id = auth.uid());

CREATE POLICY "Alunos veem avaliacoes da turma"
  ON avaliacoes FOR SELECT
  TO authenticated
  USING (
    turma_id IN (
      SELECT turma_id 
      FROM matriculas 
      WHERE aluno_id = auth.uid() 
      AND status = 'ativo'
    )
  );

-- =====================================================
-- POLÍTICAS RLS - avaliacao_exercicios
-- =====================================================

CREATE POLICY "Professores gerenciam exercicios avaliacoes"
  ON avaliacao_exercicios FOR ALL
  TO authenticated
  USING (
    avaliacao_id IN (
      SELECT id FROM avaliacoes WHERE professor_id = auth.uid()
    )
  );

CREATE POLICY "Alunos veem exercicios avaliacoes"
  ON avaliacao_exercicios FOR SELECT
  TO authenticated
  USING (
    avaliacao_id IN (
      SELECT id FROM avaliacoes 
      WHERE turma_id IN (
        SELECT turma_id FROM matriculas 
        WHERE aluno_id = auth.uid() AND status = 'ativo'
      )
    )
  );

-- =====================================================
-- POLÍTICAS RLS - resultado_avaliacoes
-- =====================================================

CREATE POLICY "Alunos criam seus resultados"
  ON resultado_avaliacoes FOR INSERT
  TO authenticated
  WITH CHECK (aluno_id = auth.uid());

CREATE POLICY "Alunos atualizam seus resultados"
  ON resultado_avaliacoes FOR UPDATE
  TO authenticated
  USING (aluno_id = auth.uid())
  WITH CHECK (aluno_id = auth.uid());

CREATE POLICY "Alunos veem proprios resultados"
  ON resultado_avaliacoes FOR SELECT
  TO authenticated
  USING (aluno_id = auth.uid());

CREATE POLICY "Professores veem resultados avaliacoes"
  ON resultado_avaliacoes FOR SELECT
  TO authenticated
  USING (
    avaliacao_id IN (
      SELECT id FROM avaliacoes WHERE professor_id = auth.uid()
    )
  );

-- =====================================================
-- POLÍTICAS RLS - resposta_avaliacoes
-- =====================================================

CREATE POLICY "Alunos criam suas respostas"
  ON resposta_avaliacoes FOR INSERT
  TO authenticated
  WITH CHECK (
    resultado_avaliacao_id IN (
      SELECT id FROM resultado_avaliacoes WHERE aluno_id = auth.uid()
    )
  );

CREATE POLICY "Alunos veem suas respostas"
  ON resposta_avaliacoes FOR SELECT
  TO authenticated
  USING (
    resultado_avaliacao_id IN (
      SELECT id FROM resultado_avaliacoes WHERE aluno_id = auth.uid()
    )
  );

CREATE POLICY "Professores veem respostas avaliacoes"
  ON resposta_avaliacoes FOR SELECT
  TO authenticated
  USING (
    resultado_avaliacao_id IN (
      SELECT ra.id FROM resultado_avaliacoes ra
      JOIN avaliacoes a ON a.id = ra.avaliacao_id
      WHERE a.professor_id = auth.uid()
    )
  );

-- =====================================================
-- TRIGGERS
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at') THEN
    DROP TRIGGER IF EXISTS update_avaliacoes_updated_at ON avaliacoes;
    CREATE TRIGGER update_avaliacoes_updated_at 
      BEFORE UPDATE ON avaliacoes
      FOR EACH ROW 
      EXECUTE FUNCTION update_updated_at();
  END IF;
END $$;
