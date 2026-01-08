# 🔐 Como Acessar como Admin Master - MINDLI

## 📋 Credenciais de Acesso

```
Email: admin@mindli.com
Senha: admin
```

---

## 🚀 Passo a Passo (5 minutos)

### **1. Configurar Banco de Dados (apenas 1x)**

#### 1.1 Acesse o Supabase Dashboard
```
https://supabase.com/dashboard
```

#### 1.2 Execute as Migrações
1. Abra **SQL Editor** no menu lateral
2. Clique em **"+ New Query"**
3. Execute UM POR VEZ na ordem:

**Migração 1:** `supabase/migrations/001_mindli_schema.sql`
- Cria 30+ tabelas
- Insere perfis, disciplinas, séries
- Aguarde até ver "Success"

**Migração 2:** `supabase/migrations/002_dados_teste.sql`
- Cria escola de teste
- Cria usuários de exemplo
- Aguarde até ver "Success"

**Migração 3:** `supabase/migrations/003_trigger_auto_perfil.sql`
- Trigger para criar perfil automaticamente
- Aguarde até ver "Success"

**Migração 4:** `supabase/migrations/004_security_performance_fixes.sql`
- Correções de segurança e performance
- Aguarde até ver "Success"

✅ Pronto! Database configurado!

---

### **2. Criar Usuário Admin Master**

#### 2.1 No Supabase: Authentication → Users
1. Clique em **"Add user" → "Create new user"**
2. Preencha:
   - **Email:** `admin@mindli.com`
   - **Password:** `admin`
   - ✅ **Marque:** "Auto Confirm User" (IMPORTANTE!)
3. Clique em **"Create user"**
4. **COPIE O UUID** do usuário criado (ex: `123e4567-e89b-12d3-...`)

#### 2.2 Associar Perfil Admin
Volte ao **SQL Editor** e execute (substitua o UUID):

```sql
-- 1. Inserir dados do usuário
INSERT INTO usuarios (id, nome_completo, email, status)
VALUES (
  'SEU_UUID_AQUI',  -- ⚠️ Substitua pelo UUID copiado
  'Admin MINDLI',
  'admin@mindli.com',
  'ativo'
);

-- 2. Associar perfil Admin Master
INSERT INTO usuario_perfis (usuario_id, perfil_id, ativo)
VALUES (
  'SEU_UUID_AQUI',  -- ⚠️ Substitua pelo UUID copiado
  (SELECT id FROM perfis WHERE tipo = 'admin_master'),
  true
);
```

✅ Admin Master criado!

---

### **3. Fazer Login**

```bash
# Iniciar o projeto
npm run dev
```

Acesse: `http://localhost:5173`

**Login:**
- Email: `admin@mindli.com`
- Senha: `admin`

---

## 🎯 O Que Você Terá Acesso

### **Como Admin Master você verá TODAS as funcionalidades:**

#### ✅ Menu Lateral Completo
- 🏠 **Dashboard** → Visão geral da plataforma
- 📚 **Exercícios** → Resolver exercícios
- 📝 **Gerenciar Exercícios** → CRUD completo de questões
- 🏫 **Turmas** → Criar turmas, adicionar alunos
- 👥 **Usuários** → CRUD de usuários, atribuir perfis
- 📁 **Biblioteca** → Upload de arquivos (vídeos, PDFs, imagens)
- 💬 **Mensagens** → Sistema de mensagens
- ⚙️ **Configurações** → Editar perfil, alterar senha

#### ✅ Dashboard Admin Master
- 📊 Total de escolas parceiras
- 👨‍🎓 Alunos ativos na plataforma
- 💰 MRR (receita recorrente mensal)
- 📈 Taxa de retenção
- 🏫 Lista de escolas com status
- ⚠️ Alertas de pagamentos pendentes
- 🕐 Contratos próximos do vencimento

#### ✅ Gestão de Usuários
- ➕ Criar novos usuários
- ✏️ Editar dados pessoais
- 🎭 Atribuir múltiplos perfis (Admin, Gestor, Professor, Aluno, Pedagogo, Pais)
- 🔍 Buscar e filtrar por perfil
- 🗑️ Remover usuários

#### ✅ Gestão de Turmas
- ➕ Criar turmas com série, ano letivo, turno
- 👨‍🏫 Atribuir professor responsável
- 👥 Adicionar/remover alunos
- 📊 Ver ocupação (ex: 15/30 alunos)
- 🔍 Filtrar turmas

#### ✅ Gerenciar Exercícios
- ➕ Criar questões com alternativas
- ✏️ Editar exercícios existentes
- ⚙️ Configurar: dificuldade, pontos, tempo limite
- ✅ Marcar resposta correta visualmente
- 💡 Adicionar explicação detalhada
- 🔍 Filtrar por disciplina, série, tipo

#### ✅ Biblioteca de Arquivos
- 📤 Upload de vídeos, imagens, PDFs, áudios
- 📊 Visualização grid ou lista
- 📥 Download de arquivos
- 🗑️ Exclusão de arquivos
- 🔍 Busca por nome
- 📏 Tamanho máximo: 100MB

#### ✅ Configurações Pessoais
- ✏️ Editar nome, CPF, telefone, data nascimento
- 🔑 Alterar senha
- 🔔 Preferências de notificações

---

## 🎭 Perfis Disponíveis no Sistema

Ao fazer login como Admin Master, você pode:

1. **Criar usuários com qualquer perfil:**
   - 👑 Admin Master (você)
   - 🏢 Gestor Escolar
   - 🎓 Diretor
   - 👨‍🏫 Professor
   - 📚 Pedagogo
   - 👨‍🎓 Aluno
   - 👨‍👩‍👧 Pais/Responsável

2. **Testar funcionalidades de cada perfil:**
   - Criar um usuário "Professor Teste"
   - Atribuir perfil de Professor
   - Fazer logout
   - Login com o novo usuário
   - Ver funcionalidades específicas do Professor

---

## 🔧 Funcionalidades por Perfil

### **Admin Master** (VOCÊ)
✅ Acesso total a tudo
✅ Ver todas as escolas
✅ Gerenciar todos os usuários
✅ Ver relatórios financeiros
✅ Configurações da plataforma

### **Gestor Escolar / Diretor**
✅ Gerenciar usuários da sua escola
✅ Criar e gerenciar turmas
✅ Ver relatórios da escola
✅ Gerenciar biblioteca

### **Professor**
✅ Criar e gerenciar exercícios
✅ Ver suas turmas
✅ Acessar biblioteca
✅ Lançar notas (em breve)

### **Pedagogo**
✅ Criar conteúdos educacionais
✅ Revisar exercícios
✅ Ver progresso dos alunos

### **Aluno**
✅ Resolver exercícios
✅ Ver seu progresso
✅ Acessar conteúdos
✅ Gamificação (pontos, badges)

### **Pais**
✅ Acompanhar filhos
✅ Ver notas e progresso
✅ Receber avisos
✅ Mensagens com professores

---

## 📊 Status do Projeto

### ✅ Implementado (54%)
1. ✅ CRUD de Conteúdos
2. ✅ CRUD de Exercícios
3. ✅ Gestão de Turmas
4. ✅ CRUD de Usuários
5. ✅ Upload de Arquivos
6. ✅ Dashboard Pais
7. ✅ Configurações

### ⏳ Em Desenvolvimento (46%)
8. ⏳ Sistema de Avaliações Online
9. ⏳ Gamificação Completa
10. ⏳ Motor de IA
11. ⏳ Calendário e Agenda
12. ⏳ Relatórios e Analytics
13. ⏳ Onboarding

---

## 🐛 Troubleshooting

### Erro: "Invalid login credentials"
➜ Verifique se criou o usuário corretamente no passo 2

### Erro: "Email already exists"
➜ Usuário já existe, apenas execute o SQL do passo 2.2

### Dashboard vazio
➜ Execute as migrações novamente (passo 1.2)

### Menu lateral não aparece
➜ Verifique se associou o perfil admin_master (passo 2.2)

### Não vejo todas as opções do menu
➜ Faça logout e login novamente para recarregar o perfil

---

## 🎯 Próximos Passos

Depois de conseguir acessar como Admin Master:

1. ✅ Explore todas as funcionalidades do menu
2. ✅ Crie usuários de teste (professor, aluno)
3. ✅ Crie turmas e adicione alunos
4. ✅ Crie exercícios e conteúdos
5. ✅ Teste upload de arquivos
6. ✅ Configure seu perfil

---

**Qualquer dúvida, me chame!** 🚀
