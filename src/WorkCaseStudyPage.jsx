import GtaEmailCaseStudy from "./GtaEmailCaseStudy";
import { aoStudioCaseBrands } from "./data";

const asset = (src) => /^https?:\/\//.test(src) ? src : `${import.meta.env.BASE_URL}${src.replace(/^\//, "")}`;

function projectCover(project, entry, studioCase) {
  const hero = entry ? entry.workHero : project.workHero;
  const projectBrand = project.workHero?.brand;
  const detailImage = [
    ...(entry?.heroItems || []),
    ...(entry?.items || []),
    ...(entry?.storyboardItems || []),
  ].find(item => item.hero !== false && (item.type === "image" || item.poster));
  const detailSrc = entry?.bannerPoster || entry?.cover || detailImage?.poster || detailImage?.previewSrc || detailImage?.src;
  const projectSrc = !entry || !studioCase
    ? project.poster || project.image || (projectBrand ? project.workHero.src : project.coverImage)
    : undefined;
  const src = hero?.src || detailSrc || projectSrc;
  const family = project.parentSlug || project.slug;
  return {
    src,
    alt: hero?.alt || (detailSrc ? entry?.coverAlt || detailImage?.alt : project.imageAlt || project.coverImageAlt) || "",
    contain: hero?.fit ? hero.fit === "contain" : detailSrc
      ? !entry.bannerPoster && (entry.coverFit === "contain" || Boolean(entry.prototypeGallery || entry.storyboardItems))
      : project.slug === "gta-imaging",
    containOnPortrait: hero?.fit === "contain-portrait",
    position: hero?.position,
    brand: !src ? projectBrand || (studioCase ? aoStudioCaseBrands[family] : undefined) : undefined,
  };
}

export function WorkCaseHero({ id = "work-case-overview", titleId = "work-case-title", title, category, summary, cover, collection, href, company, parentRoute }) {
  const className = [
    "work-case-hero",
    cover.contain && "work-case-hero-contain",
    cover.containOnPortrait && "work-case-hero-contain-portrait",
    cover.brand && "work-case-hero-logo",
    cover.brand?.dark && "work-case-hero-logo-dark",
  ].filter(Boolean).join(" ");
  const style = { "--work-case-image-position": cover.position, "--work-case-brand-color": cover.brand?.color };

  return <header id={id} className={className} style={style}>
    {cover.src && <>
      {(cover.contain || cover.containOnPortrait) && <img className="work-case-hero-backing" src={asset(cover.src)} alt="" aria-hidden="true" />}
      <img className="work-case-hero-image" src={asset(cover.src)} alt={cover.alt} fetchPriority="high" />
    </>}
    {cover.brand && <div className="work-case-brand-art" aria-hidden="true">
      {cover.brand.logo ? <img src={asset(cover.brand.logo)} alt="" fetchPriority="high" /> : <span>{cover.brand.name}</span>}
    </div>}
    <div className="work-case-hero-frame">
      <div className="work-case-hero-heading">
        <nav className="work-case-breadcrumb" aria-label="Breadcrumb">
          <a href={href(collection.route)}>{collection.label}</a>
          {company && <><span aria-hidden="true">/</span>{parentRoute ? <a href={href(parentRoute)}>{company}</a> : <span>{company}</span>}</>}
        </nav>
        <h1 id={titleId}>{title}</h1>
      </div>
      <div className="work-case-hero-summary">
        <p className="work-case-category">{category}</p>
        <p className="work-case-kicker">What I did</p>
        <p>{summary}</p>
      </div>
    </div>
  </header>;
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

function Gallery({ items, title, grid = false, portrait = false, lead = false }) {
  const media = (items || []).filter(item => (item.type !== "placeholder") && (item.src || item.videoId));
  if (!media.length) return null;

  return <div className={`work-case-gallery${grid || portrait ? " work-case-media-grid" : ""}${portrait ? " work-case-media-grid--portrait" : ""}${lead ? " work-case-lead-media" : ""}`}>
    {media.map((item, index) => {
      const label = item.title || item.caption || `${title} ${index + 1}`;
      const source = item.postUrl || item.href || (item.type === "youtube" ? `https://youtu.be/${item.videoId}` : undefined);
      const metrics = item.publicMetrics;
      const embed = item.type === "youtube" ? `https://www.youtube-nocookie.com/embed/${item.videoId}`
        : item.type === "vimeo" ? `https://player.vimeo.com/video/${item.videoId}?dnt=1` : undefined;

      return <figure
        className={`work-case-media work-case-media-${item.type || "image"}`}
        key={item.src || item.videoId}
        style={item.aspect ? { "--work-case-media-aspect": item.aspect } : undefined}
      >
        {embed ? (
          <iframe src={embed} title={label} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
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

function Campaign({ entry, href, studioCase }) {
  const documents = entry.documents || (entry.documentUrl ? [{ href: entry.documentUrl, label: entry.documentLabel }] : []);
  const film = entry.bannerYouTubeId && !entry.items?.some(item => item.videoId === entry.bannerYouTubeId)
    ? [{ type: "youtube", videoId: entry.bannerYouTubeId, title: entry.title, href: entry.bannerSourceUrl }]
    : [];
  const media = studioCase && !entry.items?.length && entry.bannerVideo
    ? [{ type: "video", src: entry.bannerVideo, poster: entry.bannerPoster, title: entry.title, aspect: "16 / 9" }]
    : entry.items;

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
    {(entry.workIntro || media?.length || entry.profileUrl || entry.galleryRoute) && <Section title={entry.workHeading || "Selected work"}>
      {entry.workIntro && <p>{entry.workIntro}</p>}
      <Gallery items={media} title={entry.title} grid={entry.mediaPresentation === "instagram-phone"} />
      {entry.galleryRoute && <p><a href={href(entry.galleryRoute)}>View the full photo gallery <span aria-hidden="true">↗</span></a></p>}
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

function CaseMediaSection({ section }) {
  const article = section.article;
  return <Section title={section.title} eyebrow={section.eyebrow}>
    {section.description && <p>{section.description}</p>}
    <Gallery
      items={section.items}
      title={section.title}
      grid={["portrait-pair", "editorial-grid", "editorial-triptych"].includes(section.layout)}
      portrait={section.layout === "portrait-grid"}
    />
    {article && <div className="work-case-article-credit">
      <p>{article.publisher} · <time dateTime={article.dateTime}>{article.date}</time></p>
      <h3>{article.title}</h3>
      <p>{article.summary}</p>
      <Facts items={article.credits.map(([label, value]) => ({ label, value }))} />
      <p><SourceLink href={article.url}>Read the full feature</SourceLink></p>
    </div>}
    {section.quote && <blockquote className="work-case-quote">
      <p>“{section.quote.text}”</p>
      <cite>{section.quote.attribution}</cite>
    </blockquote>}
  </Section>;
}

function Overview({ project, href, detailRoute }) {
  const campaigns = project.projectCollection?.filter(item => item.route);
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
    {campaigns?.length > 0 && <Section title={project.projectCollectionTitle} eyebrow={project.projectCollectionEyebrow}>
      <div className="work-case-index"><ul className="work-case-links">{campaigns.map(({ title, route, summary }) => <li key={route}>
        <a href={href(route)}>{title} <span aria-hidden="true">↗</span></a>
        {summary && <p>{summary}</p>}
      </li>)}</ul></div>
    </Section>}
    {!campaigns?.length && project.subprojects?.length > 0 && <Section title="Related work">
      <ul className="work-case-links">{project.subprojects.map(item => <li key={item.slug}>
        <a href={href(`project/${item.slug}`)}>{item.title} <span aria-hidden="true">↗</span></a>
      </li>)}</ul>
    </Section>}
    {!project.chapters?.length && project.mediaSections?.map(section => <CaseMediaSection key={section.title} section={section} />)}
    {project.gallery?.length > 0 && <Section title="Photographs">
      <Gallery items={project.gallery} title={project.title} portrait />
    </Section>}
    {project.galleryRoute && <p><a href={href(project.galleryRoute)}>View the photo story <span aria-hidden="true">↗</span></a></p>}
    {project.showSharedImpact !== false && <Impact content={project} />}
  </>;
}

export function WorkCaseStudyPage({ project, collection, detail, record, href, detailRoute }) {
  const entry = detail?.entry;
  const studioCase = collection.route === "ao-studio";
  const cover = projectCover(project, entry, studioCase);
  const title = entry?.title || (record ? project.title : project.caseStudyTitle || project.title);
  const summary = entry?.description || (record ? project.homeDescription : null) || project.description;
  const facts = entry?.meta || [
    { label: "Role", value: project.role },
    { label: "Period", value: project.period },
    { label: "Organization", value: project.organization },
    { label: "Format", value: project.format },
    ...(project.meta || []),
  ];
  const company = project.parentTitle || (studioCase ? project.organization?.replace(/ · AO Studio$/, "") : project.organization);
  const parentRoute = entry || project.parentSlug ? `project/${project.parentSlug || project.slug}` : undefined;
  const isGta = project.slug === "gta-imaging" && !record;
  const articleLinkShown = !record && !entry && !project.chapters?.length
    && project.mediaSections?.some(section => section.article?.url === project.sourceUrl);
  const sourceLink = project.sourceUrl && !articleLinkShown;

  return <main className="main-content work-case-page">
    <article>
      <WorkCaseHero
        title={title}
        category={entry?.eyebrow || project.coverEyebrow || project.role}
        summary={isGta ? "I redesigned a B2B newsletter to help professional photographers discover print products, build premium packages and create thoughtful client gifts." : summary}
        cover={cover}
        collection={collection}
        href={href}
        company={company}
        parentRoute={parentRoute}
      />
      <div className="work-case-body">
        {!record && !entry && !isGta && cover.src && !cover.contain && !project.projectCollection?.length && <Gallery title={title} items={[cover]} lead />}
        <Facts items={facts} />
        {record ? <>
          <p><a href={href(`project/${project.slug}`)}>Full case study <span aria-hidden="true">↗</span></a></p>
          <Impact content={project} />
        </> : isGta ? <GtaEmailCaseStudy />
          : entry ? <Campaign entry={entry} href={href} studioCase={studioCase} />
          : <Overview project={project} href={href} detailRoute={detailRoute} />}
        {(sourceLink || project.liveUrl) && <ul className="work-case-links">
          {sourceLink && <li><SourceLink href={project.sourceUrl}>{project.sourceLabel || "Supporting material"}</SourceLink></li>}
          {project.liveUrl && <li><SourceLink href={project.liveUrl}>Live site</SourceLink></li>}
        </ul>}
        {parentRoute && <footer className="work-case-footer">
          <a href={href(parentRoute)}>{company} <span aria-hidden="true">↗</span></a>
        </footer>}
      </div>
    </article>
  </main>;
}
