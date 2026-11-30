import { useEffect, useRef, useState } from "react";
import "./ProjectLogCatalogue.css";

const filters = [
  { name: "All records", matches: () => true },
  { name: "Ongoing", matches: (record) => record.ongoing },
  { name: "Completed", matches: (record) => !record.ongoing },
];

function catalogueBands(records) {
  const bands = [];
  let remaining = records;

  if (remaining.length >= 3) {
    bands.push({ layout: "feature", columns: [remaining.slice(0, 1), remaining.slice(1, 3)] });
    remaining = remaining.slice(3);
  }
  while (remaining.length >= 4) {
    bands.push({ layout: "portraits", columns: [remaining.slice(0, 1), remaining.slice(1, 3), remaining.slice(3, 4)] });
    remaining = remaining.slice(4);
  }
  if (remaining.length === 3) {
    bands.push({ layout: "feature", columns: [remaining.slice(0, 1), remaining.slice(1, 3)] });
  } else if (remaining.length > 0) {
    bands.push({ layout: remaining.length === 2 ? "pair" : "single", columns: remaining.map((record) => [record]) });
  }
  return bands;
}

function RecordTile({ record, href, eager }) {
  const { project, number, ongoing, route, kicker } = record;
  const cover = project.poster || project.cardImage || project.image || project.coverImage;
  const framed = project.slug === "gta-imaging" || cover === project.coverImage;
  const titleId = `catalogue-title-${project.slug}`;

  return (
    <article className={`catalogue-tile${framed ? " catalogue-tile-framed" : ""}`} data-project={project.slug}>
      <a
        className="catalogue-tile-link"
        href={href(route)}
        aria-labelledby={titleId}
        aria-describedby={`${titleId}-meta`}
      >
        {cover && (
          <img
            className="catalogue-cover"
            src={`${import.meta.env.BASE_URL}${cover.replace(/^\//, "")}`}
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        )}
        <div className="catalogue-tile-meta" id={`${titleId}-meta`}>
          {number && <span>LOG-{number}</span>}
          <span>{ongoing ? "Ongoing" : "Completed"}</span>
        </div>
        <div className="catalogue-caption">
          {kicker && <p className="catalogue-kicker">{kicker}</p>}
          <h2 id={titleId}>{project.title}<span aria-hidden="true">↗</span></h2>
          <p className="catalogue-role">{project.role}</p>
          <div className="catalogue-description">
            <div><p>{project.homeDescription || project.description}</p></div>
          </div>
        </div>
      </a>
    </article>
  );
}

export function ProjectLogCatalogue({ title, records, href, footerLink }) {
  const [filter, setFilter] = useState(filters[0]);
  const [open, setOpen] = useState(false);
  const tools = useRef(null);
  const trigger = useRef(null);
  const hasMultipleStatuses = records.some(record => record.ongoing) && records.some(record => !record.ongoing);
  const shown = records.filter(filter.matches);
  const bands = catalogueBands(shown);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event) => {
      if (!tools.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  const dismiss = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  const choose = (option) => {
    setFilter(option);
    dismiss();
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <main className="main-content project-log-catalogue">
      <header className="catalogue-heading"><h1>{title}</h1></header>
      <p className="catalogue-sr-only" role="status">{shown.length} {shown.length === 1 ? "record" : "records"} shown</p>
      {hasMultipleStatuses && <div
        className="catalogue-tools"
        ref={tools}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            dismiss();
          }
        }}
      >
        <button
          ref={trigger}
          type="button"
          className="catalogue-filter-trigger"
          aria-expanded={open}
          aria-controls="catalogue-filters"
          onClick={() => setOpen(!open)}
        >
          Filter <span className="catalogue-filter-count">{shown.length}</span>
          <span className="catalogue-filter-plus" aria-hidden="true">+</span>
        </button>
        <div className="catalogue-filter-panel" id="catalogue-filters" hidden={!open}>
          <p>Status</p>
          {filters.map((option) => (
            <button type="button" key={option.name} aria-pressed={filter === option} onClick={() => choose(option)}>
              <span>{option.name}</span>
              <span className="catalogue-option-count">{records.filter(option.matches).length}</span>
            </button>
          ))}
        </div>
      </div>}
      <section className="catalogue-grid" aria-label={title === "Projects" ? "Independent projects" : "Selected work"}>
        {bands.map(({ layout, columns }, index) => (
          <div className={`catalogue-band catalogue-band-${layout}`} key={columns[0][0].project.slug}>
            {columns.map((column) => (
              <div className="catalogue-column" key={column[0].project.slug}>
                {column.map((record) => (
                  <RecordTile key={record.project.slug} record={record} href={href} eager={index === 0} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </section>
      {footerLink && <footer className="catalogue-end"><a href={href(footerLink.route)}>{footerLink.label} <span aria-hidden="true">↗</span></a></footer>}
    </main>
  );
}
