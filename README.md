![Encaixe: cada cliente no lugar certo. O CRM da loja de móveis planejados](docs/banner.png)

# Encaixe

**O CRM que acompanha cada cliente da primeira mensagem à montagem.** Feito para lojas familiares de móveis planejados.

### [Abrir o CRM](https://encaixe-three.vercel.app) · [Manual de uso](manual.md)

Funciona no computador e no celular, sem senha e já com dados de exemplo.

## A dor

Em uma loja familiar, a Rute atende, vende e cobra resposta. O Nivaldo define os preços. Os clientes chegam por todos os lados: um pergunta no Instagram, continua no WhatsApp e manda o orçamento por e-mail.

- A informação fica espalhada, e ninguém lembra o que foi combinado.
- O cliente espera, e a venda esfria.
- A proposta demora, porque alguém precisa juntar tudo e calcular.
- Depois da venda, material, equipe e entrega viram outra lista.

## Como o Encaixe resolve

### Quem são os clientes

Contato, pedidos, medidas, propostas, equipe e histórico ficam em **uma só pasta**.

![Pasta do cliente com contato, projeto, proposta, equipe e entrega](docs/pasta.jpg)

### Em que pé está cada conversa

O **Atendimento** junta os canais em uma única conversa e mostra primeiro quem está esperando, e há quanto tempo.

![Atendimento com a fila de espera e a conversa de todos os canais](docs/atendimento.jpg)

O **Funil** mostra a etapa, o valor e quem cuida de cada pedido. Se faltar alguma informação para avançar, ele diz qual é.

![Funil de vendas com seis etapas](docs/funil.jpg)

### O que fazer depois

O **Painel** abre o dia com as ações de hoje, as atrasadas, o valor em aberto e a conversão. Todo pedido em andamento tem uma próxima ação.

![Painel com as ações do dia e os números da loja](docs/painel.jpg)

### E depois da venda

O CRM continua: o que foi vendido define o material a comprar, e a agenda organiza medição, entrega e montagem.

| Materiais | Agenda e equipe |
|---|---|
| ![Materiais e compras](docs/materiais.jpg) | ![Agenda e equipe](docs/agenda.jpg) |

## O que surpreende: a conversa vira o móvel

Um CRM comum guarda o que o cliente escreveu. O Encaixe **mostra**.

Ele lê as mensagens, marca o que importa e monta o móvel em 3D, com preço. Cada campo mostra de qual mensagem veio, e nada é salvo sem a loja confirmar.

![As mensagens da Ana viram uma cozinha em 3D](docs/conversa-vira-cozinha.gif)

**A trena negocia sem queimar a margem.** Em vez de só dar desconto, a loja puxa a trena até o valor do cliente. O projeto se ajusta, protege o que é importante para ele e explica cada troca.

![A trena de orçamento e a lista do que mudou](docs/trena.jpg)

**O cliente decide pelo celular.** Ele abre um link, gira o móvel, compara opções e aprova. O funil da loja se atualiza sozinho.

![Proposta no celular do cliente](docs/cliente.jpg)

## O que muda no dia da loja

| Antes | Com o Encaixe |
|---|---|
| Procurar a conversa em vários aplicativos | Uma conversa por cliente |
| Descobrir tarde que alguém ficou sem resposta | Fila com o tempo de espera |
| Copiar medidas e pedidos à mão | O que o cliente escreveu já preenche o projeto |
| Dar desconto para não perder a venda | Ajustar o projeto ao orçamento |
| Refazer a lista de compras depois da venda | Material calculado a partir do que foi vendido |

## Acessos

Não há senha. Na entrada, escolha o perfil:

| Perfil | Como entrar | O que faz |
|---|---|---|
| **Rute**, vendedora | Botão "Entrar como Rute" | Atende, projeta, vende e dá até 5% de desconto |
| **Nivaldo**, dono | Botão "Entrar como Nivaldo" | Tudo da Rute, mais custos, margem, marca da loja e autorizações |
| **Cliente** | Link da proposta enviada | Vê, compara, aprova, pede mudança e acompanha a entrega |

Cada visitante recebe uma cópia própria dos dados fictícios, então pode mexer em tudo. O [manual de uso](manual.md) traz um roteiro de 2 minutos.

## Como rodar

Precisa do Node.js 22.12 ou mais recente.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`. Não é preciso configurar nada: sem banco, o app grava em `.dados-locais/`.

Para usar o Supabase, rode o SQL de `supabase/migrations/`, copie `.env.example` para `.env.local` e preencha `SUPABASE_URL` e `SUPABASE_SECRET_KEY`. Na Vercel, as duas são obrigatórias.

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o app para desenvolvimento |
| `npm test` | Roda os 188 testes |
| `npm run tipos` | Confere os tipos |
| `npm run lint` | Confere o código |
| `npm run build` | Gera a versão de produção |

## Por dentro

Next.js, React, TypeScript, Tailwind, three.js, Zod e Supabase. Construído com o Claude Code, coautor dos commits.

- **Seguro:** preço, custo e permissões são conferidos no servidor. O cliente nunca recebe custo nem margem.
- **Confiável:** se duas abas salvam ao mesmo tempo, nenhuma mudança se perde.
- **Previsível:** a conversa é lida por regras próprias, sem custo por mensagem.
- **Organizado:** páginas, seções, componentes e regras de negócio ficam separados, e testes conferem essa divisão.

```
dados/             dados fictícios em JSON
src/estilos/       tokens: única fonte de cores
src/componentes/   peças reutilizáveis
src/secoes/        partes de página feitas de componentes
src/esquemas/      formato dos dados, conferido com Zod
src/dominio/       regras de negócio, sem React
src/movel3d/       móveis em three.js, feitos a partir do projeto
src/servidor/      sessão e gravação
supabase/          tabelas do banco
```

## Foco desta versão e próximos passos

A escolha foi entregar **um caminho completo**, da mensagem à montagem. Nesta demonstração, os canais são simulados, e dá para colar uma conversa real para ver o projeto nascer.

Os próximos passos são conectar WhatsApp, Instagram, Facebook e e-mail, criar contas com senha para cada loja e integrar pagamento e nota fiscal.

## Documentos

[Manual de uso](manual.md) · [Plano](plano.md) · [Regras de negócio](regras-de-negocio.md) · [Playbook](playbook.md) · [Identidade visual](identidade/identidade-visual.pdf)
