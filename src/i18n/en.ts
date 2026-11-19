import type { Dictionary } from './pt';

// English (US) dictionary. Typed as `Dictionary` (derived from `pt.ts`), so the
// build fails if a key is missing or misspelled.

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const en: Dictionary = {
    dates: {
        /** Top bar: "Nov 18" */
        short: (day, month) => `${MONTHS_SHORT[month]} ${day}`,
        /** Lock screen: "Wednesday, November 18" */
        long: (weekday, day, month) => `${WEEKDAYS[weekday]}, ${MONTHS_LONG[month]} ${day}`,
    },

    topBar: {
        language: 'Language',
        english: 'English (US)',
        portuguese: 'Portuguese (Brazil)',
        showKeyboardLayout: 'Show Keyboard Layout',
        keyboardSettings: 'Keyboard Settings',
    },

    lock: {
        password: 'Password',
        enterPassword: 'Enter password',
    },

    window: {
        newTab: 'New tab',
        overview: 'Overview',
        menu: 'Menu',
        fullscreen: 'Fullscreen',
        restore: 'Restore',
        close: 'Close',
    },

    dock: {
        toggle: 'Toggle application dock',
        close: 'Close',
        apps: 'Applications',
        open: (app) => `Open ${app}`,
        files: 'Files',
        trash: 'Trash',
        appGrid: 'Application grid',
    },

    terminal: {
        uptime: '2 years, 4 months (career)',
        help: [
            'Available commands:',
            '  neofetch      show system specs',
            '  whoami        who I am',
            '  about         professional summary',
            '  skills        tech stack',
            '  experience    professional experience',
            '  projects      projects and links',
            '  contact       ways to reach me',
            '  ls [dir]      list files and directories',
            '  cd <dir>      change directory (supports ~, .., ./, absolute and relative paths)',
            '  pwd           print the current directory',
            '  mkdir <dir>   create a new folder (saved to localStorage)',
            '  rmdir <dir>   remove an empty folder',
            '  touch <file>  create an empty file or update its timestamp',
            '  rm <file>     remove a file or folder (-r / -rf)',
            '  cat <file>    print the contents of a file',
            '  gedit <file>  open a file in the text editor',
            '  nano <file>   open a file in the text editor',
            '  uname -a      "system" information',
            '  history       command history',
            '  cv / brave    open the resume browser',
            '  discord       open Discord',
            '  github        open GitHub',
            '  linkedin      open LinkedIn',
            '  cortex        open Cortex',
            '  nautilus      open the file manager',
            '  goold         open the movie recommendation site',
            '  banner        show the ASCII logo',
            '  date          current date and time',
            '  echo <text>   print the text',
            '  clear         clear the terminal',
            '  exit          close this window',
            '  help          show this list',
        ],
        whoami: 'gutojj — Augusto Jung, Back-end Developer (Node.js / TypeScript / AWS)',
        about:
            'Back-end Developer specialized in Node.js, TypeScript and AWS. ' +
            'Experience building high-performance RESTful APIs, microservices and enterprise system integrations.',
        skills: [
            'Back-end:    Node.js · TypeScript · Java · Spring Boot · REST APIs · Microservices · Express / NestJS',
            'Cloud/Data:  AWS (ECS, EC2, RDS, S3) · PostgreSQL · MySQL · Redis · Docker · Git · Gemini API',
            'Front-end:   React.js · Next.js · HTML5 · CSS3 / SASS · Tailwind CSS · Postman',
        ],
        experience: [
            'KXC Tecnologia — Back-end / AWS Cloud Developer (05/2025 — 04/2026)',
            '  TypeScript integrations between CRMs and AWS Partner Central. AWS infrastructure on ECS, EC2, RDS and S3.',
            'Allinsys — Back-end Developer (01/2024 — 04/2025)',
            '  Node.js RESTful APIs for tourism, chat with real-time translation (Google Translate) and AI (Gemini).',
        ],
        projects: [
            'FilmesDiego — movie recommender in terminal form',
            '  → type "goold" to open',
            'Cortex — experimental chat and automation assistant embedded in the desktop',
            '  → type "cortex" to open',
        ],
        contact: [
            'email:    gutojung12@hotmail.com',
            'phone:    (51) 99275-3047',
            'github:   github.com/gutojj',
            'linkedin: linkedin.com/in/gutojj',
        ],
        historyEmpty: '(empty)',
        emptyDir: '(empty directory)',
        opening: (what) => `Opening ${what}...`,
        openingResume: 'Opening resume in Brave...',
        sudo: (user) => `${user} is not in the sudoers file. This incident will be reported.`,
        commandNotFound: (cmd) => `command not found: ${cmd} (type "help")`,
        usage: {
            cat: 'usage: cat <file>',
            editor: (cmd) => `usage: ${cmd} <file>`,
            mkdir: 'usage: mkdir <directory>',
            rmdir: 'usage: rmdir <directory>',
            touch: 'usage: touch <file>',
            rm: 'usage: rm [-r|-rf] <file/directory>',
        },
        cd: {
            notFound: (arg) => `cd: ${arg}: No such file or directory`,
            notDir: (arg) => `cd: ${arg}: Not a directory`,
        },
        ls: {
            notFound: (arg) => `ls: cannot access '${arg}': No such file or directory`,
        },
        cat: {
            notFound: (arg) => `cat: ${arg}: No such file or directory`,
            isDir: (arg) => `cat: ${arg}: Is a directory`,
        },
        editor: {
            isDir: (cmd, arg) => `${cmd}: ${arg}: Is a directory`,
            parentNotFound: (cmd, arg) => `${cmd}: cannot open '${arg}': Parent directory not found`,
            opening: (arg) => `Opening '${arg}' in the text editor...`,
        },
        mkdir: {
            parentNotFound: (arg) => `mkdir: cannot create directory '${arg}': Parent directory not found`,
            exists: (arg) => `mkdir: cannot create directory '${arg}': File exists`,
            created: (arg) => `Directory '${arg}' created successfully.`,
        },
        rmdir: {
            notFound: (arg) => `rmdir: failed to remove '${arg}': No such file or directory`,
            notDir: (arg) => `rmdir: failed to remove '${arg}': Not a directory`,
            notEmpty: (arg) => `rmdir: failed to remove '${arg}': Directory not empty (use rm -r)`,
            removed: (arg) => `Directory '${arg}' removed.`,
        },
        touch: {
            parentNotFound: (arg) => `touch: cannot touch '${arg}': Parent directory not found`,
            created: (arg) => `File '${arg}' created.`,
            updated: (arg) => `Modification time of '${arg}' updated.`,
        },
        rm: {
            notFound: (arg) => `rm: cannot remove '${arg}': No such file or directory`,
            isDir: (arg) => `rm: cannot remove '${arg}': Is a directory (use -r)`,
            removed: (arg) => `'${arg}' removed successfully.`,
        },
    },

    nautilus: {
        home: 'Home',
        recent: 'Recent',
        starred: 'Starred',
        network: 'Network',
        trash: 'Trash',
        places: 'Places',
        back: 'Back',
        forward: 'Forward',
        searchPlaceholder: 'Search files…',
        search: 'Search',
        toggleView: 'Toggle view',
        sidebar: 'Side panel',
        fullscreen: 'Fullscreen',
        close: 'Close',
        noResults: 'No results.',
        emptyFolder: 'This folder is empty.',
        items: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
        newFolderName: 'New folder',
        newFolderNameN: (n) => `New folder ${n}`,
        newTextFileName: 'New document.txt',
        newTextFileNameN: (n) => `New document ${n}.txt`,
        newFolder: 'New folder',
        newTextDocument: 'New text document',
        open: 'Open',
        newFolderHere: 'New folder here',
        createTextFile: 'Create text file',
        rename: 'Rename',
        moveToTrash: 'Move to trash',
    },

    editor: {
        open: 'Open',
        newDocument: 'New document',
        untitled: 'New document',
        untitledFile: 'New document.txt',
        info: 'Information',
        menu: 'Menu',
        fullscreen: 'Fullscreen',
        close: 'Close',
        unsaved: 'Unsaved changes',
        save: 'Save',
        saveAs: 'Save as…',
        placeholder: 'Start typing…',
        lines: (n) => `${n} ${n === 1 ? 'line' : 'lines'}`,
        modified: 'modified',
        pickerOpen: 'Open file',
        pickerSave: 'Save as',
        emptyFolder: 'Empty folder',
        fileNamePlaceholder: 'File name…',
        cancel: 'Cancel',
        home: 'Home',
    },

    cortex: {
        copyCode: 'Copy code',
        copy: 'Copy',
        copied: 'Copied',
        suggestions: [
            {
                title: 'What do you do?',
                desc: "Discover the assistant's features",
                prompt: 'Explain what you do and what your main features are.',
            },
            {
                title: 'TypeScript example',
                desc: 'Generate a snippet with API integration',
                prompt: 'Show me an example of an endpoint in TypeScript.',
            },
            {
                title: 'Real-time response',
                desc: 'See how the response arrives in chunks as it is generated',
                prompt: 'How does the real-time response and token streaming work?',
            },
            {
                title: 'File reading',
                desc: 'Attach .md or .pdf documents for analysis',
                prompt: 'How can I attach Markdown (.md) and PDF files for you to analyze?',
            },
        ],
        errors: {
            noEndpoint: 'Endpoint not configured.',
            connect: 'Failed to connect to the server.',
            invalidResponse: 'Invalid server response format.',
            overloaded: 'The model is under high demand, please try again later.',
            generic: 'Error processing the server response.',
            noReply: 'No response.',
            unexpected: 'Unexpected error.',
            connection: (message) => `⚠️ Connection error: ${message}`,
        },
        clearTitle: 'Clear history',
        clear: 'Clear chat',
        howCanIHelp: 'How can I help?',
        thinking: 'Gemini is processing',
        removeAttachment: 'Remove attachment',
        attachFile: 'Attach file (.md, .pdf)',
        placeholder: 'Ask Cortex something (Gemini Flash Lite)...',
        send: 'Send message',
        hintEnter: 'Enter to send',
        hintShiftEnter: 'Shift + Enter for a new line',
    },

    discord: {
        phrases: [
            'Every tap is a step, even a small one.',
            "Progress doesn't have to be loud to be real.",
            "Take care of what's yours, at your own pace.",
            'Not every journey needs to be rushed.',
            'Silence is also a way of moving forward.',
            'A simple step is still a step forward.',
            'Breathe deeply: the right time is yours.',
            'No rush, just consistency.',
            'The essentials are built little by little.',
            'Respect the pace of your own process.',
            'Calm is a direction too.',
            'Hands in motion, mind at peace.',
            'Everything sincere takes time.',
            'Just keep going, in your own tone.',
        ],
        nextPhrase: 'Next phrase',
        collection: 'Collection',
        editProfile: 'Edit profile',
        available: 'Available',
        switchAccount: 'Switch account',
    },

    postman: {
        openInVSCode: 'Open in VS Code',
        sending: 'Sending...',
        waiting: 'waiting for response...',
        collections: {
            recomendador: 'Destination Recommender',
            integracoes: 'Integrations Hub',
        },
        requests: {
            r1: {
                name: 'Generate recommendation',
                url: 'https://api.gutojj.dev/v1/recommendation',
                body: '{\n  "budget": "medium",\n  "climate": "hot"\n}',
                response: '{\n  "destination": "Florianópolis",\n  "score": 0.94\n}',
            },
            r2: {
                name: 'Search history',
                url: 'https://api.gutojj.dev/v1/recommendation/history',
                body: '',
                response: '{\n  "total": 12,\n  "items": []\n}',
            },
            r3: {
                name: 'Receive webhook',
                url: 'https://api.gutojj.dev/v1/webhooks/incoming',
                body: '{\n  "event": "new_lead",\n  "source": "crm"\n}',
                response: '{\n  "received": true\n}',
            },
            r4: {
                name: 'Reprocess failure',
                url: 'https://api.gutojj.dev/v1/webhooks/{id}/reprocess',
                body: '',
                response: '{\n  "status": "reprocessed"\n}',
            },
        },
    },

    resume: {
        tabTitle: 'Augusto Jung — Resume',
        address: 'gutojj.dev/resume',
        cvFileName: 'Augusto_Jung_Resume.pdf',
        fullscreen: 'Fullscreen',
        restore: 'Restore',
        close: 'Close',
        role: 'Back-end Developer | Node.js, TypeScript & AWS Cloud',
        summary:
            'Back-end Developer specialized in the Node.js, TypeScript and AWS ecosystem. Extensive experience building high-performance RESTful APIs, microservices architecture, enterprise system integrations and AI-driven solutions. Constant focus on clean code, scalability and automation.',
        available: 'Available for work',
        contactMe: 'Contact me',
        experienceTitle: 'Experience',
        projectsTitle: 'Projects',
        stackTitle: 'Stack',
        educationTitle: 'Education',
        certificationsTitle: 'Certifications',
        experiences: {
            kxc: {
                role: 'Back-end / AWS Cloud Developer',
                description:
                    'Developed TypeScript integrations between CRM systems and AWS Partner Central, enabling real-time data exchange. Managed and architected cloud infrastructure on AWS ECS, EC2, RDS and S3, focusing on high availability and resource optimization.',
            },
            allinsys: {
                role: 'Back-end Developer',
                description:
                    'Built highly scalable RESTful APIs in Node.js for the tourism sector. Developed a chat with real-time translation (Google Translate API) and an AI-powered recommendation system (Gemini API) for travel itineraries. Performance improvements, code refactoring and standardization.',
            },
        },
        projects: {
            cortex: {
                title: 'Cortex',
                description:
                    "Intelligent assistant built into the portfolio's desktop, able to chat, interpret documents and analyze their content according to the instructions provided.",
                actionLabel: 'Open Cortex',
            },
            upcoming: {
                title: 'More to come',
                description:
                    "I'm currently working on a new project to analyze resumes and LinkedIn profiles, using Cortex with Gemini to provide personalized insights and recommendations.",
            },
        },
        skills: {
            backend: 'Back-end',
            cloud: 'Cloud & Data',
            frontend: 'Front-end & Tools',
            microservices: 'Microservices',
        },
        education: {
            technical: {
                title: 'Technical Degree in Information Technology',
                place: 'Escola Técnica Estadual Monteiro Lobato (CIMOL)',
            },
            devTheDevs: {
                title: 'Dev the Devs — Software Development Program',
                place: 'Pontifical Catholic University of Rio Grande do Sul (PUCRS)',
            },
        },
        footer: '© 2026 Augusto Jung — Back-end Developer',
    },
};
