import {
  CloudServiceDefinition,
  ContactLink,
  DashboardWidgetConfig,
  ExperienceItem,
  ProfileData,
  ProjectItem,
  SkillGroup,
  StatMetric,
} from '../models/portfolio.model';

export const PROFILE_DATA: ProfileData = {
  name: 'Arthur Smiths Primo',
  shortName: 'arthur-primo',
  photoUrl: 'profile.jpg',
  accountId: '1190-4821-7053',
  regionAws: 'sa-east-1 (Pelotas, RS)',
  regionAzure: 'brazilsouth (Pelotas, RS)',
  regionGcp: 'southamerica-east1 (Pelotas, RS)',
  gcpProjectId: 'arthur-primo-portfolio',
  location: {
    pt: 'Pelotas, RS · Disponível para remoto',
    en: 'Pelotas, RS, Brazil · Open to remote',
  },
  roleTitle: {
    pt: 'Desenvolvedor Full Stack',
    en: 'Full Stack Developer',
  },
  headline: {
    pt: 'Desenvolvedor Full Stack | TypeScript | Node.js | NestJS | Angular | React | AWS',
    en: 'Full Stack Developer | TypeScript | Node.js | NestJS | Angular | React | AWS',
  },
  summary: {
    pt: 'Desenvolvedor Full Stack com 4 anos de experiência em desenvolvimento web, atuando hoje com TypeScript, Node.js, NestJS, Angular e PostgreSQL em produção na AWS para mais de 1.500 usuários ativos. Experiência com APIs REST, arquitetura serverless (AWS Lambda, Amazon SQS, EventBridge Scheduler), processamento assíncrono com filas, integração de pagamentos (Stripe), emissão fiscal (Spedy) e servidores MCP. Projetos pessoais com React, Docker, Terraform (Azure) e CI/CD com GitHub Actions.',
    en: 'Full Stack Developer with 4 years of web development experience, currently working with TypeScript, Node.js, NestJS, Angular, and PostgreSQL in production on AWS serving 1,500+ active users. Experienced in REST APIs, serverless architecture (AWS Lambda, Amazon SQS, EventBridge Scheduler), asynchronous queue processing, payment integrations (Stripe), e-invoicing (Spedy), and MCP servers. Personal projects include React, Docker, Terraform (Azure), and CI/CD with GitHub Actions.',
  },
  availability: {
    pt: 'Disponível para novas oportunidades',
    en: 'Open to new opportunities',
  },
  education: {
    degree: {
      pt: 'Bacharelado em Ciência da Computação',
      en: 'B.S. in Computer Science',
    },
    institution: 'Unisinos',
    expectedGraduation: '12/2027',
  },
  languages: [
    {
      name: { pt: 'Português', en: 'Portuguese' },
      level: { pt: 'Nativo', en: 'Native' },
    },
    {
      name: { pt: 'Inglês', en: 'English' },
      level: { pt: 'Avançado (CCAA, 2020)', en: 'Advanced (CCAA, 2020)' },
    },
  ],
};

export const CLOUD_SERVICES: CloudServiceDefinition[] = [
  {
    key: 'home',
    route: '/',
    icon: 'grid',
    aws: {
      name: 'Console Home',
      shortName: 'Home',
      category: { pt: 'Visão Geral', en: 'Overview' },
      description: {
        pt: 'Painel inicial com widgets customizáveis, métricas e acessos recentes.',
        en: 'Initial dashboard with customizable widgets, metrics, and recent services.',
      },
      arnOrId: 'arn:aws:console:sa-east-1:809958511284:home',
    },
    azure: {
      name: 'Azure Portal Home',
      shortName: 'Home',
      category: { pt: 'Visão Geral', en: 'Overview' },
      description: {
        pt: 'Painel inicial com recursos, assinaturas e atividade recente.',
        en: 'Initial dashboard with resources, subscriptions, and recent activity.',
      },
      arnOrId: '/subscriptions/arthur-primo/home',
    },
    gcp: {
      name: 'Cloud Console Home',
      shortName: 'Welcome',
      category: { pt: 'Visão Geral', en: 'Overview' },
      description: {
        pt: 'Painel inicial com widgets customizáveis, métricas e acessos recentes.',
        en: 'Initial dashboard with customizable widgets, metrics, and recent services.',
      },
      arnOrId: 'projects/arthur-primo-portfolio/welcome',
    },
  },
  {
    key: 'iam',
    route: '/services/iam',
    icon: 'shield',
    aws: {
      name: 'IAM · Sobre & Skills',
      shortName: 'IAM',
      category: { pt: 'Segurança e Identidade', en: 'Security & Identity' },
      description: {
        pt: 'Perfil profissional, formação, idiomas e políticas de competências técnicas.',
        en: 'Professional profile, education, languages, and technical skill policies.',
      },
      arnOrId: 'arn:aws:iam::809958511284:user/arthur-primo',
    },
    azure: {
      name: 'Entra ID · Sobre & Skills',
      shortName: 'Entra ID',
      category: { pt: 'Identidade', en: 'Identity' },
      description: {
        pt: 'Perfil profissional, formação, idiomas e permissões técnicas.',
        en: 'Professional profile, education, languages, and technical roles.',
      },
      arnOrId: '/tenants/arthur-primo/users/arthur',
    },
    gcp: {
      name: 'IAM & Admin · Sobre & Skills',
      shortName: 'IAM & Admin',
      category: { pt: 'Segurança e Identidade', en: 'Security & Identity' },
      description: {
        pt: 'Perfil profissional, formação, idiomas e políticas de competências técnicas.',
        en: 'Professional profile, education, languages, and technical skill policies.',
      },
      arnOrId: 'projects/arthur-primo-portfolio/iam-admin/arthur-primo',
    },
  },
  {
    key: 'lambda',
    route: '/services/lambda',
    icon: 'zap',
    aws: {
      name: 'Lambda · Experiência',
      shortName: 'Lambda',
      category: { pt: 'Computação Serverless', en: 'Serverless Compute' },
      description: {
        pt: 'Funções em produção: trajetória na Acanto, Instituto Sigales e COINPEL.',
        en: 'Production workloads: career history at Acanto, Instituto Sigales, and COINPEL.',
      },
      arnOrId: 'arn:aws:lambda:sa-east-1:809958511284:function:career',
    },
    azure: {
      name: 'Azure Functions · Experiência',
      shortName: 'Functions',
      category: { pt: 'Computação', en: 'Compute' },
      description: {
        pt: 'Workloads em produção: trajetória na Acanto, Instituto Sigales e COINPEL.',
        en: 'Production workloads: career history at Acanto, Instituto Sigales, and COINPEL.',
      },
      arnOrId: '/resourceGroups/career/providers/Microsoft.Web/sites',
    },
    gcp: {
      name: 'Cloud Run functions · Experiência',
      shortName: 'Cloud Run',
      category: { pt: 'Computação Serverless', en: 'Serverless Compute' },
      description: {
        pt: 'Funções em produção: trajetória na Acanto, Instituto Sigales e COINPEL.',
        en: 'Production workloads: career history at Acanto, Instituto Sigales, and COINPEL.',
      },
      arnOrId: 'projects/arthur-primo-portfolio/locations/southamerica-east1/functions/career',
    },
  },
  {
    key: 's3',
    route: '/services/s3',
    icon: 'database',
    aws: {
      name: 'S3 · Projetos',
      shortName: 'S3',
      category: { pt: 'Armazenamento & Artefatos', en: 'Storage & Artifacts' },
      description: {
        pt: 'Buckets de projetos reais: Ragnarök Files (jogo com LLM), MCP Server, E-commerce NestJS/React, Terraform Azure e QR Code.',
        en: 'Real project buckets: Ragnarök Files (LLM game), MCP Server, NestJS/React E-commerce, Azure Terraform, and QR Code.',
      },
      arnOrId: 'arn:aws:s3:::arthur-primo-projects',
    },
    azure: {
      name: 'Blob Storage · Projetos',
      shortName: 'Storage',
      category: { pt: 'Armazenamento', en: 'Storage' },
      description: {
        pt: 'Containers de projetos reais no GitHub e arquiteturas cloud.',
        en: 'Real GitHub project containers and cloud architectures.',
      },
      arnOrId: '/resourceGroups/projects/storageAccounts/arthurprimo',
    },
    gcp: {
      name: 'Cloud Storage · Projetos',
      shortName: 'Cloud Storage',
      category: { pt: 'Armazenamento & Artefatos', en: 'Storage & Artifacts' },
      description: {
        pt: 'Buckets de projetos reais: Ragnarök Files (jogo com LLM), MCP Server, E-commerce NestJS/React, Terraform Azure e QR Code.',
        en: 'Real project buckets: Ragnarök Files (LLM game), MCP Server, NestJS/React E-commerce, Azure Terraform, and QR Code.',
      },
      arnOrId: 'gs://arthur-primo-projects',
    },
  },
  {
    key: 'cloudwatch',
    route: '/services/cloudwatch',
    icon: 'activity',
    aws: {
      name: 'CloudWatch · Métricas & Logs',
      shortName: 'CloudWatch',
      category: { pt: 'Observabilidade', en: 'Observability' },
      description: {
        pt: 'Métricas de impacto em produção, usuários ativos e logs cronológicos de entregas.',
        en: 'Production impact metrics, active users, and chronological delivery logs.',
      },
      arnOrId: 'arn:aws:cloudwatch:sa-east-1:809958511284:dashboard/impact',
    },
    azure: {
      name: 'Azure Monitor · Métricas & Logs',
      shortName: 'Azure Monitor',
      category: { pt: 'Monitoramento', en: 'Monitoring' },
      description: {
        pt: 'Métricas de impacto em produção e logs de entregas.',
        en: 'Production impact metrics and delivery logs.',
      },
      arnOrId: '/resourceGroups/observability/insights/impact',
    },
    gcp: {
      name: 'Cloud Monitoring · Métricas & Logs',
      shortName: 'Monitoring',
      category: { pt: 'Observabilidade', en: 'Observability' },
      description: {
        pt: 'Métricas de impacto em produção, usuários ativos e logs cronológicos de entregas.',
        en: 'Production impact metrics, active users, and chronological delivery logs.',
      },
      arnOrId: 'projects/arthur-primo-portfolio/dashboards/impact',
    },
  },
  {
    key: 'sns',
    route: '/services/sns',
    icon: 'mail',
    aws: {
      name: 'SNS / SES · Contato',
      shortName: 'SNS',
      category: { pt: 'Mensageria & Contato', en: 'Messaging & Contact' },
      description: {
        pt: 'Canais diretos de contato: e-mail, LinkedIn, GitHub e telefone.',
        en: 'Direct contact channels: email, LinkedIn, GitHub, and phone.',
      },
      arnOrId: 'arn:aws:sns:sa-east-1:809958511284:hire-arthur',
    },
    azure: {
      name: 'Communication Services · Contato',
      shortName: 'Contact',
      category: { pt: 'Mensageria', en: 'Messaging' },
      description: {
        pt: 'Canais diretos de contato: e-mail, LinkedIn, GitHub e telefone.',
        en: 'Direct contact channels: email, LinkedIn, GitHub, and phone.',
      },
      arnOrId: '/resourceGroups/contact/communicationServices/arthur',
    },
    gcp: {
      name: 'Pub/Sub · Contato',
      shortName: 'Pub/Sub',
      category: { pt: 'Mensageria & Contato', en: 'Messaging & Contact' },
      description: {
        pt: 'Canais diretos de contato: e-mail, LinkedIn, GitHub e telefone.',
        en: 'Direct contact channels: email, LinkedIn, GitHub, and phone.',
      },
      arnOrId: 'projects/arthur-primo-portfolio/topics/hire-arthur',
    },
  },
  {
    key: 'billing',
    route: '/services/billing',
    icon: 'dollar',
    aws: {
      name: 'Billing · Cost Explorer',
      shortName: 'Billing',
      category: { pt: 'Gerenciamento de Custos', en: 'Cost Management' },
      description: {
        pt: 'Onde o tempo foi investido: alocação estimada por tecnologia e empresa ao longo de 4 anos.',
        en: 'Where time was invested: estimated allocation by technology and company over 4 years.',
      },
      arnOrId: 'arn:aws:billing::809958511284:cost-explorer',
    },
    azure: {
      name: 'Cost Management',
      shortName: 'Cost Mgmt',
      category: { pt: 'Gerenciamento de Custos', en: 'Cost Management' },
      description: {
        pt: 'Onde o tempo foi investido: alocação estimada por tecnologia e empresa ao longo de 4 anos.',
        en: 'Where time was invested: estimated allocation by technology and company over 4 years.',
      },
      arnOrId: '/subscriptions/arthur-primo/providers/Microsoft.CostManagement',
    },
    gcp: {
      name: 'Billing',
      shortName: 'Billing',
      category: { pt: 'Gerenciamento de Custos', en: 'Cost Management' },
      description: {
        pt: 'Onde o tempo foi investido: alocação estimada por tecnologia e empresa ao longo de 4 anos.',
        en: 'Where time was invested: estimated allocation by technology and company over 4 years.',
      },
      arnOrId: 'projects/arthur-primo-portfolio/billingInfo',
    },
  },
  {
    key: 'architecture',
    route: '/services/architecture',
    icon: 'diagram',
    aws: {
      name: 'Application Composer',
      shortName: 'Composer',
      category: { pt: 'Arquitetura', en: 'Architecture' },
      description: {
        pt: 'Diagrama animado do pipeline assíncrono da Acanto: API, fila, workers, agendador e integrações.',
        en: 'Animated diagram of the Acanto async pipeline: API, queue, workers, scheduler and integrations.',
      },
      arnOrId: 'arn:aws:composer:sa-east-1:809958511284:project/acanto-async',
    },
    azure: {
      name: 'Architecture · Resource visualizer',
      shortName: 'Architecture',
      category: { pt: 'Arquitetura', en: 'Architecture' },
      description: {
        pt: 'Diagrama animado do pipeline assíncrono da Acanto: API, fila, workers, agendador e integrações.',
        en: 'Animated diagram of the Acanto async pipeline: API, queue, workers, scheduler and integrations.',
      },
      arnOrId: '/subscriptions/arthur-primo/resourceGroups/acanto/visualizer',
    },
    gcp: {
      name: 'Architecture Diagrams',
      shortName: 'Diagrams',
      category: { pt: 'Arquitetura', en: 'Architecture' },
      description: {
        pt: 'Diagrama animado do pipeline assíncrono da Acanto: API, fila, workers, agendador e integrações.',
        en: 'Animated diagram of the Acanto async pipeline: API, queue, workers, scheduler and integrations.',
      },
      arnOrId: 'projects/arthur-primo-portfolio/architecture/acanto-async',
    },
  },
];

export const STAT_METRICS: StatMetric[] = [
  {
    id: 'experience',
    value: '4',
    label: { pt: 'anos de experiência', en: 'years of experience' },
    detail: {
      pt: 'Desenvolvimento web em produção desde 2022',
      en: 'Web engineering in production since 2022',
    },
    trend: '2022 -> 2026',
    bars: [30, 48, 65, 82, 100],
  },
  {
    id: 'users',
    value: '1.500+',
    label: { pt: 'usuários ativos sustentados', en: 'active users supported' },
    detail: {
      pt: 'Plataformas Mais Plantões e ContabMed na Acanto',
      en: 'Mais Plantões and ContabMed platforms at Acanto',
    },
    trend: 'Mais Plantões + ContabMed',
    bars: [25, 42, 60, 78, 96],
  },
  {
    id: 'deliveries',
    value: '40+',
    label: { pt: 'entregas recentes na Acanto', en: 'recent deliveries at Acanto' },
    detail: {
      pt: 'Features, integrações fiscais/pagamento e otimizações SQL',
      en: 'Features, tax/payment integrations, and SQL optimizations',
    },
    trend: 'Daily deploys',
    bars: [45, 58, 70, 88, 95],
  },
  {
    id: 'automation',
    value: '100%',
    label: { pt: 'automação de cobrança e NF-e', en: 'billing & e-invoice automation' },
    detail: {
      pt: 'Stripe do zero no Sigales e emissão NF-e via Spedy na Acanto',
      en: 'End-to-end Stripe at Sigales & Spedy NF-e automation at Acanto',
    },
    trend: 'Stripe + Spedy',
    bars: [20, 50, 75, 90, 100],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    policyName: 'LanguagesAccessPolicy',
    title: { pt: 'Linguagens', en: 'Languages' },
    effect: 'Allow',
    items: ['TypeScript', 'JavaScript', 'PHP', 'Java', 'SQL', 'HTML5', 'CSS3'],
  },
  {
    id: 'backend',
    policyName: 'BackendServicesPolicy',
    title: { pt: 'Back-end & APIs', en: 'Back-end & APIs' },
    effect: 'Allow',
    items: ['Node.js', 'NestJS', 'Laravel', 'Spring Boot', 'APIs REST', 'JWT', 'Swagger/OpenAPI', 'Webhooks'],
  },
  {
    id: 'frontend',
    policyName: 'FrontendClientPolicy',
    title: { pt: 'Front-end', en: 'Front-end' },
    effect: 'Allow',
    items: ['Angular', 'React', 'Vite', 'Tailwind CSS', 'Bootstrap', 'jQuery'],
  },
  {
    id: 'database',
    policyName: 'DatabaseORMPolicy',
    title: { pt: 'Banco de Dados & ORMs', en: 'Databases & ORMs' },
    effect: 'Allow',
    items: ['PostgreSQL', 'Prisma ORM', 'MikroORM'],
  },
  {
    id: 'cloud',
    policyName: 'CloudDevOpsFullAccess',
    title: { pt: 'Cloud & DevOps', en: 'Cloud & DevOps' },
    effect: 'Allow',
    items: [
      'AWS Lambda',
      'Amazon SQS',
      'EventBridge Scheduler',
      'Amazon S3',
      'CloudWatch',
      'AWS Amplify',
      'Azure',
      'Terraform (IaC)',
      'Docker',
      'CI/CD (GitHub Actions)',
      'Git',
      'GitHub',
      'Bitbucket',
    ],
  },
  {
    id: 'ai-integrations',
    policyName: 'AIMCPAndIntegrationsPolicy',
    title: { pt: 'IA, MCP & Integrações', en: 'AI, MCP & Integrations' },
    effect: 'Allow',
    items: [
      'Model Context Protocol (MCP)',
      'Integração com LLMs',
      'Claude Code',
      'Stripe',
      'Spedy (NF-e)',
      'Blockchain (Pagamentos)',
      'Testes unitários & e2e',
      'Scrum',
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'acanto-fullstack',
    functionName: 'acanto-fullstack-prod',
    azureResourceName: 'func-acanto-fullstack-prod',
    gcpFunctionName: 'run-acanto-fullstack-prod',
    role: { pt: 'Desenvolvedor Full Stack', en: 'Full Stack Developer' },
    company: 'Acanto',
    location: 'Pelotas, RS',
    period: { pt: '02/2026 – Atual', en: '02/2026 – Present' },
    environment: 'production',
    runtime: 'Node.js / NestJS / Angular / AWS Serverless',
    triggers: ['API Gateway', 'Amazon SQS', 'EventBridge Scheduler', 'Stripe Webhook', 'MCP Server'],
    stack: ['TypeScript', 'NestJS', 'Angular', 'Prisma ORM', 'PostgreSQL', 'AWS Lambda', 'SQS', 'EventBridge', 'S3', 'CloudWatch', 'Amplify', 'Stripe', 'Spedy', 'MCP'],
    bullets: {
      pt: [
        'Sustento 1.500+ usuários ativos nas plataformas Mais Plantões e ContabMed, desenvolvendo APIs REST com NestJS, TypeScript, Prisma ORM e PostgreSQL e interfaces em Angular.',
        'Automatizei a emissão de notas fiscais eletrônicas da plataforma ao integrar sozinho a API da Spedy, eliminando a emissão manual.',
        'Tirei do fluxo síncrono da API o processamento pesado e agendado ao implementar uma fila assíncrona com Amazon SQS, AWS Lambda e Amazon EventBridge Scheduler.',
        'Desenvolvo e mantenho serviços em ambiente serverless na AWS (Lambda, S3, CloudWatch, Amplify), com deploys diários e monitoramento de logs em produção.',
        'Eliminei gargalos de performance identificados em produção ao otimizar queries críticas em PostgreSQL com Prisma.',
        'Aumentei a confiabilidade dos processos financeiros ao colaborar na integração do gateway de pagamentos Stripe.',
        'Dei autonomia aos contadores da empresa para consultar o fechamento mensal sem acionar o time de desenvolvimento, ao criar por iniciativa própria um servidor MCP (Model Context Protocol) que integra o sistema a assistentes de IA.',
        'Entreguei 40+ itens entre features, mudanças de design e correções de bugs em um time de 3 desenvolvedores, com Git, Bitbucket e Scrum.',
      ],
      en: [
        'Support 1,500+ active users across Mais Plantões and ContabMed platforms, building REST APIs with NestJS, TypeScript, Prisma ORM, and PostgreSQL alongside Angular frontends.',
        'Automated electronic invoice (NF-e) issuance by independently integrating the Spedy API, eliminating manual invoicing.',
        'Offloaded heavy and scheduled workloads from synchronous API requests by building an asynchronous pipeline with Amazon SQS, AWS Lambda, and Amazon EventBridge Scheduler.',
        'Build and maintain AWS serverless services (Lambda, S3, CloudWatch, Amplify) with daily deployments and production log monitoring.',
        'Eliminated production performance bottlenecks by optimizing critical PostgreSQL queries in Prisma.',
        'Increased reliability of financial workflows by collaborating on Stripe payment gateway integration.',
        'Empowered company accountants to query monthly closings independently by taking the initiative to build an MCP (Model Context Protocol) server connecting the system to AI assistants.',
        'Delivered 40+ items across features, design updates, and bug fixes in a 3-developer agile team using Git, Bitbucket, and Scrum.',
      ],
    },
  },
  {
    id: 'acanto-intern',
    functionName: 'acanto-fullstack-intern',
    azureResourceName: 'func-acanto-intern',
    gcpFunctionName: 'run-acanto-intern',
    role: { pt: 'Estagiário em Desenvolvimento Full Stack', en: 'Full Stack Developer Intern' },
    company: 'Acanto',
    location: 'Pelotas, RS',
    period: { pt: '02/2025 – 02/2026', en: '02/2025 – 02/2026' },
    environment: 'internship',
    runtime: 'Angular / NestJS / PostgreSQL',
    triggers: ['REST API', 'Relational Modeling'],
    stack: ['Angular', 'NestJS', 'TypeScript', 'PostgreSQL', 'Prisma ORM'],
    bullets: {
      pt: [
        'Desenvolvi desde o início funcionalidades full stack com Angular e NestJS para as plataformas Mais Plantões e ContabMed, sendo promovido a Desenvolvedor Full Stack em 1 ano.',
        'Contribuí com modelagem de banco de dados relacional e otimização de queries críticas em PostgreSQL.',
      ],
      en: [
        'Built end-to-end full stack features using Angular and NestJS for Mais Plantões and ContabMed, earning promotion to Full Stack Developer within 1 year.',
        'Contributed to relational database modeling and optimization of critical PostgreSQL queries.',
      ],
    },
  },
  {
    id: 'sigales-intern',
    functionName: 'sigales-agrobrand-billing',
    azureResourceName: 'func-sigales-agrobrand',
    gcpFunctionName: 'run-sigales-agrobrand',
    role: { pt: 'Estagiário em Desenvolvimento Full Stack', en: 'Full Stack Developer Intern' },
    company: 'Instituto Sigales',
    location: 'Pelotas, RS',
    period: { pt: '01/2025 – 07/2025', en: '01/2025 – 07/2025' },
    environment: 'internship',
    runtime: 'PHP / Laravel / Stripe / Blockchain',
    triggers: ['Stripe Webhooks', 'Blockchain Checkout'],
    stack: ['PHP', 'Laravel', 'Stripe', 'Blockchain'],
    bullets: {
      pt: [
        'Automatizei 100% do processo de cobrança da startup, antes inexistente, ao integrar sozinho e do zero o gateway de pagamentos Stripe à plataforma Agrobrand (PHP/Laravel).',
        'Entreguei 15 novas features e correções de bugs, incluindo funcionalidades de pagamento em blockchain e ajustes de design.',
        'Fui um dos primeiros desenvolvedores do produto, construindo a base técnica da aplicação na fase pré-lançamento.',
      ],
      en: [
        'Automated 100% of the startup billing workflow from scratch by independently integrating Stripe into the Agrobrand platform (PHP/Laravel).',
        'Delivered 15 new features and bug fixes, including blockchain payment capabilities and UI refinements.',
        'Acted as one of the earliest developers on the product, building its core technical foundation pre-launch.',
      ],
    },
  },
  {
    id: 'coinpel-intern',
    functionName: 'coinpel-gov-modernization',
    azureResourceName: 'func-coinpel-laravel',
    gcpFunctionName: 'run-coinpel-laravel',
    role: { pt: 'Estagiário em Desenvolvimento Full Stack', en: 'Full Stack Developer Intern' },
    company: 'COINPEL',
    location: 'Pelotas, RS',
    period: { pt: '10/2022 – 10/2024', en: '10/2022 – 10/2024' },
    environment: 'internship',
    runtime: 'PHP / Laravel / JavaScript',
    triggers: ['Internal Municipal Systems (~100 users each)'],
    stack: ['PHP', 'Laravel', 'JavaScript', 'jQuery', 'SQL'],
    bullets: {
      pt: [
        'Modernizei sistemas internos da administração pública municipal, usados por ~100 usuários cada, ao introduzir o framework Laravel do zero.',
        'Desenvolvi e mantive funcionalidades full stack (back-end e front-end) em PHP, Laravel, JavaScript e jQuery.',
      ],
      en: [
        'Modernized internal municipal government systems serving ~100 users each by introducing the Laravel framework from scratch.',
        'Developed and maintained full stack features across PHP, Laravel, JavaScript, and jQuery.',
      ],
    },
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ragnarok-files',
    bucketName: 's3://arthur-projects/ragnarok-files',
    azureContainerName: 'blob/ragnarok-files',
    gcpBucketName: 'gs://arthur-primo-projects/ragnarok-files',
    name: {
      pt: 'Ragnarök Files',
      en: 'Ragnarök Files',
    },
    description: {
      pt: 'Jogo de mistério com mitologia nórdica em que os suspeitos são interpretados por um LLM local com memória via RAG. O jogador os interroga em texto livre e um LLM-as-a-judge avalia a acusação final. Tudo medido por evals: ~95% de acerto no classificador de pistas, 99% hit@3 na busca e 0/12 vazamentos sob ataque.',
      en: 'Norse-mythology mystery game where suspects are played by a local LLM with RAG-backed memory. Players interrogate them in free text and an LLM-as-a-judge grades the final accusation. Every decision is backed by evals: ~95% clue-classifier accuracy, 99% hit@3 retrieval, and 0/12 secret leaks under attack.',
    },
    architectureNote: {
      pt: 'Monorepo com Clean Architecture: RAG híbrido (vetor + full-text, RRF) no pgvector filtrado por permissão, cadeia de prompts, guardrails em camadas, tracing por chamada e servidor MCP. O LLM fica atrás de um port, então trocar de provedor é escrever um adapter.',
      en: 'Clean Architecture monorepo: permission-filtered hybrid RAG (vector + full-text, RRF) on pgvector, prompt chain, layered guardrails, per-call tracing, and an MCP server. The LLM sits behind a port, so switching providers means writing one adapter.',
    },
    stack: ['TypeScript', 'Phaser', 'Fastify', 'Ollama', 'pgvector', 'RAG', 'MCP', 'Turborepo'],
    badge: 'AI · LLM Game',
    cloudTags: ['ai', 'fullstack'],
    repoUrl: 'https://github.com/Arthurp11/ragnarok-files',
    repoName: 'Arthurp11/ragnarok-files',
    preview: {
      src: 'projects/ragnarok-files-demo.mp4',
      alt: {
        pt: 'Partida de Ragnarök Files: o jogador examina pistas, interroga Fafnir em texto livre e faz a acusação',
        en: 'A Ragnarök Files run: the player examines clues, interrogates Fafnir in free text, and makes the accusation',
      },
    },
  },
  {
    id: 'mcp-brasil-api',
    bucketName: 's3://arthur-projects/mcp-brasil-api',
    azureContainerName: 'blob/mcp-brasil-api',
    gcpBucketName: 'gs://arthur-primo-projects/mcp-brasil-api',
    name: {
      pt: 'MCP Brasil API Server',
      en: 'MCP Brasil API Server',
    },
    description: {
      pt: 'Servidor Model Context Protocol (MCP) em TypeScript que conecta assistentes de IA a dados públicos brasileiros: CEP, CNPJ, feriados, municípios IBGE, DDD, bancos, câmbio e tabela FIPE.',
      en: 'TypeScript Model Context Protocol (MCP) server giving AI assistants access to Brazilian public data: ZIP codes (CEP), CNPJ, holidays, IBGE municipalities, area codes, banks, exchange rates, and FIPE vehicle prices.',
    },
    architectureNote: {
      pt: 'Arquitetura orientada a ferramentas (MCP Tools) com tipagem estrita em TypeScript para consumo direto por LLMs.',
      en: 'Tool-oriented MCP architecture with strict TypeScript schemas for direct LLM consumption.',
    },
    stack: ['TypeScript', 'Node.js', 'MCP', 'REST Integration', 'AI Tools'],
    badge: 'AI · MCP Server',
    cloudTags: ['ai', 'fullstack'],
    repoUrl: 'https://github.com/Arthurp11/mcp-brasil-api',
    repoName: 'Arthurp11/mcp-brasil-api',
  },
  {
    id: 'ecommerce-api',
    bucketName: 's3://arthur-projects/ecommerce-api-nest',
    azureContainerName: 'blob/ecommerce-api-nest',
    gcpBucketName: 'gs://arthur-primo-projects/ecommerce-api-nest',
    name: {
      pt: 'E-commerce API (NestJS + MikroORM)',
      en: 'E-commerce API (NestJS + MikroORM)',
    },
    description: {
      pt: 'API REST robusta com autenticação JWT (access e refresh token), RBAC, carrinho, pedidos com baixa de estoque transacional, webhook de pagamento, Swagger/OpenAPI, rate limiting, testes unitários/e2e, Docker multi-stage e CI/CD.',
      en: 'Production-grade REST API featuring JWT auth (access & refresh tokens), RBAC, cart, transactional stock-deduction orders, payment webhooks, Swagger/OpenAPI, rate limiting, unit/e2e tests, multi-stage Docker, and CI/CD.',
    },
    architectureNote: {
      pt: 'Transações ACID no PostgreSQL via MikroORM, pipeline automatizado no GitHub Actions e containerização otimizada.',
      en: 'ACID transactions in PostgreSQL via MikroORM, automated GitHub Actions pipeline, and multi-stage Docker build.',
    },
    stack: ['NestJS', 'TypeScript', 'MikroORM', 'PostgreSQL', 'Docker', 'GitHub Actions', 'Swagger', 'Jest'],
    badge: 'Backend · CI/CD',
    cloudTags: ['fullstack'],
    repoUrl: 'https://github.com/Arthurp11/ecommerce-api-with-nest-and-mikroorm',
    repoName: 'Arthurp11/ecommerce-api-with-nest-and-mikroorm',
  },
  {
    id: 'ecommerce-web',
    bucketName: 's3://arthur-projects/ecommerce-app-react',
    azureContainerName: 'blob/ecommerce-app-react',
    gcpBucketName: 'gs://arthur-primo-projects/ecommerce-app-react',
    name: {
      pt: 'E-commerce Web App (React)',
      en: 'E-commerce Web App (React)',
    },
    description: {
      pt: 'Interface web em React e TypeScript integrada à E-commerce API, contando com fluxo de autenticação e painel administrativo para gestão de pedidos e catálogo.',
      en: 'React and TypeScript web storefront integrated with the E-commerce API, featuring user authentication and an admin dashboard for order management.',
    },
    architectureNote: {
      pt: 'SPA modular com Vite, gerenciamento de sessão JWT e integração direta aos endpoints OpenAPI do back-end.',
      en: 'Modular Vite SPA with JWT session management integrated with the NestJS backend.',
    },
    stack: ['React', 'TypeScript', 'Vite', 'REST API'],
    badge: 'Frontend · React',
    cloudTags: ['fullstack'],
    repoUrl: 'https://github.com/Arthurp11/ecommerce-app-with-react',
    repoName: 'Arthurp11/ecommerce-app-with-react',
  },
  {
    id: 'terraform-azure',
    bucketName: 's3://arthur-projects/terraform-azure-iac',
    azureContainerName: 'blob/terraform-azure-iac',
    gcpBucketName: 'gs://arthur-primo-projects/terraform-azure-iac',
    name: {
      pt: 'Infraestrutura como Código na Azure (Terraform)',
      en: 'Azure Infrastructure as Code (Terraform)',
    },
    description: {
      pt: 'Provisionamento declarativo com Terraform para ambiente Azure: VM Linux, rede virtual (VNet), subnet, IP público e regras de firewall (NSG) para hospedar uma API NestJS.',
      en: 'Declarative Terraform IaC provisioning an Azure environment: Linux VM, Virtual Network (VNet), subnet, public IP, and Network Security Group (NSG) rules to host a NestJS API.',
    },
    architectureNote: {
      pt: 'Infraestrutura reprodutível multi-camada com isolamento de rede via NSG e automação de bootstrap.',
      en: 'Reproducible layered cloud infrastructure with NSG network isolation.',
    },
    stack: ['Terraform', 'HCL', 'Microsoft Azure', 'Linux VM', 'VNet / NSG'],
    badge: 'IaC · Azure',
    cloudTags: ['azure'],
    repoUrl: 'https://github.com/Arthurp11/terraform-project',
    repoName: 'Arthurp11/terraform-project',
  },
  {
    id: 'qrcode-aws-java',
    bucketName: 's3://arthur-projects/qrcode-generator-s3',
    azureContainerName: 'blob/qrcode-generator-s3',
    gcpBucketName: 'gs://arthur-primo-projects/qrcode-generator-s3',
    name: {
      pt: 'Sistema de Geração e Leitura de QR Code',
      en: 'QR Code Generator & Reader API',
    },
    description: {
      pt: 'API back-end em Java e Spring Boot para geração e leitura de QR Codes, com containerização Docker e upload/armazenamento direto dos arquivos na nuvem via Amazon S3.',
      en: 'Java & Spring Boot backend API for QR Code generation and decoding, containerized with Docker and storing generated assets directly in Amazon S3.',
    },
    architectureNote: {
      pt: 'Integração direta com AWS SDK para persistência de objetos binários em bucket S3.',
      en: 'Direct AWS SDK integration for binary asset persistence in Amazon S3.',
    },
    stack: ['Java', 'Spring Boot', 'Docker', 'AWS S3'],
    badge: 'Java · AWS S3',
    cloudTags: ['aws', 'fullstack'],
    repoUrl: 'https://github.com/Arthurp11/qrcode-generator-with-aws-and-docker',
    repoName: 'Arthurp11/qrcode-generator-with-aws-and-docker',
  },
];

export const CONTACT_LINKS: ContactLink[] = [
  {
    id: 'email',
    label: { pt: 'E-mail', en: 'Email' },
    value: 'arthurp1190@gmail.com',
    href: 'mailto:arthurp1190@gmail.com',
    copyable: true,
    protocol: 'SES / SMTP',
  },
  {
    id: 'github',
    label: { pt: 'GitHub', en: 'GitHub' },
    value: 'github.com/Arthurp11',
    href: 'https://github.com/Arthurp11',
    copyable: true,
    protocol: 'HTTPS / Git',
  },
  {
    id: 'linkedin',
    label: { pt: 'LinkedIn', en: 'LinkedIn' },
    value: 'linkedin.com/in/arthur-primo',
    href: 'https://linkedin.com/in/arthur-primo',
    copyable: true,
    protocol: 'HTTPS',
  },
  {
    id: 'phone',
    label: { pt: 'Telefone / WhatsApp', en: 'Phone / WhatsApp' },
    value: '(53) 99902-5022',
    href: 'tel:+5553999025022',
    copyable: true,
    protocol: 'TEL / SMS',
  },
];

export const DEFAULT_WIDGETS: DashboardWidgetConfig[] = [
  {
    id: 'welcome',
    title: { pt: 'Bem-vindo ao Console do Arthur', en: "Welcome to Arthur's Console" },
    span: 'wide',
    visible: true,
  },
  {
    id: 'recently-visited',
    title: { pt: 'Serviços visitados recentemente', en: 'Recently visited' },
    span: 'half',
    visible: true,
  },
  {
    id: 'career-health',
    title: { pt: 'Health da Carreira & Timeline', en: 'Career Health & Timeline' },
    span: 'half',
    visible: true,
  },
  {
    id: 'cloudwatch-metrics',
    title: { pt: 'Métricas de Impacto (CloudWatch)', en: 'Impact Metrics (CloudWatch)' },
    span: 'half',
    visible: true,
  },
  {
    id: 'featured-projects',
    title: { pt: 'Buckets de Projetos em Destaque (S3)', en: 'Featured Project Buckets (S3)' },
    span: 'wide',
    visible: true,
  },
  {
    id: 'quick-actions',
    title: { pt: 'Ações Rápidas & Exploração', en: 'Quick Actions & Explore' },
    span: 'half',
    visible: true,
  },
];
