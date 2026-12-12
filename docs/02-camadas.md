# 2 · Componentes e camadas

![Dependências entre componentes](camadas.svg)

[Editar o diagrama de componentes](camadas.puml)

| Camada | Responsabilidade e contrato | Caso |
|---|---|---|
| Publicação | O painel envia dados e chave por HTTPS. O servidor valida, persiste no D1 e devolve o identificador público. O painel solicita o SVG do QR ao próprio servidor, que usa a URL pública. | UC1, UC5–6 |
| Apresentação | HTML renderizado no servidor entrega a lista junto com os preços. CSS adapta o layout. O navegador carrega imagens locais sob demanda. O diálogo da cesta permite revisão por teclado ou toque. | UC1–4 |
| Aplicação | Os eventos de busca, filtro e mudança de quantidade atualizam a tela sem pedir novos dados à rede. O controlador restaura a cesta se o armazenamento estiver acessível. | UC2–4 |
| Domínio | Funções puras normalizam busca, reconciliam quantidades com itens disponíveis, calculam linhas e subtotal e produzem o resumo. Dinheiro em centavos inteiros. | UC2–4 |
| Adaptadores | Armazenamento local guarda apenas identificadores e quantidades. A cópia oferece texto selecionável como alternativa. O link externo recebe telefone e mensagem codificada. | UC3–4 |

## Modelo de dados

![Classes e multiplicidades](classes.svg)

[Editar o diagrama de classes](classes.puml)

O catálogo representa uma edição de um único grupo. Cada produto tem identificador estável, categoria, nome, unidade comercial, valor em centavos, imagem e disponibilidade. Uma linha representa de 1 a 99 unidades de venda. Zero exclui a linha. A restauração descarta referências ausentes e indisponíveis e usa os preços da edição carregada.

## Decisões e limites

- **Rede rural.** Meta inicial de até 50 KiB de HTML, CSS e JavaScript somados sem compressão e 200 KiB para o exemplo completo, incluindo ilustrações. Sem fontes remotas, API de consulta ou dependência de JavaScript para ler preços. Simular 400 kbit/s e 400 ms de latência. O tempo observado é uma referência de laboratório.
- **Privacidade.** Sem formulário de dados pessoais. O número da associação é público quando configurado. O visitante controla a saída para o WhatsApp. Não há transmissão automática da cesta.
- **Manutenção.** O servidor entrega HTML com os preços atuais. O código é versionado no Git e os dados ficam separados no banco. Cada gravação confere a revisão anterior para evitar conflitos. Uma aba já aberta pode exibir uma edição anterior.
- **Falhas.** Uma configuração inválida interrompe a geração. Um número ausente impede a publicação. Se o armazenamento falhar, a cesta continua em memória. Se o aplicativo externo não abrir, o visitante pode copiar a mensagem.

## Contratos do painel

A página inicial exibe um exemplo até a publicação da vitrine principal. A equipe pode criar outras em `/c/{id}`. A rota `/painel` oferece a interface de gestão. A API `/api/catalogos` exige chave da equipe no cabeçalho para listar e salvar. A chave fica fora do Git, do QR e da URL. Quem a possui pode editar todos os catálogos. A versão inicial usa ilustrações locais selecionáveis para limitar o consumo de dados.
