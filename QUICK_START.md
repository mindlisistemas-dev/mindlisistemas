# ⚡ QUICK START - 5 Minutos

## 🎯 Objetivo
Ter o sistema rodando com login admin/admin em 5 minutos.

---

## 📋 Passo a Passo

### 1. Executar Schema SQL (2 min)

**Abra:** https://0ec90b57d6e95fcbda19832f.supabase.co

**Vá em:** SQL Editor → New Query

**Cole e execute:**
```sql
-- Copie TODO o conteúdo do arquivo:
-- supabase/migrations/001_mindli_schema.sql
```

✅ Aguarde "Success. No rows returned"

---

### 2. Criar Usuário Admin (1 min)

**Vá em:** Authentication → Users → Add user → Create new user

**Preencha:**
- Email: `admin@mindli.com`
- Password: `admin`
- ✅ Marque: "Auto Confirm User"

**Clique:** Create user

**Copie:** O UUID que aparece (ex: `550e8400-e29b-41d4-a716-446655440000`)

---

### 3. Associar Perfil Admin (30 seg)

**Volte para:** SQL Editor → New Query

**Cole e execute** (substitua o UUID):

```sql
-- SUBSTITUA o UUID abaixo pelo que você copiou!
INSERT INTO usuarios (id, nome_completo, email, status)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000', -- ⚠️ MUDE AQUI
  'Admin MINDLI',
  'admin@mindli.com',
  'ativo'
);

INSERT INTO usuario_perfis (usuario_id, perfil_id, ativo)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000', -- ⚠️ MUDE AQUI
  (SELECT id FROM perfis WHERE tipo = 'admin_master'),
  true
);
```

✅ Deve aparecer "Success. 2 rows affected"

---

### 4. Rodar o Projeto (30 seg)

```bash
npm install  # Se ainda não instalou
npm run dev
```

**Abra:** http://localhost:5173

---

### 5. Fazer Login

- **Email:** `admin@mindli.com`
- **Senha:** `admin`

🎉 **Sucesso!** Você deve ver o Dashboard Admin Master!

---

## 🎨 O Que Você Vai Ver

### Dashboard Admin Master
- ✅ 45 Escolas Parceiras (mockado)
- ✅ 12.500 Alunos (mockado)
- ✅ R$ 437K MRR (mockado)
- ✅ 98.5% Taxa de Retenção (mockado)
- ✅ Tabela de escolas
- ✅ Alertas e atividades

**⚠️ Nota:** Os dados são mockados por enquanto. Vou implementar queries reais nas próximas etapas!

---

## 🔍 Testando Outros Perfis (Opcional - 5 min extra)

### Criar Aluno de Teste

**1. Criar escola (SQL Editor):**
```sql
INSERT INTO escolas (nome, email, status)
VALUES ('Escola Teste', 'escola@teste.com', 'ativo')
RETURNING id;
-- Copie o UUID da escola
```

**2. Criar usuário aluno (Authentication → Add user):**
- Email: `aluno@teste.com`
- Password: `aluno123`
- ✅ Auto Confirm

**3. Associar perfil (SQL Editor, substitua os UUIDs):**
```sql
INSERT INTO usuarios (id, escola_id, nome_completo, email, status)
VALUES (
  'UUID_DO_ALUNO',      -- UUID do usuário criado no Auth
  'UUID_DA_ESCOLA',     -- UUID da escola criada acima
  'João Silva',
  'aluno@teste.com',
  'ativo'
);

INSERT INTO usuario_perfis (usuario_id, perfil_id, escola_id, ativo)
VALUES (
  'UUID_DO_ALUNO',
  (SELECT id FROM perfis WHERE tipo = 'aluno'),
  'UUID_DA_ESCOLA',
  true
);

-- Popular pontos do aluno
INSERT INTO pontos_alunos (aluno_id, pontos, nivel, xp_atual, xp_proximo_nivel)
VALUES (
  'UUID_DO_ALUNO',
  1250,
  5,
  450,
  500
);
```

**4. Fazer logout e login como aluno:**
- Email: `aluno@teste.com`
- Senha: `aluno123`

🎉 Você verá o Dashboard do Aluno com gamificação!

---

## 🐛 Problemas Comuns

**"User not found" ao fazer login**
- ✅ Verificou se marcou "Auto Confirm User"?
- ✅ Executou os INSERTs nas tabelas usuarios e usuario_perfis?

**"Invalid email or password"**
- ✅ Senha é exatamente `admin` (sem espaços)?
- ✅ Email é `admin@mindli.com`?

**Dashboard vazio ou com erro**
- ✅ Executou o schema SQL completo?
- ✅ Normal! Dados são mockados. Vou implementar dados reais.

**Erro ao executar SQL**
- ✅ Se aparecer "already exists", tudo bem! Significa que já rodou antes.
- ✅ Pule para o próximo passo.

---

## ✅ Checklist Rápido

- [ ] Schema SQL executado (001_mindli_schema.sql)
- [ ] Usuário admin criado no Authentication
- [ ] UUID do admin copiado
- [ ] INSERTs executados (usuarios + usuario_perfis)
- [ ] npm run dev rodando
- [ ] Login funcionando
- [ ] Dashboard Admin aparecendo

---

## 🚀 Próximo Passo

Depois de conseguir fazer login com **admin/admin**, me avise e eu continuo implementando o sistema completo de produção!

**Vou desenvolver:**
1. ✅ Dados reais (não mockados)
2. ✅ CRUD de conteúdo
3. ✅ Sistema de exercícios funcional
4. ✅ Todos os 7 dashboards
5. ✅ Sistema de mensagens
6. ✅ Motor de IA
7. ✅ Módulo financeiro
8. ✅ E muito mais!

---

**Boa sorte! Qualquer dúvida, me chame!** 🎉
