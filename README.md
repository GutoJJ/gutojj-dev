# Portfólio · Augusto Jung

Portfólio pessoal que simula um desktop Linux (GNOME) no navegador: tela de bloqueio, topbar, dock e janelas arrastáveis. O currículo, os projetos e os contatos ficam dentro dos "aplicativos".

Disponível em **português** e **inglês** (*Portuguese and English*). O idioma é escolhido pelo navegador e pode ser trocado no seletor da topbar.

## O que tem no desktop

| Aplicativo | O que faz |
|---|---|
| **Brave** | Currículo em formato de site (experiência, projetos, stack, formação, certificações) com download do PDF no idioma atual |
| **Terminal** | Shell simulado com comandos de portfólio (`about`, `skills`, `experience`...) e de sistema de arquivos (`ls`, `cd`, `cat`, `mkdir`...) |
| **Arquivos** (Nautilus) | Gerenciador de arquivos sobre o mesmo sistema de arquivos virtual do terminal |
| **Editor de texto** | Abre e salva arquivos do sistema virtual (`Ctrl+S`) |
| **Cortex** | Chat com IA (Gemini) que também lê anexos `.md` e `.pdf` |
| **Discord** | Cartão de perfil |

Spotify, VS Code, IntelliJ e Lixeira no dock são decorativos.

O sistema de arquivos do terminal e do Nautilus é virtual e fica salvo no `localStorage` do navegador. Nada é enviado a servidor.

## Idiomas

- Na primeira visita, o site abre em português se o navegador tiver `pt` entre os idiomas preferidos, e em inglês nos demais casos.
- A escolha feita no seletor da topbar é guardada e passa a valer nas próximas visitas.
- Os textos ficam em `src/i18n/pt.ts` e `src/i18n/en.ts`. O `en.ts` é tipado a partir do `pt.ts`, então uma chave faltando ou sobrando quebra o build.
- Os arquivos iniciais do sistema virtual (`sobre.txt`, `projetos/`...) aparecem com nome e conteúdo no idioma atual. Arquivos que o visitante editou não são alterados.

Para atualizar o currículo, edite a seção `resume` dos dois dicionários. Datas, empresas, tecnologias e links ficam em `src/components/brave/brave.tsx`.

### Adicionar um idioma

1. Crie `src/i18n/<codigo>.ts` com o tipo `Dictionary`.
2. Registre o código em `src/i18n/lang.ts` (`Lang`, `LANGS`, `LOCALES`) e em `src/i18n/I18nProvider.tsx` (`DICTIONARIES`).
3. Adicione a opção no menu em `src/components/topBar/topBar.tsx` e os nomes equivalentes em `LOCALIZED_NAMES` (`src/fileSystemStore.ts`).

## Tecnologias

React 19 · TypeScript · Vite · Framer Motion · Lucide · [@firecms/neat](https://www.npmjs.com/package/@firecms/neat) (fundo animado)

## Como executar

Requer Node.js 20.19+ ou 22.12+ (exigência do Vite).

```bash
npm install
npm run dev
```

O Vite abre em `http://localhost:5173` e escuta na rede local (`host: true`), o que permite testar no celular.

| Script | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos (`tsc -b`) e build de produção em `dist/` |
| `npm run preview` | Serve o build de `dist/` |
| `npm run lint` | ESLint |

### Cortex (opcional)

O chat precisa de um backend próprio. Crie um `.env` na raiz com a URL do endpoint:

```env
VITE_URL=https://seu-backend.exemplo/chat
```

O front-end envia um `POST` com `{ sessionId, message, attachments }` e espera `{ reply }` na resposta. A API que uso é o [genai-chat-api](https://github.com/gutojj/genai-chat-api). Sem essa variável, o Cortex abre normalmente e responde com um aviso de endpoint não configurado. O `.env` está no `.gitignore`.

## Terminal

Digite `help` para a lista completa. Os nomes dos comandos são sempre os mesmos, o texto das respostas segue o idioma.

| Comando | Ação |
|---|---|
| `neofetch` | Specs do "sistema" |
| `whoami`, `about`, `skills`, `experience`, `projects`, `contact` | Informações do portfólio |
| `cv` / `brave`, `discord`, `cortex`, `nautilus` | Abrem os aplicativos |
| `github`, `linkedin`, `goold` | Abrem links externos |
| `ls`, `cd`, `pwd`, `cat`, `mkdir`, `rmdir`, `touch`, `rm`, `gedit` / `nano` | Sistema de arquivos virtual |
| `history`, `date`, `echo`, `banner`, `uname -a`, `clear`, `exit` | Utilitários |

## Estrutura

```
src/
├── App.tsx                 Tela de bloqueio
├── main.tsx                Entrada: fundo animado e provider de idioma
├── fileSystemStore.ts      Sistema de arquivos virtual (localStorage)
├── i18n/                   Dicionários, provider e hook useI18n
└── components/
    ├── workstation.tsx     Desktop: gerencia janelas e ordem de empilhamento
    ├── topBar/             Relógio, indicadores e seletor de idioma
    ├── dock/               Dock de aplicativos
    ├── generic_window/     Janela base (arrastar, maximizar, fechar)
    └── brave/ terminal/ nautilus/ text_editor/ cortex/ discord/
```

## Contato

- E-mail: gutojung12@hotmail.com
- GitHub: [github.com/gutojj](https://github.com/gutojj)
- LinkedIn: [linkedin.com/in/gutojj](https://linkedin.com/in/gutojj)
