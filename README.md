# LangChain AI Chat (Node + pnpm)

Aplicação simples em Node.js usando LangChain para chamar um modelo de chat (ex.: OpenAI) e imprimir a resposta no console.

## Requisitos

- Node.js **>= 20**
- pnpm

## Configuração

1. Instale as dependências:

```bash
pnpm install
```

2. Configure as variáveis de ambiente:

- Crie um arquivo `.env` na raiz do projeto (você pode copiar de `.env-example`).
- Defina sua chave:

```env
OPENAI_API_KEY=
```

## Executar

Rode em modo desenvolvimento:

```bash
pnpm dev
```

O script executa `app.tsx` e imprime a resposta do modelo no terminal.

## Problemas comuns

- **Erro 401/credenciais ausentes**: verifique se `OPENAI_API_KEY` está definido no `.env`.
- **Erro 429 (Insufficient quota)**: sua conta/chave pode estar sem créditos ou com billing desativado. Verifique o plano/billing na OpenAI.
