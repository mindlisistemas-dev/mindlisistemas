# 🔑 Criar Usuário Admin Master (admin/admin)

## ⚡ Passo a Passo Rápido (3 minutos)

### 1️⃣ Executar Schema SQL no Supabase (2 min)

1. **Abra o Supabase Dashboard:**
   ```
   https://0ec90b57d6e95fcbda19832f.supabase.co
   ```

2. **Vá em SQL Editor** (ícone de database no menu lateral)

3. **Clique em "+ New Query"**

4. **Copie TODO o conteúdo do arquivo:**
   ```
   supabase/migrations/001_mindli_schema.sql
   ```

5. **Cole no SQL Editor**

6. **Clique em "Run" (ou pressione Ctrl+Enter)**

7. **Aguarde ~10 segundos** até aparecer "Success. No rows returned"

✅ **Pronto!** 30+ tabelas foram criadas com dados iniciais (perfis, disciplinas, etc.)

---

### 2️⃣ Criar Usuário Admin no Authentication (30 segundos)

1. **No Supabase Dashboard, vá em "Authentication"** (menu lateral)

2. **Clique em "Users"**

3. **Clique em "Add user" → "Create new user"**

4. **Preencha:**
   - Email: `admin@mindli.com`
   - Password: `admin`
   - ✅ Marque "Auto Confirm User" (importante!)

5. **Clique em "Create user"**

6. **Copie o UUID gerado** (algo como: `123e4567-e89b-12d3-a456-426614174000`)
   - Vai aparecer na coluna "ID" da tabela de usuários

---

### 3️⃣ Inserir Dados do Admin (30 segundos)

1. **Volte para "SQL Editor"**

2. **Cole este código** (substitua `UUID_DO_USUARIO` pelo UUID que você copiou):

```sql
-- 1. Inserir dados do usuário na tabela usuarios
INSERT INTO usuarios (id, nome_completo, email, status)
VALUES (
  'UUID_DO_USUARIO',  -- ⚠️ SUBSTITUA AQUI pelo UUID copiado!
  'Admin MINDLI',
  'admin@mindli.com',
  'ativo'
);

-- 2. Associar perfil de Admin Master
INSERT INTO usuario_perfis (usuario_id, perfil_id, ativo)
VALUES (
  'UUID_DO_USUARIO',  -- ⚠️ SUBSTITUA AQUI pelo UUID copiado!
  (SELECT id FROM perfis WHERE tipo = 'admin_master'),
  true
);
```

3. **Clique em "Run"**

4. **Deve aparecer "Success. 2 rows affected"**

---

## ✅ Testar o Login

1. **Abra o projeto:**
   ```bash
   npm run dev
   # Abrir http://localhost:5173
   ```

2. **Faça login:**
   - Email: `admin@mindli.com`
   - Senha: `admin`

3. **Deve redirecionar para o Dashboard Admin Master!** 🎉

---

## 🐛 Se Algo Der Errado

### Erro: "Email already exists"
➜ Usuário já foi criado. Apenas faça o passo 3 (inserir dados).

### Erro: "User not found" ao fazer login
➜ Verifique se marcou "Auto Confirm User" ao criar o usuário.

### Erro: "Invalid email or password"
➜ Verifique se a senha é exatamente `admin` (sem espaços).

### Erro ao executar SQL: "already exists"
➜ Significa que já rodou o schema antes. Tudo bem! Pule para o passo 2.

### Dashboard vazio ou com erro
➜ Normal! Os dados são mockados por enquanto. Vou implementar queries reais nos próximos passos.

---

## 🎯 Próximo Passo

Depois de conseguir fazer login, **me avise** e eu continuo implementando:

1. ✅ Criar escola de teste
2. ✅ Criar aluno de teste
3. ✅ Popular com dados de exemplo
4. ✅ Implementar sistema completo

---

**Qualquer dúvida, me chame!** 🚀
