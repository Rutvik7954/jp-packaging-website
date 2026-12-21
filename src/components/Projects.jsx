const APPLICATION_PROFILES = [
  {
    code: "01",
    format: "Corrugated Rolls",
    title: "Industrial Surface & Furniture Wrapping",
    description:
      "Flexible single-face fluted rolls conforming cleanly around glassware, machined metal profiles, and timber edges to prevent scuffing in multi-stop transit.",
    spec: "2-Ply Flexible Cushioning",
  },
  {
    code: "02",
    format: "Die Cut Corrugated Boxes",
    title: "Custom Self-Locking Retail & E-Commerce Mailers",
    description:
      "Exact-contour die-cut folders with integrated locking dust flaps built to speed pack-out, lower void fill, and deliver an elevated brand unboxing moment.",
    spec: "Precision Die-Cut Contours",
  },
  {
    code: "03",
    format: "Corrugated Boxes With Partitions",
    title: "Multi-Cell Fragile & Bottle Logistics",
    description:
      "Interlocking grid inserts engineered inside high-compression outer cartons to keep bottles, ceramics, and sensitive components separated under vibration.",
    spec: "Slotted Cell Grids",
  },
  {
    code: "04",
    format: "Brown & White Corrugated Boxes",
    title: "Kraft Brown & Clean White Top-Liner Supply",
    description:
      "Dual-finish corrugated cartons pairing heavy-duty kraft transit protection with crisp bleached white outer liners for pharmaceutical, food, and retail display.",
    spec: "Dual Kraft & White Liner",
  },
];

function Projects() {
  return (
    <section
      className="projects-section projects-embedded"
      id="projects"
    >
      <div className="projects-heading">
        <span className="section-tag">PACKAGING APPLICATIONS</span>
        <h2>
          Built for Real-World
          <br />
          <span>Cargo &amp; Handling Demands.</span>
        </h2>
        <p>
          Every corrugated structure is tailored to load shape, stacking load,
          and environmental integrity across trade and manufacturing supply
          chains.
        </p>
      </div>

      <div className="projects-grid">
        {APPLICATION_PROFILES.map((project) => (
          <article className="project-card" key={project.code}>
            <div className="project-card-top">
              <span>{project.code}</span>
              <span className="project-format-pill">{project.format}</span>
            </div>

            <h3>{project.title}</h3>
            <p>{project.description}</p>

            <div className="project-card-footer">
              <span>{project.spec}</span>
              <a href="#contact">Discuss Spec</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Projects;
