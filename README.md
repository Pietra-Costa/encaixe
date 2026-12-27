# Encaixe

**Da mensagem solta à proposta aprovada, tudo se encaixa.**

### [Abrir o CRM](https://encaixe-three.vercel.app)

Funciona no computador e no celular, sem senha.

Um CRM para lojas familiares de móveis planejados. Ele lê a conversa com o cliente e a transforma em um móvel em 3D, com preço e proposta.

![As mensagens da Ana viram uma cozinha em 3D](docs/conversa-vira-cozinha.gif)

## O problema

A Ana quer uma cozinha. Ela pergunta no Instagram, conta que sonha com uma ilha no WhatsApp e avisa por e-mail que tem uns 15 mil para gastar. A loja precisa juntar tudo, descobrir o que falta, desenhar, calcular e montar uma proposta. Enquanto isso, a Ana espera, e pode fechar com outra loja.

Um CRM comum guarda o contato da Ana. O Encaixe transforma o que ela escreveu em algo que ela pode ver, ajustar e aprovar.

## O que é diferente

1. **A conversa vira projeto.** Cada campo mostra a frase e o canal de onde veio, avisa quando é estimativa e nada é salvo sem a loja confirmar.
2. **A trena negocia o projeto, não só o desconto.** Puxe até o valor do cliente: o móvel muda até caber, protege o que é importante e explica cada troca.
3. **O mesmo projeto segue até a montagem.** O que foi vendido define a proposta, o material e a compra, sem digitar de novo.

## Teste em 2 minutos

Não há senha. Na entrada, escolha **Rute** (atende e vende) ou **Nivaldo** (dono, define os preços).

### 1. Veja a conversa virar cozinha

Entre como **Rute** e toque em **Montar projeto de Ana**. Os trechos usados ficam marcados e a cozinha aparece em 3D. Falta só a altura: preencha **2,60** e toque em **Usar este projeto**.

![Mensagens com trechos marcados, cozinha em 3D e campos com a origem](docs/montagem.jpg)

### 2. Faça caber no orçamento

Toque em **Ir ao valor de Ana**. O projeto cai de cerca de R$ 20 mil para R$ 14 mil, mantém a ilha e mostra o que mudou. Na aba **Móveis**, troque estilo, cor e materiais.

![A trena de orçamento e a lista do que mudou para caber](docs/trena.jpg)

Em **2D e arrastar**, os módulos podem ser movidos com o mouse, o dedo ou as setas.

![Vista 2D do projeto, com medidas](docs/planta.jpg)

### 3. Envie a proposta

Toque em **Salvar e fazer proposta**. Marque **Também a versão completa** para oferecer duas opções e envie.

![Editor da proposta com a prévia do cliente ao lado](docs/proposta.jpg)

### 4. Responda como cliente

Abra o **link do cliente** no celular ou em uma aba anônima. Gire o móvel, compare as opções e aprove. O pedido passa para Fechado no funil da loja.

![Proposta no celular do cliente](docs/cliente.jpg)

### Também vale experimentar

- **Colar conversa**, no Atendimento: há um exemplo pronto de WhatsApp para virar projeto.
- **Desconto acima de 5%** como Rute: a proposta só sai depois que o Nivaldo autoriza.
- **Mover a Ana no funil** sem preencher nada: o sistema recusa e diz o que falta.
- **Materiais**: prepare a compra e receba. A produção do Otávio só é liberada com tudo no estoque.

## As telas

| Painel | Atendimento |
|---|---|
| ![Painel](docs/painel.jpg) | ![Atendimento](docs/atendimento.jpg) |
| O que fazer hoje, os projetos e as vendas | Uma conversa só, com todos os canais |

| Funil | Materiais | Agenda e equipe |
|---|---|---|
| ![Funil](docs/funil.jpg) | ![Materiais](docs/materiais.jpg) | ![Agenda](docs/agenda.jpg) |
| O pedido só avança com o que precisa | O que falta comprar para cada venda | Quem vai a cada casa, com aviso de choque |

## Acessos

| Perfil | Como entrar | O que pode |
|---|---|---|
| **Rute** | Botão "Entrar como Rute" | Clientes, projetos, propostas e desconto de até 5% |
| **Nivaldo** | Botão "Entrar como Nivaldo" | Tudo da Rute, mais custos, margem, marca da loja, autorizações e exclusão de clientes |
| **Cliente** | Link da proposta enviada | Ver, aprovar, pedir mudança e acompanhar a entrega |

A entrada é sem senha **só por ser uma demonstração**. Cada visitante recebe uma cópia própria dos dados fictícios. Para voltar ao início, toque no nome do perfil e em **Apagar minhas mudanças e recomeçar**.

## Como rodar

Precisa do Node.js 22.12 ou mais recente.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`. Não é preciso configurar nada: sem banco, o app grava em `.dados-locais/`.

Para usar o Supabase, rode o SQL de `supabase/migrations/`, copie `.env.example` para `.env.local` e preencha `SUPABASE_URL` e `SUPABASE_SECRET_KEY`. Na Vercel, as duas são obrigatórias. A chave fica só no servidor.

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o app para desenvolvimento |
| `npm test` | Roda os 188 testes |
| `npm run tipos` | Confere os tipos |
| `npm run lint` | Confere o código |
| `npm run build` | Gera a versão de produção |

## Como foi feito

Next.js, React, TypeScript, Tailwind, three.js, Zod e Supabase. O código foi escrito com o Claude Code, que assina os commits como coautor.

```
dados/             dados fictícios em JSON
src/estilos/       tokens: única fonte de cores
src/componentes/   peças reutilizáveis
src/secoes/        partes de página feitas de componentes
src/esquemas/      formato dos dados, conferido com Zod
src/dominio/       regras puras, sem React
src/movel3d/       móveis em three.js, feitos a partir do projeto
src/servidor/      sessão e gravação
supabase/          tabelas do banco
```

- Preço, custo e permissões são conferidos no servidor. O cliente nunca recebe custo nem margem.
- Se duas abas salvam ao mesmo tempo, nenhuma mudança se perde.
- A página `/componentes` mostra as mesmas peças em duas marcas.

## O que ficou de fora

- **Canais reais.** Instagram, WhatsApp, Facebook e e-mail são simulados, e a tela avisa. Uma conversa de verdade pode ser colada.
- **IA dentro do produto.** A leitura das mensagens usa regras de texto: é previsível e gratuita, mas entende menos variações.
- **Projeto técnico.** O 3D ajuda a vender. Não gera plano de corte.
- **Login com senha, pagamento, nota fiscal e assinatura digital.**

As dores que guiaram o produto são hipóteses, ainda não confirmadas com uma loja real.

## Documentos

- [Plano](plano.md)
- [Regras de negócio](regras-de-negocio.md)
- [Playbook](playbook.md)
- [Identidade visual](identidade/identidade-visual.pdf)
