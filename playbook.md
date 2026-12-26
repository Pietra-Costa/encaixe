# Playbook de construção: Encaixe

Guia para uma IA construir o projeto. Leia junto com:

- [plano.md](plano.md): público, dores, história, identidade e escopo.
- [regras-de-negocio.md](regras-de-negocio.md): regras RN-01 a RN-80.

**Em caso de conflito:** regras de negócio > playbook > plano. Se ainda houver dúvida que mude o comportamento do produto, pergunte antes de programar.

## Como usar

1. Execute uma etapa da seção 11 por vez, na ordem.
2. Cole o prompt da etapa na IA.
3. Só avance quando todos os itens de "Pronto quando" forem verificados.
4. Faça o commit e publique ao fim de cada etapa.

---

## 0. O que mudou desde este roteiro

O roteiro abaixo é o plano original de construção. Onde houver diferença, vale isto:

| No roteiro | Como ficou |
|---|---|
| React Three Fiber | three.js puro, em `src/movel3d` |
| IA externa como reforço da leitura | Só regras de texto próprias, em `src/dominio/leitura.ts` |
| Gaveta, link público de pedido e envio de imagens | Fora desta versão (seção 18 das regras) |
| Tela inicial em Atendimento | Painel, com sugestão, gráficos e tarefas do dia |
| Sem estoque nem equipe | Materiais, fornecedores, compras, agenda e equipe (RN-69 a RN-75) |
| Proposta só em 3D, com uma opção | 3D e 2D, materiais, mão de obra e duas opções (RN-67 e RN-68) |

## 1. O produto em um minuto

CRM para lojas familiares de móveis planejados. A usuária principal é a **Rute, que vende**. Tudo é julgado pela pergunta: isto ajuda a loja a atender e vender?

**O diferencial é a conversa que vira projeto.** Mensagens de vários canais formam uma conversa só. Ao tocar em "Montar projeto", os trechos importantes se acendem, e o móvel se monta em 3D. Dali saem preço, ajustes e proposta com a marca da loja.

**Prioridade absoluta:** atendimento, conversa que vira projeto e gerador de proposta.

### Skills do projeto

| Skill | Quando usar |
|---|---|
| `r3f-best-practices` | Ao criar ou revisar a cena 3D |
| `three-best-practices` | Desempenho, luz, memória e celular |
| `uiux-expert` | Revisão de telas prontas |

A identidade do projeto prevalece sobre as sugestões de fonte, cor e formato de resposta das skills. Use só as regras que se aplicam; realidade virtual, física, áudio e shaders estão fora.

## 2. Regras para a IA que constrói

1. Nada de tela de mentira. Todo botão funciona ou não existe.
2. Nenhuma chave no código, no navegador, nos logs ou no Git.
3. Só dados fictícios.
4. Regras de negócio ficam em funções puras, com testes, fora dos componentes.
5. O servidor valida toda entrada com Zod e confere o perfil em toda ação.
6. Interface em português do Brasil, moeda em BRL e fuso `America/Sao_Paulo`.
7. Dinheiro em centavos inteiros. Medidas em milímetros inteiros.
8. Celular primeiro nas páginas públicas. O restante funciona a partir de 360 px.
9. Não adicione recursos fora do escopo nem bibliotecas sem necessidade.
10. Relate o que foi testado e o que não foi. Não declare pronto sem abrir o app.
11. Siga as camadas de componentes e os tokens da seção 4. Antes de criar uma peça, procure se já existe.
12. Ao encontrar uma decisão de produto, pare, dê sua opinião com uma recomendação e pergunte.
13. Consulte a documentação oficial atual antes de usar Next.js, Supabase ou a API de IA.

## 3. Stack

| Parte | Escolha |
|---|---|
| App | Next.js (App Router) + TypeScript estrito |
| Visual | Tailwind CSS + class-variance-authority |
| 3D | Three.js + React Three Fiber + Drei |
| Kanban | dnd-kit |
| Validação | Zod |
| Banco e imagens | Supabase, acessado só pelo servidor |
| Testes | Vitest nas regras, Playwright no fluxo principal |
| Leitura da conversa | Regras próprias em TypeScript; Gemini opcional, atrás de uma interface |
| Publicação | Vercel |

### Variáveis de ambiente

```
SUPABASE_URL=
SUPABASE_SECRET_KEY=
AI_PROVIDER=gemini
AI_API_KEY=
AI_MODEL=
```

Nenhuma usa o prefixo `NEXT_PUBLIC_`. Crie `.env.example` sem valores e mantenha `.env*.local` fora do Git. O app precisa abrir sem as variáveis de IA; nesse caso, a leitura usa só as regras próprias.

## 4. Arquitetura

```
dados/                 JSON fictício de partida
src/
  app/                 rotas e páginas
  estilos/tokens.css   única fonte de cores, espaços, raios e sombras
  componentes/
    ui/                peças básicas: Botao, Campo, Selo
    compostos/         peças do negócio: CartaoPedido, Trena
    movel3d/           cena e módulos
  secoes/              partes de página feitas de componentes
  dominio/             regras puras, sem React nem banco
    preco.ts  trena.ts  leitura.ts  funil.ts  proposta.ts  gaveta.ts  contato.ts
  esquemas/            Zod e tipos derivados
  servidor/            banco, sessão, links, imagens e IA
testes/
docs/manual.md         manual com imagens
```

### Gravação

Cada visitante recebe um **espaço**: uma cópia do JSON guardada como um documento.

```sql
create table espacos (
  id uuid primary key default gen_random_uuid(),
  dados jsonb not null,
  versao integer not null default 1,
  usos_ia integer not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table links (
  token text primary key,
  espaco_id uuid not null references espacos(id) on delete cascade,
  tipo text not null check (tipo in ('pedido', 'proposta')),
  pedido_id text,
  check (tipo = 'pedido' or pedido_id is not null)
);

alter table espacos enable row level security;
alter table links enable row level security;
```

- Não crie políticas públicas. O navegador nunca fala com o Supabase.
- Toda gravação lê o documento, aplica uma função do domínio, valida com Zod e atualiza com `where id = X and versao = Y`. Se outra gravação ocorreu, leia de novo e repita até 3 vezes.
- Tokens têm pelo menos 128 bits aleatórios.
- Imagens ficam em bucket privado, com endereço assinado e temporário.
- "Recomeçar" troca os dados, remove imagens enviadas e links antigos, e cria links novos.

### Sessão

- Um cookie `httpOnly`, `secure` em produção e `sameSite=lax` guarda o ID do espaço. Outro guarda o perfil escolhido.
- A escolha de perfil sem senha existe **só por ser demonstração**. Explique isso no README.
- As páginas públicas descobrem o espaço pelo token, não criam sessão de equipe e nunca revelam o ID do espaço.

### Tempo

- Datas do JSON são relativas, como `{ "dias": -2 }`, e viram datas reais ao criar o espaço. Assim, a demonstração nunca envelhece.
- Não há tarefa agendada. Ao abrir o espaço, o servidor verifica a Gaveta e as propostas vencidas.

### Componentes

A interface é montada em camadas. Cada uma só usa as que estão abaixo dela:

```
página (app) → seção → componente composto → componente ui → tokens
```

| Camada | Responsabilidade | Exemplos |
|---|---|---|
| **ui** | Aparência e interação. Não conhece cliente nem pedido | `Botao`, `Campo`, `Selecao`, `Selo`, `Cartao`, `Abas`, `Dialogo`, `Aviso`, `EstadoVazio` |
| **compostos** | Une peças para um conceito do negócio | `CartaoPedido`, `LinhaDoTempo`, `Trena`, `Preco`, `Medida`, `SeloCanal` |
| **seções** | Organiza um trecho completo da página | `SecaoHoje`, `SecaoFunil`, `SecaoGaveta`, `SecaoAmbientes`, `SecaoResumoProposta` |
| **páginas** | Busca dados e posiciona seções. Quase sem estilo próprio | `/funil`, `/clientes/[id]` |

**Estilo por propriedades.** Variações vivem dentro do componente, com `class-variance-authority`. Quem usa escolhe a intenção, não as classes:

```tsx
const botao = cva('inline-flex items-center justify-center font-semibold foco-visivel', {
  variants: {
    variante: {
      principal: 'bg-acao text-sobre-acao hover:bg-acao-forte',
      secundario: 'border border-borda bg-superficie text-texto',
      discreto: 'text-texto hover:bg-superficie-suave',
      perigo: 'bg-alerta text-sobre-alerta',
    },
    tamanho: { compacto: 'h-9 px-3', normal: 'h-11 px-4', grande: 'h-13 px-6' },
    larguraTotal: { true: 'w-full' },
  },
  defaultVariants: { variante: 'principal', tamanho: 'normal' },
})

<Botao variante="secundario" tamanho="compacto" carregando={salvando}>
  Copiar link
</Botao>
```

- Todo componente `ui` interativo trata foco, desabilitado e, quando fizer sentido, carregando e erro.
- Repasse as propriedades nativas do elemento. Use `className` só para posicionar, nunca para trocar cor ou tamanho.
- Prefira composição: `<Cartao><Cartao.Titulo /></Cartao>` em vez de dezenas de propriedades.
- Propriedades têm nomes de intenção. Evite combinações de booleanos, como `azul` e `grande`.
- Componentes são do servidor por padrão. Use `'use client'` só onde há interação.

### Tokens

`src/estilos/tokens.css` é o único arquivo com cores em hexadecimal. São três camadas:

| Camada | Exemplo | Quem usa |
|---|---|---|
| **Primitivo** | `--amarelo-trena: #F5C400` | Só os tokens semânticos |
| **Semântico** | `--color-acao: var(--amarelo-trena)` | Componentes do Encaixe |
| **Loja** | `--loja-principal`, `--loja-sobre-principal` | Páginas públicas |

- Componentes usam `bg-acao`, nunca `bg-[#F5C400]` nem `bg-amarelo-trena`.
- Nas páginas públicas, um `TemaLoja` troca os tokens semânticos pelos da loja. Assim, **o mesmo `Botao` fica amarelo no CRM e vinho na proposta**, sem código duplicado.
- A cor do texto sobre a cor da loja é calculada para manter contraste mínimo de 4,5:1.
- Espaço, raio, sombra, fonte e duração também são tokens.
- Cores de materiais do 3D, como MDF e laca, ficam no catálogo de materiais, porque representam produtos.
- Um teste automático falha se houver hexadecimal em `componentes/`, `secoes/` ou `app/`.

### DRY e SOLID, na medida

| Princípio | Como aparece aqui |
|---|---|
| **DRY** | Uma regra, um lugar. Preço só em `dominio/preco.ts`; formatação de moeda e data em um único módulo |
| **Responsabilidade única** | Página busca, seção organiza, componente mostra, domínio decide, servidor grava |
| **Aberto para extensão** | Um novo tipo de módulo entra no catálogo, sem espalhar `if` pelas telas |
| **Interfaces pequenas** | `CartaoPedido` recebe só o que mostra, não o espaço inteiro |
| **Inversão de dependência** | O domínio não conhece Supabase nem Gemini. IA e banco ficam atrás de interfaces |

**Limites, para não exagerar:**
- Extraia quando houver repetição real do mesmo conceito, em geral no terceiro uso. Código parecido com motivos diferentes para mudar pode continuar separado.
- As peças `ui` básicas são exceção: nascem compartilhadas.
- Sem classes, fábricas ou camadas "para o futuro". Funções e composição bastam.
- Um arquivo perto de 200 linhas é sinal para revisar as responsabilidades, não uma regra cega.

A rota `/componentes` mostra as peças reais com suas variações. Ela serve de referência para a equipe e para quem avaliar o código.

## 5. Modelo de dados

Implemente em Zod e derive os tipos. Resumo:

```ts
type Canal = 'instagram' | 'facebook' | 'whatsapp' | 'email' | 'ligacao' | 'balcao' | 'link'
type Etapa = 'chegou' | 'entendendo' | 'projetando' | 'proposta_enviada' | 'em_conversa' | 'fechado'
type EtapaEntrega = 'conferencia' | 'producao' | 'entrega' | 'montagem' | 'concluido'
type Autor = 'rute' | 'nivaldo' | 'cliente' | 'sistema'

type Espaco = {
  loja: Loja
  clientes: Cliente[]
  parceiros: { id: string; nome: string; tipo: string }[]
  pedidos: Pedido[]
  propostas: Proposta[]
  mensagens: Mensagem[]
  eventos: Evento[]
}

type Loja = {
  nome: string; logo: string; corPrincipal: string; corApoio: string
  contato: string; textoProposta: string
  precos: TabelaPrecos
  margemPadrao: number; margemMinima: number; limiteDescontoRute: number
  diasRetorno: number; diasValidade: number; diasPosMontagem: number
}

type Cliente = {
  id: string; nome: string; whatsapp?: string; email?: string
  canal: Canal; cidade?: string; bairro?: string
  preferenciaContato?: string; naoContatar: boolean
}

type Mensagem = {
  id: string; clienteId: string; pedidoId?: string
  canal: Canal; autor: Autor; texto: string; data: string
  lida: boolean; propostaId?: string; simulada: boolean
}

type Pedido = {
  id: string; clienteId: string; responsavel: 'rute' | 'nivaldo'; parceiroId?: string
  canal: Canal; etapa: Etapa
  imovel?: 'casa' | 'apartamento'; situacao?: 'novo' | 'em_obra' | 'reforma'
  prazo?: string; valorPretendido?: number; quemDecide?: string
  ambientes: Ambiente[]
  proximaAcao?: { texto: string; data: string }
  gaveta?: { motivo: MotivoGaveta; voltaEm?: string; etapaAnterior: Etapa }
  voltasAutomaticas: number
  mudancaPedida?: { propostaId: string; texto: string; data: string }
  entrega?: { etapa: EtapaEntrega; dataEntrega?: string; dataMontagem?: string }
}

type Medida = { valor: number; origem: 'provisoria' | 'cliente' | 'loja' }

type Ambiente = {
  id: string
  tipo: 'cozinha' | 'quarto' | 'sala' | 'banheiro' | 'lavanderia' | 'escritorio'
  largura?: Medida; altura?: Medida; profundidade?: Medida
  estilo?: string; cores?: string; naoPodeFaltar: string[]; observacoes?: string
  imagens: { id: string; caminho: string; descricao: string }[]
  projeto?: Projeto
}

type Proposta = {
  id: string; pedidoId: string; versao: number
  situacao: 'rascunho' | 'enviada' | 'aprovada' | 'substituida'
  ajuste: {
    percentual: number; motivo?: string
    autorizacao: 'dispensada' | 'aguardando' | 'autorizada' | 'recusada'
  }
  mensagem: string; mostrarPorAmbiente: boolean
  pagamento: { entradaPercentual: number; parcelas: number }
  retrato?: RetratoProposta
  enviadaEm?: string; venceEm?: string; aberturas: number
  aprovacao?: { nome: string; data: string }
}
```

- `MotivoGaveta` segue a tabela da RN-43.
- `Evento` tem ID, pedido, data, autor, canal opcional, tipo e texto.
- **"Vencida" é calculada** a partir de `venceEm`, não gravada.
- **O retrato** é a cópia feita no envio: marca, projetos, tabela de preços, margens e valores. Ele garante RN-24 e RN-32.
- **A página pública recebe outro formato**, montado campo a campo. Nunca envie o retrato inteiro ao navegador do cliente (RN-26).

## 6. Projeto, preço e trena

### Projeto

```ts
type Projeto = {
  modulos: Modulo[]
  escolhas: Escolhas
  ajustavel: {
    acabamentos: Acabamento[]; ferragens: Ferragem[]
    gavetasTrocaveis: string[]; modulosOpcionais: string[]
  }
}
type Acabamento = 'branco' | 'madeirado' | 'laca'
type Ferragem = 'simples' | 'amortecida'
type Escolhas = {
  acabamento: Acabamento; ferragem: Ferragem
  gavetasViramPortas: string[]; modulosRetirados: string[]
}
type Modulo = {
  id: string; nome: string
  tipo: 'balcao' | 'aereo' | 'torre' | 'ilha' | 'guarda_roupa' | 'comoda' | 'painel_tv' | 'rack'
  parede: 'fundo' | 'lateral' | 'centro'
  posicao: number; largura: number; altura: number; profundidade: number
  interior: 'portas' | 'gavetas' | 'aberto'
}
```

Limites por ambiente: 12 módulos, 4 gavetas trocáveis e 4 módulos opcionais. Módulos não podem se sobrepor nem passar da medida da parede.

### Custo por módulo

Com largura `L`, altura `A` e profundidade `P` em metros:

```
corpo   = 2×(A×P) + 2×(L×P) + (L×A)      → preço do MDF branco
frente  = L×A, se não for aberto          → preço do acabamento
portas  = teto(L ÷ 0,5) × kit de porta
gavetas = 4 × kit de gaveta
mão de obra = horas do tipo × valor da hora
```

Some os módulos presentes e aplique a fórmula da seção 6 das regras. A tabela de preços guarda valores por m², kits por ferragem, horas por tipo e valor da hora. São valores fictícios.

### Trena

Função pura: `encontrarVersao(projeto, tabela, ajuste, valorAlvo, protegidos)`.

1. Atua em **um ambiente por vez**, sobre o valor daquele ambiente.
2. Gera combinações das opções ajustáveis: até 3 × 2 × 2⁴ × 2⁴ = 1.536.
3. Descarta as que alteram itens protegidos ou ficam abaixo da margem mínima.
4. Calcula a distância até o projeto original:

| Mudança | Peso |
|---|---|
| Retirar um módulo | 10 |
| Trocar o acabamento | 4 por nível |
| Trocar gavetas por portas | 3 |
| Trocar a ferragem | 2 |

5. Entre as que cabem, escolhe a menor distância. No empate, a de maior preço; persistindo, a primeira em ordem fixa.
6. Se nenhuma couber, devolve a mais barata e a informação de que não coube.
7. Devolve também a lista de trocas e quanto cada uma altera no preço.

A trena trabalha no rascunho da loja, e sempre dá para voltar ao projeto original.

O arraste chama o servidor com pequena espera e ignora respostas antigas. O custo só vai para o navegador quando o perfil é o Nivaldo.

### Da conversa ao projeto

Função pura: `lerConversa(mensagens)`. Ela devolve sugestões, faltas e conflitos.

```ts
type Sugestao = {
  campo: 'ambiente' | 'largura' | 'altura' | 'profundidade' | 'item' | 'cor' | 'acabamento' | 'valor' | 'prazo'
  valor: string | number
  mensagemId: string; inicio: number; fim: number   // trecho a destacar
}
```

- Reconhece o vocabulário do ramo em português: ambientes, ilha, gavetas, torre quente, painel, cores e acabamentos.
- Entende variações reais: "3m", "3 metros", "3,20", "320 cm", "15 mil", "R$ 15.000", "uns 15k".
- Ignora negações, como "não quero ilha". Lê só mensagens do cliente.
- Tem uma bateria de pelo menos 25 frases de teste, com erros de digitação e falta de acento.
- `montarProjeto(sugestoes)` parte de um modelo do ambiente e ajusta módulos às medidas e aos itens.
- Na animação, cada trecho destacado acompanha a entrada do módulo correspondente. Dura até 5 segundos e pode ser pulada.

### 3D

- Blocos paramétricos: corpo, frentes, puxadores e tampo. Sem modelos externos.
- **Referência visual:** `prototipos/cozinha-3d`. Reaproveite dali os módulos, materiais e luz.
- Renderize só quando algo muda. Em movimento, use o desenho leve (13 ms por quadro no teste). Com a cena parada, aplique a sombra de contato refinada (74 ms).
- No celular, não use a sombra refinada.
- O `GTAOPass` não existe mais no Three.js 0.188. O protótipo fixa a versão 0.187; confira a compatibilidade antes de atualizar.
- Girar e aproximar com limites, sem prender a rolagem no celular.
- Mudanças animadas em cerca de 400 ms, ou instantâneas com `prefers-reduced-motion`.
- Uma única cena 3D por tela. No kanban, use miniatura 2D em SVG gerada dos mesmos módulos.
- Sem WebGL, mostre a miniatura e a lista de itens. A aprovação continua funcionando.

## 7. Rotas

| Rota | Conteúdo |
|---|---|
| `/` | Promessa e entrada como Rute ou Nivaldo |
| `/painel` | Tela inicial: sugestão de montagem, números, Hoje e projetos |
| `/atendimento` | Fila, conversa única e pasta ao lado |
| `/funil` | Pedidos por etapa, com miniatura do projeto |
| `/clientes` | Busca e cadastro |
| `/clientes/[id]` | Pasta completa |
| `/pedidos/[id]/projeto/[ambienteId]` | Conversa, móvel 3D, preço e trena |
| `/pedidos/[id]/proposta` | Gerador com prévia interna e envio |
| `/loja` | Marca, preços e margem; só Nivaldo edita |
| `/componentes` | Catálogo das peças de interface |
| `/p/[token]` | Proposta para o cliente e acompanhamento |
| `/pedir/[token]` | Link público de pedido |

A equipe usa a **prévia interna**. O link `/p/[token]` sempre conta como abertura do cliente, no máximo uma vez a cada 30 minutos por navegador.

## 8. Comportamentos que não podem falhar

**Enviar proposta**
1. Confere projeto, preço, limite de desconto e autorização.
2. Grava o retrato, a data de envio e a validade.
3. Substitui a versão anterior e encerra a mudança pedida.
4. Move o card, cria a próxima ação e registra o evento.
5. Põe a mensagem com o link na conversa, pelo canal escolhido e identificada como simulação. Também oferece "Copiar link" e "Abrir WhatsApp", este **sem número**, porque os contatos são fictícios.

**Montar projeto**
1. Lê a conversa, destaca os trechos e mostra as sugestões para confirmação.
2. Medida não encontrada entra como provisória, com aviso visível.
3. Oferece a pergunta pronta para cada falta.
4. Não substitui um projeto existente sem perguntar.

**Responder como cliente**
1. Usa a mesma função de domínio que o link público.
2. Atualiza conversa, situação da proposta, etapa e próxima ação de uma vez.

**Aprovar**
1. Confere se é a versão mais recente enviada, dentro da validade e fora da Gaveta.
2. Aprovar encerra uma mudança que estava aberta.
3. Grava nome e data, move para Fechado e inicia a Conferência.
4. Repetir o toque não aprova duas vezes.

**Reforço por IA, opcional**
1. As regras próprias rodam primeiro. A IA só completa o que faltou.
2. Limite de 4.000 caracteres e 20 usos por espaço.
3. Remove telefone e e-mail antes do envio e trata a conversa como dado, nunca como instrução.
4. Valida a resposta com Zod e desiste após 15 segundos.
5. Só aceita sugestões cujo trecho exista de fato na conversa.

**Enviar imagem**
1. Reduz para até 1.600 px e 2 MB no navegador.
2. O servidor confere tamanho, quantidade e tipo real do arquivo. SVG não é aceito.

## 9. Identidade visual

Versão completa em [identidade-visual.pdf](identidade/identidade-visual.pdf); logos em `identidade/`.

**Conceito:** bancada do marceneiro, com trena, lápis e fórmica.

| Token | Hex | Uso |
|---|---|---|
| `trena` | `#F5C400` | Ação principal, sempre com texto grafite |
| `grafite` | `#1E2326` | Texto e estrutura |
| `chapa` | `#F4F5F2` | Fundo |
| `formica` | `#2F6B5B` | Completo, aprovado |
| `lapis` | `#C23424` | Falta, atraso |

- **Fontes:** Bricolage Grotesque nos títulos, Archivo no texto, com números tabulares em preços e medidas.
- **Logo:** duas peças unidas por um encaixe de madeira e a palavra "encaixe". Criar em SVG.
- **Elementos próprios:** a trena como controle de valor e a Gaveta que se abre embaixo do funil.
- **Páginas públicas:** usam a marca da loja. O Encaixe aparece só no rodapé. Garanta contraste legível com qualquer cor escolhida.
- **Textos:** diretos e específicos. "Falta a altura da parede", não "Campo inválido".
- **Evitar:** degradê roxo, cartões idênticos em sequência, textura de madeira, gráficos decorativos e emojis como ícones.
- **Acessibilidade:** foco visível, uso por teclado, rótulos nos campos e estado nunca indicado só por cor. A trena também aceita valor digitado, e o kanban tem o botão "Mover".

## 10. Dados de exemplo

- 12 clientes, com todos os canais representados e telefones claramente fictícios, como `(11) 90000-0001`.
- E-mails no domínio `example.com`.
- Pedidos em todas as etapas, alguns incompletos de propósito.
- 2 na Gaveta: um espera uma data e outro volta quando o MDF fica mais barato.
- 2 depois da venda, um deles em montagem.
- 1 arquiteto parceiro com indicações.
- Projetos prontos de cozinha, quarto e sala.

**Casos da demonstração**

| Cliente | Situação |
|---|---|
| **Ana** | Instagram, WhatsApp e e-mail. Cozinha de 3,20 m com ilha e cerca de R$ 15 mil. **Falta a altura, e ainda não há projeto** |
| **Paulo** | Cadastro de balcão quase vazio, para montar do zero |
| **Lúcia** | Proposta enviada há 4 dias, sem resposta |

Um teste garante que a conversa da Ana gera uma cozinha com ilha, que o preço inicial passa do valor dela e que a trena encontra uma versão dentro dos R$ 15 mil mantendo a ilha.

No primeiro acesso, a conversa da Ana aparece com "Comece por aqui".

---

## 11. Etapas e prompts

### Etapa 1: base e publicação

```
Leia plano.md, regras-de-negocio.md e playbook.md por inteiro. Execute somente a Etapa 1.

Crie a base com Next.js e TypeScript estrito, Tailwind, Vitest e a estrutura da seção 4 do playbook. Configure os tokens, as fontes e o logo da seção 9. Crie as primeiras peças ui (Botao, Campo, Selo, Cartao e Aviso) com variações por propriedades, a rota /componentes, o TemaLoja e o teste que proíbe hexadecimal fora dos tokens. Com elas, monte a tela de entrada, o .env.example, o README inicial e um CLAUDE.md curto que aponte para os três documentos e as skills, e liste os comandos do projeto.

Não apague os documentos existentes. Antes de criar o repositório no GitHub ou publicar na Vercel, peça minha confirmação. No fim, rode lint, tipos, testes e build.
```

**Pronto quando:** o build passa, a entrada abre no celular, `/componentes` mostra o mesmo botão nos temas Encaixe e Prado, e o link publicado abre em aba anônima.

### Etapa 2: clientes, atendimento e funil

```
Execute somente a Etapa 2 do playbook.

Crie os esquemas Zod, o JSON fictício com datas relativas, as tabelas do Supabase, o espaço por visitante, a sessão e a gravação com controle de versão. Construa cadastro e edição de clientes, pedidos e ambientes; a tela Atendimento com fila, conversa única e pasta ao lado; "Responder como cliente"; próxima ação; lista Hoje e kanban.

Aplique RN-01 a RN-07, RN-09 a RN-19, RN-36, RN-52 a RN-54 e RN-60 a RN-66, dentro do que já existe. Teste contato repetido, bloqueio de avanço e gravações simultâneas. Peça minha confirmação antes de criar o projeto no Supabase.
```

**Pronto quando:** criar, editar, conversar e mover um pedido continua valendo após recarregar, e dois navegadores não compartilham dados.

### Etapa 3: preço e móvel 3D

```
Execute somente a Etapa 3 do playbook. Use as skills r3f-best-practices e three-best-practices.

Escreva primeiro os testes e depois a função de preço. Crie o móvel 3D paramétrico com luz, sombra e proporções convincentes, a miniatura em SVG e a tela de projeto para cozinha, quarto e sala, com edição de módulos e acabamentos.

Aplique RN-20, RN-23 e RN-25. Não envie custo nem margem para a Rute. Mostre capturas da cozinha e espere minha aprovação visual antes de seguir.
```

**Pronto quando:** os testes passam, a cozinha convence visualmente e o preço muda ao editar um módulo.

### Etapa 4: a conversa vira projeto

```
Execute somente a Etapa 4 do playbook. Este é o momento mais importante do produto: capriche.

Escreva primeiro as frases de teste e depois lerConversa e montarProjeto. Crie a experiência "Montar projeto": trechos destacados, módulos entrando na cena, sugestões para confirmar, faltas e perguntas prontas. Depois, crie a trena.

Aplique RN-36 a RN-41, RN-55 e RN-57. Não use API externa nesta etapa.
```

**Pronto quando:** a conversa da Ana monta a cozinha, uma conversa nova escrita por mim também funciona, e a trena mantém a ilha.

### Etapa 5: proposta, envio e resposta

```
Execute somente a Etapa 5 do playbook.

Crie o gerador com prévia ao lado: mensagem, ajuste de preço, pagamento, validade e valores por ambiente. Crie "Minha loja". Implemente autorização do Nivaldo, envio pela conversa, retrato, versões, impressão em PDF e /p/[token] com 3D, aprovação e pedido de mudança.

Aplique RN-20 a RN-35, RN-42 e RN-61 a RN-63. Teste descontos, parcelas, versões e mudança de preços após o envio. Garanta que custo, margem e motivo interno não cheguem à página pública. Crie um teste Playwright com o fluxo completo da Ana.
```

**Pronto quando:** a proposta sai com a marca da Prado, e aprovar em outro navegador move o card.

### Etapa 6: entrega, Gaveta e extras

```
Execute somente a Etapa 6 do playbook, nesta ordem: acompanhamento depois da venda, Gaveta, link público de pedido, reforço por IA e envio de imagens.

Conclua e teste cada item antes do próximo. O que não ficar pronto não deve aparecer na interface.

Aplique RN-04, RN-08, RN-10, RN-43 a RN-51 e RN-55 a RN-59. Consulte a documentação oficial para escolher o modelo de IA com uso gratuito e me peça para cadastrar a chave; nunca peça que eu cole a chave na conversa.
```

**Pronto quando:** a produção fica bloqueada sem medidas conferidas, a Gaveta devolve pedidos, e o app funciona mesmo sem IA.

### Etapa 7: acabamento e revisão

```
Execute somente a Etapa 7 do playbook. Use a skill uiux-expert na revisão. Não adicione recursos.

Percorra todas as telas em 360 px, 768 px e 1440 px, nos dois perfis e como cliente. Toque em cada botão. Procure código repetido e componentes com responsabilidades demais, seguindo os limites da seção 4. Corrija erros, estados vazios, carregamento, textos, foco, contraste e lentidão do 3D. Confira RN-60 e as regras restantes. Procure chaves no código e no histórico do Git.

Entregue uma tabela com cada regra RN, onde foi implementada e como foi testada. Aponte com clareza o que faltar.
```

**Pronto quando:** não há botão sem função, erro no console nem regra sem situação informada.

### Etapa 8: manual e entrega

```
Execute somente a Etapa 8 do playbook.

Finalize o README com ideia, tecnologia, como rodar, variáveis, testes e limitações. Crie docs/manual.md, curto e com imagens reais das telas. Teste o link publicado em aba anônima e no celular. Escreva em docs/entrega.md os textos para os campos Acessos e Observações: ideia, diferencial, o que ficou de fora e por que a entrada não tem senha.

Percorra o checklist do plano.md item por item. Não envie a entrega por mim.
```

**Pronto quando:** todo o checklist foi verificado no endereço publicado.

## 12. Se o tempo apertar

Corte nesta ordem e remova da interface:

1. Retorno da Gaveta por preço.
2. Projeto 3D da sala.
3. Envio de imagens.
4. Reforço por IA.
5. Link público de pedido.

**Ponto de decisão:** domingo à noite. Se a conversa que vira projeto ou a proposta não estiverem completas, a segunda-feira vai para elas, e os cinco itens saem.

## 13. Git

- Commits pequenos, um por entrega que funciona: `feat: gera proposta com a marca da loja (RN-27)`.
- Todo commit feito com IA mantém a assinatura de autoria ou coautoria da ferramenta. Commits sem IA reprovam.
- Repositório público. Antes de cada envio, confira se não há segredo nem dado pessoal.
