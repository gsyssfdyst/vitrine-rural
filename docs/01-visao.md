# 1 · Visão geral em UML

Cada grupo de produtores divulga o mesmo endereço público em rótulos e na bio do Instagram. Uma pessoa abre o catálogo no celular, compara unidades, monta uma cesta e solicita a confirmação pelo WhatsApp. A equipe universitária entrega o modelo e ensina o grupo a atualizá-lo.

## Casos de uso

![Atores e limites da vitrine](casos.svg)

[Editar em PlantUML](casos.puml)

| Caso | Resultado observável |
|---|---|
| UC1 · Acessar | QR e bio chegam à mesma vitrine, sem cadastro. |
| UC2 · Consultar | Nome, unidade, preço e disponibilidade são legíveis mesmo sem imagens. Busca tolera acentos. |
| UC3 · Montar | Somente itens disponíveis entram na cesta. Alterar ou remover atualiza a soma em centavos. |
| UC4 · Revisar e pedir | O visitante confere linhas e subtotal antes de abrir a conversa. O envio é uma decisão separada no WhatsApp. |
| UC5 · Publicar | O administrador entra com login e senha para criar catálogos, publicar e obter um link e QR por catálogo. Edições conservam o endereço. A atualização de preço dispensa reimpressão. |

## UC8 · Apresentar produtos

Ao editar um item, a equipe escolhe uma ilustração ou envia uma foto. Define categoria, quantidade, medida e preço da porção. Uma descrição opcional permite informar a variedade, a maturação ou a apresentação. O consumidor pode localizar o produto pela descrição e conferir a unidade de venda na cesta. A equipe pode trocar a foto ou voltar à ilustração, mantendo o mesmo endereço do catálogo.

## Reabrir sem conexão

**UC7 · Consultar offline.** Depois de salvar a vitrine no navegador, o visitante pode reabrir o mesmo endereço sem sinal e montar a cesta. A cópia avisa sobre possíveis mudanças de preço. Depois de restabelecer a conexão, o visitante atualiza o catálogo e revê o resumo antes de continuar no WhatsApp. Nenhum pedido é enviado automaticamente.

## Sequência do pedido

![Fluxo de consulta e pedido com alternativas](sequencia.svg)

[Editar em PlantUML](sequencia.puml)

Em cada catálogo, um único grupo recebe a cesta inteira. Não há cadastro de clientes, pagamento, reserva, cálculo de frete ou baixa automática de estoque. O grupo confirma condições na conversa. Se a rede cair depois de abrir a página, o visitante ainda pode revisar e copiar o texto. A primeira abertura e a comunicação com o grupo precisam de conexão. A vitrine não comprova que a mensagem chegou.

## Validação com a comunidade

- **Visitante** lê o QR em um rótulo de teste, encontra um produto, escolhe duas unidades e retira uma. Compara o preço do cartão com o resumo.
- **Grupo produtor** revisa contato, unidades, disponibilidade e texto em um aparelho real antes de divulgar. O painel exige um número. Na vitrine de exemplo o resumo identifica a simulação.
- **Equipe universitária** mede a carga em rede limitada, testa uma edição com produto esgotado e repete a publicação a partir de uma cópia limpa.

**UC6 · Gerenciar catálogos.** O painel lista os catálogos da equipe, permite cadastrar, editar e retirar itens, associar um contato e gerar links e códigos QR. Uma única conta de administrador tem acesso a todos os catálogos. A sessão expira em até oito horas e pode ser encerrada antes com **Sair**. Se outra pessoa publicou uma mudança antes, o painel deve avisar e evitar sobrescrita.
