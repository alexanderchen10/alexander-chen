import { useEffect, useRef } from "react";
import { utopiaEditorialCover, utopiaLifetimeTotals } from "./data";
import UtopiaBuyerJourney from "./UtopiaBuyerJourney";
import UtopiaProcessTimeline from "./UtopiaProcessTimeline";
import UtopiaSalesChart from "./UtopiaSalesChart";
import { WorkCaseHero } from "./WorkCaseStudyPage";

const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

function UtopiaStorefrontDemo() {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let userPaused = false;
    let pauseRequested = false;

    const pause = () => {
      if (video.paused) return;
      pauseRequested = true;
      video.pause();
    };
    const onPause = () => {
      if (!pauseRequested) userPaused = true;
      pauseRequested = false;
    };
    const onPlay = () => { userPaused = false; };
    const syncPlayback = () => {
      if (!visible || document.hidden || motion.matches) pause();
      else if (!userPaused && video.paused) video.play().catch(() => {});
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.15;
      syncPlayback();
    }, { threshold: 0.15 });

    video.addEventListener("pause", onPause);
    video.addEventListener("play", onPlay);
    document.addEventListener("visibilitychange", syncPlayback);
    motion.addEventListener("change", syncPlayback);
    observer.observe(video);

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
      video.pause();
    };
  }, []);

  return <figure className="work-case-media utopia-editorial-demo">
    <video
      ref={videoRef}
      src={asset("/projects/work/utopia-vinyl/utopia-vinyl-seamless-walkthrough.mp4")}
      poster={asset("/projects/work/utopia-vinyl/utopia-vinyl-seamless-poster.webp")}
      width="960"
      height="540"
      aria-label="Utopia Vinyl store walkthrough"
      controls
      muted
      loop
      playsInline
      preload="metadata"
    />
    <figcaption>Store walkthrough. Browse records, open an album, and add it to the cart.</figcaption>
  </figure>;
}

function UtopiaChapter({ id, label, title, summary, children }) {
  return <section id={id} aria-labelledby={`${id}-title`} className="utopia-editorial-chapter">
    <div className="work-case-section">
      <p className="work-case-eyebrow">{label}</p>
      <h2 id={`${id}-title`}>{title}</h2>
      <p>{summary}</p>
    </div>
    {children}
  </section>;
}

export default function UtopiaVinylPage({ project, collection, href }) {
  const totals = utopiaLifetimeTotals;

  return <main className="main-content work-case-page utopia-page">
    <article aria-labelledby="utopia-title">
      <WorkCaseHero
        id="utopia-overview"
        titleId="utopia-title"
        title={project.title}
        category={project.coverEyebrow}
        summary="I’m helping my father’s record collection find its next listeners."
        cover={utopiaEditorialCover}
        collection={collection}
        href={href}
      />
      <div className="work-case-body utopia-editorial-body">
        <UtopiaStorefrontDemo />

        <section className="work-case-section" aria-labelledby="utopia-origin-title">
          <p className="work-case-eyebrow">The starting point</p>
          <h2 id="utopia-origin-title">A new home for my father’s records.</h2>
          <p>My father had more records than he could connect with buyers. I built a storefront and a simple workflow he could run himself.</p>
          <dl className="work-case-facts">
            <div><dt>Collection</dt><dd>Physical LPs waiting to be rediscovered</dd></div>
            <div><dt>People</dt><dd>My father and returning or first-time collectors</dd></div>
            <div><dt>My role</dt><dd>Product design, brand, testing, and AI-assisted delivery</dd></div>
          </dl>
        </section>

        <UtopiaChapter
          id="utopia-collection"
          label="Catalogue"
          title="From collection to catalogue."
          summary="I replaced the empty catalogue with record photos, grading, prices, and cart actions my father could manage himself."
        >
          <UtopiaProcessTimeline kind="collection" />
        </UtopiaChapter>

        <UtopiaChapter
          id="utopia-seller"
          label="Seller workflow"
          title="An accessible listing workflow."
          summary="I designed larger controls, photo previews, and draft checks around my father’s routine, with optional AI help for preparing listings."
        >
          <figure className="work-case-media">
            <img src={asset("/projects/work/utopia-vinyl/seller-workflow.png")} alt="The seller’s uploader with larger controls, a photo preview, and draft checks" width="1250" height="925" loading="lazy" />
            <figcaption>A practical path from record photography to a reviewed listing.</figcaption>
          </figure>
        </UtopiaChapter>

        <UtopiaChapter
          id="utopia-model"
          label="Operating model"
          title="A clear commerce model."
          summary="I chose an independent storefront to keep costs down and shape ordering around our Taiwan workflow."
        >
          <UtopiaProcessTimeline kind="model" />
        </UtopiaChapter>

        <UtopiaChapter
          id="utopia-buyer"
          label="Buyer journey"
          title="Flexible checkout, fewer barriers."
          summary="I clarified guest checkout so buyers can order without an account, kept sign-in optional, and preserved one combined cart."
        >
          <UtopiaBuyerJourney />
        </UtopiaChapter>

        <UtopiaChapter
          id="utopia-outcome"
          label="Early sales results"
          title="From launch to real orders."
          summary={`A storefront my father can run, with real orders to learn from. These totals cover ${totals.period}.`}
        >
          <dl className="work-case-metrics">
            <div><dt>{totals.orders}</dt><dd>Total orders</dd></div>
            <div><dt>{totals.sales}</dt><dd>Total sales</dd></div>
          </dl>
          <UtopiaSalesChart />
        </UtopiaChapter>

        <ul className="work-case-links">
          <li><a href={project.liveUrl} target="_blank" rel="noreferrer">Visit Utopia Vinyl <span aria-hidden="true">↗</span></a></li>
          <li><a href={asset(project.sourceUrl)} target="_blank" rel="noreferrer">{project.sourceLabel} <span aria-hidden="true">↗</span></a></li>
        </ul>
      </div>
    </article>
  </main>;
}
