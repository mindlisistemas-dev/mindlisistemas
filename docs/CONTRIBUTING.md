# MINDLI - Guia de Contribuição

## 🤝 Como Contribuir

Obrigado pelo interesse em contribuir com o MINDLI! Este documento explica como você pode ajudar.

---

## 📋 Antes de Começar

1. **Leia a documentação**
   - [ARCHITECTURE.md](./ARCHITECTURE.md) - Entenda a arquitetura
   - [RULES.md](./RULES.md) - Regras de desenvolvimento

2. **Configure o ambiente**
   - Clone o repositório
   - Copie `.env.example` para `.env.local`
   - Execute `npm install`
   - Execute `npm run dev`

---

## 🐛 Reportando Bugs

### Antes de reportar
- Verifique se o bug já não foi reportado
- Tente reproduzir em ambiente limpo
- Colete informações relevantes

### Como reportar
Crie uma Issue com:
- **Título claro**: Descreva o problema em uma frase
- **Passos para reproduzir**: Lista numerada
- **Comportamento esperado**: O que deveria acontecer
- **Comportamento atual**: O que está acontecendo
- **Screenshots**: Se aplicável
- **Ambiente**: Browser, OS, versão

```markdown
## Bug: [Título do Bug]

### Passos para reproduzir
1. Ir para página X
2. Clicar em Y
3. Ver erro

### Comportamento esperado
Deveria aparecer Z

### Comportamento atual
Aparece mensagem de erro "..."

### Screenshots
[Anexar imagens]

### Ambiente
- Browser: Chrome 120
- OS: Windows 11
- Versão: 0.1.0
```

---

## 💡 Sugerindo Funcionalidades

### Antes de sugerir
- Verifique se já não foi sugerido
- Avalie se está alinhado com o propósito do projeto

### Como sugerir
Crie uma Issue com:
- **Problema**: Qual problema isso resolve?
- **Solução proposta**: Como você imagina a solução?
- **Alternativas**: Outras formas de resolver?
- **Contexto adicional**: Mockups, referências

---

## 🔧 Enviando Código

### 1. Fork e Clone
```bash
git clone https://github.com/seu-usuario/mindlisistemas.git
cd mindlisistemas
```

### 2. Crie uma Branch
```bash
git checkout -b feature/minha-feature
# ou
git checkout -b fix/meu-bug
```

### 3. Faça suas Alterações
- Siga as [regras de código](./RULES.md)
- Escreva commits claros
- Teste suas alterações

### 4. Commit
```bash
git add .
git commit -m "feat(modulo): adicionar funcionalidade X"
```

### 5. Push
```bash
git push origin feature/minha-feature
```

### 6. Pull Request
- Vá para o GitHub
- Clique em "Compare & pull request"
- Preencha o template do PR
- Aguarde review

---

## 📝 Template de Pull Request

```markdown
## Descrição
[Descreva as mudanças de forma clara]

## Tipo de Mudança
- [ ] Bug fix
- [ ] Nova feature
- [ ] Breaking change
- [ ] Documentação

## Como Testar
1. Passo 1
2. Passo 2
3. ...

## Checklist
- [ ] Código segue as regras do projeto
- [ ] Testei localmente
- [ ] Atualizei a documentação (se necessário)
- [ ] Build passa sem erros

## Screenshots (se aplicável)
[Anexar imagens]
```

---

## 🏷️ Labels de Issues

| Label | Descrição |
|-------|-----------|
| `bug` | Algo não está funcionando |
| `feature` | Nova funcionalidade |
| `docs` | Documentação |
| `good first issue` | Bom para iniciantes |
| `help wanted` | Precisa de ajuda |
| `priority: high` | Alta prioridade |
| `priority: low` | Baixa prioridade |

---

## 🎯 Áreas que Precisam de Ajuda

### Prioridade Alta
- [ ] Testes unitários
- [ ] Testes E2E
- [ ] Motor de IA Adaptativa
- [ ] Integração de pagamentos

### Prioridade Média
- [ ] Melhorias de acessibilidade
- [ ] Internacionalização (i18n)
- [ ] PWA / Modo offline

### Prioridade Baixa
- [ ] Animações e transições
- [ ] Temas customizáveis
- [ ] Integrações com terceiros

---

## 📞 Contato

- **Issues**: Para bugs e sugestões
- **Discussions**: Para dúvidas gerais
- **Email**: [contato@mindli.com.br]

---

Obrigado por contribuir! 🎉
