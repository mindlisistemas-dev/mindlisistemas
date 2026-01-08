# MINDLI - Regras de Desenvolvimento

## 📋 Índice
1. [Regras de Código](#regras-de-código)
2. [Padrões de Commit](#padrões-de-commit)
3. [Estrutura de Branches](#estrutura-de-branches)
4. [Segurança](#segurança)
5. [Banco de Dados](#banco-de-dados)
6. [Componentes React](#componentes-react)

---

## 📝 Regras de Código

### TypeScript
- ✅ SEMPRE usar TypeScript, nunca JavaScript puro
- ✅ Definir tipos explícitos para props e retornos de função
- ✅ Usar `interface` para objetos, `type` para unions
- ❌ NUNCA usar `any` - use `unknown` se necessário
- ❌ NUNCA ignorar erros de tipo com `@ts-ignore`

```typescript
// ✅ CORRETO
interface UserProps {
  name: string;
  email: string;
  role: 'admin' | 'user';
}

// ❌ ERRADO
const user: any = { name: 'Test' };
```

### Nomenclatura
| Tipo | Padrão | Exemplo |
|------|--------|---------|
| Componentes | PascalCase | `UserProfile.tsx` |
| Hooks | camelCase + use | `useAuth.ts` |
| Funções | camelCase | `getUserById()` |
| Constantes | UPPER_SNAKE | `MAX_RETRIES` |
| Tipos/Interfaces | PascalCase | `UserType` |
| Arquivos CSS | kebab-case | `user-card.css` |

### Imports
```typescript
// Ordem de imports:
// 1. React e bibliotecas externas
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// 2. Componentes internos
import { Button, Card } from '@/components/ui';

// 3. Hooks e contextos
import { useAuth } from '@/contexts/AuthContext';

// 4. Tipos
import type { User } from '@/types/database';

// 5. Estilos (se houver)
import './styles.css';
```

---

## 📦 Padrões de Commit

### Formato
```
<tipo>(<escopo>): <descrição curta>

[corpo opcional]

[rodapé opcional]
```

### Tipos de Commit
| Tipo | Uso |
|------|-----|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `docs` | Documentação |
| `style` | Formatação (sem mudança de código) |
| `refactor` | Refatoração |
| `test` | Testes |
| `chore` | Manutenção |
| `perf` | Performance |

### Exemplos
```bash
feat(auth): adicionar login com Google
fix(dashboard): corrigir cálculo de progresso do aluno
docs(readme): atualizar instruções de setup
refactor(api): extrair lógica de fetch para hook
```

---

## 🌿 Estrutura de Branches

```
main (produção)
  │
  ├── develop (desenvolvimento)
  │     │
  │     ├── feature/nome-da-feature
  │     ├── fix/nome-do-bug
  │     └── refactor/nome-da-refatoracao
  │
  └── hotfix/correção-urgente (direto para main)
```

### Regras
- `main` → Apenas código em produção
- `develop` → Branch de integração
- `feature/*` → Novas funcionalidades
- `fix/*` → Correções de bugs
- `hotfix/*` → Correções urgentes em produção

### Fluxo
1. Criar branch a partir de `develop`
2. Desenvolver e commitar
3. Abrir PR para `develop`
4. Code review
5. Merge após aprovação

---

## 🔒 Segurança

### OBRIGATÓRIO
- ✅ NUNCA commitar `.env.local` ou chaves de API
- ✅ SEMPRE usar RLS no Supabase
- ✅ SEMPRE validar dados no frontend E backend
- ✅ SEMPRE sanitizar inputs do usuário
- ✅ NUNCA expor `service_role_key` no frontend

### Variáveis de Ambiente
```bash
# ✅ PODE ir para o frontend (VITE_)
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...

# ❌ NUNCA no frontend
SUPABASE_SERVICE_ROLE_KEY=...
DATABASE_URL=...
```

### Verificação de Permissões
```typescript
// SEMPRE verificar permissões antes de ações sensíveis
const { user, hasPermission } = useAuth();

if (!hasPermission('gerenciar_usuarios')) {
  return <Navigate to="/unauthorized" />;
}
```

---

## 🗄️ Banco de Dados

### Migrations
- SEMPRE criar migration para alterações no schema
- NUNCA alterar migrations já aplicadas
- SEMPRE incluir comentários explicativos

```sql
-- Arquivo: 008_nova_tabela.sql
-- Descrição: Cria tabela de logs de auditoria
-- Data: 2026-01-08
-- Autor: Rafael

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- ...
);

-- Adicionar RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Política de segurança
CREATE POLICY "audit_admin_only" ON audit_logs
FOR ALL USING (
  EXISTS (SELECT 1 FROM usuario_perfis WHERE usuario_id = auth.uid() AND perfil_id = 'admin_master')
);
```

### Nomenclatura SQL
- Tabelas: `snake_case` plural (`usuarios`, `escolas`)
- Colunas: `snake_case` (`created_at`, `escola_id`)
- Foreign keys: `tabela_id` (`usuario_id`, `escola_id`)

---

## ⚛️ Componentes React

### Estrutura de Componente
```typescript
// 1. Imports
import React from 'react';
import type { FC } from 'react';

// 2. Types/Interfaces
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  children: React.ReactNode;
  onClick?: () => void;
}

// 3. Componente
export const Button: FC<ButtonProps> = ({ 
  variant = 'primary',
  children,
  onClick 
}) => {
  // 4. Hooks primeiro
  const [loading, setLoading] = useState(false);
  
  // 5. Handlers
  const handleClick = () => {
    onClick?.();
  };
  
  // 6. Render
  return (
    <button 
      className={`btn btn-${variant}`}
      onClick={handleClick}
    >
      {children}
    </button>
  );
};
```

### Regras de Componentes
- ✅ Um componente por arquivo
- ✅ Componentes pequenos e focados
- ✅ Props tipadas com interface
- ✅ Usar composição ao invés de herança
- ❌ Evitar prop drilling (usar Context)
- ❌ Evitar efeitos colaterais no render

---

## ✅ Checklist de PR

Antes de abrir um Pull Request:

- [ ] Código compila sem erros (`npm run build`)
- [ ] Lint passa (`npm run lint`)
- [ ] Tipos corretos (`npm run type-check`)
- [ ] Testado localmente
- [ ] Documentação atualizada (se necessário)
- [ ] Commits seguem o padrão
- [ ] Sem console.log ou debuggers
- [ ] Sem credenciais expostas
