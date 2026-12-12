# Vitrine Rural

Vitrine leve para grupos de agricultura familiar. A equipe cadastra os produtos e o número do WhatsApp. O cliente encontra os itens, monta a cesta e revisa a mensagem antes de enviá-la. A conversa, a entrega e o pagamento são combinados diretamente com o produtor. A plataforma não registra vendas, acompanha pagamentos ou baixa estoque.

[Ver vitrine](https://vitrine-rural.jvs-rocha.chatgpt.site/) · [Abrir painel](https://vitrine-rural.jvs-rocha.chatgpt.site/painel) · [Baixar o código em ZIP](https://github.com/gsyssfdyst/vitrine-rural/archive/refs/heads/main.zip) · [Usar domínio próprio](#como-usar-um-domínio-próprio)

![Paisagem rural da página inicial](site/public/campo.svg)

## Como usar a vitrine

### Para o produtor ou a equipe da universidade

Para administrar uma instalação existente, basta usar o navegador. O download do código é útil para criar outra instalação ou desenvolver melhorias.

1. Entre em **Painel da equipe** com o login e a senha do administrador. Na instalação de outra instituição, abra o caminho `/painel` do endereço dessa instituição.
2. Escolha **Principal** para editar a vitrine do endereço inicial. Se o exemplo ainda estiver ativo, use **Limpar produtos** para substituir os itens fictícios. **Novo catálogo** cria um link separado para outro grupo.
3. Preencha o nome e o WhatsApp com DDD. Confira a autorização para publicar o número. Cada catálogo usa um único destinatário.
4. Clique em **Adicionar produto**. Escolha uma ilustração ou envie uma foto, informe nome, categoria, quantidade, unidade e preço. Se quiser, acrescente uma descrição. Exemplo de cadastro com unidade personalizada:

   | Produto | Categoria | Unidade | Preço (R$) |
   |---|---|---|---|
   | Farinha de mandioca | Mercearia | Pacote de 1 kg | 8,50 |

5. Use **Disponível** para decidir se um item pode entrar na cesta. Quando a opção estiver desmarcada, o cartão exibirá **Esgotado**. Cadastre de 1 a 40 produtos.
6. Clique em **Publicar e gerar link** e abra o resultado em outro celular. Confira as quantidades e o destinatário no WhatsApp antes de divulgar. Copie o link para a bio do Instagram e baixe o QR em SVG para os rótulos.
7. Para atualizar os preços ou trocar o contato, edite o mesmo catálogo e publique outra vez. O endereço e o QR continuam válidos. Use **Ver link e QR Code** para recuperá-los. Encerre a sessão com **Sair**.

### Fotos, frutas e medidas

- **Ilustração.** Há 14 frutas disponíveis. Ao selecionar uma fruta em uma linha nova, o painel sugere o nome e a categoria Frutas. Os dois campos são editáveis. Se o produto não estiver na lista, use a cesta genérica ou uma foto.
- **Foto.** Clique em **Adicionar foto** e selecione um JPG, PNG ou WebP de até 15 MB. A prévia mostra o enquadramento central. O navegador reduz a imagem para até 720 pixels no lado maior e 48 KiB antes de publicar. Use uma foto autorizada, pois ela ficará pública. Para voltar à ilustração, clique em **Remover foto** e publique de novo. A troca ou remoção pode demorar a aparecer em cópias offline.
- **Categoria.** Escolha uma sugestão ou digite uma nova categoria. Ela se torna um filtro na vitrine. Mantenha a mesma grafia para produtos do mesmo grupo.
- **Quantidade e unidade de venda.** Para vender manga em porções de 500 g, informe `500`, escolha `g` e defina o preço da porção. Duas porções de R$ 4,50 somam R$ 9,00. Use `kg`, `g`, `mg`, `L`, `mL`, uma unidade de contagem ou **Personalizada** para escrever, por exemplo, `Pacote de 250 g`.
- **Descrição.** Use até 240 caracteres. O texto fica visível no cartão e pode ser encontrado pela busca.

### Para o cliente

Leia o QR ou abra o link da bio. Use a busca ou uma categoria e toque em **+** para escolher produtos. Em **Minha cesta**, ajuste quantidades e confira o subtotal. **Pedir pelo WhatsApp** abre a conversa com o texto pronto. O envio depende da confirmação no WhatsApp. A vitrine de exemplo identifica os pedidos como simulação.

### Como consultar sem internet

1. Com internet, abra o catálogo desejado em um navegador comum, como o Chrome, e espere o rodapé mostrar **Catálogo disponível offline neste navegador**. Salve a página nos favoritos. Cada catálogo precisa ser aberto pelo menos uma vez.
2. Desligue os dados móveis e o Wi-Fi, feche a aba e reabra o favorito no mesmo aparelho e navegador. Consulte a cópia salva, procure produtos e monte a cesta. **Copiar pedido** permite guardar o resumo.
3. Quando o sinal voltar, toque em **Atualizar catálogo** e confira preços e disponibilidade. Reveja a cesta antes de abrir o WhatsApp. A reconexão não envia mensagens automaticamente.

As fotos já carregadas podem ser exibidas offline. Se uma foto não estiver salva, a vitrine usa a ilustração do produto. A consulta offline depende do armazenamento permitido pelo navegador. Limpar os dados do site, trocar de domínio, usar uma janela privada ou abrir links no navegador interno de outro aplicativo pode deixar a cópia indisponível. Se necessário, abra o link no navegador principal. A edição, a publicação, o download de um novo QR e a comunicação pelo WhatsApp precisam de conexão.

## Como baixar e testar uma cópia

Você precisará do [Node.js 24 com npm](https://nodejs.org/pt/download) e de um terminal. Escolha uma das duas formas de obter os arquivos. Os comandos de instalação abaixo foram testados em macOS com um shell compatível com Bash. No Windows, use WSL com Node instalado nele.

**Opção 1 · ZIP.** Clique em [Baixar o código](https://github.com/gsyssfdyst/vitrine-rural/archive/refs/heads/main.zip), extraia o arquivo e abra o terminal na pasta `vitrine-rural-main/site`. No GitHub, o mesmo download está em **Code → Download ZIP**.

**Opção 2 · Git.** Com o [Git](https://git-scm.com/downloads) instalado, execute:

```sh
git clone https://github.com/gsyssfdyst/vitrine-rural.git
cd vitrine-rural/site
```

Nos dois casos, confirme que a pasta atual contém `package.json`. A cópia inclui o código e as ilustrações. O banco, as fotos enviadas e as credenciais da instalação original ficam separados.

### 1. Instalar e preparar o banco local

```sh
node --version
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_happy_vapor.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_sessoes.sql
```

Execute cada migração uma única vez por banco. A primeira cria os catálogos. A segunda cria as sessões de acesso e o controle de tentativas. O banco e o armazenamento de fotos R2 são simulados localmente em `.wrangler/state`.

### 2. Criar o acesso de desenvolvimento

Em uma instalação nova, use os dados fictícios abaixo somente para testes locais. Se já existe um arquivo `.dev.vars`, edite as variáveis nele e preserve as outras configurações.

```sh
umask 077
HASH=$(printf '%s' 'teste-local' | node scripts/gerar-hash.mjs)
printf 'ADMIN_LOGIN=teste\nADMIN_HASH=%s\nWHATSAPP_PADRAO=5511999999999\n' "$HASH" > .dev.vars
unset HASH
```

### 3. Iniciar a aplicação

```sh
npm run dev -- --port 5218
```

Abra [a vitrine local](http://127.0.0.1:5218/) e [o painel local](http://127.0.0.1:5218/painel). Use o login `teste` e a senha `teste-local`. Substitua o número fictício antes de testar o WhatsApp. Para parar, pressione **Ctrl+C**. Para voltar a usar, repita apenas o comando de inicialização na pasta `site/`.

O endereço `127.0.0.1` funciona apenas no próprio dispositivo. O QR gerado nesse ambiente serve para testes locais. Publique a cópia em HTTPS antes de divulgar um QR para o público.

### 4. Publicar uma instalação independente

Para usar o Sites, siga o [passo a passo de publicação](docs/03-replicacao.md#hospedar-outra-cópia). Crie um projeto separado, com banco D1 próprio, armazenamento R2 para fotos e o identificador do novo projeto em `site/.openai/hosting.json`. Para publicar diretamente em Cloudflare Workers, siga a opção B abaixo. O painel depende de um servidor e de banco D1, por isso publicar apenas arquivos estáticos no GitHub Pages não é suficiente.

Defina `ADMIN_LOGIN` e `ADMIN_HASH` com credenciais exclusivas da nova instalação. Para produzir o hash sem colocar a senha no histórico do terminal, abra Bash dentro de `site/` e execute:

```bash
read -rs -p 'Senha do administrador: ' senha
printf '\n'
printf '%s' "$senha" | node scripts/gerar-hash.mjs
unset senha
```

Guarde o valor gerado na configuração protegida do servidor. Em `WHATSAPP_PADRAO`, use 55, DDD e número, somente dígitos. A configuração fornece o contato inicial. Após a publicação do catálogo, altere o número pelo painel. Não envie credenciais, hashes nem arquivos de ambiente ao GitHub.

## Como usar um domínio próprio

Prefira um endereço livre, por exemplo `feira.example.org`, para preservar o site institucional e o e-mail da universidade. Confirme com a equipe de TI quem administra o DNS. Escolha uma das duas opções de hospedagem abaixo.

### A. Manter a vitrine no Sites

1. Na conversa com acesso ao projeto publicado, solicite ao Sites que vincule o endereço escolhido à sua vitrine. Informe apenas o nome, sem `https://` ou caminho. Peça os registros DNS de encaminhamento e validação.
2. No provedor de DNS, use os valores **exatos** fornecidos pelo Sites para esse projeto.

   | Endereço escolhido | Nome no DNS | Tipo | Destino |
   |---|---|---|---|
   | Subdomínio `feira.example.org` | `feira` | CNAME | Destino indicado pelo Sites |
   | Domínio raiz `example.org` | `@` ou campo vazio, conforme o provedor | A | Um registro para cada IPv4 indicado pelo Sites |

3. Adicione também os registros de validação solicitados. Confira se o provedor já acrescenta o domínio ao nome. Se houver conflito com um registro existente, escolha outro subdomínio ou consulte a equipe de TI antes de fazer alterações.
4. Solicite ao Sites uma nova verificação do DNS e do certificado. Aguarde a ativação do endereço e do HTTPS. A associação ao mesmo projeto preserva o banco e as configurações da vitrine.

### B. Publicar uma cópia independente no Cloudflare Workers

Essa opção cria uma instalação nova. O repositório contém o código e a estrutura do banco. Os catálogos da instalação original continuam no banco original.

1. Em `site/`, após instalar as dependências, execute `npx wrangler login`. Confira a conta com `npx wrangler whoami`. Crie um [banco D1](https://developers.cloudflare.com/d1/get-started/) com `npx wrangler d1 create feira-dados` e anote o identificador `database_id`. Se o assistente oferecer alterar a configuração do projeto, dispense essa alteração. Para as fotos, crie um [bucket R2](https://developers.cloudflare.com/r2/api/workers/workers-api-usage/) com `npx wrangler r2 bucket create feira-fotos`. Mantenha o bucket privado. A aplicação entrega as fotos em `/fotos/{id}`.
2. Compile e gere uma configuração de produção separada. No Bash ou Zsh, substitua o identificador e os nomes abaixo pelos da sua instalação. Escolha um nome de Worker ainda livre na conta.

   ```sh
   npm run build
   export VITRINE_WORKER='feira-modelo'
   export VITRINE_DB='feira-dados'
   export VITRINE_FOTOS='feira-fotos'
   export VITRINE_D1='COLE-O-UUID-DO-D1'
   node -e '
   const fs = require("node:fs")
   const cfg = require("./dist/server/wrangler.json")
   const { VITRINE_WORKER, VITRINE_DB, VITRINE_D1 } = process.env
   if (!/^[0-9a-f-]{36}$/i.test(VITRINE_D1 || "")) throw Error("Confira o UUID do D1")
   cfg.name = cfg.topLevelName = VITRINE_WORKER
   cfg.r2_buckets = [{binding: "BUCKET", bucket_name: process.env.VITRINE_FOTOS}]
   cfg.d1_databases = [{
     binding: "DB", database_name: VITRINE_DB,
     database_id: VITRINE_D1, migrations_dir: "../../drizzle"
   }]
   fs.writeFileSync("dist/server/producao.json", JSON.stringify(cfg, null, 2))
   '
   npx wrangler deploy --dry-run --config dist/server/producao.json
   ```

3. Fora da pasta do Git, crie um arquivo privado `$HOME/.vitrine-producao.env` com uma variável por linha, no formato `NOME=valor`. Defina `ADMIN_LOGIN`, `ADMIN_HASH` e `WHATSAPP_PADRAO`. Gere o hash de uma senha exclusiva conforme o [guia de replicação](docs/03-replicacao.md#hospedar-outra-cópia). Use o WhatsApp autorizado com 55 e DDD, só dígitos.
4. Verifique o banco de destino antes de aplicar as [migrações D1](https://developers.cloudflare.com/d1/reference/migrations/). Os comandos abaixo alteram a conta remota e [publicam o Worker com os segredos](https://developers.cloudflare.com/workers/wrangler/commands/workers/).

   ```sh
   npx wrangler d1 migrations apply DB --remote --config dist/server/producao.json
   npx wrangler deploy --config dist/server/producao.json --secrets-file "$HOME/.vitrine-producao.env"
   ```

   Nas atualizações, repita a compilação, a geração de `producao.json`, as migrações pendentes e a publicação. Reutilize os nomes do Worker e do bucket e o UUID do banco dessa instalação.
5. Com a zona DNS ativa na Cloudflare, vá a **Workers & Pages**, selecione o Worker e abra **Settings → Domains & Routes → Add → Custom Domain**. Informe um endereço livre na zona e confirme. A Cloudflare cria o registro DNS e emite o certificado. Consulte a [documentação oficial sobre domínios próprios](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).

### Verificar antes de imprimir os rótulos

Abra a vitrine pelo novo endereço HTTPS em uma janela anônima. Verifique a loja sem login, entre em `/painel` e confira os dados do catálogo. Abra o catálogo **pelo domínio novo**, use **Compartilhar** e baixe o novo QR. Leia o código em outro celular e confirme o domínio, o catálogo e o WhatsApp. Atualize também a bio do Instagram. Os códigos já impressos continuam apontando para o endereço anterior, que precisa permanecer acessível enquanto esses rótulos circularem.

## Desenvolvimento em três etapas

| Etapa | Entrega |
|---|---|
| 1 · [Visão geral em UML](docs/01-visao.md) | Atores, casos de uso, sequência do pedido e critérios de validação. |
| 2 · [Arquitetura em camadas](docs/02-camadas.md) | Componentes, modelo de classes, responsabilidades e decisões para redes lentas. |
| 3 · [Código](site/) e [guia de replicação](docs/03-replicacao.md) | Instalação, gestão dos dados, testes, implantação e manutenção. |

## Verificação da primeira implantação

Em 12/12/2026, a demonstração com oito produtos foi testada em Chrome com janela de 375 × 812, cache frio, download simulado de 400 kbit/s e latência de 400 ms. Em uma execução na URL pública, o primeiro conteúdo visível apareceu em 1,41 s. A soma dos tamanhos descomprimidos dos recursos únicos foi de cerca de 56 KiB, incluindo ilustrações. O HTML, o CSS e os dois módulos da loja somaram cerca de 24 KiB. São medições de laboratório. O desempenho em campo varia com a rede, o aparelho e a quantidade de produtos.

Foram verificados o destino do QR público, o texto da simulação de pedido sem envio e o controle de acesso da API. Os testes de criação e atualização usaram banco local. Uma cópia limpa do repositório passou por instalação, compilação, migração local e cinco testes de domínio.

## Licença

[MIT](LICENSE) para o código original e as ilustrações deste modelo. Os componentes de terceiros conservam suas respectivas licenças. A licença do código não autoriza o uso de contatos ou nomes de grupos em outra implantação.
