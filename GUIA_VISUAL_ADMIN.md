# 👁️ GUIA VISUAL - Como Navegar como Admin Master

## 🔐 1. Tela de Login

```
┌─────────────────────────────────────────┐
│                                         │
│           🧠 MINDLI                     │
│                                         │
│     Email: admin@mindli.com             │
│     Senha: admin                        │
│                                         │
│          [Entrar] →                     │
│                                         │
└─────────────────────────────────────────┘
```

---

## 🏠 2. Dashboard Admin Master

Após login, você verá:

```
┌───────────────────────────────────────────────────────────┐
│ 🧠 MINDLI          [🔔] [👤 Admin MINDLI] [⚙️] [Sair]    │
├───────────────────────────────────────────────────────────┤
│                                                           │
│  Dashboard Admin Master                                   │
│  Visão geral da plataforma MINDLI                        │
│                                                           │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │ 🏫 15   │  │ 👥 2.5k │  │ 💰 125k │  │ 📈 98%  │    │
│  │ Escolas │  │ Alunos  │  │ MRR     │  │ Retenção│    │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘    │
│                                                           │
│  Escolas Parceiras                      Alertas          │
│  ┌─────────────────────────┐  ┌──────────────────┐      │
│  │ 🏫 Escola ABC          │  │ ⚠️ 3 pagamentos  │      │
│  │ São Paulo, SP          │  │    pendentes     │      │
│  │ [Ativa] 450 alunos     │  └──────────────────┘      │
│  └─────────────────────────┘                            │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

---

## 📱 3. Menu Lateral (Admin Master vê TUDO)

```
┌──────────────────────┐
│ 🧠 MINDLI            │
├──────────────────────┤
│                      │
│ 🏠 Dashboard         │  ← Você está aqui
│ 📚 Exercícios        │
│ 📝 Gerenciar Exerc.  │  ← CRUD completo
│ 🏫 Turmas            │  ← Gerenciar turmas
│ 👥 Usuários          │  ← CRUD de usuários
│ 📁 Biblioteca        │  ← Upload arquivos
│ 💬 Mensagens         │
│ ⚙️ Configurações     │
│                      │
├──────────────────────┤
│ 👤 Admin MINDLI      │
│    Admin Master      │
│    [Sair]            │
└──────────────────────┘
```

**🎯 IMPORTANTE:** Apenas Admin Master vê todas essas opções!
- Outros perfis veem apenas o que têm permissão

---

## 👥 4. Gerenciar Usuários (Clique: "Usuários")

```
┌────────────────────────────────────────────────────────────┐
│ Gerenciar Usuários                         [+ Novo Usuário]│
├────────────────────────────────────────────────────────────┤
│                                                            │
│ [🔍 Buscar...]  [Filtro: Todos os Perfis ▼]              │
│                                                            │
│ ┌────────────────────────────────────────────────────┐   │
│ │ 👤 João Silva                    [Admin] [✏️] [🗑️]│   │
│ │    joao@escola.com                                  │   │
│ └────────────────────────────────────────────────────┘   │
│                                                            │
│ ┌────────────────────────────────────────────────────┐   │
│ │ 👤 Maria Santos        [Professor] [Aluno] [✏️] [🗑️]│   │
│ │    maria@escola.com                                 │   │
│ └────────────────────────────────────────────────────┘   │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**Ações disponíveis:**
- ➕ **Novo Usuário** → Criar com qualquer perfil
- ✏️ **Editar** → Alterar dados e perfis
- 🗑️ **Deletar** → Remover usuário

---

## 🏫 5. Gerenciar Turmas (Clique: "Turmas")

```
┌────────────────────────────────────────────────────────────┐
│ Gerenciar Turmas                           [+ Nova Turma]  │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ [🔍 Buscar turmas...]                                      │
│                                                            │
│ ┌───────────────────────┐  ┌───────────────────────┐     │
│ │ 🎓 5º Ano A          │  │ 🎓 6º Ano B          │     │
│ │ 2024 [Ativa]         │  │ 2024 [Ativa]         │     │
│ │                      │  │                      │     │
│ │ 📚 5º Ano Fund I     │  │ 📚 6º Ano Fund II    │     │
│ │ 👥 25/30 alunos      │  │ 👥 28/35 alunos      │     │
│ │ 👨‍🏫 Prof. João Silva  │  │ 👨‍🏫 Profa. Ana Costa │     │
│ │                      │  │                      │     │
│ │ [Ver Detalhes]       │  │ [Ver Detalhes]       │     │
│ │ [✏️] [🗑️]             │  │ [✏️] [🗑️]             │     │
│ └───────────────────────┘  └───────────────────────┘     │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**Clique em "Ver Detalhes":**

```
┌────────────────────────────────────────────────────────────┐
│ [← Voltar]  5º Ano A                  [+ Adicionar Aluno] │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐          │
│ │ 👥 25  │  │ ✅ 25  │  │ 📚 5º  │  │ 📅 2024│          │
│ │ Alunos │  │ Ativos │  │ Ano    │  │ Letivo │          │
│ └────────┘  └────────┘  └────────┘  └────────┘          │
│                                                            │
│ Lista de Alunos                                            │
│ ┌────────────────────────────────────────────────┐        │
│ │ 👤 Pedro Silva              [Ativo] [🗑️]       │        │
│ │    pedro@email.com                             │        │
│ └────────────────────────────────────────────────┘        │
│ ┌────────────────────────────────────────────────┐        │
│ │ 👤 Ana Costa                [Ativo] [🗑️]       │        │
│ │    ana@email.com                               │        │
│ └────────────────────────────────────────────────┘        │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## 📝 6. Gerenciar Exercícios (Clique: "Gerenciar Exercícios")

```
┌────────────────────────────────────────────────────────────┐
│ Gerenciar Exercícios                   [+ Novo Exercício]  │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ [🔍 Buscar...]  [Disciplina ▼]  [Série ▼]  [Tipo ▼]      │
│                                                            │
│ ┌────────────────────────────────────────────────────┐   │
│ │ 📝 Teorema de Pitágoras        [Múltipla Escolha]  │   │
│ │ Matemática • 9º Ano • Médio • 10 pontos           │   │
│ │ [Ativo] [✏️ Editar] [🗑️ Excluir]                    │   │
│ └────────────────────────────────────────────────────┘   │
│                                                            │
│ ┌────────────────────────────────────────────────────┐   │
│ │ 📝 Verbos no Passado           [Múltipla Escolha]  │   │
│ │ Português • 7º Ano • Fácil • 5 pontos             │   │
│ │ [Ativo] [✏️ Editar] [🗑️ Excluir]                    │   │
│ └────────────────────────────────────────────────────┘   │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**Clique em "+ Novo Exercício":**

```
┌────────────────────────────────────────────────────────────┐
│ Criar Novo Exercício                                       │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ Enunciado:                                                 │
│ [Qual é o resultado de 2 + 2?                     ]       │
│                                                            │
│ Alternativas:                                              │
│ ○ A) 3                                            [🗑️]     │
│ ● B) 4  ← Correta                                [🗑️]     │
│ ○ C) 5                                            [🗑️]     │
│ ○ D) 6                                            [🗑️]     │
│                                [+ Adicionar Alternativa]   │
│                                                            │
│ Explicação:                                                │
│ [A soma de 2 + 2 é 4...                           ]       │
│                                                            │
│ Disciplina: [Matemática ▼]   Série: [1º Ano ▼]           │
│ Dificuldade: [Fácil ▼]        Pontos: [5     ]            │
│                                                            │
│                     [Cancelar]  [Salvar Exercício]        │
└────────────────────────────────────────────────────────────┘
```

---

## 📁 7. Biblioteca de Arquivos (Clique: "Biblioteca")

```
┌────────────────────────────────────────────────────────────┐
│ Biblioteca de Arquivos                    [📤 Fazer Upload]│
├────────────────────────────────────────────────────────────┤
│                                                            │
│ [🔍 Buscar arquivos...]              [▦ Grid] [☰ Lista]   │
│                                                            │
│ ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│ │ 🎥       │  │ 📄       │  │ 🖼️       │  │ 🎵       │  │
│ │ aula1.mp4│  │ prova.pdf│  │ foto.jpg │  │ musica.mp3│ │
│ │ 45.2 MB  │  │ 2.1 MB   │  │ 850 KB   │  │ 3.4 MB   │  │
│ │ [📥][🗑️] │  │ [📥][🗑️] │  │ [📥][🗑️] │  │ [📥][🗑️] │  │
│ └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

**Clique em "Fazer Upload":**

```
┌─────────────────────────────────────┐
│ Upload de Arquivo                   │
├─────────────────────────────────────┤
│                                     │
│   📤                                │
│   Clique para selecionar           │
│   ou arraste um arquivo             │
│                                     │
│   Tamanho máximo: 100MB             │
│                                     │
└─────────────────────────────────────┘
```

---

## ⚙️ 8. Configurações (Clique: "Configurações")

```
┌────────────────────────────────────────────────────────────┐
│ Configurações                                              │
│ Gerencie suas informações pessoais e preferências          │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ Dados Pessoais                                             │
│ ┌────────────────────────────────────────────────────┐   │
│ │ Nome Completo: [Admin MINDLI                ]      │   │
│ │ Email: [admin@mindli.com] (bloqueado)              │   │
│ │ CPF: [000.000.000-00                        ]      │   │
│ │ Telefone: [(11) 98765-4321                  ]      │   │
│ │                               [💾 Salvar Alterações]│   │
│ └────────────────────────────────────────────────────┘   │
│                                                            │
│ Alterar Senha                                              │
│ ┌────────────────────────────────────────────────────┐   │
│ │ Nova Senha: [••••••••••]                           │   │
│ │ Confirmar: [••••••••••]                            │   │
│ │                                  [🔑 Alterar Senha]│   │
│ └────────────────────────────────────────────────────┘   │
│                                                            │
│ Notificações                                               │
│ ┌────────────────────────────────────────────────────┐   │
│ │ 🔔 Notificações por Email         [✓]             │   │
│ │ 📧 Emails de Marketing            [ ]             │   │
│ │ 🔔 Notificações Push              [✓]             │   │
│ └────────────────────────────────────────────────────┘   │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## 🎯 RESUMO: O que Admin Master pode fazer

### ✅ VER TUDO
- Dashboard com métricas globais
- Todas as escolas da plataforma
- Todos os usuários de todas as escolas
- Todas as turmas
- Todos os exercícios
- Todos os arquivos

### ✅ CRIAR TUDO
- ➕ Criar usuários com qualquer perfil
- ➕ Criar turmas
- ➕ Criar exercícios
- ➕ Fazer upload de arquivos
- ➕ Criar conteúdos

### ✅ EDITAR TUDO
- ✏️ Editar qualquer usuário
- ✏️ Editar qualquer turma
- ✏️ Editar qualquer exercício
- ✏️ Gerenciar qualquer arquivo

### ✅ DELETAR TUDO
- 🗑️ Remover usuários
- 🗑️ Remover turmas
- 🗑️ Remover exercícios
- 🗑️ Remover arquivos

---

## 🚀 Comece Agora!

1. Execute as migrações (veja `ACESSO_ADMIN.md`)
2. Crie o usuário admin (veja `ACESSO_ADMIN.md`)
3. Faça login com `admin@mindli.com` / `admin`
4. Explore todas as funcionalidades!

**Dica:** Crie usuários de teste com diferentes perfis para testar como cada perfil funciona!

---

**Pronto para começar?** 🎉
