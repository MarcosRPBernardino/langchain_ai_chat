# AI Chat (TypeScript GUI)

Chat com interface web moderna (React + Tailwind) e backend Node (Express) que chama o modelo via LangChain.

## Requisitos

- Node.js **>= 20**
- pnpm

## Estrutura

- `apps/api`: API (Express) em TypeScript
- `apps/web`: Frontend (React + Vite) em TypeScript

## Configuração

1. Instale as dependências:

```bash
pnpm install
```

2. Configure as variáveis de ambiente:

- Crie um arquivo `.env` na raiz (você pode copiar de `.env-example`).
- Defina sua chave:

```env
OPENAI_API_KEY=
```

## Executar

Suba API + Web em modo desenvolvimento:

```bash
pnpm dev
```

## Endereços

- Web: http://localhost:5173
- API: http://localhost:3001

## Problemas comuns

- **Erro 401/credenciais ausentes**: verifique se `OPENAI_API_KEY` está definido no `.env`.
- **Erro 429 (Insufficient quota)**: sua conta/chave pode estar sem créditos ou com billing desativado. Verifique o billing na OpenAI.
- **Timeout**: pode ser rede/proxy ou timeout baixo. O backend já usa timeout maior, mas redes corporativas podem bloquear.
