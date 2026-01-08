# MINDLI - Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [Unreleased]

### 🚀 A Fazer
- Motor de IA Adaptativa
- Integração com gateway de pagamento
- App móvel (PWA/React Native)
- Modo offline
- RA/RV para conteúdos interativos

---

## [0.1.0] - 2026-01-08

### ✨ Adicionado

#### Infraestrutura
- Projeto React + TypeScript + Vite inicializado
- Configuração do TailwindCSS
- Integração com Supabase (Auth, Database)
- Scripts de automação (deploy, git-push, dev)
- Documentação inicial (Architecture, Rules, Changelog)

#### Autenticação
- Sistema de login com email/senha
- Sistema de cadastro de novos usuários
- Contexto de autenticação (AuthContext)
- Rotas protegidas (PrivateRoute)
- Suporte a múltiplos perfis por usuário

#### Design System
- Componente `Button` (5 variantes, 3 tamanhos)
- Componente `Input` (com ícones, validação)
- Componente `Card` (Card, Header, Title, Content)
- Componente `Badge` (5 variantes)
- Componente `Modal`
- Componente `Select`
- Componente `Tabs`

#### Dashboards
- Dashboard Admin Master (métricas globais)
- Dashboard Aluno (gamificação, progresso)
- Dashboard Professor (turmas, alunos)
- Dashboard Pedagogo (CMS de conteúdos)
- Dashboard Gestor (financeiro, acadêmico)

#### Módulos
- Sistema de Exercícios (resolução interativa)
- Sistema de Avaliações (timer, correção automática)
- Sistema de Mensagens (chat estilo WhatsApp)
- Sistema de Notificações
- Gamificação (pontos, níveis, badges, ranking)

#### Banco de Dados
- Schema completo com 30+ tabelas
- Row Level Security (RLS) em todas as tabelas
- Migrations organizadas
- Dados de teste

### 🔧 Configurado
- ESLint para qualidade de código
- PostCSS para processamento de CSS
- TypeScript strict mode
- Vite para build otimizado

### 📚 Documentação
- README.md com instruções de setup
- SETUP.md com guia passo a passo
- QUICK_START.md para início rápido
- Documentação de arquitetura
- Regras de desenvolvimento

---

## Legenda

- ✨ `Adicionado` - Novas funcionalidades
- 🔄 `Alterado` - Mudanças em funcionalidades existentes
- 🗑️ `Removido` - Funcionalidades removidas
- 🐛 `Corrigido` - Correções de bugs
- 🔒 `Segurança` - Correções de vulnerabilidades
- ⚡ `Performance` - Melhorias de desempenho

---

## Links

- [Repositório](https://github.com/mindlisistemas-dev/mindlisistemas)
- [Supabase Dashboard](https://supabase.com/dashboard/project/ghrkrfupuzhxxxegzzoi)
