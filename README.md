![Encaixe: cada cliente no lugar certo. O CRM da loja de móveis planejados](docs/banner.png)

# Encaixe

**O CRM que acompanha cada cliente da primeira mensagem à montagem.** Feito para lojas familiares de móveis planejados.

### [Abrir o CRM](https://encaixe-three.vercel.app) · [Conhecer o produto](https://encaixe-three.vercel.app/conheca) · [Vídeo: como usar](https://encaixe-three.vercel.app/como-usar/video.mp4) · [Manual de uso](manual.md) · [Parte técnica](#parte-técnica)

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

O **Atendimento** junta os canais em uma única conversa e mostra primeiro quem está esperando, e há quanto tempo. O que acontece fora dele, como uma ligação ou uma visita, entra em **Anotar**, já com a próxima ação.

![Atendimento com a conversa, a próxima ação e a anotação de uma ligação](docs/anotar.jpg)

O **Funil** mostra a etapa, o valor e quem cuida de cada pedido. Se faltar alguma informação para avançar, ele diz qual é.

![Funil de vendas com seis etapas](docs/funil.jpg)

### O que fazer depois

O **Painel** abre o dia com as ações de hoje, as atrasadas, o valor em aberto e a conversão. Todo pedido em andamento tem uma próxima ação. Quando a venda não fecha, a loja registra o motivo, e o Painel mostra quanto deixou de entrar por preço, demora ou concorrência. Quem só adiou volta para a lista no dia combinado.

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
| `npm test` | Roda os 299 testes |
| `npm run tipos` | Confere os tipos |
| `npm run lint` | Confere o código |
| `npm run build` | Gera a versão de produção |

## Parte técnica

### Arquitetura

Um único app Next.js cuida das telas e do servidor. O navegador nunca fala com o banco.

```mermaid
flowchart LR
  A["Equipe da loja"] --> P["Páginas e seções"]
  B["Cliente, pelo link"] --> P
  P --> S["Server Actions"]
  S --> D["Domínio: regras puras"]
  S --> G["Depósito: interface de gravação"]
  G --> SB[("Supabase")]
  G --> L[("Arquivos locais")]
  P --> M["Móvel em three.js"]
```

O código é dividido em camadas, e cada uma só conhece as de baixo:

```
src/app/           rotas e Server Actions
src/secoes/        partes de página, feitas de componentes
src/componentes/   peças reutilizáveis: ui, crm e movel
src/estilos/       tokens: única fonte de cores
src/dominio/       regras de negócio, sem React nem Next
src/esquemas/      formato dos dados, conferido com Zod
src/movel3d/       gera o móvel em 3D a partir do projeto
src/servidor/      sessão e gravação
dados/             dados fictícios de partida
supabase/          tabelas do banco
```

**Por que assim?** Preço, funil e estoque são o coração do CRM. Fora do React, essas regras são testadas em segundos e valem para qualquer tela. Um [teste de arquitetura](testes/arquitetura.test.ts) falha se o domínio importar React, se um componente depender do servidor ou se alguém escrever uma cor fora dos tokens.

### O caminho de uma gravação

Toda mudança, da loja ou do cliente, passa pela [mesma função](src/servidor/espaco.ts):

```mermaid
sequenceDiagram
  participant N as Navegador
  participant A as Server Action
  participant R as Regra do domínio
  participant B as Banco
  N->>A: envia o formulário
  A->>A: valida os campos com Zod
  A->>B: lê os dados e a versão
  A->>R: aplica a regra
  R-->>A: novo estado ou erro explicado
  A->>B: grava só se a versão não mudou
  alt outra aba gravou antes
    A->>B: lê de novo e reaplica, até 3 vezes
  end
  A-->>N: tela atualizada
```

**Por que assim?** Rute e Nivaldo podem usar o CRM ao mesmo tempo. Sem o controle de versão, quem salvasse por último apagaria o trabalho do outro.

### Decisões e motivos

| Escolha | Por quê |
|---|---|
| **Next.js com Server Actions** | Telas e servidor no mesmo projeto e com os mesmos tipos, sem manter uma API separada |
| **TypeScript estrito e Zod** | O TypeScript protege o código. O Zod confere o que chega de fora: formulários, cookies e banco |
| **GSAP com ScrollTrigger** | Anima a [página de apresentação](https://encaixe-three.vercel.app/conheca) com a rolagem. A cozinha 3D e os preços dela vêm do mesmo motor do CRM |
| **Supabase, só pelo servidor** | Postgres gerenciado. A chave secreta não vai para o navegador |
| **Um documento JSON por visitante** | Cada avaliador recebe uma loja isolada, e uma mudança que afeta pedido, proposta e estoque é gravada de uma vez |
| **Interface de depósito** | O mesmo código grava no Supabase ou em arquivos, então o projeto roda sem configurar banco |
| **three.js direto** | Controle da cena, da memória e de quando desenhar, sem outra camada por cima |
| **Leitura por regras próprias** | Resultado previsível, testável e sem custo por mensagem. Cada campo aponta para o trecho de origem |
| **Tailwind, cva e tokens** | Cada variação de um componente é definida em um só lugar, e a proposta usa a cor de cada loja |
| **Preços em centavos inteiros** | O arredondamento acontece uma vez só, no preço final. A última parcela absorve a diferença |

### Como funcionam as partes mais difíceis

**Da conversa ao projeto.** [`leitura.ts`](src/dominio/leitura.ts) procura ambiente, medidas, itens, cores, materiais, valor e prazo. Cada achado guarda a mensagem e a posição do texto, e por isso a tela consegue destacar a frase de origem. Quando o cliente muda de ideia, o conflito aparece.

**A trena.** [`trena.ts`](src/dominio/trena.ts) testa todas as combinações de acabamento, tampo, ferragem e módulos, sem tocar no que foi protegido. Para cada preço, fica a opção mais parecida com o pedido original. O mesmo pedido sempre gera o mesmo resultado.

**O móvel em 3D.** Não há modelos prontos: [`movel3d`](src/movel3d) constrói cada peça a partir das medidas do projeto. O mesmo desenho gera o 3D, a vista 2D, o preço e a lista de materiais, então os quatro sempre combinam.

### Segurança

- Permissões, custos e preços são conferidos no servidor. Esconder um botão não é a proteção.
- O cliente nunca recebe custo nem margem, nem no código da página.
- O link da proposta usa um código aleatório de 192 bits e só alcança o próprio pedido.
- As tabelas têm RLS ativo, sem acesso para as chaves públicas.
- A sessão usa cookies `httpOnly` e `secure`, e nenhuma chave está no repositório.

### Desempenho e acessibilidade

- O 3D só é baixado nas telas que o usam. Enquanto carrega, ou se o aparelho não tiver suporte, aparece a vista de frente.
- A cena desenha apenas quando algo muda, reduz detalhes no celular e libera a memória ao sair.
- As animações respeitam a preferência por menos movimento.
- Tudo o que se arrasta também pode ser movido por botões ou teclado.

### Qualidade

São **299 testes automáticos** sobre preço, funil, venda, estoque, leitura, gravação, componentes e arquitetura. Além deles, 104 verificações percorreram o site publicado em um navegador real: cadastro, venda, aprovação pelo cliente, duas abas ao mesmo tempo e entrega.

### Uso de IA

O projeto foi construído com o Claude Code, coautor de todos os commits. Antes do código vieram o [plano](plano.md), as [regras de negócio](regras-de-negocio.md) numeradas e o [playbook](playbook.md). As regras aparecem no código pelo número, como `RN-34`, o que permite ir da decisão até a linha que a cumpre.

## Foco desta versão e próximos passos

A escolha foi entregar **um caminho completo**, da mensagem à montagem. Nesta demonstração, os canais são simulados, e dá para colar uma conversa real para ver o projeto nascer.

Os próximos passos são conectar WhatsApp, Instagram, Facebook e e-mail, criar contas com senha para cada loja e integrar pagamento e nota fiscal.

## Documentos

[Manual de uso](manual.md) · [Plano](plano.md) · [Regras de negócio](regras-de-negocio.md) · [Playbook](playbook.md) · [Identidade visual](identidade/identidade-visual.pdf)
