# MINDLI - Plataforma Educacional Digital

Plataforma SaaS completa para gestão educacional com IA adaptativa, gamificação e multi-tenant.

## 🚀 Funcionalidades

### 📊 Multi-tenant SaaS
- Gestão de múltiplas escolas isoladas
- Sistema de assinaturas e cobrança recorrente
- Split de pagamentos configurável (editora/escola)
- Dashboards por escola e global

### 👥 7 Perfis de Usuário
1. **Admin Master** - Gestão global da plataforma
2. **Gestor Escolar** - Administração da escola
3. **Diretor** - Direção pedagógica
4. **Professor** - Gestão de turmas e avaliações
5. **Pedagogo** - Criação de conteúdo educacional
6. **Aluno** - Aprendizagem gamificada
7. **Pais** - Acompanhamento dos filhos

### 🎮 Gamificação Completa
- Sistema de pontos (XP)
- Níveis de progressão
- Badges e conquistas
- Rankings por turma e escola
- Barra de progresso visual

### 🤖 Inteligência Artificial
- **IA Adaptativa**: Recomendações personalizadas
- **IA Generativa**: Assistente de criação de conteúdo
- **Analytics**: Detecção de dificuldades e padrões
- Logs detalhados para análise

### 📚 Gestão de Conteúdo
- CMS para pedagogos
- Múltiplos tipos de conteúdo (vídeo, texto, quiz, simulação, RA/RV)
- Alinhamento automático com BNCC/MEC
- Versionamento de conteúdo
- Workflow de aprovação

### 📈 Módulo Financeiro
- Modelos de comissão flexíveis (percentual, revenda, flat fee, híbrido)
- Gestão de contratos
- Relatórios de MRR, Churn, Receita
- Controle de inadimplência
- Integração com gateways de pagamento

### 💬 Comunicação Integrada
- Sistema de mensagens interno
- Notificações push
- Central de feedback
- Chat professor-aluno
- Comunicação escola-pais

### 📊 Analytics e Relatórios
- Dashboards por perfil
- Métricas de engajamento
- Progresso individual e coletivo
- Heatmaps de dificuldade
- Exportação de dados

## 🛠️ Tecnologias

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: TailwindCSS + Lucide Icons
- **Backend**: Supabase (PostgreSQL + RLS + Auth)
- **Routing**: React Router v6
- **State**: React Context API

## 📦 Estrutura do Projeto

```
src/
├── components/
│   └── ui/              # Design System (Button, Input, Card, Badge)
├── contexts/
│   └── AuthContext.tsx  # Contexto de autenticação
├── lib/
│   └── supabase.ts      # Cliente Supabase
├── pages/
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   └── dashboards/
│       ├── DashboardAluno.tsx
│       ├── DashboardAdmin.tsx
│       └── ...
├── types/
│   └── database.ts      # Tipos TypeScript do banco
└── App.tsx
```

## 🚀 Como Executar

### 1. Configurar Banco de Dados

1. Acesse o Supabase Dashboard: https://0ec90b57d6e95fcbda19832f.supabase.co
2. Vá em **SQL Editor**
3. Cole o conteúdo do arquivo `supabase/migrations/001_mindli_schema.sql`
4. Execute o SQL (cria todas as tabelas, RLS, funções)

### 2. Instalar Dependências

```bash
npm install
```

### 3. Configurar Variáveis de Ambiente

O arquivo `.env` já está configurado:

```env
VITE_SUPABASE_URL=https://0ec90b57d6e95fcbda19832f.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Rodar em Desenvolvimento

```bash
npm run dev
```

### 5. Buildar para Produção

```bash
npm run build
```

## 📋 Estrutura do Banco de Dados

### Tabelas Core
- `escolas` - Escolas parceiras (multi-tenant)
- `usuarios` - Usuários do sistema
- `perfis` - 7 perfis do sistema
- `usuario_perfis` - Usuários podem ter múltiplos perfis
- `permissoes` - Permissões granulares (RBAC)

### Tabelas Acadêmicas
- `niveis_ensino` - Maternal, Fund. I, Fund. II, Médio
- `series` - Séries/anos escolares
- `disciplinas` - Matemática, Português, etc.
- `turmas` - Turmas de cada escola
- `turma_alunos` - Matrícula de alunos

### Tabelas de Conteúdo
- `conteudos` - Conteúdos educacionais
- `exercicios` - Exercícios e atividades
- `respostas_alunos` - Respostas dos alunos

### Tabelas de Aprendizagem
- `progresso_alunos` - Progresso individual
- `pontos_alunos` - Sistema de pontos/níveis
- `badges` - Badges disponíveis
- `aluno_badges` - Badges conquistadas

### Tabelas Financeiras
- `modelos_comissao` - Modelos de split flexíveis
- `contratos` - Contratos comerciais
- `assinaturas` - Assinaturas ativas
- `transacoes` - Transações financeiras

### Tabelas de Comunicação
- `mensagens` - Mensagens entre usuários
- `notificacoes` - Notificações do sistema
- `feedbacks` - Feedbacks dos usuários

### Tabelas de IA
- `logs_ia_adaptativa` - Logs de ações da IA
- `recomendacoes_ia` - Recomendações personalizadas
- `analytics_sessoes` - Analytics de uso

## 🎯 Roadmap

### ✅ Fase 1: Fundação (CONCLUÍDA)
- [x] Arquitetura Supabase completa
- [x] Sistema IAM com 7 perfis
- [x] Autenticação JWT
- [x] Design System MINDLI
- [x] Estrutura multi-tenant

### ✅ Fase 2: Core Modules (CONCLUÍDA)
- [x] Módulo de Autenticação
- [x] Dashboard do Aluno
- [x] Dashboard do Admin Master
- [x] Sistema de rotas
- [x] Componentes UI base

### 🔄 Fase 3: Expansão (EM PROGRESSO)
- [ ] Dashboard Professor completo
- [ ] Dashboard Pedagogo (CMS)
- [ ] Módulo Financeiro frontend
- [ ] Sistema de Exercícios
- [ ] Sistema de Mensagens
- [ ] Sistema de Notificações

### 📅 Fase 4: Diferenciação
- [ ] Motor de IA Adaptativa
- [ ] IA Generativa de conteúdo
- [ ] Sistema de Avaliações
- [ ] Modo Offline
- [ ] Relatórios Avançados
- [ ] Integrações (Pagamento, Email, Storage)

## 🎨 Design System

### Cores Principais
- **Primária**: Blue to Cyan gradient (#3B82F6 → #06B6D4)
- **Secundária**: Slate (#64748B)
- **Sucesso**: Green (#10B981)
- **Alerta**: Amber (#F59E0B)
- **Erro**: Red (#EF4444)
- **Info**: Blue (#3B82F6)

### Componentes
- **Button**: 3 tamanhos, 5 variantes, loading state
- **Input**: Labels, erros, helper text, ícones
- **Card**: Hover effects, padding flexível
- **Badge**: 5 variantes, 3 tamanhos

## 📖 Guia de Uso

### Para Desenvolvedores

1. **Adicionar nova tabela**:
   - Adicione no arquivo SQL de migration
   - Atualize `types/database.ts` com os tipos
   - Execute a migration no Supabase

2. **Criar novo componente**:
   - Use o Design System em `components/ui/`
   - Siga os padrões de nomenclatura
   - Adicione tipos TypeScript

3. **Adicionar nova rota**:
   - Crie o componente da página em `pages/`
   - Adicione a rota em `App.tsx`
   - Use `PrivateRoute` para rotas protegidas

### Para Demonstração a Investidores

1. **Login**: Use credenciais de teste (após popular o banco)
2. **Dashboard Admin**: Mostre gestão global, MRR, escolas
3. **Dashboard Aluno**: Mostre gamificação, recomendações IA
4. **Destaque**: Multi-tenant, IA, BNCC, escalabilidade

## 📄 Licença

© 2024 MINDLI. Todos os direitos reservados.

## 👥 Contato

Para mais informações sobre a plataforma MINDLI, entre em contato.

---

**MINDLI** - Educação Digital do Futuro 🚀
