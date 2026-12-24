export type WorkProject = {
  id: string;
  name: string;
  category: string;
  role: string;
  stack: readonly string[];
  description: string;
  url?: string;
  image: string;
  imageAlt: string;
  fullImage?: string;
  headline: string;
  overview: string;
  challenge: string;
  approach: string;
  contribution: readonly { title: string; detail: string }[];
  outcome: string;
  figures?: readonly { value: string; label: string }[];
};

export const workProjects: readonly WorkProject[] = [
  {
    id: "acrylica", name: "Acrylica", category: "Branding & signage", role: "Frontend development",
    stack: ["Nuxt", "Tailwind CSS", "Nuxt UI", "Motion-v"],
    description: "Built the services site, filterable project gallery, and enquiry flow for a signage studio.",
    url: "https://acrylicaa.com/",
    image: "/projects-videos/acrylica-poster.webp", fullImage: "/images/projects/acrylica-full.webp",
    imageAlt: "Acrylica website showing its signage work and services",
    headline: "A studio’s work, made easy to explore.",
    overview: "Acrylica needed a digital home that could explain a broad range of signage and production services while letting visitors see finished work. I built the responsive site and its main paths from services to portfolio to enquiry.",
    challenge: "A service catalogue can become a long list. The site needed to show the craft behind each offering and give prospective clients a direct route to the right examples and a quote request.",
    approach: "I paired an editorial services story with a filterable project gallery and a concise enquiry flow. Motion is used to guide the reading order without hiding content or slowing down the core journey.",
    contribution: [
      { title: "Service storytelling", detail: "Built sections for signage, printing, branding, and fabrication with a clear hierarchy and responsive layouts." },
      { title: "Work discovery", detail: "Developed a gallery with category filtering so visitors can narrow the work to what matters to them." },
      { title: "Enquiry path", detail: "Connected the contact experience to the services and portfolio journey, keeping a quote request within reach." },
    ],
    outcome: "A live site that turns a varied production portfolio into a clear path from discovery to enquiry.",
  },
  {
    id: "bitlogicx", name: "Bitlogicx", category: "Software & AI", role: "Full-stack development",
    stack: ["Nuxt", "Nuxt UI", "Drizzle ORM", "MySQL"],
    description: "Built the company site and admin platform for services, products, careers, and case studies.",
    url: "https://bitlogicx.com/",
    image: "/projects-videos/bitlogicx-poster.webp", imageAlt: "Bitlogicx company website",
    headline: "One platform for the company and its content.",
    overview: "Bitlogicx presents its services, products, careers, and client work on one website. I built both the public experience and the admin platform that manages this content.",
    challenge: "The public site needed to feel consistent across several kinds of content, while the team needed a practical way to update them without changing page code.",
    approach: "I treated the website and its dashboard as connected parts of one product: reusable public layouts, structured content, and management flows for the areas the company updates most often.",
    contribution: [
      { title: "Public experience", detail: "Built responsive pages for services, products, company information, careers, and case studies." },
      { title: "Content dashboard", detail: "Developed management views and forms for the content that appears on the public site." },
      { title: "Data layer", detail: "Connected server routes and data models using Drizzle ORM and MySQL." },
    ],
    outcome: "A live company site backed by an admin platform for its changing content.",
  },
  {
    id: "ai-export", name: "AI Export", category: "AI consulting", role: "Frontend development",
    stack: ["Nuxt", "Tailwind CSS"],
    description: "Built an AI consulting site with service, industry, product, and pricing pages.",
    url: "https://ai-export.vercel.app/",
    image: "/projects-videos/ai-export-poster.webp", fullImage: "/images/projects/ai-export-full.webp",
    imageAlt: "AI Export consulting website",
    headline: "Making AI services easier to understand.",
    overview: "AI Export brings consulting services, industry use cases, products, and pricing into one public experience. I built the frontend for visitors evaluating what the company offers and where to start.",
    challenge: "The subject spans different audiences and levels of familiarity. The site needed to make the offering legible without making visitors read every page before taking action.",
    approach: "I organized the frontend around clear service and industry paths, with product and pricing pages for visitors ready to compare options.",
    contribution: [
      { title: "Service paths", detail: "Built pages that explain the consulting offer and route visitors to relevant details." },
      { title: "Industry and product pages", detail: "Created consistent layouts for sector-specific use cases and product information." },
      { title: "Responsive delivery", detail: "Implemented the interface across desktop and mobile with a shared visual language." },
    ],
    outcome: "A live consulting site with a clearer route from interest to the right service or product.",
  },
  {
    id: "psi-algebra", name: "PSI Algebra", category: "Privacy, security & AI", role: "Full-stack development",
    stack: ["Nuxt", "Nuxt UI", "i18n", "GSAP"],
    description: "Built a multilingual consulting site with service plans and a content management dashboard.",
    url: "https://psialgebra.com/",
    image: "/projects-videos/psi-algebra-poster.webp", fullImage: "/images/projects/psi-algebra-full.webp",
    imageAlt: "PSI Algebra privacy and security consulting website",
    headline: "A complex offer, structured for clarity.",
    overview: "PSI Algebra combines privacy, security, and AI consulting in a multilingual site. I built the public experience and a dashboard for managing its content.",
    challenge: "Several specialist services and plans had to remain understandable in more than one language, while still being straightforward for the team to maintain.",
    approach: "I used a repeatable service structure, consistent plan presentation, and localized navigation and content patterns. The admin experience supports updates to the public material.",
    contribution: [
      { title: "Localized interface", detail: "Implemented multilingual pages and navigation for the public site." },
      { title: "Services and plans", detail: "Built service and pricing views that make different consulting options easier to compare." },
      { title: "Admin dashboard", detail: "Developed content management screens for the information shown publicly." },
    ],
    outcome: "A live multilingual consulting experience with a maintainable content workflow.",
  },
  {
    id: "cleovici", name: "Cleovici", category: "Fintech consulting", role: "Full-stack development",
    stack: ["Nuxt", "i18n", "PostgreSQL", "GSAP"],
    description: "Built a multilingual fintech site with product pages, plans, and an admin dashboard.",
    url: "https://cleovici.com/",
    image: "/projects-videos/cleovici-poster.webp", fullImage: "/images/projects/cleovici-full.webp",
    imageAlt: "Cleovici fintech website",
    headline: "A multilingual home for fintech products.",
    overview: "Cleovici needed to explain its fintech offer through product pages and plans in multiple languages. I built the public site and the dashboard behind its content.",
    challenge: "Product information and plan details needed a consistent structure so visitors could understand the offer across languages and screen sizes.",
    approach: "I developed reusable product and plan patterns, localized the key journeys, and connected the content to an admin dashboard.",
    contribution: [
      { title: "Product experience", detail: "Built the public product and plan pages with responsive layouts." },
      { title: "Multilingual delivery", detail: "Implemented language-aware navigation and content presentation." },
      { title: "Content operations", detail: "Developed dashboard views and a PostgreSQL-backed content workflow." },
    ],
    outcome: "A live fintech site that presents products consistently and supports ongoing updates.",
  },
  {
    id: "lssu", name: "LSSU · OLA TMS", category: "Training management", role: "Frontend contributor · team of three",
    stack: ["Nuxt", "Nuxt UI", "Pinia", "i18n"],
    description: "Contributed to OLA’s training platform, including dashboards, role-based workflows, and bilingual interfaces.",
    url: "https://lssu.ola.om/", image: "/images/projects/lssu-screen.png",
    imageAlt: "Screenshot of the public OLA training platform website",
    headline: "Training operations across organizations.",
    overview: "OLA TMS is a training platform for logistics stakeholders in Oman. I contributed to its frontend alongside two other developers, working across dashboards, multi-role interfaces, and the workflows that move applications through review and enrollment.",
    challenge: "Organizations, learners, providers, and administrators need different views of the same training process. The interface had to make each step clear while supporting permission boundaries and Arabic right-to-left layouts.",
    approach: "Our team organized the product around role-specific dashboards and shared interface patterns. I worked on the frontend flows for applications, approvals, analytics, and bilingual presentation.",
    contribution: [
      { title: "Role-based workspaces", detail: "Contributed to dashboard views and permission-aware interfaces for the platform’s six user roles." },
      { title: "Application workflow", detail: "Built and refined frontend steps for training applications, reviews, approvals, and enrollments." },
      { title: "Bilingual UI", detail: "Worked on English and Arabic layouts, including right-to-left presentation." },
    ],
    outcome: "The platform supports a large training ecosystem across organizations and learners. These are platform-wide figures that reflect the wider team’s work.",
    figures: [{ value: "250+", label: "organizations" }, { value: "15,000+", label: "active users" }, { value: "8,000+", label: "enrollments" }],
  },
  {
    id: "sip", name: "SIP · OPAL STMS", category: "Transport management", role: "Frontend contributor · team of three",
    stack: ["Nuxt", "Nuxt UI", "Socket.io", "i18n"],
    description: "Contributed to transport dashboards, live updates, reporting, and Arabic/English workflows.",
    url: "https://sip.opaloman.om/", image: "/images/projects/sip-screen.png",
    imageAlt: "Screenshot of the public OPAL Smart Integrated Platform website",
    headline: "A clearer view of transport operations.",
    overview: "OPAL STMS brings transport operations into a shared platform. I contributed to the frontend alongside two other developers, across operational modules, reporting, live data, and bilingual interfaces.",
    challenge: "Transport teams need to move between vehicles, drivers, journeys, compliance, and reporting without losing context. The experience also needs to stay useful as live status changes arrive.",
    approach: "Our team built consistent module patterns and dashboards across the product. I worked on data-heavy views, reporting flows, live updates with Socket.io, and Arabic right-to-left support.",
    contribution: [
      { title: "Operational modules", detail: "Contributed to interfaces for vehicles, drivers, journeys, and related transport workflows." },
      { title: "Reporting and live data", detail: "Built reporting views and real-time update patterns for changing operational information." },
      { title: "Shared UI patterns", detail: "Helped reduce repeated frontend code across modules while keeping English and Arabic layouts consistent." },
    ],
    outcome: "A broad operational platform with reusable frontend patterns across modules and reports. These are product-wide figures that reflect the wider team’s work.",
    figures: [{ value: "19", label: "modules" }, { value: "13", label: "reports" }, { value: "40%", label: "less UI boilerplate" }],
  },
];

export function getWorkProject(id: string) {
  return workProjects.find((project) => project.id === id);
}
