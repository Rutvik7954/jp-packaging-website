import { SITE_DETAILS } from "../data/siteDetails";

function getClientInitials(name) {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !["pvt", "ltd", "llp", "and"].includes(w.toLowerCase()));
  if (words.length === 0) return "JP";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function AboutUsSection() {
  const { company, founder, activeClients } = SITE_DETAILS;
  const mid = Math.ceil(activeClients.length / 2);
  const firstRow = activeClients.slice(0, mid);
  const secondRow = activeClients.slice(mid);

  return (
    <section
      className="about-panel-section panel-surface panel-surface--dark"
      id="about"
    >
      {/* Top balanced 2-column intro: Company Overview + Mission on left, Founder frame on right */}
      <div className="about-intro-grid">
        <div className="about-company-col">
          <span className="section-tag">ABOUT US</span>
          <h2 className="about-display-heading">
            Precision Converting.
            <br />
            <span>Built With Purpose.</span>
          </h2>

          <p className="about-lead-copy">{company.aboutDescription}</p>

          <div className="about-mission-card">
            <span className="about-mini-label">OUR MISSION</span>
            <p>{company.mission}</p>
          </div>

          <a href="#contact" className="manufacturing-btn">
            Discuss Your Requirements
          </a>
        </div>

        <aside className="about-founder-card" id="founder">
          <div className="founder-photo-frame founder-photo-frame--clean">
            <img
              src={founder.photo}
              alt={founder.photoAlt}
              className="founder-photo founder-photo--portrait"
              width="750"
              height="1000"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="founder-content">
            <span className="section-tag">{founder.sectionTag}</span>
            <h3>{founder.heading}</h3>
            <blockquote className="founder-quote">"{founder.quote}"</blockquote>
            <p className="founder-bio">{founder.bio}</p>
            <div className="founder-meta">
              <strong>{founder.name}</strong>
              <span>{founder.role}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Middle 2-column grid: Corporate Strategies & Company Values verbatim from Profile */}
      <div className="about-pillars-grid">
        <div className="about-pillar-panel">
          <div className="about-pillar-head">
            <span className="section-tag">HOW WE OPERATE</span>
            <h3>Corporate Strategies</h3>
          </div>
          <ul className="about-numbered-list">
            {company.corporateStrategies.map((item, idx) => (
              <li key={item}>
                <span className="about-list-index">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="about-pillar-panel">
          <div className="about-pillar-head">
            <span className="section-tag">WHAT GUIDES US</span>
            <h3>Company Values</h3>
          </div>
          <ul className="about-numbered-list">
            {company.companyValues.map((item, idx) => (
              <li key={item}>
                <span className="about-list-index">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Active & Repeat Clients Grid */}
      <div className="about-clients-block" id="clients">
        <div className="about-clients-header">
          <div>
            <span className="section-tag">ACTIVE &amp; REPEAT CLIENTS</span>
            <h3>Long-Term Supply Partnerships</h3>
          </div>
          <p>
            Trusted across pharmaceutical, automation, retail, food, and
            industrial manufacturing on recurring orders.
          </p>
        </div>

        <div className="clients-marquee-wrapper" aria-label="Our active and repeat partners">
          <div className="clients-marquee-row">
            <div className="clients-marquee-track clients-marquee-track--left">
              {[...firstRow, ...firstRow].map((clientName, idx) => (
                <div
                  className="client-marquee-card"
                  key={`r1-${idx}-${clientName}`}
                  aria-hidden={idx >= firstRow.length}
                >
                  <span className="client-monogram" aria-hidden="true">
                    {getClientInitials(clientName)}
                  </span>
                  <span className="client-chip-name">{clientName}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="clients-marquee-row">
            <div className="clients-marquee-track clients-marquee-track--right">
              {[...secondRow, ...secondRow].map((clientName, idx) => (
                <div
                  className="client-marquee-card"
                  key={`r2-${idx}-${clientName}`}
                  aria-hidden={idx >= secondRow.length}
                >
                  <span className="client-monogram" aria-hidden="true">
                    {getClientInitials(clientName)}
                  </span>
                  <span className="client-chip-name">{clientName}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutUsSection;
