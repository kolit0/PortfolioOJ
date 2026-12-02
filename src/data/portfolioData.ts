export type ProjectCategory = 'Todos' | 'Full-Stack & Plataformas' | 'Web Corporativa & UI';

export interface ProjectItem {
  id: string;
  name: string;
  shortName: string;
  category: Exclude<ProjectCategory, 'Todos'>;
  url: string;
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
  role: 'Desarrollador Full-Stack — React, Python/Django & Arquitecturas Web Modernas',
  shortRole: 'Desarrollador Full-Stack',
  location: 'Valencia, Carabobo, Venezuela',
  shortLocation: 'Valencia, VE',
  email: 'kolo03057@gmail.com',
  phone: '+58 412-440-3455',
  whatsappUrl: 'https://wa.me/584124403455',
  photo: '/portfolio/perfil.png',
  status: 'DISPONIBLE',
  systemsInProd: 5,
  primaryStack: 'React / Django',
  experienceLabel: 'Full-Stack',
  web3FormsEndpoint: 'https://api.web3forms.com/submit',
  web3FormsAccessKey: '63ea11aa-dcc7-4102-aab1-e15e6fcf1a84',
  bio: 'Ingeniero de software orientado a producto, especializado en el diseño e implementación de aplicaciones web completas con React, Tailwind CSS, Python/Django y PostgreSQL. Combino interfaces de alta precisión visual y microinteracciones fluidas con backends robustos, seguros y listos para producción.',
  pillars: [
    {
      title: 'Frontend React & UI de Precisión',
      detail: 'Interfaces modulares con React, Tailwind CSS y Framer Motion enfocadas en rendimiento, accesibilidad y claridad visual.'
    },
    {
      title: 'Backend Python/Django & Datos',
      detail: 'APIs RESTful, lógica de negocio estructurada, autenticación y modelado relacional eficiente en PostgreSQL.'
    },
    {
      title: 'Arquitectura & Despliegue Continuo',
      detail: 'Flujos de entrega confiables en Vercel y cPanel Hosting con control de versiones Git y optimización de assets.'
    }
  ]
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'vencatalyst',
    name: 'Vencatalyst',
    shortName: 'Vencatalyst',
    category: 'Full-Stack & Plataformas',
    url: 'https://vencatalyst.com.ve',
    domain: 'vencatalyst.com.ve',
    stack: [
      'React',
      'Tailwind CSS',
      'JavaScript',
      'Framer Motion',
      'DaisyUI',
      'Axios',
      'Python',
      'Django',
      'PostgreSQL'
    ],
    images: [
      '/portfolio/vencatalyst-1.png',
      '/portfolio/vencatalyst-2.png',
      '/portfolio/vencatalyst-3.png'
    ],
    complexity: 94,
    statusColor: 'green',
    year: '2025',
    role: 'Arquitectura Full-Stack',
    summary:
      'Plataforma web integral orientada a servicios empresariales y gestión operativa en Venezuela. Diseñada con arquitectura desacoplada para ofrecer navegación instantánea, consumo seguro de APIs y una experiencia de usuario moderna.',
    architecture:
      'Frontend SPA en React + Tailwind CSS + DaisyUI con transiciones en Framer Motion y cliente HTTP Axios conectado a un backend REST en Python/Django respaldado por PostgreSQL.',
    highlights: [
      'Arquitectura desacoplada React + Django REST',
      'Persistencia relacional optimizada en PostgreSQL',
      'Sistema de interfaz modular con DaisyUI y Framer Motion'
    ]
  },
  {
    id: 'carnets-digitales',
    name: 'Grupo Nouma — Carnets Digitales',
    shortName: 'Carnets Digitales',
    category: 'Full-Stack & Plataformas',
    url: 'https://www.gruponouma.com/Identiti/detalles-del-empleado/23/',
    domain: 'gruponouma.com/Identiti',
    stack: ['Python', 'Django', 'PostgreSQL', 'HTML5', 'CSS3'],
    images: [
      '/portfolio/carnets-thumb.png',
      '/portfolio/carnets-1.png',
      '/portfolio/carnets-2.png'
    ],
    complexity: 86,
    statusColor: 'gold',
    year: '2024',
    role: 'Backend & Sistema de Identidad',
    summary:
      'Sistema corporativo de identificación y verificación de empleados en tiempo real. Permite consultar credenciales digitales únicas mediante rutas dinámicas con validación directa desde base de datos.',
    architecture:
      'Aplicación monolítica de alto rendimiento en Python/Django con plantillas HTML5/CSS3 renderizadas en servidor y registros centralizados en PostgreSQL.',
    highlights: [
      'Fichas de empleado dinámicas y verificación inmediata',
      'Integración directa con base de datos corporativa PostgreSQL',
      'Renderizado ligero optimizado para dispositivos móviles'
    ]
  },
  {
    id: 'quimica-nouma',
    name: 'Química Nouma',
    shortName: 'Química Nouma',
    category: 'Web Corporativa & UI',
    url: 'https://www.quimicanouma.com',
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
  },
  {
    id: 'grupo-nouma',
    name: 'Grupo Nouma',
    shortName: 'Grupo Nouma',
    category: 'Web Corporativa & UI',
    url: 'https://www.gruponouma.com',
    domain: 'gruponouma.com',
    stack: ['HTML5', 'CSS3', 'Tailwind CSS', 'JavaScript', 'Flowbite'],
    images: [
      '/portfolio/gruponouma-1.png',
      '/portfolio/gruponouma-2.png',
      '/portfolio/gruponouma-3.png'
    ],
    complexity: 68,
    statusColor: 'green',
    year: '2024',
    role: 'Desarrollo Web Corporativo',
    summary:
      'Sitio matriz del conglomerado Grupo Nouma que unifica sus distintas unidades de negocio bajo una identidad digital coherente, rápida y de fácil mantenimiento.',
    architecture:
      'Maquetación semántica en HTML5/CSS3 potenciada con Tailwind CSS, componentes interactivos de Flowbite y JavaScript modular.',
    highlights: [
      'Hub centralizado hacia las divisiones del grupo empresarial',
      'Carga ultrarrápida con cero sobrecarga de runtime',
      'Sistema de componentes consistente con Flowbite y Tailwind'
    ]
  }
];

export const SKILLS: SkillItem[] = [
  // Frontend (13)
  {
    id: 'react',
    name: 'React',
    category: 'Frontend',
    level: 94,
    experience: 'Principal',
    summary: 'Arquitectura de componentes, hooks personalizados, estado complejo y SPAs en producción.',
    accentColor: '#008080'
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    level: 92,
    experience: 'ES2022+',
    summary: 'Programación asíncrona, manipulación DOM, consumo de APIs y lógica modular.',
    accentColor: '#b58900'
  },
  {
    id: 'html5',
    name: 'HTML5',
    category: 'Frontend',
    level: 96,
    experience: 'Semántico',
    summary: 'Estructura semántica, accesibilidad WCAG y SEO técnico en sitios corporativos.',
    accentColor: '#c84b31'
  },
  {
    id: 'css3',
    name: 'CSS3',
    category: 'Frontend',
    level: 93,
    experience: 'Avanzado',
    summary: 'Grid, Flexbox, variables CSS, animaciones y layouts adaptativos de precisión.',
    accentColor: '#0055aa'
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'Frontend',
    level: 95,
    experience: 'Principal',
    summary: 'Sistemas de diseño utilitarios, tokens consistentes y desarrollo UI acelerado.',
    accentColor: '#008b8b'
  },
  {
    id: 'framer-motion',
    name: 'Framer Motion',
    category: 'Frontend',
    level: 88,
    experience: 'Avanzado',
    summary: 'Transiciones de vista, animaciones declarativas y microinteracciones fluidas.',
    accentColor: '#6b21a8'
  },
  {
    id: 'headless-ui',
    name: 'Headless UI',
    category: 'Frontend',
    level: 85,
    experience: 'Sólido',
    summary: 'Modales, menús y controles accesibles sin estilos impuestos sobre Tailwind.',
    accentColor: '#0284c7'
  },
  {
    id: 'daisyui',
    name: 'DaisyUI',
    category: 'Frontend',
    level: 86,
    experience: 'Sólido',
    summary: 'Prototipado y producción de interfaces limpias y temáticas sobre Tailwind CSS.',
    accentColor: '#059669'
  },
  {
    id: 'flowbite',
    name: 'Flowbite',
    category: 'Frontend',
    level: 84,
    experience: 'Sólido',
    summary: 'Componentes interactivos empresariales integrados en flujos HTML/Tailwind.',
    accentColor: '#1d4ed8'
  },
  {
    id: 'react-router',
    name: 'React Router',
    category: 'Frontend',
    level: 89,
    experience: 'Avanzado',
    summary: 'Enrutamiento dinámico, rutas protegidas y navegación fluida en aplicaciones SPA.',
    accentColor: '#b91c1c'
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'Frontend',
    level: 90,
    experience: 'Avanzado',
    summary: 'Empaquetado rápido, HMR instantáneo y optimización de builds para producción.',
    accentColor: '#7c3aed'
  },
  {
    id: 'jinja',
    name: 'Jinja',
    category: 'Frontend',
    level: 82,
    experience: 'Sólido',
    summary: 'Renderizado de plantillas dinámicas en servidor integradas con ecosistemas Python.',
    accentColor: '#991b1b'
  },
  {
    id: 'axios',
    name: 'Axios',
    category: 'Frontend',
    level: 90,
    experience: 'Avanzado',
    summary: 'Interceptores HTTP, manejo de tokens y comunicación robusta con APIs Django.',
    accentColor: '#4338ca'
  },

  // Backend & Datos (4)
  {
    id: 'python',
    name: 'Python',
    category: 'Backend & Datos',
    level: 91,
    experience: 'Principal',
    summary: 'Desarrollo backend limpio, automatización y lógica de negocio escalable.',
    accentColor: '#1e40af'
  },
  {
    id: 'django',
    name: 'Django',
    category: 'Backend & Datos',
    level: 90,
    experience: 'Principal',
    summary: 'ORM, vistas, APIs REST, autenticación, panel administrativo y seguridad.',
    accentColor: '#065f46'
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend & Datos',
    level: 80,
    experience: 'Sólido',
    summary: 'Entorno de ejecución JS, tooling moderno y servicios ligeros de soporte.',
    accentColor: '#15803d'
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Backend & Datos',
    level: 87,
    experience: 'Avanzado',
    summary: 'Diseño relacional, integridad referencial, consultas eficientes y migraciones.',
    accentColor: '#1d4ed8'
  },

  // DevOps & Flujo (6)
  {
    id: 'git',
    name: 'Git',
    category: 'DevOps & Flujo',
    level: 91,
    experience: 'Avanzado',
    summary: 'Control de versiones, ramas de trabajo, resolución de conflictos y releases.',
    accentColor: '#c2410c'
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'DevOps & Flujo',
    level: 90,
    experience: 'Avanzado',
    summary: 'Colaboración, gestión de repositorios y despliegue automatizado.',
    accentColor: '#1f2937'
  },
  {
    id: 'terminal',
    name: 'Terminal',
    category: 'DevOps & Flujo',
    level: 88,
    experience: 'Avanzado',
    summary: 'Administración CLI, scripts de build, entornos virtuales y diagnóstico rápido.',
    accentColor: '#374151'
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'DevOps & Flujo',
    level: 89,
    experience: 'Avanzado',
    summary: 'Despliegue continuo de aplicaciones React/Vite con previews y dominios.',
    accentColor: '#111827'
  },
  {
    id: 'cpanel',
    name: 'cPanel Hosting',
    category: 'DevOps & Flujo',
    level: 85,
    experience: 'Sólido',
    summary: 'Configuración de dominios, SSL, bases de datos y publicación en producción.',
    accentColor: '#ea580c'
  },
  {
    id: 'npm',
    name: 'NPM',
    category: 'DevOps & Flujo',
    level: 90,
    experience: 'Avanzado',
    summary: 'Gestión de dependencias, scripts de compilación y auditoría de paquetes.',
    accentColor: '#b91c1c'
  }
];
