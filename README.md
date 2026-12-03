# Gestor Financeiro Pessoal

Atividade Final de Fabrício Tonetto Londero. O projeto registra receitas e despesas com descrição, valor, categoria e data. A interface mostra o saldo geral, permite filtrar a lista e apresenta a distribuição das despesas em um gráfico de pizza.

## Como executar

Use **Node.js 20.11.1 ou superior na linha 20** para este projeto Angular 17. O Angular CLI é instalado com as dependências do frontend.

1. Inicie um MongoDB local. Com Docker Desktop aberto, execute `docker compose up -d` na raiz do projeto. Se já tiver MongoDB na porta 27017, use a instalação existente. Se usar Atlas, configure a URI do cluster com o nome do banco e libere o seu IP na configuração do cluster.
2. No terminal da API, execute:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   npm install
   npm start
   ```

   No Bash, substitua `Copy-Item .env.example .env` por `cp .env.example .env`. Ajuste `MONGODB_URI` e `PORT` no `.env` se necessário. A configuração de exemplo usa `mongodb://127.0.0.1:27017/gestor_financeiro` e porta `3000`.

3. Em outro terminal, a partir da raiz, execute:

   ```sh
   cd frontend
   npm install
   npm start
   ```

4. Abra <http://localhost:4200>. O servidor do Angular encaminha `/api` para a porta configurada em `backend/.env`. Para gerar a versão de produção, execute `npm run build -- --configuration production` no frontend e configure o servidor de hospedagem para encaminhar `/api` ao backend.

## API REST

Rota base local: `http://localhost:3000/api/transacoes`.

| Método e caminho | Operação | Sucesso |
| --- | --- | --- |
| GET /api/transacoes | Listar movimentações por data decrescente | 200 |
| GET /api/transacoes/:id | Consultar uma movimentação | 200 |
| POST /api/transacoes | Cadastrar | 201 |
| PUT /api/transacoes/:id | Atualizar os cinco campos da movimentação | 200 |
| DELETE /api/transacoes/:id | Excluir | 200 |

Exemplo de corpo para POST e PUT:

```json
{
  "descricao": "Mercado",
  "valor": 120.5,
  "tipo": "despesa",
  "categoria": "Alimentação",
  "data": "2026-11-30"
}
```

A API usa JSON nas respostas, incluindo erros. Dados ou IDs inválidos retornam 400. Uma movimentação inexistente retorna 404. Falhas internas retornam 500. O valor é positivo e aceita até duas casas decimais. Para apresentar o saldo, o Angular soma valores em centavos e converte o total para reais.

## Roteiro para a apresentação

1. **Problema e solução.** Explique como registrar entradas e saídas facilita acompanhar o saldo e identificar as categorias com mais gastos.
2. **Fluxo dos dados.** Mostre como os componentes do Angular chamam o serviço `TransacaoService`, que faz requisições para o Express. Explique que o Mongoose valida e grava no MongoDB, e que a API devolve a movimentação em JSON.
3. **Demonstração.** Comece com um banco de teste vazio. Cadastre uma receita de R$ 1.000 em Salário e duas despesas, R$ 120 em Alimentação e R$ 80 em Transporte. Confira o saldo de R$ 800 e as duas fatias no gráfico. Filtre por Transporte e confirme que a lista mostra um item e o saldo geral continua em R$ 800.
4. **Edição e persistência.** Limpe os filtros, edite Transporte para R$ 100 e confira o saldo de R$ 780. Recarregue a página para mostrar a persistência. Exclua Transporte e confira o saldo de R$ 880 e a atualização da pizza.
5. **Desafios e aprendizados.** Explique como manter o formulário preenchido durante uma falha de cadastro, lidar com datas sem deslocar o dia e atualizar saldo e gráfico após uma resposta da API.

O repositório no GitHub e a apresentação em aula são obrigatórios. Ao subir o código, mantenha o `.env.example` no repositório e as credenciais no `.env` local. Organize as falas e ensaie o roteiro com o grupo.
