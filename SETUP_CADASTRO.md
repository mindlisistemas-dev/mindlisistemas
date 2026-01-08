# 🚀 Setup Completo - Sistema de Cadastro

## ⚡ Passo a Passo (10 minutos)

### 1️⃣ Executar Schema SQL (3 min)

**Abra:** https://0ec90b57d6e95fcbda19832f.supabase.co

**Vá em:** SQL Editor → New Query

**Execute estes 3 arquivos NA ORDEM:**

#### a) Schema Principal
```sql
-- Cole TODO o conteúdo de: supabase/migrations/001_mindli_schema.sql
-- Execute (Ctrl+Enter)
```

#### b) Dados de Teste (Opcional)
```sql
-- Cole TODO o conteúdo de: supabase/migrations/002_dados_teste.sql
-- Execute (Ctrl+Enter)
```

#### c) Trigger de Auto-Perfil (IMPORTANTE!)
```sql
-- Cole TODO o conteúdo de: supabase/migrations/003_trigger_auto_perfil.sql
-- Execute (Ctrl+Enter)
```

✅ Aguarde "Success" em cada um

---

### 2️⃣ Configurar Supabase Auth (2 min)

**IMPORTANTE:** Desabilitar confirmação de email para permitir cadastro instantâneo.

**Vá em:** Authentication → Settings (no menu lateral)

**Encontre:** "Email Confirmations"

**Configure:**
- ❌ **Desmarque:** "Enable email confirmations"

**Clique:** Save

✅ Agora os usuários podem se cadastrar e fazer login imediatamente!

---

### 3️⃣ Instalar Dependências (1 min)

```bash
npm install
```

---

### 4️⃣ Rodar o Projeto (30 seg)

```bash
npm run dev
```

**Abra:** http://localhost:5173

---

### 5️⃣ Criar Sua Conta (1 min)

**Na tela de login, clique em:** "Solicite acesso"

Ou acesse direto: http://localhost:5173/cadastro

**Preencha:**
- Nome: Seu nome
- Email: seu@email.com
- Senha: qualquersenha (mínimo 6 caracteres)
- Confirmar Senha: qualquersenha

**Clique:** Criar Conta

✅ Você será redirecionado automaticamente para o Dashboard!

---

## 🎉 Pronto!

Agora você tem acesso completo como **Admin Master**!

### O Que Você Pode Fazer:

✅ Dashboard Admin Master completo
✅ Visualizar escolas parceiras
✅ Acompanhar métricas (MRR, alunos, retenção)
✅ Gerenciar sistema completo

---

## 🔍 Testando Outros Perfis (Opcional)

### Criar Usuário Aluno

**1. Criar escola (SQL Editor):**
```sql
INSERT INTO escolas (nome, email, status)
VALUES ('Escola Teste', 'escola@teste.com', 'ativo')
RETURNING id;
```

**2. Copie o UUID da escola**

**3. Registre-se na tela de cadastro:**
- Nome: João Aluno
- Email: aluno@teste.com
- Senha: aluno123

**4. Associar à escola (SQL Editor):**
```sql
-- Substitua os UUIDs
UPDATE usuarios
SET escola_id = 'UUID_DA_ESCOLA'
WHERE email = 'aluno@teste.com';

-- Adicionar perfil de aluno
INSERT INTO usuario_perfis (usuario_id, perfil_id, escola_id, ativo)
VALUES (
  (SELECT id FROM usuarios WHERE email = 'aluno@teste.com'),
  (SELECT id FROM perfis WHERE tipo = 'aluno'),
  'UUID_DA_ESCOLA',
  true
);

-- Popular pontos do aluno
INSERT INTO pontos_alunos (aluno_id, pontos, nivel, xp_atual, xp_proximo_nivel)
VALUES (
  (SELECT id FROM usuarios WHERE email = 'aluno@teste.com'),
  1250,
  5,
  450,
  500
);
```

**5. Fazer logout e login como aluno**

🎉 Você verá o Dashboard do Aluno com gamificação!

---

## 🐛 Problemas Comuns

### "Email already registered"
➜ Este email já foi usado. Use outro email ou faça login.

### "Invalid email or password" ao fazer login
➜ Verifique se a senha está correta (mínimo 6 caracteres).

### "User not found" após cadastro
➜ Verifique se desabilitou "Email confirmations" no Supabase Auth.

### Dashboard vazio ou com erro
➜ Normal! Alguns dados são mockados. Vou implementar dados reais nas próximas etapas.

### Erro ao executar SQL
➜ Execute os arquivos NA ORDEM: 001 → 002 → 003
➜ Se aparecer "already exists", pule para o próximo arquivo.

---

## ✅ Checklist

- [ ] Schema SQL executado (001_mindli_schema.sql)
- [ ] Dados de teste executados (002_dados_teste.sql) - opcional
- [ ] Trigger executado (003_trigger_auto_perfil.sql)
- [ ] Email confirmations DESABILITADO no Supabase Auth
- [ ] npm install rodado
- [ ] npm run dev funcionando
- [ ] Conta criada via tela de cadastro
- [ ] Login funcionando
- [ ] Dashboard aparecendo

---

## 🚀 Próximos Passos

Depois de conseguir se cadastrar e fazer login, me avise!

Vou implementar o **sistema completo de produção**:

### 📋 Features Pendentes:

1. ✅ **Dados reais** - Conectar dashboards ao banco
2. ✅ **CRUD de Conteúdo** - Pedagogos criam conteúdo
3. ✅ **Sistema de Exercícios** - Alunos resolvem exercícios
4. ✅ **Dashboard Professor** - Gestão de turmas
5. ✅ **Dashboard Pedagogo** - CMS completo
6. ✅ **Dashboard Gestor** - Gestão escolar
7. ✅ **Sistema de Mensagens** - Chat interno
8. ✅ **Módulo Financeiro** - Contratos e splits
9. ✅ **Motor de IA** - Recomendações reais
10. ✅ **Onboarding** - Fluxo de boas-vindas
11. ✅ E muito mais!

---

## 📚 Arquivos Úteis

- **QUICK_START.md** - Guia rápido de 5 min
- **CRIAR_ADMIN.md** - Criar admin manual
- **SETUP_CADASTRO.md** - Este arquivo (setup completo)
- **SETUP.md** - Setup completo original
- **GUIA_DEMO.md** - Demo para investidores
- **RESUMO_EXECUTIVO.md** - Visão geral do projeto

---

**Boa sorte! Qualquer dúvida, me chame!** 🎉
