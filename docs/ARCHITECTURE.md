# MINDLI - Arquitetura do Sistema

## 📊 Visão Geral

O MINDLI é uma plataforma educacional SaaS multi-tenant construída com arquitetura moderna e escalável.

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                  React + TypeScript + Vite                       │
│                      TailwindCSS                                 │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              │ HTTPS / REST API
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         SUPABASE                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │    Auth     │  │   Storage   │  │  Realtime   │             │
│  │   (JWT)     │  │   (Files)   │  │ (WebSocket) │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│  ┌─────────────────────────────────────────────────┐           │
│  │              PostgreSQL Database                 │           │
│  │         Row Level Security (RLS)                 │           │
│  │              30+ Tabelas                         │           │
│  └─────────────────────────────────────────────────┘           │
│  ┌─────────────────────────────────────────────────┐           │
│  │           Edge Functions (Deno)                  │           │
│  │         (IA, Webhooks, Integrações)             │           │
│  └─────────────────────────────────────────────────┘           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Stack Tecnológica

### Frontend
| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| React | 18.x | Framework UI |
| TypeScript | 5.x | Tipagem estática |
| Vite | 5.x | Build tool |
| TailwindCSS | 3.x | Estilização |
| React Router | 6.x | Roteamento |
| Lucide React | - | Ícones |

### Backend (Supabase)
| Componente | Propósito |
|------------|-----------|
| PostgreSQL | Banco de dados |
| Auth | Autenticação JWT |
| Storage | Arquivos e mídia |
| Realtime | WebSocket para tempo real |
| Edge Functions | Lógica serverless |
| RLS | Segurança por linha |

---

## 🗄️ Modelo de Dados

### Entidades Principais

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Escolas   │────▶│   Usuários  │────▶│   Perfis    │
└─────────────┘     └─────────────┘     └─────────────┘
      │                   │                    │
      │                   │                    │
      ▼                   ▼                    ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Turmas    │────▶│   Alunos    │────▶│ Progresso   │
└─────────────┘     └─────────────┘     └─────────────┘
                          │
                          ▼
                    ┌─────────────┐
                    │ Gamificação │
                    │ (Pontos,    │
                    │  Badges)    │
                    └─────────────┘
```

### Perfis de Usuário (7 tipos)

| Perfil | Acesso | Responsabilidades |
|--------|--------|-------------------|
| Admin Master | Global | Gestão da plataforma |
| Gestor Escolar | Escola | Administração |
| Diretor | Escola | Direção pedagógica |
| Professor | Turmas | Aulas e avaliações |
| Pedagogo | Conteúdo | Criação de material |
| Aluno | Pessoal | Aprendizagem |
| Pais | Filhos | Acompanhamento |

---

## 🔐 Segurança

### Multi-Tenant (Isolamento por Escola)

```sql
-- Exemplo de política RLS
CREATE POLICY "usuarios_por_escola" ON usuarios
FOR SELECT USING (
  escola_id = (SELECT escola_id FROM usuarios WHERE id = auth.uid())
  OR EXISTS (SELECT 1 FROM usuario_perfis WHERE usuario_id = auth.uid() AND perfil_id = 'admin_master')
);
```

### Autenticação
- JWT tokens via Supabase Auth
- Refresh automático
- Sessão persistente em localStorage

### RBAC (Role-Based Access Control)
- Permissões granulares por perfil
- Verificação em todas as rotas
- Policies no banco de dados

---

## 📁 Estrutura de Pastas

```
mindliRafael-main/
├── docs/                   # Documentação
├── scripts/                # Scripts de automação
├── src/
│   ├── components/         # Componentes React
│   │   └── ui/            # Design System
│   ├── contexts/          # React Context (Auth, etc)
│   ├── lib/               # Bibliotecas (Supabase)
│   ├── pages/             # Páginas da aplicação
│   │   └── dashboards/    # Dashboards por perfil
│   └── types/             # Tipos TypeScript
├── supabase/
│   └── migrations/        # SQL migrations
├── .env.local             # Variáveis de ambiente (local)
├── .env.example           # Exemplo de variáveis
└── package.json
```

---

## 🔄 Fluxo de Dados

### Login
```
1. Usuário → Login (email/senha)
2. Supabase Auth → JWT Token
3. Frontend → Buscar usuario_perfis
4. Context → Armazenar usuário e perfis
5. Router → Redirecionar para Dashboard correto
```

### Acesso a Dados
```
1. Componente → Requisição Supabase
2. Supabase → Verificar JWT
3. PostgreSQL → Aplicar RLS
4. Dados filtrados → Retornar apenas permitidos
```

---

## 🚀 Próximos Passos (Roadmap Técnico)

1. **IA Adaptativa**
   - Engine de recomendações
   - Análise de padrões de aprendizagem

2. **Integrações**
   - Gateway de pagamento (Stripe/Pagar.me)
   - Email transacional (Resend)
   - Push notifications

3. **Performance**
   - Cache com Redis
   - CDN para assets
   - Lazy loading de módulos

4. **Mobile**
   - PWA otimizado
   - App nativo (React Native)
