# Encaixe

CRM para lojas de móveis planejados. Leia antes de mudar o comportamento do produto:

- `regras-de-negocio.md`: fonte das regras. Prevalece sobre os demais.
- `playbook.md`: arquitetura, etapas e prompts.
- `plano.md`: público, dores e escopo.

## Comandos

`npm run dev`, `npm test`, `npm run tipos`, `npm run lint`, `npm run build`

## Regras rápidas

- Camadas: página → seção → componente → tokens. Os testes de arquitetura conferem.
- Cores só em `src/estilos/tokens.css`. Variações de estilo por propriedades, com `cva`.
- Regra de negócio fica em `src/dominio`, como função pura e com teste.
- Todo botão funciona ou não existe. Só dados fictícios. Nenhuma chave no código.
- Esta versão do Next.js traz a documentação em `node_modules/next/dist/docs`. Consulte antes de usar uma API.

## Skills

`r3f-best-practices` e `three-best-practices` para o 3D; `uiux-expert` para revisar telas. A identidade do projeto prevalece sobre as sugestões delas.
