// Portuguese (Brazil) dictionary. This file defines the shape of every
// dictionary: `en.ts` is typed as `Dictionary`, so a missing or extra key in
// either language fails the build (`tsc -b`).

const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTHS_LONG = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

const pad2 = (n: number) => String(n).padStart(2, '0');

export const pt = {
    dates: {
        /** Top bar: "18 de nov" */
        short: (day: number, month: number) => `${pad2(day)} de ${MONTHS_SHORT[month]}`,
        /** Lock screen: "quarta, 18 de novembro" */
        long: (weekday: number, day: number, month: number) =>
            `${WEEKDAYS[weekday]}, ${pad2(day)} de ${MONTHS_LONG[month]}`,
    },

    topBar: {
        language: 'Idioma',
        english: 'Inglês (EUA)',
        portuguese: 'Português (Brasil)',
        showKeyboardLayout: 'Exibir leiaute de teclado',
        keyboardSettings: 'Configurações de teclado',
    },

    lock: {
        password: 'Senha',
        enterPassword: 'Digite a senha',
    },

    window: {
        newTab: 'Nova aba',
        overview: 'Visão geral',
        menu: 'Menu',
        fullscreen: 'Tela Cheia',
        restore: 'Restaurar',
        close: 'Fechar',
    },

    dock: {
        toggle: 'Alternar Dock de Aplicativos',
        close: 'Fechar',
        apps: 'Aplicativos',
        open: (app: string) => `Abrir ${app}`,
        files: 'Arquivos',
        trash: 'Lixeira',
        appGrid: 'Grade de Aplicativos',
    },

    terminal: {
        uptime: '2 anos, 4 meses (carreira)',
        help: [
            'Comandos disponíveis:',
            '  neofetch      mostra as specs do sistema',
            '  whoami        quem sou eu',
            '  about         resumo profissional',
            '  skills        stack técnica',
            '  experience    experiência profissional',
            '  projects      projetos e links',
            '  contact       formas de contato',
            '  ls [dir]      lista arquivos e diretórios',
            '  cd <dir>      navega entre pastas (suporta ~, .., ./, caminhos absolutos e relativos)',
            '  pwd           mostra o diretório atual',
            '  mkdir <dir>   cria uma nova pasta (salva no localStorage)',
            '  rmdir <dir>   remove uma pasta vazia',
            '  touch <file>  cria um arquivo vazio ou atualiza data',
            '  rm <file>     remove um arquivo ou pasta (-r / -rf)',
            '  cat <arquivo> mostra o conteúdo de um arquivo',
            '  gedit <file>  abre um arquivo no editor de texto',
            '  nano <file>   abre um arquivo no editor de texto',
            '  uname -a      informações do "sistema"',
            '  history       histórico de comandos',
            '  cv / brave    abre o navegador de currículo',
            '  discord       abre o Discord',
            '  github        abre o GitHub',
            '  linkedin      abre o LinkedIn',
            '  cortex        abre o Cortex',
            '  nautilus      abre o gerenciador de arquivos',
            '  goold         abre o site de recomendação de filmes',
            '  banner        mostra o logo em ASCII',
            '  date          data e hora atual',
            '  echo <texto>  repete o texto',
            '  clear         limpa o terminal',
            '  exit          fecha esta janela',
            '  help          mostra esta lista',
        ],
        whoami: 'gutojj — Augusto Jung, Desenvolvedor Back-end (Node.js / TypeScript / AWS)',
        about:
            'Desenvolvedor Back-end especializado em Node.js, TypeScript e AWS. ' +
            'Experiência em construção de APIs RESTful de alta performance, microsserviços e integração entre sistemas corporativos.',
        skills: [
            'Back-end:    Node.js · TypeScript · Java · Spring Boot · REST APIs · Microsserviços · Express / NestJS',
            'Cloud/Dados: AWS (ECS, EC2, RDS, S3) · PostgreSQL · MySQL · Redis · Docker · Git · Gemini API',
            'Front-end:   React.js · Next.js · HTML5 · CSS3 / SASS · Tailwind CSS · Postman',
        ],
        experience: [
            'KXC Tecnologia — Desenvolvedor Back-end / Cloud AWS (05/2025 — 04/2026)',
            '  Integrações TypeScript entre CRMs e AWS Partner Central. Infraestrutura AWS ECS, EC2, RDS e S3.',
            'Allinsys — Desenvolvedor Back-end (01/2024 — 04/2025)',
            '  APIs RESTful Node.js para turismo, chat com tradução em tempo real (Google Translate) e IA (Gemini).',
        ],
        projects: [
            'FilmesDiego — recomendador de filmes em forma de terminal',
            '  → digite "goold" para abrir',
            'Cortex — assistente experimental de chat e automações embutido no desktop',
            '  → digite "cortex" para abrir',
        ],
        contact: [
            'email:    gutojung12@hotmail.com',
            'telefone: (51) 99275-3047',
            'github:   github.com/gutojj',
            'linkedin: linkedin.com/in/gutojj',
        ],
        historyEmpty: '(vazio)',
        emptyDir: '(diretório vazio)',
        opening: (what: string) => `Abrindo ${what}...`,
        openingResume: 'Abrindo currículo no Brave...',
        sudo: (user: string) => `${user} não está no arquivo sudoers. Este incidente será reportado.`,
        commandNotFound: (cmd: string) => `comando não encontrado: ${cmd} (digite "help")`,
        usage: {
            cat: 'uso: cat <arquivo>',
            editor: (cmd: string) => `uso: ${cmd} <arquivo>`,
            mkdir: 'uso: mkdir <diretório>',
            rmdir: 'uso: rmdir <diretório>',
            touch: 'uso: touch <arquivo>',
            rm: 'uso: rm [-r|-rf] <arquivo/diretório>',
        },
        cd: {
            notFound: (arg: string) => `cd: ${arg}: Arquivo ou diretório não encontrado`,
            notDir: (arg: string) => `cd: ${arg}: Não é um diretório`,
        },
        ls: {
            notFound: (arg: string) => `ls: impossível acessar '${arg}': Arquivo ou diretório não encontrado`,
        },
        cat: {
            notFound: (arg: string) => `cat: ${arg}: Arquivo ou diretório não encontrado`,
            isDir: (arg: string) => `cat: ${arg}: É um diretório`,
        },
        editor: {
            isDir: (cmd: string, arg: string) => `${cmd}: ${arg}: É um diretório`,
            parentNotFound: (cmd: string, arg: string) => `${cmd}: impossível abrir '${arg}': Diretório pai não encontrado`,
            opening: (arg: string) => `Abrindo '${arg}' no editor de texto...`,
        },
        mkdir: {
            parentNotFound: (arg: string) => `mkdir: impossível criar o diretório '${arg}': Diretório pai não encontrado`,
            exists: (arg: string) => `mkdir: impossível criar o diretório '${arg}': Arquivo ou diretório já existe`,
            created: (arg: string) => `Diretório '${arg}' criado com sucesso.`,
        },
        rmdir: {
            notFound: (arg: string) => `rmdir: falha ao remover '${arg}': Arquivo ou diretório não encontrado`,
            notDir: (arg: string) => `rmdir: falha ao remover '${arg}': Não é um diretório`,
            notEmpty: (arg: string) => `rmdir: falha ao remover '${arg}': Diretório não vazio (use rm -r)`,
            removed: (arg: string) => `Diretório '${arg}' removido.`,
        },
        touch: {
            parentNotFound: (arg: string) => `touch: impossível tocar '${arg}': Diretório pai não encontrado`,
            created: (arg: string) => `Arquivo '${arg}' criado.`,
            updated: (arg: string) => `Data de modificação de '${arg}' atualizada.`,
        },
        rm: {
            notFound: (arg: string) => `rm: não foi possível remover '${arg}': Arquivo ou diretório não encontrado`,
            isDir: (arg: string) => `rm: não foi possível remover '${arg}': É um diretório (use -r)`,
            removed: (arg: string) => `'${arg}' removido com sucesso.`,
        },
    },

    nautilus: {
        home: 'Pasta pessoal',
        recent: 'Recentes',
        starred: 'Favoritos',
        network: 'Rede',
        trash: 'Lixeira',
        places: 'Locais',
        back: 'Voltar',
        forward: 'Avançar',
        searchPlaceholder: 'Pesquisar arquivos…',
        search: 'Pesquisar',
        toggleView: 'Alternar visualização',
        sidebar: 'Painel lateral',
        fullscreen: 'Tela cheia',
        close: 'Fechar',
        noResults: 'Nenhum resultado.',
        emptyFolder: 'Esta pasta está vazia.',
        items: (n: number) => `${n} ${n === 1 ? 'item' : 'itens'}`,
        newFolderName: 'Nova pasta',
        newFolderNameN: (n: number) => `Nova pasta ${n}`,
        newTextFileName: 'Novo documento.txt',
        newTextFileNameN: (n: number) => `Novo documento ${n}.txt`,
        newFolder: 'Nova pasta',
        newTextDocument: 'Novo documento de texto',
        open: 'Abrir',
        newFolderHere: 'Nova pasta aqui',
        createTextFile: 'Criar arquivo de texto',
        rename: 'Renomear',
        moveToTrash: 'Mover para lixeira',
    },

    editor: {
        open: 'Abrir',
        newDocument: 'Novo documento',
        untitled: 'Novo documento',
        untitledFile: 'Novo documento.txt',
        info: 'Informações',
        menu: 'Menu',
        fullscreen: 'Tela cheia',
        close: 'Fechar',
        unsaved: 'Alterações não salvas',
        save: 'Salvar',
        saveAs: 'Salvar como…',
        placeholder: 'Comece a digitar…',
        lines: (n: number) => `${n} ${n === 1 ? 'linha' : 'linhas'}`,
        modified: 'modificado',
        pickerOpen: 'Abrir arquivo',
        pickerSave: 'Salvar como',
        emptyFolder: 'Pasta vazia',
        fileNamePlaceholder: 'Nome do arquivo…',
        cancel: 'Cancelar',
        home: 'Início',
    },

    cortex: {
        copyCode: 'Copiar código',
        copy: 'Copiar',
        copied: 'Copiado',
        suggestions: [
            {
                title: 'O que você faz?',
                desc: 'Conheça os recursos do assistente',
                prompt: 'Explique o que você faz e quais são suas principais funcionalidades.',
            },
            {
                title: 'Exemplo em TypeScript',
                desc: 'Gere um snippet com integração à API',
                prompt: 'Me mostre um exemplo de endpoint em TypeScript.',
            },
            {
                title: 'Resposta em tempo real',
                desc: 'Veja como a resposta chega em blocos enquanto é gerada',
                prompt: 'Como funciona a resposta em tempo real e o streaming de tokens?',
            },
            {
                title: 'Leitura de Arquivos',
                desc: 'Anexe documentos .md ou .pdf para análise',
                prompt: 'Como posso anexar arquivos Markdown (.md) e PDF para você analisar?',
            },
        ],
        errors: {
            noEndpoint: 'Endpoint não configurado.',
            connect: 'Falha ao conectar com o servidor.',
            invalidResponse: 'Resposta do servidor em formato inválido.',
            overloaded: 'O modelo está em alta demanda, tente novamente mais tarde.',
            generic: 'Erro ao processar a resposta do servidor.',
            noReply: 'Sem resposta.',
            unexpected: 'Erro inesperado.',
            connection: (message: string) => `⚠️ Erro de conexão: ${message}`,
        },
        clearTitle: 'Limpar histórico',
        clear: 'Limpar chat',
        howCanIHelp: 'Como posso ajudar?',
        thinking: 'Gemini está processando',
        removeAttachment: 'Remover anexo',
        attachFile: 'Anexar arquivo (.md, .pdf)',
        placeholder: 'Pergunte algo ao Cortex (Gemini Flash Lite)...',
        send: 'Enviar mensagem',
        hintEnter: 'Enter para enviar',
        hintShiftEnter: 'Shift + Enter para nova linha',
    },

    discord: {
        phrases: [
            'Cada toque é um passo, mesmo que pequeno.',
            'Progresso não precisa ser barulhento para ser real.',
            'Cuide do que é seu, no seu próprio ritmo.',
            'Nem toda jornada precisa de pressa.',
            'O silêncio também é uma forma de avançar.',
            'Um passo simples ainda é um passo à frente.',
            'Respire fundo: o tempo certo é o seu.',
            'Sem pressa, apenas com constância.',
            'O essencial se constrói aos poucos.',
            'Respeite o tempo do seu próprio processo.',
            'Calma também é direção.',
            'Mãos em movimento, mente em paz.',
            'Tudo o que é sincero leva tempo.',
            'Apenas continue, no seu próprio tom.',
        ],
        nextPhrase: 'Próxima frase',
        collection: 'Coleção',
        editProfile: 'Editar perfil',
        available: 'Disponível',
        switchAccount: 'Mudar de conta',
    },

    postman: {
        openInVSCode: 'Abrir no VS Code',
        sending: 'Enviando...',
        waiting: 'aguardando resposta...',
        collections: {
            recomendador: 'Recomendador de Destinos',
            integracoes: 'Hub de Integrações',
        },
        requests: {
            r1: {
                name: 'Gerar recomendação',
                url: 'https://api.gutojj.dev/v1/recomendacao',
                body: '{\n  "orcamento": "medio",\n  "clima": "quente"\n}',
                response: '{\n  "destino": "Florianópolis",\n  "score": 0.94\n}',
            },
            r2: {
                name: 'Histórico de buscas',
                url: 'https://api.gutojj.dev/v1/recomendacao/historico',
                body: '',
                response: '{\n  "total": 12,\n  "itens": []\n}',
            },
            r3: {
                name: 'Receber webhook',
                url: 'https://api.gutojj.dev/v1/webhooks/entrada',
                body: '{\n  "evento": "novo_lead",\n  "origem": "crm"\n}',
                response: '{\n  "recebido": true\n}',
            },
            r4: {
                name: 'Reprocessar falha',
                url: 'https://api.gutojj.dev/v1/webhooks/{id}/reprocessar',
                body: '',
                response: '{\n  "status": "reprocessado"\n}',
            },
        },
    },

    resume: {
        tabTitle: 'Augusto Jung — Currículo',
        address: 'gutojj.dev/curriculo',
        cvFileName: 'CV_Augusto_Jung.pdf',
        fullscreen: 'Tela Cheia',
        restore: 'Restaurar',
        close: 'Fechar',
        role: 'Desenvolvedor Back-end | Node.js, TypeScript & Cloud AWS',
        summary:
            'Desenvolvedor Back-end especializado no ecossistema Node.js, TypeScript e AWS. Ampla experiência no desenvolvimento de APIs RESTful de alta performance, arquitetura de microsserviços, integrações entre sistemas corporativos e soluções impulsionadas por IA. Foco constante em código limpo, escalabilidade e automação.',
        available: 'Disponível para trabalho',
        contactMe: 'Falar comigo',
        experienceTitle: 'Experiência',
        projectsTitle: 'Projetos',
        stackTitle: 'Stack',
        educationTitle: 'Formação',
        certificationsTitle: 'Certificações',
        experiences: {
            kxc: {
                role: 'Desenvolvedor Back-end / Cloud AWS',
                description:
                    'Desenvolvimento de integrações em TypeScript entre sistemas CRM e o AWS Partner Central, viabilizando comunicação de dados em tempo real. Gestão e arquitetura de infraestrutura em nuvem utilizando AWS ECS, EC2, RDS e S3, focando em alta disponibilidade e otimização de recursos.',
            },
            allinsys: {
                role: 'Desenvolvedor Back-end',
                description:
                    'Construção de APIs RESTful de alta escalabilidade em Node.js para o setor de turismo. Desenvolvimento de chat com tradução em tempo real (Google Translate API) e sistema de recomendação inteligente com IA (Gemini API) para roteiros turísticos. Melhorias de performance, refatoração de código e padronização.',
            },
        },
        projects: {
            cortex: {
                title: 'Cortex',
                description:
                    'Assistente inteligente integrado ao desktop do portfólio, capaz de conversar, interpretar documentos e analisar seu conteúdo de acordo com as instruções fornecidas.',
                actionLabel: 'Abrir Cortex',
            },
            upcoming: {
                title: 'Vem mais por aí',
                description:
                    'Atualmente estou trabalhando em um novo projeto para analise de curriculos e perfis de linkedin, utilizando o Cortex com Gemini para fornecer insights e recomendações personalizadas.',
            },
        },
        skills: {
            backend: 'Back-end',
            cloud: 'Cloud & Dados',
            frontend: 'Front-end & Ferramentas',
            microservices: 'Microsserviços',
        },
        education: {
            technical: {
                title: 'Técnico em Informática',
                place: 'Escola Técnica Estadual Monteiro Lobato (CIMOL)',
            },
            devTheDevs: {
                title: 'Dev the Devs',
                place: 'Pontifícia Universidade Católica do Rio Grande do Sul (PUCRS)',
            },
        },
        footer: '© 2026 Augusto Jung — Desenvolvedor Back-end',
    },
};

export type Dictionary = typeof pt;
