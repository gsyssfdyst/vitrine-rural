# 3 · Desenvolvimento, operação e replicação

## Operar com a equipe

1. Abra o [painel](https://vitrine-rural.jvs-rocha.chatgpt.site/painel) e informe o login e a senha do administrador. A sessão dura até oito horas. Use **Sair** ao terminar, especialmente em aparelhos compartilhados.
2. Para substituir o exemplo, selecione **Principal**. Use **Limpar produtos** para começar do zero. Para obter um endereço independente, clique em **Novo catálogo**. O número sugerido vem da vitrine principal.
3. Revise o nome e o WhatsApp brasileiro com DDD. Estes dados serão públicos. Em cada linha, escolha uma ilustração, informe nome, categoria, unidade de venda e preço em reais, por exemplo `8,50`. É possível selecionar uma das 14 ilustrações de frutas, enviar uma foto pelo botão **Adicionar foto** ou usar uma cesta genérica. Consulte o [guia de fotos e unidades](../README.md#fotos-frutas-e-medidas).
4. Marque **Disponível** para aceitar pedidos ou desmarque para mostrar **Esgotado**. **Remover** exclui a linha do formulário. A publicação aceita de 1 a 40 produtos com preço positivo. Para substituir um produto por outro, remova a linha antiga e crie uma nova, preservando a identidade dos itens na cesta.
5. Clique em **Publicar e gerar link**. Abra o catálogo em outro aparelho e confira subtotal, unidade e destinatário do WhatsApp. O link apenas prepara a mensagem. A pessoa ainda precisa enviá-la.
6. Copie o endereço para a bio do Instagram. Baixe o QR em SVG, preserve a margem branca e faça uma prova de impressão no tamanho e no material do rótulo. Teste a leitura em mais de um celular antes de imprimir em quantidade.
7. Para atualizar preços, selecione o mesmo catálogo e publique a edição. O endereço permanece. **Ver link e QR Code** recupera os dados de divulgação. Se duas pessoas editarem juntas e uma já tiver publicado, anote suas alterações, recarregue e confira a edição mais recente.

A publicação é imediata. O formulário não salva rascunhos e o painel não oferece histórico nem exclusão de catálogos inteiros. Para suspender vendas, marque todos os itens como indisponíveis. O link continuará acessível. Se a rede cair durante a gravação, consulte a lista em outra aba antes de repetir a criação.

## Replicar em uma instalação independente

Requisitos de desenvolvimento testados com Node.js 24, npm e Git. O servidor usa Vinext e Cloudflare Workers com banco D1, armazenamento R2 e migrações Drizzle. O cliente público recebe HTML, CSS, JavaScript nativo e SVG, sem executar React.

```sh
git clone https://github.com/gsyssfdyst/vitrine-rural.git
cd vitrine-rural/site
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_happy_vapor.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_sessoes.sql
```

Aplique cada migração uma única vez, na ordem indicada. Em um banco que já tem a tabela de catálogos criada pela migração `0000`, aplique apenas a `0001`.

Para testar em uma cópia nova, crie o arquivo `.dev.vars` dentro de `site/`. Os comandos abaixo usam o login `teste` e a senha `teste-local`, exclusivos do ambiente local. Se o arquivo já existir, preserve as outras configurações e atualize as variáveis manualmente. Não envie mensagens para o número de teste.

```sh
umask 077
HASH=$(printf '%s' 'teste-local' | node scripts/gerar-hash.mjs)
printf 'ADMIN_LOGIN=teste\nADMIN_HASH=%s\nWHATSAPP_PADRAO=5511999999999\n' "$HASH" > .dev.vars
unset HASH
npm run dev -- --port 5218
```

Abra [a loja local](http://127.0.0.1:5218/) e [o painel local](http://127.0.0.1:5218/painel). Entre com os dados de teste para editar a vitrine. O telefone deve conter 55, DDD e número. O padrão alimenta o exemplo inicial. Depois de salvar, a fonte do contato é o catálogo no banco.

### Verificar antes de publicar

Em outro terminal, dentro de `site/`, com o servidor local ativo, rode os comandos abaixo. O teste de integração cria um catálogo no banco de desenvolvimento.

```sh
node --test tests/dominio.test.js
node tests/integracao.mjs
node tests/fotos.mjs
npx --no-install tsc --noEmit
npm run build
```

- Verifique busca por “cafe”, alteração de quantidades, remoção, restauração da cesta e bloqueio de esgotados.
- Revise o texto de saída sem enviar o pedido. Teste o botão de cópia e feche a conversa para voltar à cesta.
- No navegador, desative o cache e simule rede de 400 kbit/s com latência de 400 ms. Registre bytes por recurso e o primeiro conteúdo visível. Desative as imagens e confirme que os preços continuam legíveis.
- Confira se o painel rejeita uma senha incorreta. Entre com os dados de teste, verifique o tratamento de conflitos de edição e use **Sair**. Reabra o painel e confirme que ele exige novo login. Verifique se o QR decodificado corresponde exatamente à URL HTTPS publicada.

### Hospedar outra cópia

1. Crie um projeto independente no Sites com base na pasta `site/`. Substitua o `project_id` em `.openai/hosting.json` pela identidade do **novo** projeto antes de sincronizar. Mantenha os vínculos `DB` para D1 e `BUCKET` para R2, com os recursos da nova instalação. Não reutilize o banco, as credenciais ou o identificador da implantação original.
2. Defina um login e uma senha exclusiva para a conta de administrador. Em `site/`, forneça a senha pela entrada padrão de `node scripts/gerar-hash.mjs` conforme o exemplo abaixo. Configure o login em `ADMIN_LOGIN`, o resultado do gerador em `ADMIN_HASH` e o número autorizado em `WHATSAPP_PADRAO` no ambiente do servidor. Mantenha as credenciais e o hash fora do Git. Para trocar a senha, gere outro hash, atualize `ADMIN_HASH` e publique uma nova versão.
3. Compile o Worker e publique o projeto com os recursos de cliente e as migrações em `drizzle/`. O fluxo de publicação do Sites aplica a migração hospedada. Para mudanças futuras no modelo, edite `db/schema.ts` e execute `npm run db:generate`. Preserve as migrações já aplicadas.
4. Libere a leitura pública da loja e confirme o acesso pelo celular sem sessão iniciada. Teste também a entrada e a saída do painel. Publique os dados reais antes de distribuir o QR. Uma mudança de domínio ou criação de outro catálogo exige novo QR.

No Bash, o comando a seguir pede a senha sem mostrá-la na tela e envia o valor ao gerador. Copie a saída apenas para a configuração privada de `ADMIN_HASH`.

```bash
read -rs -p 'Senha do administrador: ' senha
printf '\n'
printf '%s' "$senha" | node scripts/gerar-hash.mjs
unset senha
```

A hospedagem precisa executar o Worker e fornecer o banco. GitHub Pages, sozinho, não executa as rotas de gestão. O Git guarda código, diagramas e estrutura do banco. Faça cópias de segurança dos registros D1 e dos arquivos R2. As fotos pertencem à instalação onde foram cadastradas e não entram no Git.

## Reabertura offline e domínio próprio

Abra o link de cada catálogo com internet e espere o aviso no rodapé. Desconecte o aparelho e reabra o mesmo endereço no mesmo navegador. Teste a busca, a cesta e a cópia do resumo. Após a reconexão, atualize o catálogo. O painel e a API continuam online e ficam fora do cache. Consulte também o [tutorial de DNS e HTTPS no README](../README.md#como-usar-um-domínio-próprio).

## Onde alterar

| Necessidade | Arquivo na pasta site |
|---|---|
| Modelo, validação, exemplo inicial e persistência | `lib/catalogo.ts`, `db/schema.ts` |
| HTML e identidade visual | `lib/pagina.ts`, `public/estilo.css`, `public/arte/` |
| Busca, quantidades, moeda e WhatsApp | `public/dominio.js`, `public/loja.js` |
| Formulário e edição | `app/painel/route.ts`, `public/painel.js`, `public/painel.css` |
| Fotos, medidas e opções de ilustração | `public/produto.js`, `lib/ilustracoes.ts`, `lib/fotos.ts`, `app/fotos/[id]/route.ts` |
| Cache público e aviso de conexão | `public/sw.js`, `public/offline.js` |
| Autenticação e sessões | `app/api/sessao/route.ts`, `lib/sessao.ts`, `scripts/gerar-hash.mjs` |
| Listagem e gravação de catálogos | `app/api/catalogos/route.ts` |
| QR vetorial com margem de quatro módulos | `app/qr/[id]/route.ts` |

As fontes dos diagramas estão em PlantUML. Para atualizar os SVG, na raiz do repositório execute `java -jar /caminho/plantuml.jar -charset UTF-8 -tsvg docs/*.puml`.
