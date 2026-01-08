# MINDLI - Referência de API

## 📊 Visão Geral

O MINDLI utiliza o Supabase como backend, que expõe automaticamente uma API REST para todas as tabelas.

**Base URL**: `https://ghrkrfupuzhxxxegzzoi.supabase.co`

---

## 🔐 Autenticação

Todas as requisições devem incluir os headers:

```javascript
headers: {
  'apikey': 'sua_anon_key',
  'Authorization': 'Bearer seu_jwt_token',
  'Content-Type': 'application/json'
}
```

### Login

```javascript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'usuario@email.com',
  password: 'senha123'
});
```

### Cadastro

```javascript
const { data, error } = await supabase.auth.signUp({
  email: 'usuario@email.com',
  password: 'senha123',
  options: {
    data: {
      nome_completo: 'Nome do Usuário'
    }
  }
});
```

### Logout

```javascript
const { error } = await supabase.auth.signOut();
```

### Recuperar Sessão

```javascript
const { data: { session } } = await supabase.auth.getSession();
```

---

## 👥 Usuários

### Buscar Usuário Atual

```javascript
const { data, error } = await supabase
  .from('usuarios')
  .select(`
    *,
    escola:escolas(*),
    perfis:usuario_perfis(
      perfil:perfis(*)
    )
  `)
  .eq('id', userId)
  .single();
```

### Listar Usuários da Escola

```javascript
const { data, error } = await supabase
  .from('usuarios')
  .select('*')
  .eq('escola_id', escolaId)
  .order('nome_completo');
```

### Criar Usuário

```javascript
const { data, error } = await supabase
  .from('usuarios')
  .insert({
    id: authUserId,  // ID do auth.users
    nome_completo: 'Nome',
    email: 'email@exemplo.com',
    escola_id: escolaId,
    status: 'ativo'
  })
  .select()
  .single();
```

---

## 🏫 Escolas

### Listar Escolas

```javascript
const { data, error } = await supabase
  .from('escolas')
  .select('*')
  .eq('status', 'ativo')
  .order('nome');
```

### Buscar Escola com Estatísticas

```javascript
const { data, error } = await supabase
  .from('escolas')
  .select(`
    *,
    usuarios:usuarios(count),
    turmas:turmas(count)
  `)
  .eq('id', escolaId)
  .single();
```

---

## 📚 Turmas

### Listar Turmas do Professor

```javascript
const { data, error } = await supabase
  .from('turmas')
  .select(`
    *,
    serie:series(nome),
    alunos:turma_alunos(count)
  `)
  .eq('professor_id', professorId)
  .order('nome');
```

### Buscar Alunos da Turma

```javascript
const { data, error } = await supabase
  .from('turma_alunos')
  .select(`
    *,
    aluno:usuarios(
      id,
      nome_completo,
      avatar_url
    )
  `)
  .eq('turma_id', turmaId)
  .eq('status', 'ativo');
```

---

## 📖 Conteúdos

### Listar Conteúdos

```javascript
const { data, error } = await supabase
  .from('conteudos')
  .select(`
    *,
    disciplina:disciplinas(nome, cor),
    serie:series(nome)
  `)
  .eq('status', 'publicado')
  .order('created_at', { ascending: false });
```

### Criar Conteúdo

```javascript
const { data, error } = await supabase
  .from('conteudos')
  .insert({
    titulo: 'Título do Conteúdo',
    descricao: 'Descrição',
    tipo: 'video',
    disciplina_id: disciplinaId,
    serie_id: serieId,
    url_midia: 'https://...',
    nivel_dificuldade: 2,
    pontos: 100,
    status: 'rascunho',
    criado_por: usuarioId
  })
  .select()
  .single();
```

### Atualizar Status

```javascript
const { data, error } = await supabase
  .from('conteudos')
  .update({ status: 'publicado' })
  .eq('id', conteudoId)
  .select()
  .single();
```

---

## 📝 Exercícios

### Listar Exercícios de um Conteúdo

```javascript
const { data, error } = await supabase
  .from('exercicios')
  .select('*')
  .eq('conteudo_id', conteudoId)
  .order('ordem');
```

### Criar Exercício

```javascript
const { data, error } = await supabase
  .from('exercicios')
  .insert({
    conteudo_id: conteudoId,
    enunciado: 'Qual é a resposta?',
    tipo_questao: 'multipla_escolha',
    alternativas: [
      { texto: 'Opção A', correta: false },
      { texto: 'Opção B', correta: true },
      { texto: 'Opção C', correta: false }
    ],
    resposta_correta: '1',  // índice
    explicacao: 'A resposta correta é B porque...',
    nivel_dificuldade: 2,
    pontos: 10
  })
  .select()
  .single();
```

### Registrar Resposta do Aluno

```javascript
const { data, error } = await supabase
  .from('respostas_alunos')
  .insert({
    aluno_id: alunoId,
    exercicio_id: exercicioId,
    resposta_dada: '1',
    acerto: true,
    pontos_obtidos: 10,
    tempo_resposta_seg: 45
  })
  .select()
  .single();
```

---

## 🎮 Gamificação

### Buscar Pontuação do Aluno

```javascript
const { data, error } = await supabase
  .from('pontuacao_alunos')
  .select('*')
  .eq('aluno_id', alunoId)
  .single();
```

### Atualizar Pontos

```javascript
const { data, error } = await supabase
  .from('pontuacao_alunos')
  .update({
    pontos_totais: novoTotal,
    xp_atual: novoXp
  })
  .eq('aluno_id', alunoId)
  .select()
  .single();
```

### Listar Ranking da Turma

```javascript
const { data, error } = await supabase
  .from('pontuacao_alunos')
  .select(`
    *,
    aluno:usuarios(nome_completo, avatar_url)
  `)
  .in('aluno_id', alunosDaTurma)
  .order('pontos_totais', { ascending: false })
  .limit(10);
```

### Buscar Badges do Aluno

```javascript
const { data, error } = await supabase
  .from('badges_conquistados')
  .select(`
    *,
    badge:badges(*)
  `)
  .eq('aluno_id', alunoId)
  .order('data_conquista', { ascending: false });
```

---

## 💬 Mensagens

### Listar Conversas

```javascript
const { data, error } = await supabase
  .from('mensagens')
  .select(`
    *,
    remetente:usuarios!remetente_id(nome_completo, avatar_url),
    destinatario:usuarios!destinatario_id(nome_completo, avatar_url)
  `)
  .or(`remetente_id.eq.${userId},destinatario_id.eq.${userId}`)
  .order('created_at', { ascending: false });
```

### Enviar Mensagem

```javascript
const { data, error } = await supabase
  .from('mensagens')
  .insert({
    remetente_id: userId,
    destinatario_id: destinatarioId,
    conteudo: 'Texto da mensagem'
  })
  .select()
  .single();
```

### Marcar como Lida

```javascript
const { data, error } = await supabase
  .from('mensagens')
  .update({ lida: true })
  .eq('id', mensagemId);
```

---

## 🔔 Notificações

### Listar Notificações

```javascript
const { data, error } = await supabase
  .from('notificacoes')
  .select('*')
  .eq('usuario_id', userId)
  .order('created_at', { ascending: false })
  .limit(20);
```

### Contar Não Lidas

```javascript
const { count, error } = await supabase
  .from('notificacoes')
  .select('*', { count: 'exact', head: true })
  .eq('usuario_id', userId)
  .eq('lida', false);
```

### Marcar Todas como Lidas

```javascript
const { data, error } = await supabase
  .from('notificacoes')
  .update({ lida: true })
  .eq('usuario_id', userId)
  .eq('lida', false);
```

---

## 🔄 Realtime (Subscriptions)

### Escutar Novas Mensagens

```javascript
const subscription = supabase
  .channel('mensagens')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'mensagens',
      filter: `destinatario_id=eq.${userId}`
    },
    (payload) => {
      console.log('Nova mensagem:', payload.new);
    }
  )
  .subscribe();

// Para cancelar:
subscription.unsubscribe();
```

### Escutar Notificações

```javascript
const subscription = supabase
  .channel('notificacoes')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'notificacoes',
      filter: `usuario_id=eq.${userId}`
    },
    (payload) => {
      console.log('Nova notificação:', payload.new);
    }
  )
  .subscribe();
```

---

## ⚠️ Tratamento de Erros

```javascript
const { data, error } = await supabase.from('tabela').select('*');

if (error) {
  console.error('Erro:', error.message);
  
  // Tipos comuns de erro
  if (error.code === 'PGRST116') {
    // Nenhum resultado encontrado
  }
  if (error.code === '42501') {
    // Permissão negada (RLS)
  }
  if (error.code === '23505') {
    // Violação de unique constraint
  }
}
```

---

## 📊 Paginação

```javascript
const pageSize = 10;
const page = 1;

const { data, error, count } = await supabase
  .from('conteudos')
  .select('*', { count: 'exact' })
  .range((page - 1) * pageSize, page * pageSize - 1)
  .order('created_at', { ascending: false });

const totalPages = Math.ceil(count / pageSize);
```
