import { useEffect, useState } from "react";
import BrandLogo from "./BrandLogo";
import Projects from "./Projects";
import { SITE_DETAILS } from "../data/siteDetails";
import { useActiveStage } from "./ScrollEffects";

function Manufacturing() {
  const { facilities, plantGallery } = SITE_DETAILS;
  const [activeSlide, setActiveSlide] = useState(0);
  const activeStage = useActiveStage();
  const isManufacturingActive = activeStage === "manufacturing";

  useEffect(() => {
    if (!isManufacturingActive) return undefined;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || plantGallery.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % plantGallery.length);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [isManufacturingActive, plantGallery.length]);

  const currentSlide = plantGallery[activeSlide] || plantGallery[0];

  const handleStep = (delta) => {
    setActiveSlide(
      (prev) => (prev + delta + plantGallery.length) % plantGallery.length
    );
  };

  return (
    <section
      className="manufacturing-section manufacturing-panel-section panel-surface panel-surface--dark"
      id="manufacturing"
    >
      <div className="manufacturing-top-grid">
        <div className="manufacturing-visual">
          <div className="manufacturing-slideshow" aria-live="polite">
            {plantGallery.map((slide, idx) => (
              <div
                key={slide.src}
                className={`manufacturing-slide ${
                  idx === activeSlide ? "is-active" : ""
                }`}
              >
                <img
                  src={slide.src}
                  alt={slide.caption}
                  className="manufacturing-slide-img"
                  width="900"
                  height="1200"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}

            <div className="manufacturing-slide-vignette" aria-hidden="true" />

            <div className="manufacturing-slide-controls">
              <span className="slide-counter">
                PRODUCTION HOUSE {String(activeSlide + 1).padStart(2, "0")} /{" "}
                {String(plantGallery.length).padStart(2, "0")}
              </span>
              <div className="slide-nav-buttons">
                <button
                  type="button"
                  className="slide-nav-btn"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous plant photo"
                >
                  Prev
                </button>
                <button
                  type="button"
                  className="slide-nav-btn"
                  onClick={() => handleStep(1)}
                  aria-label="Next plant photo"
                >
                  Next
                </button>
              </div>
            </div>

            <div className="image-overlay">
              <BrandLogo variant="light" compact />
              <h3>{currentSlide.caption}</h3>
              <p className="visual-caption-detail">{currentSlide.detail}</p>
              <div className="slide-dots" role="tablist" aria-label="Plant floor slides">
                {plantGallery.map((slide, idx) => (
                  <button
                    key={slide.caption}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeSlide}
                    aria-label={`View slide ${idx + 1}: ${slide.caption}`}
                    className={`slide-dot ${idx === activeSlide ? "is-active" : ""}`}
                    onClick={() => setActiveSlide(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="manufacturing-content">
          <span className="section-tag">PRODUCTION HOUSE</span>
          <h2>
            State-of-the-Art
            <br />
            <span>Semi-Automated Plant.</span>
          </h2>
          <p className="manufacturing-lead">
            Our operations leverage semi-automated, state-of-the-art machinery
            to produce high-quality corrugated products and deliver exceptional
            value to customers, all while upholding environmental integrity.
          </p>

          <a href="#contact" className="manufacturing-btn">
            Schedule an Enquiry
          </a>
        </div>
      </div>

      <div className="capabilities-block">
        <div className="capabilities-header">
          <span className="section-tag">FACILITIES &amp; CAPABILITIES</span>
          <p>
            Our state-of-the-art facilities ensure high-quality and efficient
            production across every order.
          </p>
        </div>

        <div className="capabilities-grid">
          {facilities.map((machine) => (
            <div className="capability-card" key={machine.index}>
              <span className="capability-index">{machine.index}</span>
              <h4>{machine.name}</h4>
              <p>{machine.spec}</p>
            </div>
          ))}
        </div>
      </div>

      <Projects />
    </section>
  );
}

export default Manufacturing;
