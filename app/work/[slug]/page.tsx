import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { HeroNavigation } from "@/components/hero/hero-navigation";
import { FooterWordmark } from "@/components/contact/footer-wordmark";
import ShinyText from "@/components/react-bits/ShinyText";
import { TitleReveal } from "@/components/ui/title-reveal";
import { createMetadata } from "@/lib/metadata";
import { getWorkProject, workProjects } from "@/lib/work";
import thumbs from "@/lib/project-thumbs.json";
import styles from "./work.module.css";

type PageProps = { params: Promise<{ slug: string }> };

const thumbFor = (id: string, fallback: string) => thumbs[id as keyof typeof thumbs] ?? fallback;

export function generateStaticParams() {
  return workProjects.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getWorkProject(slug);
  if (!project) return {};
  return createMetadata({ title: `${project.name} — Case study`, description: project.description, path: `/work/${project.id}` });
}

export default async function WorkPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getWorkProject(slug);
  if (!project) notFound();
  const index = workProjects.findIndex(({ id }) => id === slug);
  const next = workProjects[(index + 1) % workProjects.length]!;
  const host = project.url ? new URL(project.url).hostname : undefined;

  return (
    <div>
      <HeroNavigation base="/" solid />
      <main id="main-content" className={styles.page}>
        <nav className={styles.topline} aria-label="Case study navigation">
          <Link href="/#projects" className={styles.back}><ArrowLeft size={17} aria-hidden="true" /> All work</Link>
          <span className={styles.count}>Project {index + 1} of {workProjects.length}</span>
          <Link href={`/work/${next.id}`} className={styles.back}>Next <ArrowRight size={17} aria-hidden="true" /></Link>
        </nav>

        {/* Hero: the project name is the one shining line on the page; its promise sits under it in plain ink. */}
        <header className={styles.hero}>
          <h1>
            <TitleReveal><span className={styles.name}><ShinyText text={project.name} speed={2.8} delay={1.2} color="var(--accent)" shineColor="var(--accent-shine)" className="heading-shine" /></span></TitleReveal>
            <span className={styles.promise}>{project.headline}</span>
          </h1>
          <dl className={styles.facts}>
            <div><dt>Role</dt><dd>{project.role}</dd></div>
            <div><dt>Discipline</dt><dd>{project.category}</dd></div>
            <div><dt>Built with</dt><dd>{project.stack.join(", ")}</dd></div>
            {project.url && <div><dt>Live site</dt><dd>
              <a href={project.url} target="_blank" rel="noopener noreferrer" className={styles.inlineLink}>{host} <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
            </dd></div>}
          </dl>
        </header>

        <figure className={styles.feature}>
          <Image src={thumbFor(project.id, project.image)} alt={`${project.imageAlt}, on desktop and mobile`} width={2880} height={1496} priority sizes="(max-width: 1440px) 100vw, 1312px" />
        </figure>

        <section className={styles.overview} aria-labelledby="overview-title">
          <h2 id="overview-title" className="sr-only">Overview</h2>
          <p>{project.overview}</p>
        </section>

        <section className={styles.brief} aria-label="Challenge and approach">
          <article className={styles.challenge}>
            <h2>The challenge</h2>
            <p>{project.challenge}</p>
          </article>
          <article className={styles.approach}>
            <h2>The approach</h2>
            <p>{project.approach}</p>
          </article>
        </section>

        <section className={styles.contribution} aria-labelledby="contribution-title">
          <div className={styles.contributionHead}>
            <h2 id="contribution-title">What I worked on</h2>
            <p>{project.role}</p>
          </div>
          <ul className={styles.contributionList}>
            {project.contribution.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        {project.fullImage && (
          <figure className={styles.browse}>
            <div className={styles.browser}>
              <div className={styles.browserBar} aria-hidden="true">
                <span className={styles.lights}><i /><i /><i /></span>
                <span className={styles.address}><Lock size={11} />{host ?? project.name}</span>
              </div>
              {/* The full page scrolls inside the frame, with the wheel, touch, or the keyboard once focused. */}
              <div className={styles.browserView} tabIndex={0} role="region" aria-label={`${project.name} full page, scrollable`} data-lenis-prevent>
                <Image src={project.fullImage} alt={`${project.name} website, the full page from top to bottom`} width={1280} height={8000} sizes="(max-width: 1100px) 100vw, 1100px" className={styles.fullPage} />
              </div>
            </div>
            <figcaption>The whole homepage, as it ships. Scroll inside the window to read it end to end.</figcaption>
          </figure>
        )}

        <section className={styles.result} aria-labelledby="result-title">
          <h2 id="result-title">The result</h2>
          <p>{project.outcome}</p>
          {project.figures && (
            <dl className={styles.figures}>
              {project.figures.map((figure) => <div key={figure.label}><dt>{figure.label}</dt><dd>{figure.value}</dd></div>)}
            </dl>
          )}
          {project.url && (
            <a href={project.url} target="_blank" rel="noopener noreferrer" className={styles.resultLink}>
              Visit {host} <ArrowUpRight size={18} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </section>

        <Link href={`/work/${next.id}`} className={styles.next} aria-label={`Next project: ${next.name}`}>
          <span className={styles.nextCopy}>
            <span className={styles.nextLabel}>Next project</span>
            <span className={styles.nextName}>{next.name}</span>
            <span className={styles.nextMeta}>{next.category} <ArrowRight size={22} aria-hidden="true" /></span>
          </span>
          <span className={styles.nextImage}>
            <Image src={thumbFor(next.id, next.image)} alt="" width={2880} height={1496} sizes="(max-width: 767px) 100vw, 560px" />
          </span>
        </Link>

        <div className={styles.closing}>
          <p>Have something in mind?</p>
          <Link href="/#contact">Let’s work together <ArrowUpRight size={20} aria-hidden="true" /></Link>
        </div>
      </main>
      <FooterWordmark />
    </div>
  );
}
