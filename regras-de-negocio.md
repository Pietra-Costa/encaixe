# Regras de negócio do Encaixe

Fonte única das regras do sistema. Cada regra tem um código para ser citada no `playbook.md`, nos testes e nos commits. Valores marcados com ⚙ são exemplos editáveis em "Minha loja".

## 1. Palavras do sistema

| Termo | Significado |
|---|---|
| **Cliente** | A pessoa. Pode ter vários pedidos |
| **Pedido** | Uma oportunidade de venda. É o card do funil |
| **Ambiente** | Um cômodo do pedido, como cozinha ou quarto |
| **Projeto** | O móvel em 3D de um ambiente |
| **Proposta** | O que o cliente recebe. Tem versões |
| **Parceiro** | Arquiteto ou outra pessoa que indicou |
| **Material** | Chapa, tampo, ferragem ou outro item do estoque |
| **Compra** | Um pedido feito a um fornecedor |

## 2. Perfis

| Ação | Rute (atendimento) | Nivaldo (dono) | Cliente (link) |
|---|:---:|:---:|:---:|
| Cadastrar clientes, pedidos e ambientes | ✓ | ✓ | — |
| Cuidar de estoque, compras, agenda e equipe | ✓ | ✓ | — |
| Montar projeto e enviar proposta | ✓ | ✓ | — |
| Dar desconto | Até 5% ⚙ | Até a margem mínima | — |
| Passar da margem mínima | — | Com motivo | — |
| Ver custo e margem | — | ✓ | — |
| Editar preços, margem e marca | — | ✓ | — |
| Reabrir pedido fechado ou excluir cliente | — | ✓ | — |
| Aprovar proposta ou pedir mudança | Só como simulação | Só como simulação | ✓ |

- **RN-01** As permissões são conferidas no servidor, não só escondidas na tela.

## 3. Clientes e pedidos

- **RN-02** Para salvar um cliente bastam nome, canal de origem e WhatsApp **ou** e-mail.
- **RN-03** Telefone e e-mail são comparados sem espaços, pontuação ou diferença de maiúsculas. Se já existirem, o sistema mostra a pasta encontrada e pergunta se é a mesma pessoa.
- **RN-05** Todo pedido tem um responsável. Quem abre o pedido fica responsável pela venda.
- **RN-06** O pedido pode indicar um parceiro. O sistema mostra quantos pedidos vieram dele, mas não calcula comissão.
- **RN-07** Cada medida é "informada pelo cliente" ou "conferida pela loja". Alterar uma medida conferida exige nova conferência.
- **RN-09** Ações importantes entram na linha do tempo com data, autor e canal. Esses registros não são editados.
- **RN-10** Excluir um cliente pede confirmação e apaga os pedidos e as propostas dele.

## 4. Funil

| Etapa | O que precisa para entrar |
|---|---|
| **Chegou** | Cliente salvo |
| **Entendendo** | Pelo menos um ambiente |
| **Projetando** | Largura e altura de um ambiente |
| **Proposta enviada** | Uma proposta enviada |
| **Em conversa** | Resposta do cliente ou mudança pedida |
| **Fechado** | Uma proposta aprovada |

- **RN-11** Se faltar algo, o card não avança, e o sistema mostra o que falta com atalho para preencher.
- **RN-12** Enviar proposta, pedir mudança e aprovar movem o card automaticamente.
- **RN-13** O cliente abrir a proposta não move o card, só mostra "Proposta aberta". Visualizações da equipe não contam.
- **RN-14** O card pode voltar etapas. Sair de Fechado exige o Nivaldo e um motivo, e só é possível antes da produção.

## 5. Próxima ação

- **RN-15** Todo pedido entre Chegou e Em conversa tem uma próxima ação com data. Concluir uma ação pede a seguinte.
- **RN-16** Pedido novo cria "Responder o cliente" para o mesmo dia.
- **RN-17** Proposta enviada cria "Retomar contato" para 3 dias corridos depois ⚙.
- **RN-18** Mudança pedida cria "Responder ao pedido de mudança" para o mesmo dia.
- **RN-19** A lista **Hoje** mostra primeiro as ações atrasadas e depois as do dia.

## 6. Preço

```
custo           = chapas (m² × preço) + tampo (m² × preço) + ferragens + mão de obra (horas × valor)
preço calculado = custo ÷ (1 − margem padrão)
preço final     = preço calculado × (1 − desconto) ou × (1 + acréscimo)
preço mínimo    = custo ÷ (1 − margem mínima)
```

- **RN-20** Margem padrão de 35% ⚙ e mínima de 25% ⚙.
- **RN-21** O ajuste é guardado em porcentagem, mesmo quando digitado em reais, e exige um motivo interno.
- **RN-22** Desconto acima do limite da Rute fica **aguardando o Nivaldo**. A proposta não pode ser enviada até a decisão.
- **RN-23** O desconto da Rute também respeita a margem mínima.
- **RN-24** Mudar preços em "Minha loja" afeta rascunhos, nunca propostas enviadas.
- **RN-25** Valores são calculados em centavos e arredondados só no resultado final de cada ambiente.
- **RN-26** O cliente nunca recebe custo, margem ou motivo interno, nem nos dados enviados à página.

**Exemplo para os testes:** 20 m² × R$ 180 + R$ 1.400 + 40 h × R$ 60 = custo de **R$ 7.400,00**.

| Resultado | Valor |
|---|---|
| Preço calculado | R$ 11.384,62 |
| Com 5% de desconto | R$ 10.815,38 |
| Preço mínimo | R$ 9.866,67 |

## 7. Proposta

**Situações:** rascunho → enviada → aprovada, vencida ou substituída.

- **RN-27** A proposta mostra marca da loja, mensagem, ambientes em 3D, itens incluídos, valor, pagamento e validade.
- **RN-28** A loja escolhe se mostra o valor por ambiente ou só o total.
- **RN-29** O pagamento é entrada mais parcelas iguais. A última absorve a diferença de centavos, e a soma sempre bate com o total. Entrada de 100% é à vista, sem parcelas.
- **RN-30** Validade padrão de 15 dias corridos ⚙, até 23h59 de Brasília.
- **RN-31** Proposta vencida pode ser vista, mas não aprovada. O cliente pode pedir atualização.
- **RN-32** Proposta enviada não é editada. Qualquer mudança gera uma nova versão, que substitui a anterior quando enviada.
- **RN-33** O link é o mesmo em todas as versões e sempre mostra a mais recente enviada.
- **RN-34** O link usa um código longo e aleatório e dá acesso somente àquele pedido.
- **RN-35** O sistema prepara a mensagem do WhatsApp. Quem envia é sempre uma pessoa.

## 8. Da conversa ao projeto

- **RN-36** Todas as mensagens do cliente formam uma conversa única, em ordem, com o canal de cada uma.
- **RN-37** "Montar projeto" lê as mensagens do cliente e sugere ambiente, medidas, itens, cores e valor. Cada campo mostra o trecho e o canal de onde saiu. "Uns 15 mil" aparece como estimativa. "5 mil de entrada e 10x de 800" soma R$ 13.000. Antes disso, o funil e a lista de clientes já mostram o que foi lido, com "a confirmar".
- **RN-38** Nada é salvo antes da confirmação da loja. Se dois trechos se contradizem, vale a sugestão do mais recente, e o anterior aparece no próprio campo. Medida conferida pela loja vale mais do que a conversa. Se ela dá duas paredes, como em um L, a loja escolhe qual desenhar. Se a pessoa pede dois ambientes, o sistema pergunta qual vem primeiro e só segue depois da escolha.
- **RN-39** O que não foi encontrado aparece como "Falta". O 3D pode usar uma medida provisória, identificada na tela, mas a proposta não é enviada enquanto ela existir. O que o cliente pediu e o 3D ainda não desenha aparece em um aviso, com as palavras dele, e fica anotado no histórico.
- **RN-40** Para cada falta, o sistema prepara uma pergunta. A vendedora revisa e envia.
- **RN-41** A trena é ferramenta da loja. Ela protege até 2 itens e busca a versão mais parecida que caiba no valor. Se nada couber, mostra o menor valor possível. O mesmo pedido sempre gera o mesmo resultado.
- **RN-42** No link, o cliente vê o projeto, aprova ou escreve a mudança que deseja. Aprovar vale só para a versão mais recente, dentro da validade, com nome e data registrados.

## 10. Depois da venda

Etapas: **Conferência → Produção → Entrega → Montagem → Concluído**

- **RN-47** Aprovar a proposta inicia a Conferência automaticamente.
- **RN-48** A Produção só começa quando **todas as medidas foram conferidas pela loja**.
- **RN-49** Entrega e Montagem exigem data marcada.
- **RN-50** O link da proposta aprovada vira a página de acompanhamento do cliente.
- **RN-51** Concluir a montagem cria "Perguntar se ficou tudo certo" para 7 dias depois ⚙.

## 11. Números

- **RN-52** O topo do funil mostra só três números: ações atrasadas, valor em aberto e conversão.
- **RN-53** Valor em aberto é a soma das propostas em Proposta enviada e Em conversa.
- **RN-54** Conversão são os pedidos com proposta aprovada divididos pelos pedidos que já tiveram proposta enviada. Sem envios, mostra "ainda sem dados".

## 12. Leitura e dados

- **RN-55** A leitura da conversa funciona com regras de texto próprias, sem IA externa. Ela só sugere: o que não encontrar fica vazio, sem inventar medida, prazo nem valor.
- **RN-60** Cada visitante usa uma cópia própria dos dados fictícios e pode recomeçar a demonstração.

## 13. Atendimento e acompanhamento

- **RN-61** Os canais são simulados, e a tela informa isso. Mensagens enviadas ficam na conversa, mas não saem do sistema.
- **RN-62** A situação da proposta é sempre uma destas: **não feita, rascunho, enviada, aberta, respondida, aprovada ou vencida**. Ela aparece na conversa, na pasta e no card.
- **RN-63** Uma resposta do cliente depois do envio marca a proposta como respondida, move o pedido para Em conversa e troca a próxima ação por "Responder o cliente".
- **RN-64** A lista de atendimento põe primeiro quem espera resposta da loja há mais tempo.
- **RN-65** "Responder como cliente" oferece respostas prontas e texto livre. É identificado como simulação e segue o mesmo caminho das respostas feitas pelo link.
- **RN-66** Clientes, pedidos, ambientes, projetos e rascunhos podem ser criados, editados e excluídos. Propostas enviadas só mudam por nova versão, e aprovadas não são excluídas separadamente.

## 14. Proposta detalhada

- **RN-67** A proposta mostra o projeto em 3D e em 2D com medidas, a lista de materiais e para onde vai o valor: chapas, tampo, ferragens e mão de obra. São **valores de venda**, e a soma é sempre o total. A loja pode esconder os detalhes, e nesse caso eles nem são enviados à página. O custo segue a RN-26.
- **RN-68** Quando a trena baixou o preço, a loja pode oferecer duas opções no mesmo link: **Essencial** (a versão ajustada) e **Completa** (o que foi pedido). As duas recebem o mesmo ajuste de preço, e a página diz o que muda e o que é igual nas duas, sem custo nem margem. A que o cliente aprovar vira o projeto do pedido.

## 15. Materiais e fornecedores

- **RN-69** Pedido aprovado e ainda em Conferência reserva o material que vai gastar. A quantidade sai do projeto vendido, com 15% de perda nas chapas, arredondada para chapas inteiras.
- **RN-70** O estoque mostra quanto tem, quanto está prometido, quanto está a caminho e o mínimo. A situação é uma destas: falta comprar, a caminho, abaixo do mínimo, tem ou não tem.
- **RN-71** O que falta é agrupado por fornecedor, com quantidades e mensagem prontas para revisar. O envio é simulado e fica na conversa do fornecedor, separada do Atendimento.
- **RN-72** A Produção só começa com todo o material no estoque. Ao começar, o que o projeto gasta sai do estoque.
- **RN-73** Receber uma compra soma ao estoque, uma vez só. Cancelar não soma. Fornecedor com compra a caminho não pode ser excluído.

## 16. Equipe e agenda

- **RN-74** Cada pedido pode ter uma pessoa em cada parte: venda, medida e projeto, produção e montagem. Quem sai da equipe sai dos pedidos. Rute e Nivaldo não podem ser excluídos.
- **RN-75** A agenda reúne medições, entregas, montagens e chegada de material. Avisa quando ninguém foi escalado e quando a mesma pessoa tem mais de uma casa no dia.

## 17. Gráficos, conversas e projeto

- **RN-76** O Painel mostra as vendas de 6 meses, por mês e por canal. Conta propostas aprovadas e o histórico anterior ao Encaixe. Mês sem venda aparece com zero.
- **RN-77** Uma conversa copiada ou exportada do WhatsApp pode ser colada. A loja diz quem é o cliente, e as mensagens entram na conversa. Colar de novo não repete mensagens com data.
- **RN-78** Quando chega o dia de retomar o contato, a mensagem já vem escrita conforme a situação da proposta. Enviar marca o próximo retorno.
- **RN-79** O estilo sugere acabamento, tampo e puxador, e cada um pode ser trocado: moderno, clássico, industrial, minimalista ou rústico.
- **RN-80** No 2D, os módulos podem ser arrastados com o dedo, o mouse ou as setas. Os vizinhos abrem espaço, e nenhum módulo se sobrepõe nem sai da parede.
- **RN-81** Uma venda que não fechou sai do funil com motivo, valor e data. "Outro motivo" pede uma explicação. Venda fechada não pode ser marcada como perdida.
- **RN-82** Um pedido que não fechou pode ser reaberto. Ele volta para a etapa em que estava, com a ação "Retomar contato" para o mesmo dia.
- **RN-83** O Painel mostra quanto deixou de entrar em 6 meses, por motivo. O que mais custou vem primeiro, e a conversão conta essas vendas.
- **RN-84** A loja anota ligação, visita, conversa no balcão ou um simples lembrete, e pode marcar a próxima ação junto. Só a loja vê. Um contato anotado cumpre o "Retomar contato" que estava para o dia.
- **RN-85** Ao marcar que o cliente adiou, a loja pode escolher quando voltar a falar. Nesse dia, ele aparece em "Para fazer hoje" com a mensagem pronta. A data pode ser mudada ou retirada em qualquer venda que não fechou.
- **RN-86** Quem indicou pode ser alguém novo. O nome entra na lista uma vez só.
- **RN-87** Projeto e proposta com mudança sem salvar perguntam antes de sair por um link ou pelo Voltar. Recarregar ou fechar a aba usa o aviso do navegador.
- **RN-88** A parede vai de 0,50 a 12 m de largura e de 1,80 a 4,50 m de altura, em qualquer tela.
- **RN-89** Salvar na pasta uma medida provisória confirma o valor. Ela continua "a conferir" até a loja medir.
- **RN-90** Se o cliente pediu algo que o preço não inclui, a proposta mostra o aviso e só sai depois que a loja confirma que ele sabe. O histórico guarda.
- **RN-91** Quando o cliente aprova por telefone, mensagem ou balcão, a loja registra quem aprovou e por onde. O histórico mostra que foi a loja.

## 18. Previsto, fora desta versão

Os códigos ficam reservados. Nada disto aparece na tela.

### Link público de pedido, imagens e IA externa

- **RN-04** No link público, um contato repetido entra na pasta existente como novo pedido. O visitante **não** é informado de que já havia cadastro.
- **RN-08** Cada ambiente aceita até 3 imagens, em JPG, PNG ou WebP, reduzidas antes do envio.
- **RN-56** Telefone e e-mail são retirados do texto antes de ir para a IA.
- **RN-57** O que a IA não encontrar fica vazio. Ela não inventa medida, prazo nem valor.
- **RN-58** Se a IA falhar ou não estiver configurada, o resultado das regras próprias e a edição manual continuam disponíveis.
- **RN-59** O link de pedido informa para que os dados serão usados e pede só o necessário.

### Gaveta de pedidos parados

- **RN-43** Todo pedido guardado precisa de um motivo e lembra a etapa em que estava.

| Motivo | Volta quando |
|---|---|
| Agora não | Chega a data combinada |
| Obra atrasada | Chega a nova data |
| Acima do valor | Uma versão passa a caber no valor informado |
| Não quer contato | Não volta sozinho, e a mensagem fica bloqueada |

- **RN-44** O pedido volta para a etapa em que estava, com a ação "Retomar contato" para o mesmo dia.
- **RN-45** Depois de 2 voltas automáticas, só retorna manualmente.
- **RN-46** Proposta de pedido na Gaveta não pode ser aprovada.
