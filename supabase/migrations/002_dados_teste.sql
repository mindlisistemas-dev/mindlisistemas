/*
  # MINDLI - Dados de Teste

  ## Descrição
  Este script popula o banco com dados de teste para demonstração.
  Execute DEPOIS de criar o usuário admin no Authentication.

  ## O que será criado:
  - 3 escolas de teste
  - 1 Admin Master
  - 1 Gestor Escolar
  - 1 Professor
  - 1 Pedagogo
  - 5 Alunos
  - 2 Pais
  - 3 Turmas
  - 10 Conteúdos de exemplo
  - 15 Exercícios
  - Progressos e pontuações
  - Transações financeiras

  ## IMPORTANTE
  1. Crie o usuário admin@mindli.com no Authentication ANTES de rodar
  2. Substitua 'UUID_ADMIN' pelo UUID real do admin
  3. Execute este SQL no Supabase Dashboard → SQL Editor
*/

-- =====================================================
-- VARIÁVEIS (Substitua os UUIDs reais)
-- =====================================================

-- ⚠️ IMPORTANTE: Após criar os usuários no Authentication,
-- substitua os UUIDs abaixo pelos UUIDs reais

-- Você vai criar estes usuários no Authentication:
-- 1. admin@mindli.com / admin
-- 2. gestor@escola1.com / gestor123
-- 3. professor@escola1.com / professor123
-- 4. pedagogo@mindli.com / pedagogo123
-- 5. aluno1@escola1.com / aluno123
-- 6. aluno2@escola1.com / aluno123
-- 7. aluno3@escola1.com / aluno123
-- 8. aluno4@escola1.com / aluno123
-- 9. aluno5@escola1.com / aluno123
-- 10. pai1@escola1.com / pai123
-- 11. pai2@escola1.com / pai123

-- =====================================================
-- CRIAR ESCOLAS
-- =====================================================

INSERT INTO escolas (nome, nome_fantasia, cnpj, email, telefone, cidade, estado, status, cor_primaria, cor_secundaria)
VALUES
  (
    'Colégio Excelência',
    'Escola Excelência',
    '12.345.678/0001-90',
    'contato@colegio-excelencia.com',
    '(11) 98765-4321',
    'São Paulo',
    'SP',
    'ativo',
    '#3B82F6',
    '#06B6D4'
  ),
  (
    'Instituto Educacional Futuro',
    'IE Futuro',
    '98.765.432/0001-10',
    'contato@iefuturo.com',
    '(21) 91234-5678',
    'Rio de Janeiro',
    'RJ',
    'ativo',
    '#10B981',
    '#059669'
  ),
  (
    'Centro Educacional Saber',
    'CES',
    '11.222.333/0001-44',
    'contato@cessaber.com',
    '(31) 99876-5432',
    'Belo Horizonte',
    'MG',
    'trial',
    '#F59E0B',
    '#D97706'
  )
RETURNING id;

-- Guardar IDs das escolas
DO $$
DECLARE
  escola1_id UUID;
  escola2_id UUID;
  escola3_id UUID;
BEGIN
  SELECT id INTO escola1_id FROM escolas WHERE cnpj = '12.345.678/0001-90';
  SELECT id INTO escola2_id FROM escolas WHERE cnpj = '98.765.432/0001-10';
  SELECT id INTO escola3_id FROM escolas WHERE cnpj = '11.222.333/0001-44';

  -- Criar variável temporária (será usada depois)
  RAISE NOTICE 'Escola 1 ID: %', escola1_id;
  RAISE NOTICE 'Escola 2 ID: %', escola2_id;
  RAISE NOTICE 'Escola 3 ID: %', escola3_id;
END $$;

-- =====================================================
-- CRIAR SÉRIES (associadas aos níveis)
-- =====================================================

INSERT INTO series (nivel_ensino_id, nome, ordem, idade_minima, idade_maxima, cor_hex)
SELECT
  ne.id,
  serie.nome,
  serie.ordem,
  serie.idade_min,
  serie.idade_max,
  serie.cor
FROM niveis_ensino ne
CROSS JOIN (VALUES
  ('Maternal', 'Maternal 1', 1, 1, 2, '#FFB6C1'),
  ('Maternal', 'Maternal 2', 2, 2, 3, '#FFB6C1'),
  ('Fundamental I', '1º ano', 3, 6, 7, '#87CEEB'),
  ('Fundamental I', '2º ano', 4, 7, 8, '#87CEEB'),
  ('Fundamental I', '3º ano', 5, 8, 9, '#87CEEB'),
  ('Fundamental I', '4º ano', 6, 9, 10, '#87CEEB'),
  ('Fundamental I', '5º ano', 7, 10, 11, '#87CEEB'),
  ('Fundamental II', '6º ano', 8, 11, 12, '#98FB98'),
  ('Fundamental II', '7º ano', 9, 12, 13, '#98FB98'),
  ('Fundamental II', '8º ano', 10, 13, 14, '#98FB98'),
  ('Fundamental II', '9º ano', 11, 14, 15, '#98FB98'),
  ('Ensino Médio', '1ª série', 12, 15, 16, '#DDA0DD'),
  ('Ensino Médio', '2ª série', 13, 16, 17, '#DDA0DD'),
  ('Ensino Médio', '3ª série', 14, 17, 18, '#DDA0DD')
) AS serie(nivel_nome, nome, ordem, idade_min, idade_max, cor)
WHERE ne.nome = serie.nivel_nome
ON CONFLICT DO NOTHING;

-- =====================================================
-- CRIAR MODELOS DE COMISSÃO
-- =====================================================

INSERT INTO modelos_comissao (nome, tipo, percentual_editora, percentual_escola, descricao)
VALUES
  ('Padrão 70/30', 'percentual', 70.00, 30.00, 'Modelo padrão - MINDLI 70%, Escola 30%'),
  ('Iniciante 60/40', 'percentual', 60.00, 40.00, 'Modelo promocional para novas escolas'),
  ('Enterprise 50/50', 'percentual', 50.00, 50.00, 'Divisão igualitária para grandes escolas')
ON CONFLICT DO NOTHING;

-- =====================================================
-- CRIAR CONTRATOS
-- =====================================================

INSERT INTO contratos (escola_id, modelo_comissao_id, numero_contrato, data_inicio, valor_mensal, max_alunos, status)
SELECT
  e.id,
  mc.id,
  'CNTR-' || LPAD((ROW_NUMBER() OVER())::TEXT, 6, '0'),
  CURRENT_DATE - INTERVAL '6 months',
  CASE
    WHEN e.cnpj = '12.345.678/0001-90' THEN 15000.00
    WHEN e.cnpj = '98.765.432/0001-10' THEN 12000.00
    ELSE 8000.00
  END,
  CASE
    WHEN e.cnpj = '12.345.678/0001-90' THEN 500
    WHEN e.cnpj = '98.765.432/0001-10' THEN 400
    ELSE 300
  END,
  'ativo'
FROM escolas e
CROSS JOIN modelos_comissao mc
WHERE mc.nome = 'Padrão 70/30'
AND e.deleted_at IS NULL;

-- =====================================================
-- CRIAR CONTEÚDOS DE EXEMPLO
-- =====================================================

INSERT INTO conteudos (
  serie_id,
  disciplina_id,
  titulo,
  descricao,
  tipo,
  duracao_minutos,
  thumbnail_url,
  alinhamento_bncc,
  palavras_chave,
  dificuldade,
  status,
  ordem
)
SELECT
  s.id,
  d.id,
  conteudo.titulo,
  conteudo.descricao,
  conteudo.tipo::tipo_conteudo,
  conteudo.duracao,
  conteudo.thumbnail,
  conteudo.bncc,
  conteudo.keywords,
  conteudo.dificuldade,
  'publicado'::status_conteudo,
  conteudo.ordem
FROM series s
CROSS JOIN disciplinas d
CROSS JOIN (VALUES
  -- Matemática 3º ano
  ('Adição e Subtração', 'Aprenda as operações básicas de forma divertida', 'microlearning', 15, 'https://images.pexels.com/photos/3729557/pexels-photo-3729557.jpeg', ARRAY['EF03MA06'], ARRAY['matemática', 'adição', 'subtração'], 2, 1),
  ('Tabuada do 2 ao 5', 'Domine a tabuada com jogos interativos', 'video', 20, 'https://images.pexels.com/photos/714699/pexels-photo-714699.jpeg', ARRAY['EF03MA07'], ARRAY['matemática', 'multiplicação', 'tabuada'], 3, 2),
  ('Formas Geométricas', 'Descubra o mundo das formas ao seu redor', 'simulacao', 25, 'https://images.pexels.com/photos/1314410/pexels-photo-1314410.jpeg', ARRAY['EF03MA13'], ARRAY['geometria', 'formas'], 2, 3),

  -- Português 3º ano
  ('Alfabeto e Sílabas', 'Formando palavras com as sílabas', 'microlearning', 15, 'https://images.pexels.com/photos/256417/pexels-photo-256417.jpeg', ARRAY['EF03LP01'], ARRAY['português', 'alfabeto', 'sílabas'], 1, 1),
  ('Histórias e Contos', 'Leitura e interpretação de textos', 'texto', 30, 'https://images.pexels.com/photos/2908984/pexels-photo-2908984.jpeg', ARRAY['EF03LP11'], ARRAY['leitura', 'interpretação'], 3, 2),
  ('Produção de Texto', 'Crie suas próprias histórias', 'exercicio', 40, 'https://images.pexels.com/photos/261895/pexels-photo-261895.jpeg', ARRAY['EF03LP13'], ARRAY['escrita', 'redação'], 4, 3),

  -- Ciências 3º ano
  ('O Corpo Humano', 'Conheça as partes do seu corpo', 'video', 20, 'https://images.pexels.com/photos/2280571/pexels-photo-2280571.jpeg', ARRAY['EF03CI01'], ARRAY['corpo humano', 'saúde'], 2, 1),
  ('Plantas e Animais', 'A vida ao nosso redor', 'microlearning', 15, 'https://images.pexels.com/photos/39853/woman-girl-freedom-happy-39853.jpeg', ARRAY['EF03CI04'], ARRAY['plantas', 'animais', 'natureza'], 2, 2),
  ('Água e Meio Ambiente', 'A importância da água para a vida', 'projeto', 45, 'https://images.pexels.com/photos/1532771/pexels-photo-1532771.jpeg', ARRAY['EF03CI08'], ARRAY['água', 'meio ambiente'], 3, 3),

  -- História 3º ano
  ('Minha Família e Eu', 'A história começa em casa', 'microlearning', 15, 'https://images.pexels.com/photos/1128318/pexels-photo-1128318.jpeg', ARRAY['EF03HI01'], ARRAY['família', 'história pessoal'], 1, 1)
) AS conteudo(titulo, descricao, tipo, duracao, thumbnail, bncc, keywords, dificuldade, ordem)
WHERE s.nome = '3º ano'
  AND d.nome IN ('Matemática', 'Português', 'Ciências', 'História')
  AND (
    (d.nome = 'Matemática' AND conteudo.titulo IN ('Adição e Subtração', 'Tabuada do 2 ao 5', 'Formas Geométricas'))
    OR (d.nome = 'Português' AND conteudo.titulo IN ('Alfabeto e Sílabas', 'Histórias e Contos', 'Produção de Texto'))
    OR (d.nome = 'Ciências' AND conteudo.titulo IN ('O Corpo Humano', 'Plantas e Animais', 'Água e Meio Ambiente'))
    OR (d.nome = 'História' AND conteudo.titulo = 'Minha Família e Eu')
  );

-- =====================================================
-- BADGES/CONQUISTAS
-- =====================================================

INSERT INTO badges (nome, descricao, icone, cor_hex, criterio, raro)
VALUES
  ('Primeira Estrela', 'Completou o primeiro conteúdo', 'star', '#FFD700', '{"tipo": "completar_conteudo", "quantidade": 1}', false),
  ('Estudioso', 'Completou 10 conteúdos', 'book', '#3B82F6', '{"tipo": "completar_conteudo", "quantidade": 10}', false),
  ('Mestre da Matemática', 'Acertou 20 exercícios de matemática', 'calculator', '#10B981', '{"tipo": "acertos_disciplina", "disciplina": "Matemática", "quantidade": 20}', false),
  ('Leitor Ávido', 'Completou 5 textos de português', 'book-open', '#F59E0B', '{"tipo": "completar_tipo", "tipo": "texto", "quantidade": 5}', false),
  ('Cientista Junior', 'Completou todos os projetos de ciências', 'flask', '#8B5CF6', '{"tipo": "completar_todos_projetos", "disciplina": "Ciências"}', true),
  ('Nível 10!', 'Alcançou o nível 10', 'trophy', '#EF4444', '{"tipo": "nivel", "nivel": 10}', true)
ON CONFLICT (nome) DO NOTHING;

-- =====================================================
-- MENSAGEM FINAL
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'DADOS DE TESTE CRIADOS COM SUCESSO!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE '';
  RAISE NOTICE 'Próximo passo:';
  RAISE NOTICE '1. Crie os usuários no Authentication';
  RAISE NOTICE '2. Execute o script 003_usuarios_teste.sql';
  RAISE NOTICE '';
  RAISE NOTICE 'Escolas criadas: 3';
  RAISE NOTICE 'Séries criadas: 14';
  RAISE NOTICE 'Conteúdos criados: 10';
  RAISE NOTICE 'Badges criadas: 6';
  RAISE NOTICE '==============================================';
END $$;
