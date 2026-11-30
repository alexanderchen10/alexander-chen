import GtaEmailCaseStudy from "./GtaEmailCaseStudy";
import { WORK_EXPERIENCE_ROUTE } from "./portfolioCatalogue";

const asset = (src) => /^https?:\/\//.test(src) ? src : `${import.meta.env.BASE_URL}${src.replace(/^\//, "")}`;

function projectCover(project, entry) {
  const hero = entry?.workHero;
  const detailImage = [
    ...(entry?.heroItems || []),
    ...(entry?.items || []),
    ...(entry?.storyboardItems || []),
  ].find(item => item.type === "image" || item.poster);
  const detailSrc = entry?.bannerPoster || entry?.cover || detailImage?.poster || detailImage?.previewSrc || detailImage?.src;
  return {
    src: hero?.src || detailSrc || project.poster || project.image || project.coverImage,
    alt: hero?.alt || (detailSrc ? entry?.coverAlt || detailImage?.alt : project.imageAlt || project.coverImageAlt) || "",
    contain: hero?.fit ? hero.fit === "contain" : detailSrc
      ? !entry.bannerPoster && (entry.coverFit === "contain" || Boolean(entry.prototypeGallery || entry.storyboardItems))
      : project.slug === "gta-imaging" || project.slug === "aves-lair-community",
    position: hero?.position,
  };
}

function Section({ title, eyebrow, children }) {
  return <section className="work-case-section">
    {eyebrow && <p className="work-case-eyebrow">{eyebrow}</p>}
    <h2>{title}</h2>
    {children}
  </section>;
}

function Facts({ items, metrics = false }) {
  return <dl className={metrics ? "work-case-metrics" : "work-case-facts"}>
    {items.filter(item => item.value).map(({ label, value }) => <div key={label}>
      <dt>{label}</dt><dd>{value}</dd>
    </div>)}
  </dl>;
}

function SourceLink({ href, children }) {
  return <a href={asset(href)} target="_blank" rel="noreferrer">{children} <span aria-hidden="true">↗</span></a>;
}

function Gallery({ items, title, grid = false, lead = false }) {
  const media = (items || []).filter(item => (item.type !== "placeholder") && (item.src || item.videoId));
  if (!media.length) return null;

  return <div className={`work-case-gallery${grid ? " work-case-media-grid" : ""}${lead ? " work-case-lead-media" : ""}`}>
    {media.map((item, index) => {
      const label = item.title || item.caption || `${title} ${index + 1}`;
      const source = item.postUrl || item.href || (item.type === "youtube" ? `https://youtu.be/${item.videoId}` : undefined);
      const metrics = item.publicMetrics;

      return <figure
        className={`work-case-media work-case-media-${item.type || "image"}`}
        key={item.src || item.videoId}
        style={item.aspect ? { "--work-case-media-aspect": item.aspect } : undefined}
      >
        {item.type === "youtube" ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${item.videoId}`} title={label} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        ) : item.type === "video" ? (
          <video src={asset(item.src)} poster={item.poster ? asset(item.poster) : undefined} controls playsInline preload="none" aria-label={label}>
            <SourceLink href={item.src}>Open video</SourceLink>
          </video>
        ) : (
          <img src={asset(item.src)} alt={item.alt || ""} loading="lazy" decoding="async" />
        )}
        {(item.caption || source || item.postExcerpt || metrics) && <figcaption>
          {source ? <SourceLink href={source}>{item.caption || label}</SourceLink> : item.caption}
          {item.postExcerpt && <p>{item.postExcerpt}</p>}
          {metrics && <small>{metrics.likes} likes{metrics.comments ? ` · ${metrics.comments} comments` : ""}</small>}
        </figcaption>}
      </figure>;
    })}
  </div>;
}

function Impact({ content }) {
  const { impact, impactHeading, impactMetrics, impactStory, impactSource, publicEngagementSource } = content;
  if (!impact && !impactMetrics?.length && !impactStory) return null;

  return <Section title={impactHeading || "Outcomes"}>
    {Array.isArray(impact) ? <ul>{impact.map(item => <li key={item}>{item}</li>)}</ul> : impact && <p>{impact}</p>}
    {impactMetrics?.length > 0 && <Facts items={impactMetrics} metrics />}
    {impactStory && <>
      <h3>{impactStory.heading}</h3>
      <p>{impactStory.body}</p>
      {impactStory.note && <p>{impactStory.note}</p>}
      {impactStory.image && <Gallery title={impactStory.heading} items={[{
        src: impactStory.image, alt: impactStory.imageAlt, caption: impactStory.imageCaption,
      }]} />}
    </>}
    {impactSource && <p className="work-case-source">{impactSource}</p>}
    {publicEngagementSource && <p className="work-case-source">{publicEngagementSource}</p>}
  </Section>;
}

function Campaign({ entry }) {
  const documents = entry.documents || (entry.documentUrl ? [{ href: entry.documentUrl, label: entry.documentLabel }] : []);
  const film = entry.bannerYouTubeId && !entry.items?.some(item => item.videoId === entry.bannerYouTubeId)
    ? [{ type: "youtube", videoId: entry.bannerYouTubeId, title: entry.title, href: entry.bannerSourceUrl }]
    : [];

  return <>
    <Gallery items={film} title={entry.title} lead />
    {(entry.context || entry.contextDetails?.length) && <Section title={entry.contextHeading || "Context"}>
      {entry.context && <p>{entry.context}</p>}
      {entry.contextDetails?.map(({ heading, body, items }) => <div key={heading}>
        <h3>{heading}</h3>
        {body && <p>{body}</p>}
        {items?.length > 0 && <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>}
      </div>)}
      {entry.contextClosing && <p>{entry.contextClosing}</p>}
    </Section>}
    {(entry.solution || entry.contribution) && <Section title={entry.solutionHeading || "What I worked on"}>
      <p>{entry.solution || entry.contribution}</p>
    </Section>}
    {(entry.workIntro || entry.items?.length || entry.profileUrl) && <Section title={entry.workHeading || "Selected work"}>
      {entry.workIntro && <p>{entry.workIntro}</p>}
      <Gallery items={entry.items} title={entry.title} grid={entry.mediaPresentation === "instagram-phone"} />
      {entry.profileUrl && <p><SourceLink href={entry.profileUrl}>T&T on Instagram</SourceLink></p>}
    </Section>}
    {entry.prototypeGallery && <Section title={entry.prototypeGallery.title} eyebrow={entry.prototypeGallery.label}>
      <p>{entry.prototypeGallery.description}</p>
      <Gallery items={entry.prototypeGallery.items} title={entry.prototypeGallery.title} />
    </Section>}
    {entry.assetCollections?.map(collection => <Section key={collection.title} title={collection.title} eyebrow={collection.formatLabel}>
      <p>{collection.description}</p>
      <Gallery title={collection.title} items={collection.images.map((src, index) => ({
        src, alt: `${collection.title} ${index + 1}`,
      }))} grid />
    </Section>)}
    {entry.outcomeVideo && <Section title={entry.outcomeVideo.title}>
      <p>{entry.outcomeVideo.description}</p>
      <Gallery title={entry.outcomeVideo.title} items={[{ ...entry.outcomeVideo, type: "video" }]} />
    </Section>}
    {entry.storyboardItems?.length > 0 && <Section title={entry.storyboardHeading || "Storyboard"}>
      <p>{entry.storyboardIntro}</p>
      <Gallery items={entry.storyboardItems} title="Storyboard" grid />
    </Section>}
    {entry.finalOutputItems?.length > 0 && <Section title={entry.finalOutputHeading || "Final output"}>
      <p>{entry.finalOutputIntro}</p>
      <Gallery items={entry.finalOutputItems} title="Final output" />
    </Section>}
    {documents.length > 0 && <Section title="Documents"><ul className="work-case-links">
      {documents.map(({ href, label }) => <li key={href}><SourceLink href={href}>{label || "Open document"}</SourceLink></li>)}
    </ul></Section>}
    {entry.additionalPosts?.length > 0 && <Section title="More from the account">
      <ul className="work-case-links">{entry.additionalPosts.map(post => <li key={post.url}>
        <SourceLink href={post.url}>{post.title}</SourceLink>
        <p>{post.excerpt}</p>
        {post.publicMetrics && <small>{post.publicMetrics.likes} likes{post.publicMetrics.comments ? ` · ${post.publicMetrics.comments} comments` : ""}</small>}
      </li>)}</ul>
    </Section>}
    <Impact content={entry} />
  </>;
}

function Overview({ project, href, detailRoute }) {
  return <>
    {project.thesis && (typeof project.thesis === "string"
      ? <Section title="Approach"><p>{project.thesis}</p></Section>
      : <Section title={project.thesis.title} eyebrow={project.thesis.label}><p>{project.thesis.body}</p></Section>)}
    {project.proofMetrics?.length > 0 && <Section title="Results"><Facts items={project.proofMetrics} metrics /></Section>}
    {project.chapters?.length > 0 && <Section title={project.archiveTitle || "Selected work"}>
      {project.archiveDescription && <p>{project.archiveDescription}</p>}
      <div className="work-case-index">{project.chapters.map(chapter => <section key={chapter.id}>
        <h3>{chapter.title}</h3>
        <p>{chapter.description}</p>
        <ul className="work-case-links">{chapter.projects.map((entry, index) => <li key={entry.title}>
          <a href={href(detailRoute(project, chapter, index))}>{entry.title} <span aria-hidden="true">↗</span></a>
        </li>)}</ul>
      </section>)}</div>
    </Section>}
    {project.subprojects?.length > 0 && <Section title="Related work">
      <ul className="work-case-links">{project.subprojects.map(item => <li key={item.slug}>
        <a href={href(`project/${item.slug}`)}>{item.title} <span aria-hidden="true">↗</span></a>
      </li>)}</ul>
    </Section>}
    {!project.chapters?.length && project.mediaSections?.map(section => <Section key={section.title} title={section.title} eyebrow={section.eyebrow}>
      {section.description && <p>{section.description}</p>}
      <Gallery items={section.items} title={section.title} />
    </Section>)}
    <Impact content={project} />
  </>;
}

export function WorkCaseStudyPage({ project, detail, record, href, detailRoute }) {
  const entry = detail?.entry;
  const cover = projectCover(project, entry);
  const title = entry?.title || (record ? project.title : project.caseStudyTitle || project.title);
  const summary = entry?.description || (record ? project.homeDescription : null) || project.description;
  const facts = entry?.meta || [
    { label: "Role", value: project.role },
    { label: "Period", value: project.period },
    { label: "Organization", value: project.organization },
    { label: "Format", value: project.format },
  ];
  const company = project.parentTitle || project.organization;
  const parentRoute = `project/${project.parentSlug || project.slug}`;
  const isGta = project.slug === "gta-imaging" && !record;

  return <main className="main-content work-case-page">
    <article>
      <header className={`work-case-hero${cover.contain ? " work-case-hero-contain" : ""}`} style={cover.position ? { "--work-case-image-position": cover.position } : undefined}>
        {cover.src && <>
          {cover.contain && <img className="work-case-hero-backing" src={asset(cover.src)} alt="" aria-hidden="true" />}
          <img className="work-case-hero-image" src={asset(cover.src)} alt={cover.alt} fetchPriority="high" />
        </>}
        <div className="work-case-hero-frame">
          <div className="work-case-hero-heading">
            <nav className="work-case-breadcrumb" aria-label="Breadcrumb">
              <a href={href(WORK_EXPERIENCE_ROUTE)}>Work Experience</a>
              {company && <><span aria-hidden="true">/</span>{entry || project.parentSlug ? <a href={href(parentRoute)}>{company}</a> : <span>{company}</span>}</>}
            </nav>
            <h1>{title}</h1>
          </div>
          <div className="work-case-hero-summary">
            <p className="work-case-category">{entry?.eyebrow || project.coverEyebrow || project.role}</p>
            <p className="work-case-kicker">What I did</p>
            <p>{isGta ? "I redesigned a B2B newsletter to help professional photographers discover print products, build premium packages and create thoughtful client gifts." : summary}</p>
          </div>
        </div>
      </header>
      <div className="work-case-body">
        {!record && !entry && !isGta && cover.src && !cover.contain && <Gallery title={title} items={[cover]} lead />}
        <Facts items={facts} />
        {record ? <>
          <p><a href={href(`project/${project.slug}`)}>Full case study <span aria-hidden="true">↗</span></a></p>
          <Impact content={project} />
        </> : isGta ? <GtaEmailCaseStudy />
          : entry ? <Campaign entry={entry} />
          : <Overview project={project} href={href} detailRoute={detailRoute} />}
        {(project.sourceUrl || project.liveUrl) && <ul className="work-case-links">
          {project.sourceUrl && <li><SourceLink href={project.sourceUrl}>{project.sourceLabel || "Supporting material"}</SourceLink></li>}
          {project.liveUrl && <li><SourceLink href={project.liveUrl}>Live site</SourceLink></li>}
        </ul>}
        {(entry || project.parentSlug) && <footer className="work-case-footer">
          <a href={href(parentRoute)}>{company} <span aria-hidden="true">↗</span></a>
        </footer>}
      </div>
    </article>
  </main>;
}
