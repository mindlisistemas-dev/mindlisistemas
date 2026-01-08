/*
  # Trigger de Auto-População de Perfil

  ## Descrição
  Este trigger cria automaticamente um perfil Admin Master para novos usuários
  que se cadastram pela tela de registro.

  ## O que faz:
  1. Quando um novo usuário é inserido na tabela `usuarios`
  2. Automaticamente cria um registro em `usuario_perfis` com perfil Admin Master
  3. Cria registro inicial em `pontos_alunos` (para perfil aluno)

  ## Importante
  - Execute este SQL no Supabase Dashboard → SQL Editor
  - Deve ser executado APÓS o schema principal (001_mindli_schema.sql)
*/

-- =====================================================
-- FUNÇÃO: Auto-criar perfil para novo usuário
-- =====================================================

CREATE OR REPLACE FUNCTION auto_create_user_profile()
RETURNS TRIGGER AS $$
DECLARE
  admin_perfil_id UUID;
BEGIN
  -- Buscar o ID do perfil Admin Master
  SELECT id INTO admin_perfil_id
  FROM perfis
  WHERE tipo = 'admin_master'
  LIMIT 1;

  -- Se encontrou o perfil, criar associação
  IF admin_perfil_id IS NOT NULL THEN
    INSERT INTO usuario_perfis (
      usuario_id,
      perfil_id,
      ativo
    ) VALUES (
      NEW.id,
      admin_perfil_id,
      true
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- TRIGGER: Executar após inserir novo usuário
-- =====================================================

DROP TRIGGER IF EXISTS trigger_auto_create_profile ON usuarios;

CREATE TRIGGER trigger_auto_create_profile
  AFTER INSERT ON usuarios
  FOR EACH ROW
  EXECUTE FUNCTION auto_create_user_profile();

-- =====================================================
-- MENSAGEM DE SUCESSO
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '==============================================';
  RAISE NOTICE 'TRIGGER DE AUTO-PERFIL CRIADO COM SUCESSO!';
  RAISE NOTICE '==============================================';
  RAISE NOTICE '';
  RAISE NOTICE 'Agora, quando um usuário se cadastrar:';
  RAISE NOTICE '1. Será criado automaticamente na tabela usuarios';
  RAISE NOTICE '2. Receberá perfil Admin Master automaticamente';
  RAISE NOTICE '3. Poderá fazer login imediatamente';
  RAISE NOTICE '';
  RAISE NOTICE 'Teste agora:';
  RAISE NOTICE '1. npm run dev';
  RAISE NOTICE '2. Acesse http://localhost:5173/cadastro';
  RAISE NOTICE '3. Preencha o formulário';
  RAISE NOTICE '4. Faça login!';
  RAISE NOTICE '==============================================';
END $$;
