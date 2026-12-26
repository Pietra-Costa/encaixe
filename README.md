# Encaixe

**Da mensagem solta à proposta aprovada, tudo se encaixa.**

CRM para lojas familiares de móveis planejados. As mensagens do cliente, vindas de vários canais, formam uma conversa só, que vira projeto 3D e proposta.

## O que dá para fazer

1. No **Painel**, toque em "Montar projeto de Ana". O app lê as mensagens, marca os trechos usados e monta a cozinha em 3D.
2. Puxe a **trena** até o valor da cliente. O projeto muda até caber, e o app explica cada troca.
3. Faça a **proposta** com a marca da loja, ajuste o preço e envie.
4. Abra o **link do cliente** em outra aba ou no celular. Aprovar ou pedir mudança aparece na hora para a loja.
5. Depois da venda, o app **reserva o material** do projeto, mostra o que falta e prepara o pedido ao fornecedor. A produção só começa com tudo no estoque.

### Também vale experimentar

- **Colar conversa**, em Atendimento: cole um texto do WhatsApp (há um exemplo pronto) e veja o projeto nascer dele.
- **2D e arrastar**, no projeto: mova os módulos com o mouse, o dedo ou as setas. Troque o estilo e veja a cozinha mudar.
- **Duas opções** na proposta: a versão que coube no valor e a completa, no mesmo link, com materiais e mão de obra.
- **Agenda e equipe**: quem vai a cada casa, com aviso quando alguém tem duas visitas no mesmo dia.
- **Materiais**: estoque, compras e conversa com fornecedores.

A leitura das mensagens usa regras de texto, sem IA externa: funciona sempre e não custa nada.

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
| `npm test` | Roda os testes |
| `npm run tipos` | Confere os tipos |
| `npm run lint` | Confere o código |
| `npm run build` | Gera a versão de produção |

## Acesso

Não há senha: a entrada escolhe entre Rute, que atende, e Nivaldo, o dono. Isso existe **só por ser uma demonstração** com dados fictícios. Cada visitante recebe uma cópia própria dos dados e pode recomeçar pelo botão com o nome do perfil. Os canais são simulados: nenhuma mensagem sai do sistema.

## Organização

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

A página `/componentes` mostra as peças em duas marcas com o mesmo código.

## Documentos

- [Plano](plano.md)
- [Regras de negócio](regras-de-negocio.md)
- [Playbook](playbook.md)
- [Identidade visual](identidade/identidade-visual.pdf)
