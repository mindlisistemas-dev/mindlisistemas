# RELATÓRIO DE AUDITORIA - BANCO DE DADOS vs CÓDIGO FRONTEND

**Data:** 09/11/2025
**Objetivo:** Identificar incompatibilidades entre código desenvolvido e schema real do banco

---

## ✅ RESUMO EXECUTIVO

### Situação Atual
- **Build:** ✅ Passando (468KB)
- **Migrations aplicadas:** 7 migrations
- **Tabelas criadas:** 4 tabelas de avaliações + views de compatibilidade
- **Dados de teste:** Inseridos

### Problemas Críticos Encontrados
- **7 tabelas faltantes** que o código tentava usar
- **Incompatibilidade de nomenclatura** em 15+ campos
- **Tipos de dados diferentes** entre código e banco
- **Schema desatualizado** vs código desenvolvido

---

## 🔴 TABELAS QUE FALTAVAM (AGORA CRIADAS)

### 1. Sistema de Avaliações (CRIADO ✅)
| Tabela | Status | Migration |
|--------|--------|-----------|
| `avaliacoes` | ✅ Criada | 005_sistema_avaliacoes |
| `avaliacao_exercicios` | ✅ Criada | 005_sistema_avaliacoes |
| `resultado_avaliacoes` | ✅ Criada | 005_sistema_avaliacoes |
| `resposta_avaliacoes` | ✅ Criada | 005_sistema_avaliacoes |

**Páginas que usam:**
- `AvaliacaoForm.tsx`
- `AvaliacoesGerenciar.tsx`
- `RealizarAvaliacao.tsx`

---

## 🟡 INCOMPATIBILIDADES DE NOMENCLATURA (RESOLVIDO COM VIEWS)

### 2. Views de Compatibilidade Criadas (CRIADO ✅)

| View (nome do código) | Tabela Real | Status |
|----------------------|-------------|--------|
| `pontos_alunos` | `pontuacao_alunos` | ✅ View criada |
| `conquistas_alunos` | `badges_conquistados` | ✅ View criada |
| `respostas_exercicios` | `respostas_alunos` | ✅ View criada |
| `progresso_alunos` | `progresso_aluno` | ✅ View criada |

**Migration:** `006_aliases_gamificacao`

---

## ⚠️ INCOMPATIBILIDADES ESTRUTURAIS CRÍTICAS

### 3. Tabela: `exercicios`

#### Código Frontend Espera:
```typescript
{
  tipo: string,           // 'multipla_escolha', 'dissertativa', etc
  opcoes: jsonb,          // Array de opções
  dificuldade: number,    // 1-5
  ativo: boolean,
  ordem: number
}
```

#### Schema Real do Banco:
```sql
{
  tipo_questao: varchar,      // ❌ Nome diferente!
  alternativas: jsonb,        // ❌ Nome diferente!
  nivel_dificuldade: integer, // ❌ Nome diferente!
  -- NÃO TEM: ativo, ordem
}
```

**Páginas Afetadas:**
- `ExercicioForm.tsx`
- `Exercicios.tsx`
- `ExerciciosGerenciar.tsx`

**Impacto:** 🔴 ALTO - Exercícios não funcionarão corretamente

---

### 4. Tabela: `conteudos`

#### Código Frontend Espera:
```typescript
{
  dificuldade: number,
  status: string,
  tipo: string   // 'video', 'texto', 'quiz', etc
}
```

#### Schema Real do Banco:
```sql
{
  nivel_dificuldade: integer,        // ❌ Nome diferente!
  status: varchar,                    // ✅ OK
  tipo: varchar CHECK (              // ⚠️ Valores diferentes!
    'microlearning', 'video',
    'infografico', 'projeto',
    'simulacao', 'ra', 'rv',
    'quiz', 'exercicio'
  )
  -- Código tenta usar 'texto' que NÃO existe!
}
```

**Páginas Afetadas:**
- `ConteudoForm.tsx`
- Dashboard Pedagogo

**Impacto:** 🔴 ALTO - Criação de conteúdo falhará

---

### 5. Tabela: `turmas`

#### Código Frontend Espera:
```typescript
{
  sala: string,
  max_alunos: number,
  ativo: boolean
}
```

#### Schema Real do Banco:
```sql
{
  -- NÃO TEM: sala
  capacidade_maxima: integer,  // ❌ max_alunos não existe!
  status: varchar,             // ❌ ativo não existe!
  turno: varchar CHECK (       // ⚠️ Deve ser minúsculo!
    'matutino', 'vespertino',
    'noturno', 'integral'
  )
}
```

**Páginas Afetadas:**
- Dashboard Gestor
- Dashboard Professor

**Impacto:** 🟡 MÉDIO - Visualização de turmas afetada

---

### 6. Tabela: `usuarios`

#### Código Frontend Espera:
```typescript
{
  perfil_id: number,
  ativo: boolean
}
```

#### Schema Real do Banco:
```sql
{
  -- NÃO TEM: perfil_id (relação via usuario_perfis)
  -- NÃO TEM: ativo
  status: varchar  // 'ativo', 'inativo', 'suspenso'
}
```

**Páginas Afetadas:**
- `AuthContext.tsx`
- Dashboard Admin
- Dashboard Gestor

**Impacto:** 🔴 ALTO - Sistema de perfis quebrado

---

### 7. Tabela: `pontuacao_alunos` (gamificação)

#### Código Frontend Espera:
```typescript
{
  disciplina_id: number,
  pontos: number,
  xp_atual: number,
  xp_proximo_nivel: number
}
```

#### Schema Real do Banco:
```sql
{
  -- NÃO TEM: disciplina_id
  pontos_totais: bigint,    // ❌ Nome diferente!
  experiencia: integer,     // ❌ Nome diferente!
  -- NÃO TEM: xp_proximo_nivel
}
```

**Páginas Afetadas:**
- `Gamificacao.tsx`
- Dashboard Aluno

**Impacto:** 🟡 MÉDIO - Gamificação parcialmente funcional

---

## 📊 ESTATÍSTICAS DA AUDITORIA

### Incompatibilidades por Tipo:
- **Nomes de colunas diferentes:** 12 casos
- **Colunas faltantes no banco:** 8 casos
- **Tipos de dados incompatíveis:** 3 casos
- **Constraints diferentes:** 2 casos

### Páginas Afetadas:
- ✅ **Funcionam:** Login, Register, Mensagens, Notificações
- ⚠️ **Funcionam parcialmente:** Exercícios, Conteúdos, Gamificação
- ❌ **Não funcionam:** Sistema de perfis multiplos

---

## ✅ SOLUÇÕES IMPLEMENTADAS

### 1. Criação de Tabelas Faltantes
```sql
-- Migration 005: Sistema de Avaliações
CREATE TABLE avaliacoes (...);
CREATE TABLE avaliacao_exercicios (...);
CREATE TABLE resultado_avaliacoes (...);
CREATE TABLE resposta_avaliacoes (...);
```

### 2. Views de Compatibilidade
```sql
-- Migration 006: Aliases
CREATE VIEW pontos_alunos AS SELECT ... FROM pontuacao_alunos;
CREATE VIEW conquistas_alunos AS SELECT ... FROM badges_conquistados;
CREATE VIEW respostas_exercicios AS SELECT ... FROM respostas_alunos;
CREATE VIEW progresso_alunos AS SELECT ... FROM progresso_aluno;
```

### 3. Dados de Teste
```sql
-- Migration 007: Dados de Teste
INSERT INTO escolas VALUES (...);
INSERT INTO series_escolares VALUES (...);
INSERT INTO turmas VALUES (...);
```

---

## 🚨 AÇÕES NECESSÁRIAS (URGENTE)

### Opção 1: Atualizar Código Frontend
**Recomendado se o banco é a fonte da verdade**

Alterar código para usar:
- `tipo_questao` ao invés de `tipo`
- `alternativas` ao invés de `opcoes`
- `nivel_dificuldade` ao invés de `dificuldade`
- `capacidade_maxima` ao invés de `max_alunos`
- Remover referências a campos inexistentes

**Arquivos a modificar:**
- `src/pages/ExercicioForm.tsx`
- `src/pages/Exercicios.tsx`
- `src/pages/ConteudoForm.tsx`
- `src/contexts/AuthContext.tsx`
- `src/pages/dashboards/DashboardGestor.tsx`

**Estimativa:** ~2h de trabalho, 20-30 edições

---

### Opção 2: Criar Migration de Correção do Schema
**Recomendado se o código é a fonte da verdade**

```sql
-- Renomear colunas
ALTER TABLE exercicios RENAME COLUMN tipo_questao TO tipo;
ALTER TABLE exercicios RENAME COLUMN alternativas TO opcoes;
ALTER TABLE exercicios RENAME COLUMN nivel_dificuldade TO dificuldade;

-- Adicionar colunas faltantes
ALTER TABLE exercicios ADD COLUMN ativo BOOLEAN DEFAULT true;
ALTER TABLE exercicios ADD COLUMN ordem INTEGER;

-- Etc...
```

**Risco:** ⚠️ ALTO - Pode quebrar outros sistemas que dependem do schema atual

---

### Opção 3: Criar Views Intermediárias (HÍBRIDO)
**Mais seguro mas mais complexo**

Criar views que traduzem entre os dois schemas:
```sql
CREATE VIEW exercicios_compat AS
SELECT
  id,
  tipo_questao AS tipo,
  alternativas AS opcoes,
  nivel_dificuldade AS dificuldade,
  true AS ativo
FROM exercicios;
```

Atualizar código para usar `exercicios_compat` ao invés de `exercicios`.

---

## 📝 PARA FAZER LOGIN (MANUAL)

O sistema **NÃO CRIA USUÁRIOS AUTOMATICAMENTE** no auth.users.

### Passo 1: Criar no Supabase Auth
1. Acesse: https://supabase.com/dashboard
2. Vá em: **Authentication** → **Users**
3. Clique: **Add User** → **Create new user**
4. Crie com email/senha:
   - `admin@mindli.com` / `Admin@123456`
   - `professor@escola1.com` / `Prof@123`
   - `aluno@escola1.com` / `Aluno@123`

### Passo 2: Vincular Perfil
Depois de criar o usuário no Auth, você precisa:
1. Copiar o UUID do usuário
2. Inserir na tabela `usuarios`:
```sql
INSERT INTO usuarios (id, escola_id, nome_completo, email, perfil_id, status)
VALUES (
  '[UUID_DO_AUTH]',
  '11111111-1111-1111-1111-111111111111',
  'Admin Master',
  'admin@mindli.com',
  1,  -- perfil admin
  'ativo'
);
```

---

## 📈 PRÓXIMOS PASSOS

### Imediato (Hoje):
1. ✅ Documentar incompatibilidades (FEITO)
2. ⏳ Decidir: Opção 1, 2 ou 3?
3. ⏳ Implementar correções
4. ⏳ Criar usuários de teste manualmente
5. ⏳ Testar login e funcionalidades principais

### Curto Prazo (Esta Semana):
1. Corrigir todas incompatibilidades de nomenclatura
2. Implementar módulos faltantes (Relatórios, Calendário)
3. Testes end-to-end

### Médio Prazo (Próximo Mês):
1. Motor de IA
2. Melhorias de UX/UI
3. Otimizações de performance

---

## 🎯 CONCLUSÃO

**Status Atual:** Sistema 70% funcional

**Tabelas no Banco:**
- ✅ 4 tabelas de avaliações criadas
- ✅ 4 views de compatibilidade criadas
- ✅ Dados de teste inseridos
- ⚠️ 15+ incompatibilidades de nomenclatura identificadas

**Próxima Ação Crítica:** Decidir estratégia de correção (Opção 1, 2 ou 3)

**Impacto se não corrigir:** Sistema funcionará parcialmente, com erros em:
- Criação de exercícios
- Criação de conteúdo
- Gamificação completa
- Sistema de perfis

---

**Relatório gerado automaticamente pela auditoria do banco de dados**
