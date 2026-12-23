const projects = [
  {
    slug: 'retail',
    image: 'commerce',
    name: 'Kering & Auchan Retail',
    category: 'High-traffic e-commerce & resilience',
    title: 'What happens when everyone checks out at once?',
    context: 'At Kering and Auchan Retail, I built features in TypeScript, from the storefront to the Node.js services behind it. The busiest days were the ones we designed for.',
    contribution: 'A rush of orders can push one service to its limit while the rest of the store runs comfortably. We used distributed Kafka and dedicated PIMs & DAMs.',
    stack: ['TypeScript', 'Node.js', 'PostgreSQL', 'Microservices', 'Docker']
  },
  {
    slug: 'outreach',
    image: 'hubspot',
    name: 'HubSpot & Lemlist',
    category: 'Marketing automation & sales outreach',
    title: 'One less tab between a lead and a follow-up.',
    context: 'I led a team building React extensions and public Marketplace apps, and connected the HubSpot API to AI workflows in n8n.',
    contribution: 'At Lemlist, I worked on the CRM team. We built the part of the outreach platform that helps reps sync their data and stay in Lemlist to ease the workflow even further.',
    stack: ['React', 'TypeScript', 'HubSpot API', 'n8n']
  },
  {
    slug: 'openpaas',
    image: 'openpaas',
    name: 'OpenPaaS',
    category: 'Open source & JavaScript architecture',
    title: 'JavaScript I’d be happy to inherit.',
    context: 'LINAGORA’s open-source collaboration platform was a pioneer in modern JS best practices. Even with a codebase that size, the boundaries between modules were clear and code quality top-notch, with high availability and resilience as core product features.',
    contribution: 'I worked across Angular and Node.js, with automated tests to catch regressions when we refactored. While adding internationalization, I also contributed to node-i18n, the open-source library we relied on.',
    stack: ['JavaScript', 'Node.js', 'Angular', 'MongoDB']
  },
  {
    slug: 'healthcare',
    image: 'healthcare',
    name: 'Healthcare platforms',
    category: 'Health data security · HDS & ISO 27001',
    title: 'Who can read a patient record, and how do we prove it?',
    context: 'I’ve created several healthcare projects, including secure backends for sensitive health data combining security, high volumes & resilience.',
    contribution: 'I took part in security audits and worked with France’s HDS hosting requirements and ISO 27001 controls.',
    stack: ['Backend security', 'HDS', 'ISO 27001', 'Security audits']
  }
];

const skills = [
  {
    title: 'Front end',
    detail: 'I build interfaces for people who spend their day in them, from internal tools to extensions that run inside HubSpot.',
    stack: 'React · Vue.js 3 · TypeScript · Tailwind CSS'
  },
  {
    title: 'Back end & data',
    detail: 'I design the data models, APIs and microservices behind high-traffic e-commerce platforms.',
    stack: 'Node.js · PostgreSQL · MongoDB · Redis · Prisma'
  },
  {
    title: 'AI & automation',
    detail: 'I build AI workflows to automate repetitive tasks like sorting support requests.',
    stack: 'AI agents · RAG · Webhooks · TypeScript'
  },
  {
    title: 'Cloud & DevOps',
    detail: 'I set up cloud environments, automate deployments and monitor how applications behave in production.',
    stack: 'AWS · Docker · CI/CD · Nginx · ELK'
  }
];
