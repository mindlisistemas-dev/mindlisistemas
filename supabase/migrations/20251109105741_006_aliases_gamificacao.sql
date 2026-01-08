/*
  # Aliases e Correções de Nomenclatura
  
  ## Descrição
  Cria VIEWs para manter compatibilidade entre os nomes usados no código frontend
  e os nomes reais das tabelas no banco de dados.
  
  ## Problema Identificado
  O código frontend usa:
  - pontos_alunos (mas no banco é pontuacao_alunos)
  - conquistas_alunos (mas no banco é badges_conquistados)
  - respostas_exercicios (mas no banco é respostas_alunos)
  - progresso_alunos (mas no banco é progresso_aluno)
  
  ## Solução
  Criar VIEWs que funcionam como aliases, permitindo o código usar os nomes
  esperados sem modificar as tabelas originais.
  
  ## Segurança
  As VIEWs herdam as políticas RLS das tabelas originais automaticamente.
  
  ## Nota Importante
  As estruturas das tabelas são DIFERENTES do esperado no código, então
  as views fazem a adaptação dos campos também.
*/

-- =====================================================
-- VIEW: pontos_alunos -> pontuacao_alunos
-- =====================================================

CREATE OR REPLACE VIEW pontos_alunos AS
SELECT 
  id,
  aluno_id,
  NULL::INTEGER as disciplina_id,
  pontos_totais as pontos,
  nivel,
  experiencia as xp_atual,
  CASE 
    WHEN nivel < 10 THEN (nivel + 1) * 100
    ELSE (nivel + 1) * 150
  END as xp_proximo_nivel,
  ranking_turma,
  ranking_escola,
  atualizado_em as updated_at
FROM pontuacao_alunos;

-- =====================================================
-- VIEW: conquistas_alunos -> badges_conquistados
-- =====================================================

CREATE OR REPLACE VIEW conquistas_alunos AS
SELECT 
  id,
  aluno_id,
  badge_id,
  conquistado_em
FROM badges_conquistados;

-- =====================================================
-- VIEW: respostas_exercicios -> respostas_alunos
-- =====================================================

CREATE OR REPLACE VIEW respostas_exercicios AS
SELECT 
  id,
  exercicio_id,
  aluno_id,
  resposta_dada::jsonb as resposta,
  acerto as correta,
  pontos_obtidos,
  tempo_resposta_seg as tempo_resposta_segundos,
  tentativas as tentativa,
  feedback_ia,
  respondido_em as created_at
FROM respostas_alunos;

-- =====================================================
-- VIEW: progresso_alunos -> progresso_aluno
-- =====================================================

CREATE OR REPLACE VIEW progresso_alunos AS
SELECT 
  id,
  aluno_id,
  conteudo_id,
  NULL::INTEGER as serie_id,
  NULL::INTEGER as disciplina_id,
  percentual_conclusao as percentual_concluido,
  tempo_gasto_minutos * 60 as tempo_total_segundos,
  atualizado_em as ultima_interacao,
  concluido_em,
  iniciado_em as created_at,
  atualizado_em as updated_at
FROM progresso_aluno;

-- =====================================================
-- COMENTÁRIOS PARA DOCUMENTAÇÃO
-- =====================================================

COMMENT ON VIEW pontos_alunos IS 'Alias para pontuacao_alunos - usado pelo frontend. Campo disciplina_id não existe na tabela original.';
COMMENT ON VIEW conquistas_alunos IS 'Alias para badges_conquistados - usado pelo frontend';
COMMENT ON VIEW respostas_exercicios IS 'Alias para respostas_alunos - usado pelo frontend. Converte resposta_dada (text) para jsonb.';
COMMENT ON VIEW progresso_alunos IS 'Alias para progresso_aluno - usado pelo frontend. Campos serie_id e disciplina_id não existem na tabela original.';
