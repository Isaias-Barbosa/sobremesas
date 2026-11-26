# Sobremesas da Paula — gestão de encomendas

Sistema para controlar encomendas sob encomenda, clientes, sobremesas e pagamentos (50% na reserva + restante na entrega). Feito com **Next.js 16**, **Drizzle ORM**, **Neon (Postgres)** e **Vercel**.

## O que o sistema faz

- **Visão geral:** faturamento, valor já recebido, saldo a receber, próximas entregas e recebimentos por mês.
- **Encomendas:** cadastro com uma ou mais sobremesas, desconto, data/horário de entrega, endereço, observações e status (Pendente → Em produção → Pronta → Entregue; Cancelada).
- **Pagamentos:** registro manual de entrada (50%), resto ou valores parciais em Pix, crédito, débito ou dinheiro, com data e observação. O saldo é calculado automaticamente.
- **Clientes:** reaproveitamento pelo telefone, histórico de pedidos, total pago e saldo pendente.
- **Sobremesas:** catálogo com preço, tamanho descrito no anúncio e foto.
- **Financeiro:** total recebido, entradas, quitações, a receber e histórico de pagamentos.
- **Acesso:** contas com e-mail e senha salvas no banco. Na primeira entrada você cria a conta em `/setup`; depois pode criar outra conta e trocar senhas em **Conta**.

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
   - Não existem mais `APP_PASSWORD` nem `SESSION_SECRET`: as contas e senhas são criadas no próprio sistema.

3. Crie as tabelas e importe o catálogo:

   ```bash
   npm run db:push
   npm run db:seed
   ```

4. Inicie:

   ```bash
   npm run dev
   ```

   Abra http://localhost:3000. Na primeira vez, o site abre a tela de criação da conta (nome, e-mail e senha). Depois é só entrar com essa conta.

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

O repositório já existe em `https://github.com/Isaias-Barbosa/sobremesas`. Para enviar alterações:

   ```bash
   git add .
   git commit -m "Descrição da alteração"
   git push
   ```

   O `.env.local` não vai para o GitHub (já está no `.gitignore`).

### 3. Site no Vercel

1. Acesse https://vercel.com → **Add New... → Project** → importe o repositório.
2. O Vercel reconhece automaticamente o Next.js. Não precisa mudar build nem diretório.
3. Em **Environment Variables**, cadastre apenas:

   | Nome | Valor |
   | --- | --- |
   | `DATABASE_URL` | connection string pooled do Neon |

   Se você tinha cadastrado `APP_PASSWORD` ou `SESSION_SECRET`, pode apagá-los — o sistema não usa mais nenhum dos dois.

4. Clique em **Deploy**.
5. Abra o domínio gerado: na primeira vez será pedido para criar a conta (nome, e-mail e senha). Crie a sua e, se quiser, crie uma segunda conta para sua esposa em **Conta → Adicionar outra pessoa**.
6. Lembre-se de rodar `npm run db:push` com a `DATABASE_URL` de produção antes do primeiro acesso (isso cria a tabela de usuários no Neon).

## Como usar no dia a dia

1. Entre com seu e-mail e senha (ou crie a conta na primeira vez).
2. Cliente liga → **Nova encomenda**.
3. Informe nome/telefone, escolha a sobremesa (ou várias), quantidade, entrega e observações.
4. Se o Pix/cartão da entrada já chegou, marque **A entrada de 50% já foi paga** e escolha a forma. O sistema calcula 50% do total (com desconto aplicado).
5. Quando o pedido for feito, abra a encomenda e registre o **resto** em **Registrar pagamento**. O status muda automaticamente para "Quitada" quando o saldo chega a zero.
6. Atualize o status da encomenda (Em produção → Pronta → Entregue) na página de detalhes.

Cancelamento em cima da hora e a política de 24 horas do anúncio podem ser anotados no campo **Observações** da encomenda; o sistema não altera valores automaticamente nesses casos.

## Estrutura

```
src/app/(app)/        páginas protegidas por login (dashboard, encomendas, clientes, sobremesas, financeiro, conta)
src/app/setup/        primeira configuração: criação da primeira conta
src/app/actions/      server actions (contas, encomendas, pagamentos etc.)
src/lib/db/schema.ts  tabelas: app_users, customers, desserts, orders, order_items, payments
src/lib/queries.ts    consultas e indicadores
scripts/seed.ts       catálogo inicial
drizzle/              migração SQL gerada (opcional; o dia a dia usa db:push)
```
