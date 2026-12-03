export type ProjectCategory =
  | 'Todos'
  | 'Full-Stack & Plataformas'
  | 'Web Corporativa & UI'
  | 'Desktop & Automatización';

export interface ProjectItem {
  id: string;
  name: string;
  shortName: string;
  category: Exclude<ProjectCategory, 'Todos'>;
  url: string;
  repoUrl?: string;
  isLive?: boolean;
  statusLabel?: string;
  domain: string;
  stack: string[];
  images: string[];
  complexity: number; // 1-100 for retro segmented bar
  statusColor: 'green' | 'gold' | 'cyan';
  year: string;
  role: string;
  summary: string;
  architecture: string;
  highlights: string[];
}

export type SkillCategory = 'Todos' | 'Frontend' | 'Backend & Datos' | 'DevOps & Flujo';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, 'Todos'>;
  level: number; // 1-100
  experience: string;
  summary: string;
  accentColor: string;
}

export const OWNER_PROFILE = {
  name: 'Otniel Jimenez',
  role: 'Ingeniero en Sistemas · Desarrollador Full-Stack & Aplicaciones Desktop',
  shortRole: 'Ing. en Sistemas · Full-Stack',
  location: 'Valencia, Carabobo, Venezuela',
  shortLocation: 'Valencia, VE',
  email: 'oj.kolodev@gmail.com',
  githubUrl: 'https://github.com/kolit0',
  phone: '+58 412-440-3455',
  whatsappUrl: 'https://wa.me/584124403455',
  photo: '/portfolio/perfil.png',
  status: 'DISPONIBLE',
  systemsInProd: 8,
  primaryStack: 'React / Astro / Python',
  experienceLabel: 'Ing. en Sistemas',
  languagesLabel: 'ES Nativo · EN B2',
  web3FormsEndpoint: 'https://api.web3forms.com/submit',
  web3FormsAccessKey: 'bfc5bdc2-638c-4458-91cb-8df12b313344',
  bio: 'Ingeniero en Sistemas formado en la Universidad Santiago Mariño, especializado en arquitectura de software Full-Stack, plataformas web de alto rendimiento y aplicaciones desktop para automatización operativa. Combino análisis sistémico, modelado relacional y UI/WebGL de precisión con investigación en microservicios y Edge Computing para Gemelos Digitales (Industria 4.0).',
  pillars: [
    {
      title: 'Frontend, Astro & UI/WebGL',
      detail: 'Interfaces con React, Astro, TypeScript, Tailwind CSS, GSAP y Three.js enfocadas en rendimiento, SEO y precisión visual.'
    },
    {
      title: 'Backend Python, Datos & Desktop',
      detail: 'APIs REST y WSGI (Django, PEP-3333), apps Windows en PySide6 y modelado relacional en PostgreSQL, MySQL y SQLite.'
    },
    {
      title: 'Arquitectura, Edge & Despliegue',
      detail: 'Ciclo SDLC, aplicaciones PWA Offline-First, cPanel/Passenger y arquitectura de microservicios orientada a Industria 4.0.'
    }
  ],
  background: {
    experience: [
      {
        period: '2024 – Act.',
        title: 'Desarrollador Full-Stack',
        org: 'Grupo Nouma & Filiales',
        detail:
          'Levantamiento de requerimientos, portales corporativos y sistemas integrales (Identiti, Control de Combustible PWA, API Binance y automatización RRHH).'
      },
      {
        period: '2023 – Act.',
        title: 'Asistente Operativo y Técnico',
        org: 'Carpintería D.O.N Oscar',
        detail:
          'Integración de conexiones eléctricas y componentes electrónicos en mobiliario, control de inventario y optimización de flujos operativos.'
      }
    ],
    education: [
      {
        period: 'Univ. Santiago Mariño',
        title: 'Ingeniería en Sistemas',
        detail: 'Tesis: Arquitectura de Microservicios basada en Edge Computing para un Gemelo Digital (Industria 4.0).'
      },
      {
        period: 'Washington English College (2025)',
        title: 'Inglés B2 Profesional',
        detail: 'Programa Bilingüe Profesional orientado a comunicación técnica y entornos globales.'
      }
    ]
  }
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'vencatalyst',
    name: 'Vencatalyst — Plataforma Industrial & Catálogo',
    shortName: 'Vencatalyst',
    category: 'Full-Stack & Plataformas',
    url: 'https://vencatalyst.com.ve/',
    repoUrl: 'https://github.com/kolit0/Web-Vencatalyst',
    isLive: true,
    statusLabel: 'LIVE',
    domain: 'vencatalyst.com.ve',
    stack: [
      'Astro',
      'TypeScript',
      'Tailwind CSS',
      'Three.js',
      'GSAP',
      'Lenis',
      'Python',
      'Django REST',
      'PostgreSQL'
    ],
    images: [
      '/portfolio/vencatalyst-1.png',
      '/portfolio/vencatalyst-2.png',
      '/portfolio/vencatalyst-3.png'
    ],
    complexity: 96,
    statusColor: 'green',
    year: '2026',
    role: 'Arquitectura Full-Stack & WebGL UI',
    summary:
      'Plataforma web corporativa y catálogo químico industrial de Vencatalyst. Combina rutas pre-renderizadas en Astro, escena interactiva 3D en Three.js y coreografía GSAP/Lenis con API REST en Django + PostgreSQL para gestión dinámica de productos.',
    architecture:
      'Frontend estático en Astro + Tailwind CSS v4 + Three.js + GSAP/Lenis desplegado en cPanel junto a backend REST en Python/Django (apiDataB) sobre PostgreSQL.',
    highlights: [
      'Escena 3D interactiva en Three.js integrada en Hero industrial',
      'Catálogo multi-línea (Alimentos, Industrial, Pinturas, Calderas, Aguas)',
      'Backend desacoplado Django REST Framework + PostgreSQL en cPanel'
    ]
  },
  {
    id: 'control-combustible',
    name: 'Control de Inventario de Combustible',
    shortName: 'Control de Combustible',
    category: 'Full-Stack & Plataformas',
    url: 'https://combustible.vencatalyst.com.ve/',
    repoUrl: 'https://github.com/kolit0/Control_Combustible',
    isLive: true,
    statusLabel: 'LIVE',
    domain: 'combustible.vencatalyst.com.ve',
    stack: [
      'Python WSGI',
      'JavaScript',
      'HTML5',
      'CSS3',
      'PWA Offline',
      'IndexedDB',
      'PostgreSQL',
      'MySQL',
      'Pillow'
    ],
    images: ['/portfolio/combustible-1.png'],
    complexity: 94,
    statusColor: 'green',
    year: '2026',
    role: 'Arquitectura PWA & Backend WSGI',
    summary:
      'Sistema corporativo PWA Offline-First para telemetría, inventario volumétrico de tanques de Gasoil, control de recepción/despacho en patio y auditoría fotográfica inmutable con compresión WebP y hash SHA-256.',
    architecture:
      'Backend síncrono puro Python PEP-3333 WSGI (Phusion Passenger / LiteSpeed en cPanel) con autenticación PBKDF2-HMAC-SHA256 en cookies HttpOnly, UUIDv7 monotónicos, PostgreSQL/MySQL y cola FIFO en IndexedDB.',
    highlights: [
      'Operación Offline-First con Service Worker, IndexedDB y cola FIFO Backoff',
      'Auditoría fotográfica WebP verificada por Magic Bytes y SHA-256',
      'RBAC completo para Operador de Patio y Panel Administrativo'
    ]
  },
  {
    id: 'grupo-nouma',
    name: 'Grupo Nouma — Ecosistema Corporativo',
    shortName: 'Grupo Nouma',
    category: 'Full-Stack & Plataformas',
    url: 'https://gruponouma.com/',
    repoUrl: 'https://github.com/kolit0/grupo_nouma_web',
    isLive: true,
    statusLabel: 'LIVE',
    domain: 'gruponouma.com',
    stack: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'Python',
      'Django',
      'PHP',
      'MySQL',
      'PostgreSQL',
      'QR Code'
    ],
    images: [
      '/portfolio/gruponouma-1.png',
      '/portfolio/gruponouma-2.png',
      '/portfolio/gruponouma-3.png'
    ],
    complexity: 92,
    statusColor: 'gold',
    year: '2026',
    role: 'Arquitectura Multi-Módulo & cPanel',
    summary:
      'Plataforma web integral del holding Grupo Nouma: integra el portal corporativo de sus empresas, una sección administrativa de noticias donde se puede ingresar para modificar publicaciones, el sistema Identiti en Django para gestionar las webs de identificaciones digitales del personal con QR, y la integración API Binance para consultar los movimientos y el saldo actual de Binance de la empresa.',
    architecture:
      'Portal corporativo en cPanel con panel privado de gestión de noticias, módulo Identiti (Django + PostgreSQL) para credenciales web del personal e integración API_Binance (Python WSGI + MySQL) para consulta de saldos y movimientos.',
    highlights: [
      'Módulo Identiti en Django para gestionar las webs de identificaciones del personal',
      'Sección de noticias con acceso administrativo para crear y modificar publicaciones',
      'Integración API_Binance para consultar movimientos y saldo actual de la empresa'
    ]
  },
  {
    id: 'vntrading-logistics',
    name: 'VN Trading & Logistics — Portal Global',
    shortName: 'VN Trading & Logistics',
    category: 'Web Corporativa & UI',
    url: 'https://vntrading.us/',
    repoUrl: 'https://github.com/kolit0/Web-VnTrading-Logistics',
    isLive: true,
    statusLabel: 'LIVE',
    domain: 'vntrading.us',
    stack: ['Astro 5', 'React 19', 'TypeScript', 'GSAP', 'Framer Motion', 'Lenis', 'PHP', 'Sharp'],
    images: ['/portfolio/vntrading-1.png', '/portfolio/vntrading-2.png'],
    complexity: 88,
    statusColor: 'cyan',
    year: '2026',
    role: 'Frontend Architect & Motion UI',
    summary:
      'Portal corporativo bilingüe (ES/EN) para VN Trading and Logistics, LLC orientado a sourcing global, intermediación industrial, suministro de repuestos críticos, materias primas y logística multimodal.',
    architecture:
      'Sitio de alto rendimiento en Astro 5 + islas interactivas React 19 + TypeScript, tokens sincronizados desde Figma, scroll suave Lenis con GSAP/Motion y endpoint PHP (rfq.php) para cotizaciones de emergencia.',
    highlights: [
      'Cambio de idioma ES/EN instantáneo con sistema de tokens desde Figma',
      'Secciones Bento, corredor de suministro y formulario RFQ de emergencia',
      'Empaquetado estático en producción con optimización Sharp'
    ]
  },
  {
    id: 'sistema-asistencia-rrhh',
    name: 'Sistema de Control de Asistencia Biométrica',
    shortName: 'Control de Asistencia',
    category: 'Desktop & Automatización',
    url: 'https://github.com/kolit0/sistema-asistencia-rrhh',
    repoUrl: 'https://github.com/kolit0/sistema-asistencia-rrhh',
    isLive: false,
    statusLabel: 'DESKTOP',
    domain: 'github.com/kolit0/sistema-asistencia-rrhh',
    stack: ['Python', 'PySide6 (Qt)', 'SQLite', 'OpenPyXL', 'PyInstaller', 'Inno Setup'],
    images: ['/portfolio/asistencia-rrhh-1.jpg'],
    complexity: 89,
    statusColor: 'gold',
    year: '2026',
    role: 'Arquitectura Desktop & Motor RRHH',
    summary:
      'Aplicación de escritorio Windows (S500-Attendant) para auditoría y justificación de incidencias biométricas de terminales S500CD. Procesa historiales AGL_001.TXT, filtra rebotes y genera reportes Excel listos para nómina.',
    architecture:
      'App nativa en Python + PySide6 con interfaz Maestro-Detalle, persistencia SQLite deduplicada por (EnNo, DateTime), filtro anti-rebote (<= 5 min), exportación OpenPyXL y empaquetado PyInstaller + Inno Setup.',
    highlights: [
      'Detección automática de retardos, salidas anticipadas y ausencias',
      'Flujo de auditoría RRHH con justificativos y dictamen para nómina',
      'Ejecutable Windows standalone con instalador Inno Setup'
    ]
  },
  {
    id: 'script-recibo',
    name: 'Generador de Recibos de Utilidades',
    shortName: 'Recibos de Utilidades',
    category: 'Desktop & Automatización',
    url: 'https://github.com/kolit0/Script_recibo',
    repoUrl: 'https://github.com/kolit0/Script_recibo',
    isLive: false,
    statusLabel: 'DESKTOP',
    domain: 'github.com/kolit0/Script_recibo',
    stack: ['Python', 'PySide6 (Qt)', 'OpenPyXL', 'PDF Vectorial', 'Decimal', 'PyInstaller'],
    images: ['/portfolio/script-recibo-1.png'],
    complexity: 80,
    statusColor: 'gold',
    year: '2026',
    role: 'Automatización Desktop & PDF',
    summary:
      'Herramienta de escritorio Windows para generar lotes o recibos individuales de utilidades en PDF vectorial formato Tamaño Carta (2 recibos por hoja: Original Empresa / Copia Trabajador) para las tres empresas del Grupo Nouma.',
    architecture:
      'GUI en PySide6 conectada a motor de extracción Excel (OpenPyXL) multi-empresa (NMT, QUI, VEN), cálculos monetarios exactos con Decimal y salida PDF empaquetada con PyInstaller.',
    highlights: [
      'Soporte simultáneo para las 3 empresas del holding (NMT, QUI y VEN)',
      'Cálculo exacto en Bolívares con redondeo financiero ROUND_HALF_UP',
      'Filtrado por cédula y generación lista para impresión 2×1 en carta'
    ]
  },
  {
    id: 'quimica-nouma',
    name: 'Química Nouma',
    shortName: 'Química Nouma',
    category: 'Web Corporativa & UI',
    url: 'https://www.quimicanouma.com',
    isLive: true,
    statusLabel: 'LIVE',
    domain: 'quimicanouma.com',
    stack: ['React', 'Tailwind CSS', 'JavaScript', 'Framer Motion', 'Headless UI', 'HTML5'],
    images: [
      '/portfolio/quimica-1.png',
      '/portfolio/quimica-2.png',
      '/portfolio/quimica-3.png'
    ],
    complexity: 76,
    statusColor: 'green',
    year: '2024',
    role: 'Frontend & Diseño UI',
    summary:
      'Portal corporativo y catálogo técnico para el sector químico industrial. Estructurado para comunicar líneas de productos, fichas de servicio y canales de contacto comercial con estética sobria y profesional.',
    architecture:
      'SPA en React con componentes accesibles de Headless UI, estilos utilitarios en Tailwind CSS y coreografía de entradas con Framer Motion.',
    highlights: [
      'Componentes accesibles construidos sobre Headless UI',
      'Animaciones fluidas con Framer Motion sin impacto en rendimiento',
      'Diseño responsivo orientado a conversión B2B'
    ]
  },
  {
    id: 'nouma-trading',
    name: 'Nouma Trading',
    shortName: 'Nouma Trading',
    category: 'Web Corporativa & UI',
    url: 'https://noumatrading.com.ve',
    isLive: true,
    statusLabel: 'LIVE',
    domain: 'noumatrading.com.ve',
    stack: ['React', 'Tailwind CSS', 'JavaScript', 'Framer Motion', 'Headless UI', 'HTML5'],
    images: [
      '/portfolio/trading-1.png',
      '/portfolio/trading-2.png',
      '/portfolio/trading-3.png'
    ],
    complexity: 74,
    statusColor: 'cyan',
    year: '2024',
    role: 'Frontend & Experiencia Digital',
    summary:
      'Presencia digital estratégica para división de comercio y suministros internacionales. Presenta portafolio de operaciones, propuesta de valor y arquitectura visual enfocada en confianza institucional.',
    architecture:
      'Aplicación React optimizada con Tailwind CSS, Headless UI para interacciones de navegación y transiciones declarativas en Framer Motion.',
    highlights: [
      'Arquitectura de información clara para clientes corporativos',
      'Interfaz adaptable de escritorio a móvil con Tailwind CSS',
      'Microinteracciones cuidadas con Framer Motion'
    ]
  }
];

export const SKILLS: SkillItem[] = [
  // Frontend & Web Interactive (13)
  {
    id: 'react',
    name: 'React',
    category: 'Frontend',
    level: 94,
    experience: 'Principal',
    summary: 'Arquitectura de componentes, islas interactivas (React 19), hooks y SPAs en producción.',
    accentColor: '#008080'
  },
  {
    id: 'astro',
    name: 'Astro',
    category: 'Frontend',
    level: 91,
    experience: 'Principal',
    summary: 'Sitios corporativos y catálogos de alto rendimiento con HTML pre-renderizado e islas React en Vencatalyst y VN Trading.',
    accentColor: '#ea580c'
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Frontend',
    level: 90,
    experience: 'Avanzado',
    summary: 'Tipado estricto en aplicaciones React, Astro y arquitecturas Three.js con contratos de datos seguros.',
    accentColor: '#1d4ed8'
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'Frontend',
    level: 95,
    experience: 'Principal',
    summary: 'Sistemas de diseño utilitarios (v3/v4), tokens consistentes y maquetación responsiva acelerada.',
    accentColor: '#008b8b'
  },
  {
    id: 'threejs',
    name: 'Three.js / WebGL',
    category: 'Frontend',
    level: 86,
    experience: 'Avanzado',
    summary: 'Escenas 3D interactivas, shaders GLSL personalizados y visuales de alto impacto en Vencatalyst y este portafolio.',
    accentColor: '#0f766e'
  },
  {
    id: 'gsap-lenis',
    name: 'GSAP & Lenis',
    category: 'Frontend',
    level: 87,
    experience: 'Avanzado',
    summary: 'Coreografía de animaciones por scroll y desplazamiento suave en sitios corporativos de nivel Awwwards.',
    accentColor: '#15803d'
  },
  {
    id: 'framer-motion',
    name: 'Framer Motion',
    category: 'Frontend',
    level: 89,
    experience: 'Avanzado',
    summary: 'Transiciones de vista, microinteracciones fluidas y animaciones declarativas en React y Astro.',
    accentColor: '#6b21a8'
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    level: 93,
    experience: 'ES2023+',
    summary: 'Lógica modular, clientes HTTP con cookies HttpOnly, manejo de estado y manipulación DOM sin dependencias.',
    accentColor: '#b58900'
  },
  {
    id: 'pwa-indexeddb',
    name: 'PWA & IndexedDB',
    category: 'Frontend',
    level: 88,
    experience: 'Avanzado',
    summary: 'Aplicaciones Offline-First con Service Workers, colas FIFO con backoff y compresión WebP en Control de Combustible.',
    accentColor: '#b91c1c'
  },
  {
    id: 'html5',
    name: 'HTML5',
    category: 'Frontend',
    level: 96,
    experience: 'Semántico',
    summary: 'Estructura semántica, Schema.org, accesibilidad WCAG y SEO técnico en sitios corporativos.',
    accentColor: '#c84b31'
  },
  {
    id: 'css3',
    name: 'CSS3',
    category: 'Frontend',
    level: 93,
    experience: 'Avanzado',
    summary: 'Grid, Flexbox, tokens CSS, capas de cascada y diseño adaptable de precisión.',
    accentColor: '#0055aa'
  },
  {
    id: 'headless-ui',
    name: 'Headless UI',
    category: 'Frontend',
    level: 85,
    experience: 'Sólido',
    summary: 'Modales, menús y controles accesibles integrados con Tailwind CSS en Química Nouma y Nouma Trading.',
    accentColor: '#0284c7'
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'Frontend',
    level: 91,
    experience: 'Avanzado',
    summary: 'Empaquetado rápido, HMR y optimización de bundles para producción.',
    accentColor: '#7c3aed'
  },

  // Backend, Datos & Desktop (9)
  {
    id: 'python',
    name: 'Python',
    category: 'Backend & Datos',
    level: 94,
    experience: 'Principal',
    summary: 'Desarrollo de APIs web, workers de sincronización, automatización empresarial y aplicaciones de escritorio.',
    accentColor: '#1e40af'
  },
  {
    id: 'django',
    name: 'Django & DRF',
    category: 'Backend & Datos',
    level: 91,
    experience: 'Principal',
    summary: 'APIs REST, autenticación, módulo Identiti de credenciales del personal y backends desacoplados en producción.',
    accentColor: '#065f46'
  },
  {
    id: 'python-wsgi',
    name: 'Python WSGI (PEP-3333)',
    category: 'Backend & Datos',
    level: 89,
    experience: 'Avanzado',
    summary: 'Servicios síncronos puros en CloudLinux Passenger/LiteSpeed (Control de Combustible y API Binance) con cookies HttpOnly.',
    accentColor: '#0f766e'
  },
  {
    id: 'pyside6',
    name: 'PySide6 (Qt Desktop)',
    category: 'Backend & Datos',
    level: 88,
    experience: 'Avanzado',
    summary: 'Interfaces nativas Windows (Control de Asistencia S500 y Generador de Recibos de Utilidades) con arquitectura Maestro-Detalle.',
    accentColor: '#059669'
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Backend & Datos',
    level: 89,
    experience: 'Avanzado',
    summary: 'Modelado relacional, integridad referencial, esquemas productivos para cPanel y migraciones.',
    accentColor: '#1d4ed8'
  },
  {
    id: 'mysql',
    name: 'MySQL / MariaDB',
    category: 'Backend & Datos',
    level: 86,
    experience: 'Avanzado',
    summary: 'Persistencia en hosting cPanel para sincronización de movimientos Binance y sistemas de inventario.',
    accentColor: '#0369a1'
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    category: 'Backend & Datos',
    level: 88,
    experience: 'Avanzado',
    summary: 'Bases de datos locales embebidas con deduplicación biométrica y respaldo autónomo en aplicaciones desktop.',
    accentColor: '#334155'
  },
  {
    id: 'php',
    name: 'PHP',
    category: 'Backend & Datos',
    level: 80,
    experience: 'Sólido',
    summary: 'Endpoints ligeros para formularios RFQ corporativos (VN Trading) e integración en servidores cPanel.',
    accentColor: '#4f46e5'
  },
  {
    id: 'openpyxl-pdf',
    name: 'OpenPyXL & PDF Vectorial',
    category: 'Backend & Datos',
    level: 89,
    experience: 'Avanzado',
    summary: 'Procesamiento automatizado de nóminas Excel, generación de reportes .XLSX y recibos PDF con precisión Decimal.',
    accentColor: '#15803d'
  },

  // DevOps, Empaquetado & Flujo (7)
  {
    id: 'cpanel',
    name: 'cPanel & Passenger',
    category: 'DevOps & Flujo',
    level: 92,
    experience: 'Principal',
    summary: 'Despliegue productivo en LiteSpeed/Apache, Setup Python App, reglas .htaccess, cron jobs y bases de datos.',
    accentColor: '#ea580c'
  },
  {
    id: 'git',
    name: 'Git',
    category: 'DevOps & Flujo',
    level: 92,
    experience: 'Avanzado',
    summary: 'Control de versiones, ramas de trabajo, resolución de conflictos y flujos de entrega.',
    accentColor: '#c2410c'
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'DevOps & Flujo',
    level: 91,
    experience: 'Avanzado',
    summary: 'Gestión de repositorios, documentación técnica y publicación continua.',
    accentColor: '#1f2937'
  },
  {
    id: 'pyinstaller-inno',
    name: 'PyInstaller & Inno Setup',
    category: 'DevOps & Flujo',
    level: 86,
    experience: 'Avanzado',
    summary: 'Compilación de ejecutables Windows standalone (.exe) e instaladores profesionales para herramientas RRHH.',
    accentColor: '#b45309'
  },
  {
    id: 'figma-tokens',
    name: 'Figma & Design Tokens',
    category: 'DevOps & Flujo',
    level: 84,
    experience: 'Sólido',
    summary: 'Sincronización de variables tipográficas, paletas y tokens de layout entre diseño y código en Astro/React.',
    accentColor: '#7c3aed'
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'DevOps & Flujo',
    level: 88,
    experience: 'Avanzado',
    summary: 'Despliegue continuo de aplicaciones React y Vite con previews y dominios.',
    accentColor: '#111827'
  },
  {
    id: 'terminal',
    name: 'Terminal & NPM',
    category: 'DevOps & Flujo',
    level: 90,
    experience: 'Avanzado',
    summary: 'Automatización CLI, gestión de dependencias, entornos virtuales Python y scripts de compilación.',
    accentColor: '#374151'
  }
];
