# Encaixe

**Da mensagem solta à proposta aprovada, tudo se encaixa.**

CRM para lojas familiares de móveis planejados. As mensagens do cliente, vindas de vários canais, formam uma conversa só, que vira projeto 3D e proposta.

> Em construção. Pronto até aqui: base do app, identidade, componentes e entrada.

## Como rodar

Precisa do Node.js 22.12 ou mais recente.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`. Nesta etapa não é preciso configurar nenhuma variável de ambiente.

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o app para desenvolvimento |
| `npm test` | Roda os testes |
| `npm run tipos` | Confere os tipos |
| `npm run lint` | Confere o código |
| `npm run build` | Gera a versão de produção |

## Acesso

Não há senha: a entrada escolhe entre Rute, que atende, e Nivaldo, o dono. Isso existe **só por ser uma demonstração** com dados fictícios.

## Organização

```
dados/             dados fictícios em JSON
src/estilos/       tokens: única fonte de cores
src/componentes/   peças reutilizáveis
src/secoes/        partes de página feitas de componentes
src/dominio/       regras puras, sem React
src/servidor/      sessão e, em breve, banco
```

A página `/componentes` mostra as peças em duas marcas com o mesmo código.

## Documentos

- [Plano](plano.md)
- [Regras de negócio](regras-de-negocio.md)
- [Playbook](playbook.md)
- [Identidade visual](identidade/identidade-visual.pdf)
