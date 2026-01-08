# MINDLI - Esquema do Banco de Dados

## 📊 Visão Geral das Tabelas

Este documento descreve as tabelas do banco de dados MINDLI no Supabase.

---

## 🏢 Core (Gestão)

### `escolas`
Armazena as escolas/instituições parceiras (multi-tenant).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `nome` | VARCHAR | Nome da escola |
| `email` | VARCHAR | Email de contato |
| `telefone` | VARCHAR | Telefone |
| `endereco` | TEXT | Endereço completo |
| `logo_url` | TEXT | URL do logo |
| `status` | VARCHAR | ativo, inativo, suspenso |
| `created_at` | TIMESTAMP | Data de criação |
| `updated_at` | TIMESTAMP | Última atualização |

### `usuarios`
Todos os usuários do sistema.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária (= auth.users.id) |
| `escola_id` | UUID | FK para escolas |
| `nome_completo` | VARCHAR | Nome do usuário |
| `email` | VARCHAR | Email único |
| `avatar_url` | TEXT | Foto de perfil |
| `status` | VARCHAR | ativo, inativo |
| `created_at` | TIMESTAMP | Data de criação |

### `perfis`
Tipos de perfil disponíveis no sistema.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `tipo` | VARCHAR | admin_master, gestor, diretor, professor, pedagogo, aluno, pais |
| `nome` | VARCHAR | Nome amigável |
| `descricao` | TEXT | Descrição do perfil |

### `usuario_perfis`
Associação usuário ↔ perfil (multi-perfil).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `usuario_id` | UUID | FK para usuarios |
| `perfil_id` | UUID | FK para perfis |
| `escola_id` | UUID | FK para escolas (opcional) |
| `ativo` | BOOLEAN | Se o perfil está ativo |

---

## 📚 Acadêmico

### `niveis_ensino`
Níveis de ensino (Fundamental, Médio, etc).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `nome` | VARCHAR | Nome do nível |
| `ordem` | INTEGER | Ordem de exibição |

### `series`
Séries/anos escolares.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `nivel_ensino_id` | UUID | FK para niveis_ensino |
| `nome` | VARCHAR | Ex: "1º Ano", "9º Ano" |
| `ordem` | INTEGER | Ordem de exibição |

### `disciplinas`
Disciplinas/matérias.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `nome` | VARCHAR | Ex: Matemática, Português |
| `cor` | VARCHAR | Cor para identificação |
| `icone` | VARCHAR | Nome do ícone |

### `turmas`
Turmas de cada escola.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `escola_id` | UUID | FK para escolas |
| `serie_id` | UUID | FK para series |
| `nome` | VARCHAR | Ex: "3º A", "5º B" |
| `ano_letivo` | INTEGER | Ano letivo |
| `turno` | VARCHAR | matutino, vespertino, noturno |
| `professor_id` | UUID | FK para usuarios (professor responsável) |
| `capacidade_maxima` | INTEGER | Máximo de alunos |

### `turma_alunos`
Matrícula de alunos em turmas.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `turma_id` | UUID | FK para turmas |
| `aluno_id` | UUID | FK para usuarios |
| `data_matricula` | DATE | Data da matrícula |
| `status` | VARCHAR | ativo, transferido, cancelado |

---

## 📖 Conteúdo

### `conteudos`
Conteúdos educacionais.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `titulo` | VARCHAR | Título do conteúdo |
| `descricao` | TEXT | Descrição |
| `tipo` | VARCHAR | video, texto, quiz, microlearning, etc |
| `disciplina_id` | UUID | FK para disciplinas |
| `serie_id` | UUID | FK para series |
| `conteudo_html` | TEXT | Conteúdo em HTML |
| `url_midia` | TEXT | URL do vídeo/áudio |
| `nivel_dificuldade` | INTEGER | 1-5 |
| `duracao_minutos` | INTEGER | Duração estimada |
| `pontos` | INTEGER | Pontos ao completar |
| `status` | VARCHAR | rascunho, revisao, publicado |
| `criado_por` | UUID | FK para usuarios (pedagogo) |

### `exercicios`
Exercícios e questões.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `conteudo_id` | UUID | FK para conteudos |
| `enunciado` | TEXT | Texto da questão |
| `tipo_questao` | VARCHAR | multipla_escolha, verdadeiro_falso, dissertativa |
| `alternativas` | JSONB | Array de alternativas |
| `resposta_correta` | VARCHAR | Índice ou texto da resposta |
| `explicacao` | TEXT | Explicação da resposta |
| `nivel_dificuldade` | INTEGER | 1-5 |
| `pontos` | INTEGER | Pontos da questão |

---

## 🎮 Gamificação

### `pontuacao_alunos`
Pontos e níveis dos alunos.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `aluno_id` | UUID | FK para usuarios |
| `pontos_totais` | INTEGER | Total de pontos |
| `nivel` | INTEGER | Nível atual |
| `xp_atual` | INTEGER | XP no nível atual |
| `xp_proximo_nivel` | INTEGER | XP para próximo nível |
| `streak_dias` | INTEGER | Dias consecutivos |

### `badges`
Badges/conquistas disponíveis.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `nome` | VARCHAR | Nome do badge |
| `descricao` | TEXT | Como conquistar |
| `icone_url` | TEXT | URL do ícone |
| `pontos_bonus` | INTEGER | Pontos ao conquistar |
| `criterio` | JSONB | Regras para conquistar |

### `badges_conquistados`
Badges conquistados por alunos.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `aluno_id` | UUID | FK para usuarios |
| `badge_id` | UUID | FK para badges |
| `data_conquista` | TIMESTAMP | Quando conquistou |

---

## 💰 Financeiro

### `contratos`
Contratos com escolas.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `escola_id` | UUID | FK para escolas |
| `modelo_comissao` | VARCHAR | percentual, revenda, flat_fee |
| `percentual_mindli` | DECIMAL | % para MINDLI |
| `valor_por_aluno` | DECIMAL | Valor mensal por aluno |
| `data_inicio` | DATE | Início do contrato |
| `data_fim` | DATE | Fim do contrato |
| `status` | VARCHAR | ativo, suspenso, encerrado |

### `assinaturas`
Assinaturas ativas.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `escola_id` | UUID | FK para escolas |
| `plano` | VARCHAR | básico, premium, enterprise |
| `valor_mensal` | DECIMAL | Valor da assinatura |
| `status` | VARCHAR | ativa, inadimplente, cancelada |
| `proxima_cobranca` | DATE | Data da próxima cobrança |

### `transacoes`
Transações financeiras.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `escola_id` | UUID | FK para escolas |
| `tipo` | VARCHAR | cobranca, pagamento, estorno |
| `valor_total` | DECIMAL | Valor total |
| `valor_mindli` | DECIMAL | Parte MINDLI |
| `valor_escola` | DECIMAL | Parte escola |
| `status` | VARCHAR | pendente, pago, falhou |
| `data_transacao` | TIMESTAMP | Data da transação |

---

## 💬 Comunicação

### `mensagens`
Chat entre usuários.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `remetente_id` | UUID | FK para usuarios |
| `destinatario_id` | UUID | FK para usuarios |
| `conteudo` | TEXT | Texto da mensagem |
| `lida` | BOOLEAN | Se foi lida |
| `created_at` | TIMESTAMP | Data de envio |

### `notificacoes`
Notificações do sistema.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID | Chave primária |
| `usuario_id` | UUID | FK para usuarios |
| `tipo` | VARCHAR | info, alerta, conquista, etc |
| `titulo` | VARCHAR | Título da notificação |
| `mensagem` | TEXT | Conteúdo |
| `lida` | BOOLEAN | Se foi lida |
| `created_at` | TIMESTAMP | Data de criação |

---

## 🔐 Row Level Security (RLS)

Todas as tabelas possuem RLS habilitado com políticas que garantem:

1. **Isolamento por escola**: Usuários só veem dados da própria escola
2. **Admin Master**: Acesso global a todas as escolas
3. **Dados pessoais**: Alunos só veem próprio progresso
4. **Hierarquia**: Professores veem alunos de suas turmas

```sql
-- Exemplo de política RLS
CREATE POLICY "usuarios_escola" ON usuarios
FOR SELECT USING (
  escola_id = (SELECT escola_id FROM usuarios WHERE id = auth.uid())
);
```

---

## 📈 Diagrama ER Simplificado

```
escolas
  │
  ├──< usuarios
  │      │
  │      ├──< usuario_perfis >── perfis
  │      │
  │      ├──< pontuacao_alunos
  │      │
  │      └──< badges_conquistados >── badges
  │
  ├──< turmas >── series >── niveis_ensino
  │      │
  │      └──< turma_alunos
  │
  ├──< conteudos >── disciplinas
  │      │
  │      └──< exercicios
  │
  └──< contratos
         │
         └──< transacoes
```
