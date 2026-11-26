# Sobremesas da Paula — gestão de encomendas

Sistema para controlar encomendas sob encomenda, clientes, sobremesas e pagamentos (50% na reserva + restante na entrega). Feito com **Next.js 16**, **Drizzle ORM**, **Neon (Postgres)** e **Vercel**.

## O que o sistema faz

- **Visão geral:** faturamento, valor já recebido, saldo a receber, próximas entregas e recebimentos por mês.
- **Encomendas:** cadastro com uma ou mais sobremesas, desconto, data/horário de entrega, endereço, observações e status (Pendente → Em produção → Pronta → Entregue; Cancelada).
- **Pagamentos:** registro manual de entrada (50%), resto ou valores parciais em Pix, crédito, débito ou dinheiro, com data e observação. O saldo é calculado automaticamente.
- **Clientes:** reaproveitamento pelo telefone, histórico de pedidos, total pago e saldo pendente.
- **Sobremesas:** catálogo com preço, tamanho descrito no anúncio e foto.
- **Financeiro:** total recebido, entradas, quitações, a receber e histórico de pagamentos.
- **Acesso:** uma única senha para as duas pessoas que usam o sistema (definida em `APP_PASSWORD`).

## Catálogo importado do anúncio

| Sobremesa | Preço | Serve | Forma |
| --- | ---: | --- | --- |
| Panna cotta com calda de morango | R$ 100,00 | 10 a 16 pessoas | 24 x 10 |
| Pudim de leite condensado | R$ 80,00 | 10 a 16 pessoas | 24 x 10 |
| Brigadeirão | R$ 120,00 | 10 a 16 pessoas | 26 x 10 |
| Manjar de coco com calda de ameixa | R$ 120,00 | 10 a 16 pessoas | 26 x 10 |
| Mousse de leite Ninho com calda de morango | R$ 120,00 | 8 a 10 pessoas | 27 x 14 x 10,3 |
| Delícia de abacaxi com creme belga e merengue | R$ 90,00 | 8 a 10 pessoas | 27 x 14 x 10,3 |

> As fotos foram baixadas do próprio anúncio para `public/images/`. A associação foto ↔ sobremesa foi feita pela posição dos elementos no site; se alguma estiver trocada, edite o campo **Caminho da imagem** em `Sobremesas → Editar`.

## Rodando no seu computador

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie o modelo de variáveis e preencha:

   ```bash
   copy .env.example .env.local
   ```

   - `DATABASE_URL`: string de conexão do Neon (ver abaixo). Para teste local com Postgres na sua máquina, pode usar `postgresql://postgres@localhost:5432/sobremesas_test`.
   - `APP_PASSWORD`: senha de acesso ao sistema.
   - `SESSION_SECRET`: chave aleatória. Gere com:

     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```

3. Crie as tabelas e importe o catálogo:

   ```bash
   npm run db:push
   npm run db:seed
   ```

4. Inicie:

   ```bash
   npm run dev
   ```

   Abra http://localhost:3000 e entre com a senha configurada.

Comandos úteis: `npm run typecheck`, `npm run lint`, `npm run build`, `npm run db:studio`.

## Publicando no Neon + Vercel

### 1. Banco no Neon

1. Acesse https://neon.tech e crie um projeto (região `South America (sa-east-1)` é a mais perto).
2. Guarde a **connection string pooled** (a que termina em `-pooler...`, com `?sslmode=require`). É essa que vai em `DATABASE_URL`.
3. No seu computador, com essa URL no `.env.local`, rode:

   ```bash
   npm run db:push
   npm run db:seed
   ```

   Isso cria as tabelas e carrega as seis sobremesas no banco da nuvem.

### 2. Código no GitHub

1. Crie um repositório privado no GitHub.
2. Na pasta do projeto:

   ```bash
   git init
   git add .
   git commit -m "Primeira versão do sistema de sobremesas"
   git remote add origin https://github.com/SEU-USUARIO/SEU-REPO.git
   git branch -M main
   git push -u origin main
   ```

   O `.env.local` não vai para o GitHub (já está no `.gitignore`).

### 3. Site no Vercel

1. Acesse https://vercel.com → **Add New... → Project** → importe o repositório.
2. O Vercel reconhece automaticamente o Next.js. Não precisa mudar build nem diretório.
3. Em **Environment Variables**, cadastre as mesmas três variáveis do `.env.local`:

   | Nome | Valor |
   | --- | --- |
   | `DATABASE_URL` | connection string pooled do Neon |
   | `APP_PASSWORD` | senha de acesso |
   | `SESSION_SECRET` | chave aleatória longa |

4. Clique em **Deploy**.
5. Abra o domínio gerado, entre com a senha e faça uma encomenda de teste.

> Se trocar `SESSION_SECRET` ou `APP_PASSWORD` depois de publicar, faça um novo deploy e todos os usuários precisarão entrar novamente.

## Como usar no dia a dia

1. Cliente liga → **Nova encomenda**.
2. Informe nome/telefone, escolha a sobremesa (ou várias), quantidade, entrega e observações.
3. Se o Pix/cartão da entrada já chegou, marque **A entrada de 50% já foi paga** e escolha a forma. O sistema calcula 50% do total (com desconto aplicado).
4. Quando o pedido for feito, abra a encomenda e registre o **resto** em **Registrar pagamento**. O status muda automaticamente para "Quitada" quando o saldo chega a zero.
5. Atualize o status da encomenda (Em produção → Pronta → Entregue) na página de detalhes.

Cancelamento em cima da hora e a política de 24 horas do anúncio podem ser anotados no campo **Observações** da encomenda; o sistema não altera valores automaticamente nesses casos.

## Estrutura

```
src/app/(app)/        páginas protegidas por senha (dashboard, encomendas, clientes, sobremesas, financeiro)
src/app/actions/      server actions (criar/editar/excluir e pagamentos)
src/lib/db/schema.ts  tabelas: customers, desserts, orders, order_items, payments
src/lib/queries.ts    consultas e indicadores
scripts/seed.ts       catálogo inicial
drizzle/              migração SQL gerada (opcional; o dia a dia usa db:push)
```
