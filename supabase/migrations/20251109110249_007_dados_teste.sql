/*
  # Dados de Teste - Sistema MINDLI
  
  ## Descrição
  Dados básicos de teste compatíveis com schema REAL do banco.
  
  ## ATENÇÃO
  Muitas tabelas têm estruturas DIFERENTES do código frontend!
  Ver documentação de incompatibilidades após executar esta migration.
*/

-- =====================================================
-- 1. ESCOLA
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM escolas WHERE id = '11111111-1111-1111-1111-111111111111') THEN
    INSERT INTO escolas (id, nome, cnpj, email, telefone, cidade, estado, status) VALUES (
      '11111111-1111-1111-1111-111111111111',
      'Escola Modelo MINDLI',
      '12.345.678/0001-90',
      'contato@escolamodelo.com.br',
      '(11) 98765-4321',
      'São Paulo', 'SP', 'ativo'
    );
  END IF;
END $$;

-- =====================================================
-- 2. SÉRIES ESCOLARES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM series_escolares WHERE nome = '5º Ano') THEN
    INSERT INTO series_escolares (nome, nivel, ordem, ativo) VALUES
      ('5º Ano', 'Fundamental I', 5, true),
      ('9º Ano', 'Fundamental II', 9, true);
  END IF;
END $$;

-- =====================================================
-- 3. TURMAS
-- =====================================================

DO $$
DECLARE
  escola_id UUID := '11111111-1111-1111-1111-111111111111';
  serie_5ano INTEGER;
BEGIN
  SELECT id INTO serie_5ano FROM series_escolares WHERE nome = '5º Ano' LIMIT 1;
  
  IF serie_5ano IS NOT NULL AND NOT EXISTS (SELECT 1 FROM turmas WHERE id = '22222222-2222-2222-2222-222222222222') THEN
    INSERT INTO turmas (id, escola_id, serie_id, nome, ano_letivo, turno, capacidade_maxima, status) VALUES (
      '22222222-2222-2222-2222-222222222222',
      escola_id, serie_5ano, '5º Ano A', 2025, 'matutino', 30, 'ativa'
    );
  END IF;
END $$;

-- =====================================================
-- 4. CONTEÚDOS
-- =====================================================

DO $$
DECLARE
  disciplina_mat INTEGER;
  serie_5ano INTEGER;
BEGIN
  SELECT id INTO disciplina_mat FROM disciplinas WHERE nome = 'Matemática' LIMIT 1;
  SELECT id INTO serie_5ano FROM series_escolares WHERE nome = '5º Ano' LIMIT 1;
  
  IF disciplina_mat IS NOT NULL AND serie_5ano IS NOT NULL 
     AND NOT EXISTS (SELECT 1 FROM conteudos WHERE id = '44444444-4444-4444-4444-444444444444') THEN
    INSERT INTO conteudos (
      id, titulo, slug, descricao, tipo, disciplina_id, serie_id,
      duracao_minutos, nivel_dificuldade, status
    ) VALUES (
      '44444444-4444-4444-4444-444444444444',
      'Frações - Conceito Básico',
      'fracoes-conceito-basico',
      'Introdução ao conceito de frações',
      'video', disciplina_mat, serie_5ano,
      15, 3, 'publicado'
    );
  END IF;
END $$;

-- =====================================================
-- 5. EXERCÍCIOS (estrutura real: tipo_questao, alternativas, nivel_dificuldade)
-- =====================================================

DO $$
DECLARE
  disciplina_mat INTEGER;
  serie_5ano INTEGER;
  conteudo_mat UUID := '44444444-4444-4444-4444-444444444444';
BEGIN
  SELECT id INTO disciplina_mat FROM disciplinas WHERE nome = 'Matemática' LIMIT 1;
  SELECT id INTO serie_5ano FROM series_escolares WHERE nome = '5º Ano' LIMIT 1;
  
  IF disciplina_mat IS NOT NULL AND serie_5ano IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM exercicios WHERE id = '66666666-6666-6666-6666-666666666666') THEN
      INSERT INTO exercicios (
        id, conteudo_id, serie_id, disciplina_id, enunciado, tipo_questao,
        alternativas, resposta_correta, explicacao, nivel_dificuldade, pontos
      ) VALUES (
        '66666666-6666-6666-6666-666666666666',
        conteudo_mat, serie_5ano, disciplina_mat,
        'Qual fração representa metade de uma pizza?',
        'multipla_escolha',
        '["1/2", "1/3", "1/4", "2/3"]'::jsonb,
        '1/2',
        'Metade significa dividir em duas partes iguais',
        2, 10
      );
    END IF;
  END IF;
END $$;

-- =====================================================
-- 6. BADGES
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM badges WHERE nome = 'Primeira Conquista') THEN
    INSERT INTO badges (nome, descricao, icone, cor, criterio, pontos, raridade, ativo) VALUES
      ('Primeira Conquista', 'Complete seu primeiro exercício', 'star', '#FFD700',
       '{"tipo": "primeiro_exercicio"}'::jsonb, 10, 'comum', true);
  END IF;
END $$;
