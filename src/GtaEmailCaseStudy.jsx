import { beforeEmail, afterEmail } from './GtaEmailPreviews';
import './GtaEmailCaseStudy.css';

const afterEmailPreview = afterEmail.replace('</head>', `
  <style>
    @media (max-width: 420px) {
      #text-text-section-0 .section-text-area > h2 { font-size: 16vw !important; }
    }
  </style>
</head>`);

const reports = [
  'https://app.constantcontact.com/pages/campaigns/email-reporting/activity/abaf58aa-d0a0-4ce8-b5da-06f318614855',
  'https://shallot-puma-wrsj.squarespace.com/config/marketing/campaigns/sent/6ad6225dd56a842efdf4d64b',
];
const metrics = [
  { label: 'Clickers', before: 19, after: 74, change: '+289.5%', note: '55 more recorded clickers, on a send audience only 12.8% larger.' },
  { label: 'Click rate', before: 19/4613*100, after: 74/5198*100, rate: true, change: '+245.6%', note: 'Clickers ÷ delivered emails. A consistent denominator gives a 3.5× increase.' },
  { label: 'Click-to-open rate', before: 19/1850*100, after: 74/2324*100, rate: true, change: '+210.0%', note: 'Clickers ÷ reported openers. Approximately 3.1× as many recorded readers took the next step.' },
  { label: 'Openers', before: 1850, after: 2324, change: '+25.6%', note: '474 more reported openers. Privacy and proxy opens limit interpretation.' },
  { label: 'Open rate', before: 1850/4613*100, after: 2324/5198*100, rate: true, change: '+4.6 pp', note: 'Reported openers ÷ delivered emails. Click engagement grew much faster than opens.' },
  { label: 'Emails sent', before: 4892, after: 5516, change: '+12.8%', note: 'The larger audience explains only part of the growth in clickers.' },
  { label: 'Delivered', before: 4613, after: 5198, change: '+12.7%', note: '585 more emails delivered successfully.' },
  { label: 'Delivery rate', before: 4613/4892*100, after: 5198/5516*100, rate: true, change: '−0.1 pp', note: 'Essentially unchanged at about 94%. Delivery did not materially improve.' },
];
const format = (value, rate) => rate ? `${value.toFixed(2)}%` : value.toLocaleString('en-CA');
const comparisons = [
  ['Visual style', 'Dense text, coloured promotional panels, bold centred headings', 'White space, larger editorial typography, cleaner sections'],
  ['Main focus', 'Discount, ordering instructions, designer launch and operational updates', 'Premium albums, client gift ideas and seasonal product discovery'],
  ['Product presentation', 'Product photos alongside detailed instructions', 'Product imagery and material swatches paired with benefits'],
  ['Calls to action', 'Engagement concentrated on downloading an access guide', 'Direct links to albums, ornaments and individual gift categories'],
  ['Customer value', 'Explains products and how to order', 'Shows how products fit photography packages and client relationships'],
];
const products = [['Ornaments',43,'ornaments'],['Albums',32,'albums'],['Bragbooks',26,'bragbook'],['Magnets',23,'magnets'],['Photographic prints',22,'photographic-prints'],['Calendars',21,'calendars']];

function EmailPreview({ index }) {
  const label = index ? 'Squarespace' : 'Constant Contact';
  return (
    <figure className="gta-static-email">
      <figcaption>
        <span>{index ? 'After / My redesign' : 'Before / Previous campaign'}</span>
        <strong>{label}</strong>
        <small>October {index ? '20' : '5'}, 2026</small>
      </figcaption>
      <iframe
        title={`${label} full email — scroll to explore`}
        srcDoc={index ? afterEmailPreview : beforeEmail}
        sandbox="allow-same-origin"
        referrerPolicy="no-referrer"
        loading="lazy"
      />
      <p>Scroll inside to explore the complete email.</p>
    </figure>
  );
}

export default function GtaEmailCaseStudy() {
  return (
    <>
      <section className="work-case-section gta-static-section gta-static-summary" aria-labelledby="gta-summary-title">
        <p className="gta-static-kicker">Campaign improvement summary</p>
        <h2 id="gta-summary-title">From Constant Contact to Squarespace.</h2>
        <dl className="gta-static-highlights">
          {metrics.slice(0, 3).map((metric) => (
            <div key={metric.label}>
              <dt>{metric.label}</dt>
              <dd><span>{format(metric.before, metric.rate)}</span><span aria-hidden="true"> → </span><strong>{format(metric.after, metric.rate)}</strong></dd>
              <dd className="gta-static-highlight-change">{metric.change}</dd>
            </div>
          ))}
        </dl>
        <p>My role: Client Success &amp; Email Marketing Specialist · Content strategy, copywriting, newsletter design and performance analysis.</p>
      </section>

      <section className="work-case-section gta-static-section" id="gta-design" aria-labelledby="gta-design-title">
        <p className="gta-static-kicker">01 / The opportunity</p>
        <h2 id="gta-design-title">Turn readers into product explorers.</h2>
        <p>The existing newsletter provided useful onboarding and production information. I wanted to make the next step easier: connect albums and seasonal gifts to the services photographers could offer their own clients.</p>
        <dl className="gta-static-context">
          <div><dt>Business goal</dt><dd>Support product discovery and cross-selling.</dd></div>
          <div><dt>Audience</dt><dd>Professional photographers across Canada.</dd></div>
          <div><dt>Creative approach</dt><dd>Editorial design, product benefits and direct calls to action.</dd></div>
        </dl>
      </section>

      <section className="work-case-section gta-static-section" id="gta-changes" aria-labelledby="gta-changes-title">
        <p className="gta-static-kicker">02 / What changed</p>
        <h2 id="gta-changes-title">A clearer path from inspiration to product.</h2>
        <div className="gta-static-table" role="region" aria-label="Before and after design comparison" tabIndex={0}>
          <table>
            <thead><tr><th scope="col">Design &amp; messaging</th><th scope="col">Previous campaign</th><th scope="col">My redesign</th></tr></thead>
            <tbody>{comparisons.map((row) => <tr key={row[0]}>{row.map((cell, index) => index ? <td key={index}>{cell}</td> : <th scope="row" key={index}>{cell}</th>)}</tr>)}</tbody>
          </table>
        </div>
        <p>I paired a cleaner editorial layout with product imagery, material swatches and clearer calls to action. The content connected print products to premium packages, repeat business and thoughtful client gifts.</p>
        <div className="work-case-media-grid gta-static-previews"><EmailPreview index={0} /><EmailPreview index={1} /></div>
      </section>

      <section className="work-case-section gta-static-section" id="gta-results" aria-labelledby="gta-results-title">
        <p className="gta-static-kicker">03 / The results</p>
        <h2 id="gta-results-title">Small audience growth. A much bigger step in engagement.</h2>
        <p>74 clickers versus 19: a 289% increase, on a send audience only 13% larger.</p>
        <div className="gta-static-table gta-static-metrics" role="region" aria-label="All campaign metrics and their interpretation" tabIndex={0}>
          <table>
            <caption>October 5 versus October 20, 2026 · Two campaign snapshots</caption>
            <thead><tr><th scope="col">Metric</th><th scope="col">Before / Constant Contact</th><th scope="col">After / Squarespace</th><th scope="col">Change</th><th scope="col">Interpretation</th></tr></thead>
            <tbody>{metrics.map((metric) => <tr key={metric.label}><th scope="row">{metric.label}</th><td>{format(metric.before, metric.rate)}</td><td>{format(metric.after, metric.rate)}</td><td>{metric.change}</td><td>{metric.note}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="gta-static-method">
          <h3>How the metrics were calculated</h3>
          <p>The dashboard’s 0.4% → 1% is click rate, not click-to-open rate. Rates here use the same denominator: clickers ÷ deliveries for click rate; clickers ÷ reported openers for click-to-open rate. Changes use unrounded values. “pp” means percentage points.</p>
          <p>Constant Contact identifies 1,369 proxy opens among 1,850 reported openers. Tracking methods, audience, timing and content differ. This comparison does not isolate the redesign’s causal effect or establish revenue and retention gains.</p>
        </div>
      </section>

      <section className="work-case-section gta-static-section" id="gta-products" aria-labelledby="gta-products-title">
        <p className="gta-static-kicker">04 / Product discovery</p>
        <h2 id="gta-products-title">Interest across the print portfolio.</h2>
        <p>Previously, 17 of 19 recorded link clicks went to the designer access guide. The redesigned campaign directed engagement across six product categories, creating more opportunities for cross-selling.</p>
        <ul className="gta-static-products">
          {products.map(([label, count, path]) => <li key={label}><div><h3>{label}</h3><p><strong>{count}</strong> reported link clicks</p></div><a href={`https://gtaimaging.com/${path}`} target="_blank" rel="noreferrer">Explore product category ↗</a></li>)}
        </ul>
        <p className="gta-static-note">Link counts overlap; they are not separate customers. Other destinations: homepage 27; Instagram 3.</p>
      </section>

      <section className="work-case-section gta-static-section" id="gta-next" aria-labelledby="gta-next-title">
        <p className="gta-static-kicker">05 / Client success &amp; next steps</p>
        <h2 id="gta-next-title">Discovery is the start of the relationship.</h2>
        <div className="gta-static-learnings">
          <div><h3>Deeper engagement</h3><p>Click-to-open rate rose from 1.03% to 3.18%. More recorded readers explored products that could fit their own client offerings.</p></div>
          <div><h3>Useful customer content</h3><p>The newsletter framed print as a way to diversify revenue, build premium packages and strengthen client relationships.</p></div>
          <div><h3>Measure commercial impact</h3><p>Next: attributed orders, promo-code redemptions, first print orders, repeat purchases, average order value and revenue per delivered email.</p></div>
        </div>
        <p>These results show stronger email engagement. Revenue and retention impact require further attribution.</p>
        <div className="gta-static-method">
          <h3>Campaign evidence</h3>
          <p>Campaign snapshots reviewed November 11, 2026. Reports require account access. Email previews reproduce the sent layouts; access details and recipient-specific links are omitted.</p>
          <ul className="gta-static-evidence"><li><a href={reports[0]} target="_blank" rel="noreferrer">Constant Contact report ↗</a></li><li><a href={reports[1]} target="_blank" rel="noreferrer">Squarespace report ↗</a></li></ul>
        </div>
      </section>
    </>
  );
}
