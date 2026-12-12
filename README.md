# Vitrine Rural

Catálogo público para grupos de agricultura familiar. O visitante abre a vitrine pelo QR do rótulo ou pela bio do Instagram, escolhe produtos e revisa o pedido antes de abrir o WhatsApp. A equipe mantém os catálogos no painel sem precisar alterar o código a cada safra.

[Ver vitrine](https://vitrine-rural.jvs-rocha.chatgpt.site/) · [Painel da equipe](https://vitrine-rural.jvs-rocha.chatgpt.site/painel) · [QR da vitrine principal](https://vitrine-rural.jvs-rocha.chatgpt.site/qr/principal)

![Ilustração da paisagem da Vitrine Rural](site/public/campo.svg)

## Desenvolvimento em três etapas

| Etapa | Entrega |
|---|---|
| 1 · [Visão geral em UML](docs/01-visao.md) | Atores, casos de uso, sequência do pedido e critérios de validação. |
| 2 · [Arquitetura em camadas](docs/02-camadas.md) | Componentes, modelo de classes, responsabilidades e decisões para redes lentas. |
| 3 · [Código](site/) e [guia de replicação](docs/03-replicacao.md) | Instalação, gestão dos dados, testes, implantação e manutenção. |

## Para começar

**Equipe de campo.** Acesse o painel com o login e a senha do administrador. A sessão dura até oito horas. Use **Sair** ao terminar. Edite a vitrine principal para conservar a URL impressa ou use **Novo catálogo** para um link independente. Revise o WhatsApp, substitua os itens fictícios e publique. O QR é gerado pelo servidor da própria vitrine e pode ser baixado em SVG.

**Equipe de desenvolvimento.** Siga o [guia de instalação e testes](docs/03-replicacao.md). O servidor renderiza os preços em HTML. A busca e a cesta usam JavaScript nativo. Os dados ficam em D1. Configure o login e o hash da senha no ambiente do servidor. Mantenha as credenciais fora do Git.

**Limites.** A primeira abertura exige internet. Com a página já carregada, a pessoa pode ajustar a cesta e copiar o resumo sem consultar o servidor. A disponibilidade é informada manualmente. O envio, a confirmação de estoque, o frete e o pagamento ficam a cargo das pessoas na conversa. O sistema não registra vendas.

## Verificação da primeira implantação

Em 12/12/2026, a demonstração com oito produtos foi testada em Chrome com janela de 375 × 812, cache frio, download simulado de 400 kbit/s e latência de 400 ms. Em uma execução na URL pública, o primeiro conteúdo visível apareceu em 1,41 s. A soma dos tamanhos descomprimidos dos recursos únicos foi de cerca de 56 KiB, incluindo ilustrações. O HTML, o CSS e os dois módulos da loja somaram cerca de 24 KiB. São medições de laboratório. O desempenho em campo varia com a rede, o aparelho e a quantidade de produtos.

Foram verificados o destino do QR público, o texto da simulação de pedido sem envio e o controle de acesso da API. Os testes de criação e atualização usaram banco local. Uma cópia limpa do repositório passou por instalação, compilação, migração local e cinco testes de domínio.

## Licença

[MIT](LICENSE) para o código original e as ilustrações deste modelo. Os componentes de terceiros conservam suas respectivas licenças. A licença do código não autoriza o uso de contatos ou nomes de grupos em outra implantação.
