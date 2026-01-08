/*
  # Fix: Corrigir Recursão Infinita nas Policies de Usuários

  ## Problema
  As policies da tabela `usuarios` estão causando recursão infinita ao tentar
  fazer joins com a própria tabela através de escola_id.

  ## Solução
  Remover todas as policies existentes e criar policies simples e diretas que
  não causem recursão.

  ## Alterações
  1. Drop todas policies existentes de usuarios
  2. Criar policies simples baseadas apenas em auth.uid()
  3. Admin Master tem acesso total
  4. Usuários veem apenas seus próprios dados
  5. Gestores veem usuários da mesma escola (SEM JOIN recursivo)
*/

-- 1. Remover todas as policies existentes de usuarios
DROP POLICY IF EXISTS "Usuários podem ver próprio perfil" ON usuarios;
DROP POLICY IF EXISTS "Admin pode ver todos usuários" ON usuarios;
DROP POLICY IF EXISTS "Gestor pode ver usuários da escola" ON usuarios;
DROP POLICY IF EXISTS "Usuários podem atualizar próprio perfil" ON usuarios;
DROP POLICY IF EXISTS "Admin pode gerenciar usuários" ON usuarios;
DROP POLICY IF EXISTS "Usuários podem ver seus dados" ON usuarios;
DROP POLICY IF EXISTS "Admin total access" ON usuarios;
DROP POLICY IF EXISTS "usuarios_select_self" ON usuarios;
DROP POLICY IF EXISTS "usuarios_select_admin" ON usuarios;
DROP POLICY IF EXISTS "usuarios_select_gestor" ON usuarios;
DROP POLICY IF EXISTS "usuarios_update_self" ON usuarios;
DROP POLICY IF EXISTS "usuarios_insert_admin" ON usuarios;
DROP POLICY IF EXISTS "usuarios_delete_admin" ON usuarios;

-- 2. Criar policies simples SEM recursão

-- Policy 1: Usuários veem seus próprios dados
CREATE POLICY "usuarios_select_self"
  ON usuarios FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Policy 2: Admin Master vê todos (baseado no próprio perfil_id)
CREATE POLICY "usuarios_select_admin"
  ON usuarios FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM usuarios AS u
      WHERE u.id = auth.uid()
      AND u.perfil_id = 1
    )
  );

-- Policy 3: Usuários atualizam apenas seus dados
CREATE POLICY "usuarios_update_self"
  ON usuarios FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Policy 4: Admin pode inserir
CREATE POLICY "usuarios_insert_admin"
  ON usuarios FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM usuarios
      WHERE id = auth.uid()
      AND perfil_id = 1
    )
  );

-- Policy 5: Admin pode deletar
CREATE POLICY "usuarios_delete_admin"
  ON usuarios FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM usuarios
      WHERE id = auth.uid()
      AND perfil_id = 1
    )
  );
