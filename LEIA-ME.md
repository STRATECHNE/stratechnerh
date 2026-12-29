# Stratéchne RH

Sistema separado do antigo AgroVelyx, com banco e arquivos próprios. Não usa nem altera nada do AgroVelyx que está no ar.

## Como colocar no ar
1. Crie o repositório **privado** no GitHub e envie o conteúdo desta pasta (`public`, `src`, `package.json`, `wrangler.jsonc`).
2. Na Cloudflare, confira se o **R2** está ativado na conta. Sem ele a publicação falha.
3. **Workers & Pages › Create › importar o repositório**. Use o nome `stratechne-rh` e o comando de deploy `npx wrangler deploy`. O banco (D1) e a pasta de arquivos (R2) são criados sozinhos.
4. No Worker, em **Settings › Variables and Secrets**, crie um **Secret** chamado `SETUP_KEY` com uma senha inventada por você.
5. Abra `https://ENDEREÇO-DO-WORKER/instalar`, digite essa chave e crie a empresa e o seu usuário master.
6. Depois de entrar, apague o `SETUP_KEY`. O endereço próprio (ex.: rh.stratechne.com.br) se liga em **Settings › Domains & Routes**.

Não é preciso rodar SQL. A estrutura do banco está em `src/schema.js`.

## Trazer dados do sistema antigo
No RH antigo: **Backups › Backup total do RH**. Aqui: **Backups › Carregar backup de RH**.
O backup do sistema antigo não inclui os anexos na restauração, nem ajustes, fechamentos e relógios de ponto, envios à contabilidade, admissões e desligamentos. Os backups feitos neste sistema já incluem esses registros.
O coletor do relógio de ponto precisa ser baixado de novo em **Conexão com o sistema de ponto**, porque o endereço e a chave mudam.
