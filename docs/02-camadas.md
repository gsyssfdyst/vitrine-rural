# 2 · Componentes e camadas

![Dependências entre componentes](camadas.svg)

[Editar o diagrama de componentes](camadas.puml)

| Camada | Responsabilidade e contrato | Caso |
|---|---|---|
| Publicação | O administrador entra com login e senha por HTTPS. A cada edição, o servidor verifica a sessão, valida os dados, grava a revisão no D1 e devolve o identificador público. O painel solicita o SVG do QR ao próprio servidor, que usa a URL pública. | UC1, UC5–6 |
| Apresentação | HTML renderizado no servidor entrega a lista junto com os preços. CSS adapta o layout. O navegador carrega imagens locais sob demanda. O diálogo da cesta permite revisão por teclado ou toque. | UC1–4 |
| Aplicação | Os eventos de busca, filtro e mudança de quantidade atualizam a tela sem pedir novos dados à rede. O controlador restaura a cesta se o armazenamento estiver acessível. | UC2–4 |
| Domínio | Funções puras normalizam busca, reconciliam quantidades com itens disponíveis, calculam linhas e subtotal e produzem o resumo. Dinheiro em centavos inteiros. | UC2–4 |
| Adaptadores | Armazenamento local guarda apenas identificadores e quantidades. A cópia oferece texto selecionável como alternativa. O link externo recebe telefone e mensagem codificada. | UC3–4 |

## Consulta offline (UC7)

O módulo `offline.js` registra `sw.js` no próprio domínio. O service worker salva páginas públicas visitadas e recursos da vitrine. Em cada navegação, tenta obter a edição mais recente e usa a cópia local se a rede falhar, retornar erro do servidor ou demorar mais de cinco segundos. A equipe deve atualizar a versão do cache ao alterar os arquivos. A cópia não inclui o painel, as credenciais, a API ou os registros de sessão.

## Cadastro de produtos (UC8)

O painel reúne a quantidade e a medida na unidade comercial que aparece no pedido, por exemplo `500 g`. O modo personalizado preserva textos como `Pacote de 250 g`. As categorias aceitam sugestões e digitação livre. Uma descrição curta participa da busca. O navegador reduz a foto antes da publicação. A API autenticada guarda os arquivos no R2 e grava no D1 apenas o identificador de cada foto junto aos dados do produto. A vitrine baixa a imagem por uma rota pública própria. A ilustração permanece disponível como alternativa.

## Modelo de dados

![Classes e multiplicidades](classes.svg)

[Editar o diagrama de classes](classes.puml)

O catálogo representa uma edição de um único grupo. Cada produto tem identificador estável, categoria, nome, unidade comercial, valor em centavos, imagem e disponibilidade. Uma linha representa de 1 a 99 unidades de venda. Zero exclui a linha. A restauração descarta referências ausentes e indisponíveis e usa os preços da edição carregada.

## Decisões e limites

- **Rede rural.** Meta inicial de até 50 KiB de HTML, CSS e JavaScript somados sem compressão e 200 KiB para o exemplo completo, incluindo ilustrações. Sem fontes remotas, API de consulta ou dependência de JavaScript para ler preços. Simular 400 kbit/s e 400 ms de latência. O tempo observado é uma referência de laboratório.
- **Privacidade.** A loja dispensa cadastro de consumidores. O número da associação é público quando configurado. O visitante controla a saída para o WhatsApp. Não há transmissão automática da cesta.
- **Manutenção.** O servidor entrega HTML com os preços atuais. O código é versionado no Git e os dados ficam separados no banco. Cada gravação confere a revisão anterior para evitar conflitos. Uma aba já aberta pode exibir uma edição anterior.
- **Falhas.** Uma configuração inválida interrompe a geração. Um número ausente impede a publicação. Se o armazenamento falhar, a cesta continua em memória. Se o aplicativo externo não abrir, o visitante pode copiar a mensagem.

## Contratos do painel

A página inicial exibe um exemplo até a publicação da vitrine principal. A equipe pode criar outras em `/c/{id}`. A rota `/painel` oferece a interface de gestão. A versão inicial usa ilustrações locais selecionáveis para limitar o consumo de dados.

O painel tem uma conta de administrador para todos os catálogos. O ambiente do servidor fornece o login em `ADMIN_LOGIN` e o hash da senha em `ADMIN_HASH`. A vitrine, a bio e os códigos QR continuam públicos e independem da autenticação.

| Operação | Comportamento |
|---|---|
| `POST /api/sessao` | O servidor valida o login e a senha e limita as tentativas. Se os dados estiverem corretos, registra no D1 uma sessão válida por até oito horas. |
| `GET /api/catalogos` e `POST /api/catalogos` | O servidor exige uma sessão válida para listar ou salvar os catálogos da equipe. |
| `DELETE /api/sessao` | O botão **Sair** revoga a sessão atual no servidor. |
