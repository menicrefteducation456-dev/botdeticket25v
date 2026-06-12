# 🎫 Discord Ticket Bot

Bot de Discord com sistema de tickets moderno, painel administrativo e transcrições automáticas.

---

## 📋 Sumário

1. [Requisitos](#requisitos)
2. [Configuração do Bot no Discord Developer Portal](#configuração-do-bot)
3. [Configuração do MongoDB Atlas](#configuração-do-mongodb)
4. [Configurando o config.js](#configurando-o-configjs)
5. [Testando Localmente](#testando-localmente)
6. [Publicando no GitHub](#publicando-no-github)
7. [Hospedando na Railway](#hospedando-na-railway)
8. [Primeiros Passos no Discord](#primeiros-passos-no-discord)
9. [Comandos e Funcionalidades](#comandos-e-funcionalidades)

---

## Requisitos

- [Node.js 18+](https://nodejs.org/)
- [Git](https://git-scm.com/)
- [Conta no Discord](https://discord.com/)
- [Conta no MongoDB Atlas](https://www.mongodb.com/atlas) (grátis)
- [Conta na Railway](https://railway.app/) (grátis para começar)
- [Conta no GitHub](https://github.com/)

---

## Configuração do Bot

### 1. Criar a aplicação no Discord Developer Portal

1. Acesse [discord.com/developers/applications](https://discord.com/developers/applications)
2. Clique em **New Application**
3. Dê um nome ao bot e clique em **Create**
4. Na barra lateral, clique em **Bot**
5. Clique em **Reset Token** → copie o token (guarde-o, você precisará depois)
6. Ative as seguintes **Privileged Gateway Intents**:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
7. Clique em **Save Changes**

### 2. Convidar o bot para o servidor

1. Na barra lateral, clique em **OAuth2 → URL Generator**
2. Em **Scopes**, marque: `bot` e `applications.commands`
3. Em **Bot Permissions**, marque:
   - ✅ Administrator (ou individualmente: Manage Channels, Manage Messages, View Channels, Send Messages, Attach Files, Read Message History, Manage Roles)
4. Copie o link gerado e acesse-o no navegador para convidar o bot

### 3. Obter o Client ID

1. No Developer Portal, clique em **General Information**
2. Copie o **Application ID** — esse é o seu `clientId`

---

## Configuração do MongoDB

1. Acesse [mongodb.com/atlas](https://www.mongodb.com/atlas) e crie uma conta gratuita
2. Crie um **Cluster** (o tier M0 é gratuito)
3. Em **Database Access**, crie um usuário com senha
4. Em **Network Access**, adicione `0.0.0.0/0` para permitir acesso de qualquer IP
5. Clique em **Connect → Connect your application**
6. Copie a URI de conexão (parecida com `mongodb+srv://usuario:senha@cluster.mongodb.net/tickets`)
7. Substitua `<password>` pela senha do usuário que você criou

---

## Configurando o config.js

Abra o arquivo `config.js` e preencha:

```js
module.exports = {
  token: "SEU_TOKEN_DO_BOT_AQUI",      // Token do Discord Developer Portal
  clientId: "SEU_CLIENT_ID_AQUI",      // Application ID do Developer Portal
  mongoURI: "SUA_URI_DO_MONGODB_AQUI", // URI de conexão do MongoDB Atlas
  // ... resto das configurações (pode deixar como está)
};
```

> ⚠️ **NUNCA compartilhe seu token publicamente.** Se você for colocar no GitHub público, use variáveis de ambiente (explicado na seção Railway).

---

## Testando Localmente

```bash
# Instalar dependências
npm install

# Iniciar o bot
npm start
```

Se tudo estiver correto, você verá no terminal:
```
🔌 Conectando ao MongoDB...
✅ MongoDB conectado!
✅ Comando carregado: /painel
🔄 Registrando slash commands globalmente...
✅ 1 slash command(s) registrado(s)!
✅ Bot online como NomeDoBot#0000
```

> ⚠️ Após registrar slash commands, pode demorar até **1 hora** para aparecerem no Discord (geralmente é bem mais rápido).

---

## Publicando no GitHub

### 1. Criar um repositório

1. Acesse [github.com](https://github.com) e faça login
2. Clique em **New repository**
3. Dê um nome (ex: `discord-ticket-bot`)
4. Deixe como **Private** (recomendado, para não expor seu token)
5. Clique em **Create repository**

### 2. Fazer o upload dos arquivos

> Se ainda não tem o Git instalado: [git-scm.com](https://git-scm.com/downloads)

```bash
# Dentro da pasta discord-bot, execute:
git init
git add .
git commit -m "feat: discord ticket bot v1.0"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/discord-ticket-bot.git
git push -u origin main
```

### 3. Usando variáveis de ambiente no GitHub (opcional)

Se o repositório for público, **não coloque o token no config.js**. Em vez disso, use:

```js
// config.js — versão com variáveis de ambiente
module.exports = {
  token: process.env.TOKEN || "SEU_TOKEN_AQUI",
  clientId: process.env.CLIENT_ID || "SEU_CLIENT_ID_AQUI",
  mongoURI: process.env.MONGO_URI || "SUA_URI_AQUI",
};
```

---

## Hospedando na Railway

### 1. Criar conta e conectar ao GitHub

1. Acesse [railway.app](https://railway.app) e clique em **Login with GitHub**
2. Autorize o Railway a acessar sua conta do GitHub

### 2. Criar um novo projeto

1. Clique em **New Project**
2. Selecione **Deploy from GitHub repo**
3. Escolha o repositório do bot (`discord-ticket-bot`)
4. Railway irá detectar o projeto automaticamente

### 3. Configurar variáveis de ambiente

1. No painel do projeto, clique no serviço criado
2. Clique na aba **Variables**
3. Adicione as seguintes variáveis:

| Variável     | Valor                          |
|-------------|-------------------------------|
| `TOKEN`     | Seu token do Discord          |
| `CLIENT_ID` | Seu Application ID            |
| `MONGO_URI` | Sua URI do MongoDB Atlas      |

4. Se estiver usando variáveis de ambiente no `config.js`, o bot irá pegar automaticamente

### 4. Configurar o start command (se necessário)

1. Vá em **Settings** do serviço
2. Em **Start Command**, coloque: `node index.js`
3. Clique em **Save**

### 5. Fazer o deploy

1. Railway fará o deploy automaticamente após detectar o repositório
2. Você pode acompanhar os logs clicando na aba **Deployments**
3. Após alguns minutos, você verá `✅ Bot online como NomeDoBot#0000` nos logs

### 6. Redeploy automático

Toda vez que você fizer um `git push` para o GitHub, a Railway irá automaticamente refazer o deploy com as novas alterações.

---

## Primeiros Passos no Discord

Após o bot estar online no servidor:

### 1. Abrir o painel administrativo

Digite no Discord:
```
/painel
```

### 2. Configurar os canais

Clique em **Configurar Logs** e preencha:
- **ID do canal de logs** — onde os eventos serão registrados
- **ID do canal de transcrições** — onde os HTMLs serão enviados (opcional, usa logs se vazio)
- **ID do canal para enviar o painel** — onde os membros verão o painel de tickets

> Para pegar o ID de um canal: clique com botão direito no canal → **Copiar ID de canal**
> (Você precisa ter o **Modo Desenvolvedor** ativado: Configurações → Avançado → Modo Desenvolvedor)

### 3. Configurar cargos

Clique em **Configurar Staff** e preencha:
- **ID do cargo de Staff** — quem pode gerenciar tickets
- **ID do cargo de Administrador** — quem pode usar o `/painel`

> Para pegar o ID de um cargo: Configurações do Servidor → Cargos → clique com botão direito → **Copiar ID**

### 4. Criar categorias

Clique em **Gerenciar Categorias** → **Criar Categoria** e preencha:
- **Emoji** — ex: `🛠️`
- **Nome** — ex: `Suporte Técnico`
- **Descrição** — ex: `Problemas técnicos e bugs`
- **ID da categoria do Discord** — ID da categoria onde os canais de tickets serão criados (opcional)

> Para pegar o ID de uma categoria: clique com botão direito na categoria → **Copiar ID**

### 5. Enviar o painel

Clique em **Enviar Painel** — o bot enviará o painel de tickets no canal configurado!

---

## Comandos e Funcionalidades

### Slash Commands

| Comando   | Descrição                              | Permissão       |
|-----------|----------------------------------------|-----------------|
| `/painel` | Abre o painel administrativo           | Administrador   |

### Painel Administrativo

| Botão               | Função                                          |
|--------------------|-------------------------------------------------|
| 📤 Enviar Painel    | Publica o painel de tickets no canal configurado |
| ✏️ Editar Painel    | Edita título, descrição, cor, imagem e rodapé    |
| 📂 Gerenciar Categorias | Criar, editar e excluir categorias          |
| 👥 Configurar Staff | Define cargos de staff e administrador           |
| 📋 Configurar Logs  | Define canais de logs, transcrições e painel     |

### Botões dentro do Ticket

| Botão        | Função                                    | Quem pode usar      |
|-------------|-------------------------------------------|---------------------|
| 🔒 Fechar   | Fecha o ticket e gera transcrição         | Dono + Staff        |
| ✋ Assumir  | Staff assume a responsabilidade do ticket | Staff               |
| ➕ Adicionar | Adiciona um membro ao ticket              | Staff               |
| ➖ Remover  | Remove um membro do ticket                | Staff               |
| 🔓 Reabrir  | Reabre um ticket fechado                  | Staff               |
| 🗑️ Excluir  | Exclui permanentemente o ticket           | Staff               |

### Logs Automáticos

O bot registra automaticamente no canal de logs:

- 🟢 Ticket aberto
- 🔴 Ticket fechado
- 🟡 Ticket reaberto
- ⚫ Ticket excluído
- 🔵 Ticket assumido
- 🟢 Membro adicionado
- 🔴 Membro removido

### Transcrições

Quando um ticket é fechado, o bot gera automaticamente um arquivo HTML com todo o histórico de mensagens e envia no canal de transcrições configurado.

---

## Estrutura de Arquivos

```
discord-bot/
├── config.js              ← Configuração principal (token, MongoDB, etc.)
├── index.js               ← Ponto de entrada do bot
├── package.json           ← Dependências
├── Procfile               ← Configuração Railway
├── src/
│   ├── commands/
│   │   └── admin/
│   │       └── painel.js  ← Comando /painel
│   ├── events/
│   │   ├── ready.js       ← Evento de inicialização
│   │   └── interactionCreate.js ← Handler principal de interações
│   ├── handlers/
│   │   ├── commandHandler.js ← Carrega e registra slash commands
│   │   └── eventHandler.js  ← Carrega eventos
│   ├── models/
│   │   ├── GuildConfig.js ← Configurações do servidor
│   │   ├── Category.js    ← Categorias de tickets
│   │   └── Ticket.js      ← Tickets
│   ├── utils/
│   │   ├── logger.js      ← Sistema de logs
│   │   ├── transcript.js  ← Gerador de transcrições HTML
│   │   └── ticketUtils.js ← Funções auxiliares de tickets
│   └── interactions/
│       ├── buttons/
│       │   ├── adminButtons.js  ← Botões do painel admin
│       │   └── ticketButtons.js ← Botões dos tickets
│       └── modals/
│           ├── editPanel.js     ← Modal de edição do painel
│           ├── categoryModals.js ← Modais de categorias
│           ├── staffConfig.js   ← Modal de configuração de staff
│           └── logsConfig.js    ← Modal de configuração de logs
```

---

## Suporte e Problemas Comuns

**Bot não aparece online:**
- Verifique se o token no `config.js` está correto
- Verifique se os logs do Railway mostram algum erro

**Slash commands não aparecem:**
- Aguarde até 1 hora após o primeiro registro
- Certifique-se de que o `clientId` está correto

**Erro de MongoDB:**
- Verifique se a URI está correta
- Certifique-se de que o IP `0.0.0.0/0` está liberado no MongoDB Atlas

**Bot não consegue criar canais de ticket:**
- Verifique se o bot tem permissão de **Gerenciar Canais** no servidor
- Verifique se o cargo do bot está acima dos outros cargos na hierarquia

---

*Desenvolvido com Discord.js v14 + MongoDB + Railway*
