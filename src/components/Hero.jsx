import { useRef, useState } from "react";
import * as THREE from "three";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import ProductScene from "./ProductScene";
import { DEFAULT_STORY_STATE, DIELINE_PANELS } from "./MainPackagingBox";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const clamp = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * clamp(t);
const easeInOutQuad = (t) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInQuad = (t) => clamp(t) * clamp(t);

// Exact scroll progress fractions for each dieline stage (shared with ScrollEffects anchor navigation)
export const DIELINE_SCROLL_TARGETS = {
  "#home": 0,
  "#box": 0,
  "#top": 0,
  "#about": 0.088,
  "#founder": 0.112,
  "#clients": 0.242,
  "#products": 0.374,
  "#manufacturing": 0.678,
  "#projects": 0.785,
  "#contact": 0.946,
};

const PANEL_BANDS = [
  {
    key: "about",
    enter: [0.062, 0.088],
    read: [0.088, 0.295],
    exit: [0.295, 0.318],
  },
  {
    key: "products",
    enter: [0.348, 0.374],
    read: [0.374, 0.6],
    exit: [0.6, 0.622],
  },
  {
    key: "manufacturing",
    enter: [0.652, 0.678],
    read: [0.678, 0.855],
    exit: [0.855, 0.876],
  },
  {
    key: "contact",
    enter: [0.922, 0.946],
    read: [0.946, 1.0],
    exit: [2.0, 2.0], // Stays active through end of scroll
  },
];

function applyWallEmergenceSlot(slotEl, p, band, cachedOverflowPx) {
  if (!slotEl) return false;

  const { enter, read, exit } = band;

  if (p < enter[0] || p >= exit[1]) {
    if (slotEl.style.visibility !== "hidden") {
      slotEl.style.visibility = "hidden";
      slotEl.style.opacity = "0";
      slotEl.style.pointerEvents = "none";
      slotEl.style.transform = "";
    }
    return false;
  }

  let alpha = 1;
  let scaleVal = 1;

  if (p < enter[1]) {
    const tIn = clamp((p - enter[0]) / (enter[1] - enter[0]));
    scaleVal = lerp(0.24, 1.0, easeOutCubic(tIn));
    alpha = clamp(tIn * 4.5);
  } else if (p > exit[0]) {
    const tOut = clamp((p - exit[0]) / (exit[1] - exit[0]));
    scaleVal = lerp(1.0, 0.24, easeInQuad(tOut));
    alpha = clamp((1 - tOut) * 3.5);
  }

  slotEl.style.visibility = alpha > 0.01 ? "visible" : "hidden";
  slotEl.style.opacity = String(alpha);
  slotEl.style.pointerEvents = scaleVal > 0.72 && alpha > 0.8 ? "auto" : "none";
  slotEl.style.transformOrigin = "50% 50vh";
  slotEl.style.transform =
    scaleVal >= 0.999 ? "none" : `scale(${scaleVal})`;

  const innerEl = slotEl.firstElementChild;
  if (innerEl) {
    const readT = clamp(
      (p - read[0]) / Math.max(0.001, read[1] - read[0])
    );
    const y = -cachedOverflowPx * readT;
    innerEl.style.transform = `translate3d(0, ${y}px, 0)`;
  }

  return true;
}

function Hero({
  aboutSection,
  productsSection,
  manufacturingSection,
  contactSection,
}) {
  const trackRef = useRef(null);
  const slotRefs = useRef({});
  const panelOverflowRef = useRef({});
  const storyStateRef = useRef({ ...DEFAULT_STORY_STATE });
  const [heroInteractive, setHeroInteractive] = useState(true);
  const interactiveRef = useRef(true);
  const activeStageRef = useRef("home");

  useGSAP(
    () => {
      const trackEl = trackRef.current;
      if (!trackEl) return undefined;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      // Measure panel overflow heights ONCE outside the scroll loop to eliminate layout thrashing
      const measurePanels = () => {
        const navOffset = window.innerWidth <= 820 ? 86 : 102;
        const availH = Math.max(240, window.innerHeight - navOffset);
        const next = {};
        for (const band of PANEL_BANDS) {
          const innerEl = slotRefs.current[band.key]?.firstElementChild;
          next[band.key] = innerEl
            ? Math.max(0, innerEl.scrollHeight - availH)
            : 0;
        }
        panelOverflowRef.current = next;
      };

      const syncDielineScene = (self) => {
        const p = self ? self.progress : 0;
        const shouldBeInteractive = p < 0.032;

        if (shouldBeInteractive !== interactiveRef.current) {
          interactiveRef.current = shouldBeInteractive;
          setHeroInteractive(shouldBeInteractive);
        }

        const st = storyStateRef.current;

        if (p < 0.036) {
          // STAGE 1 -> STAGE 2: Sealed Home Box -> Top tape peels -> Top 4 flaps open rapidly
          const blend = THREE.MathUtils.smoothstep(p, 0.004, 0.016);
          const raiseT = easeInOutQuad(clamp((p - 0.004) / 0.03));
          const flareT = Math.sin(clamp((p - 0.012) / 0.032) * Math.PI);

          st.scrollBlend = blend;
          st.targetYaw = lerp(-0.52, -0.34, raiseT);
          st.targetPitch = lerp(0.28, 0.44, raiseT);
          st.targetRoll = 0.02 * (1 - raiseT);
          st.tapePeel = clamp((p - 0.003) / 0.014);
          st.topMinorOpen = easeInOutQuad(clamp((p - 0.01) / 0.016));
          st.topMajorOpen = easeInOutQuad(clamp((p - 0.018) / 0.018));
          st.flapFlare = flareT;
          st.dielineUnfold = 0;
          st.continuousSpin = false;

          st.camX = 0;
          st.camY = lerp(0.35, 1.35, raiseT);
          st.camZPull = lerp(0, 0.32, raiseT);
          st.camLookX = 0;
          st.camLookY = lerp(0, 0.14, raiseT);
        } else if (p < 0.068) {
          // STAGE 3: Unfold connected RSC dieline & zoom close onto Wall 1 (Back Wall) before About Us emerges
          const unfoldT = easeInOutQuad(clamp((p - 0.036) / 0.03));
          const settleFlare = clamp(1 - (p - 0.036) / 0.022);

          st.scrollBlend = 1;
          st.targetYaw = lerp(-0.34, 0, unfoldT);
          st.targetPitch = lerp(0.44, 0, unfoldT);
          st.targetRoll = 0;
          st.tapePeel = 1;
          st.topMinorOpen = 1;
          st.topMajorOpen = 1;
          st.flapFlare = settleFlare * 0.4;
          st.dielineUnfold = unfoldT;
          st.continuousSpin = false;

          st.camX = 0;
          st.camY = lerp(1.35, DIELINE_PANELS.about.y, unfoldT);
          st.camZPull = lerp(0.32, 0, unfoldT);
          st.camLookX = 0;
          st.camLookY = lerp(0.14, DIELINE_PANELS.about.y, unfoldT);
        } else if (p < 0.876) {
          // STAGE 4: Zoomed on Wall 1 (About Us) -> Wall 2 (Products) -> Wall 3 (Manufacturing)
          st.scrollBlend = 1;
          st.targetPitch = 0;
          st.targetRoll = 0;
          st.tapePeel = 1;
          st.topMinorOpen = 1;
          st.topMajorOpen = 1;
          st.flapFlare = 0;
          st.dielineUnfold = 1;
          st.continuousSpin = false;

          let cx = DIELINE_PANELS.about.x;
          let cy = DIELINE_PANELS.about.y;
          let pull = 0;
          let bankYaw = 0;

          if (p >= 0.318 && p < 0.352) {
            const t = easeInOutQuad(clamp((p - 0.318) / 0.034));
            cx = lerp(DIELINE_PANELS.about.x, DIELINE_PANELS.products.x, t);
            cy = lerp(DIELINE_PANELS.about.y, DIELINE_PANELS.products.y, t);
            pull = Math.sin(t * Math.PI) * 1.15;
            bankYaw = Math.sin(t * Math.PI) * 0.04;
          } else if (p >= 0.352 && p < 0.622) {
            cx = DIELINE_PANELS.products.x;
            cy = DIELINE_PANELS.products.y;
          } else if (p >= 0.622 && p < 0.656) {
            const t = easeInOutQuad(clamp((p - 0.622) / 0.034));
            cx = lerp(
              DIELINE_PANELS.products.x,
              DIELINE_PANELS.manufacturing.x,
              t
            );
            cy = lerp(
              DIELINE_PANELS.products.y,
              DIELINE_PANELS.manufacturing.y,
              t
            );
            pull = Math.sin(t * Math.PI) * 1.75;
            bankYaw = -Math.sin(t * Math.PI) * 0.045;
          } else if (p >= 0.656) {
            cx = DIELINE_PANELS.manufacturing.x;
            cy = DIELINE_PANELS.manufacturing.y;
          }

          st.camX = cx;
          st.camY = cy;
          st.camZPull = pull;
          st.camLookX = cx;
          st.camLookY = cy;
          st.targetYaw = bankYaw;
        } else {
          // FINAL STAGE BEFORE CONTACT: Fully fold walls, close flaps, and reseal tape BEFORE Contact page emerges
          const closeWallsT = easeInOutQuad(clamp((p - 0.876) / 0.02));
          const closeMinorT = easeInOutQuad(clamp((p - 0.892) / 0.015));
          const closeFlapsT = easeInOutQuad(clamp((p - 0.898) / 0.016));
          const resealTapeT = clamp((p - 0.908) / 0.012);

          st.scrollBlend = 1;
          st.dielineUnfold = 1 - closeWallsT;
          st.topMinorOpen = 1 - closeMinorT;
          st.topMajorOpen = 1 - closeFlapsT;
          st.flapFlare = Math.sin(clamp((p - 0.89) / 0.024) * Math.PI) * 0.2;
          st.tapePeel = 1 - resealTapeT;

          const camResetT = easeInOutQuad(clamp((p - 0.876) / 0.032));
          st.camX = lerp(DIELINE_PANELS.manufacturing.x, 0, camResetT);
          st.camY = lerp(DIELINE_PANELS.manufacturing.y, 0.35, camResetT);
          st.camZPull = lerp(0, 0.18, camResetT);
          st.camLookX = lerp(DIELINE_PANELS.manufacturing.x, 0, camResetT);
          st.camLookY = 0;

          const spinDone = easeInOutQuad(clamp((p - 0.892) / 0.028));
          st.targetYaw = lerp(0, -0.45, spinDone);
          st.targetPitch = lerp(0, 0.24, spinDone);
          st.targetRoll = 0.02 * spinDone;
          st.continuousSpin = p >= 0.92;
        }

        // Synchronize active foreground HTML section (zero DOM layout reads inside scroll tick)
        const overflowMap = panelOverflowRef.current;
        for (const band of PANEL_BANDS) {
          applyWallEmergenceSlot(
            slotRefs.current[band.key],
            p,
            band,
            overflowMap[band.key] || 0
          );
        }

        // Keep floating navbar stage continuous across transitions (never flashing back to "home")
        let activeKey = "home";
        if (p >= 0.885) {
          activeKey = "contact";
        } else if (p >= 0.635) {
          activeKey = "manufacturing";
        } else if (p >= 0.335) {
          activeKey = "products";
        } else if (p >= 0.055) {
          activeKey = "about";
        }

        if (activeKey !== activeStageRef.current) {
          activeStageRef.current = activeKey;
          window.dispatchEvent(
            new CustomEvent("dieline-stage-change", { detail: activeKey })
          );
        }
      };

      measurePanels();

      // Re-measure cleanly if images load or panel dimensions change (never during scroll tick)
      const observers = [];
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => {
          measurePanels();
        });
        for (const band of PANEL_BANDS) {
          const innerEl = slotRefs.current[band.key]?.firstElementChild;
          if (innerEl) ro.observe(innerEl);
        }
        observers.push(ro);
      }

      if (prefersReducedMotion) {
        syncDielineScene({ progress: 0 });
        return () => observers.forEach((o) => o.disconnect());
      }

      const masterSt = ScrollTrigger.create({
        id: "dieline-story",
        trigger: trackEl,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          measurePanels();
          syncDielineScene(self);
        },
        onUpdate: syncDielineScene,
      });

      syncDielineScene(masterSt);

      return () => {
        observers.forEach((o) => o.disconnect());
        masterSt.kill();
      };
    },
    { scope: trackRef }
  );

  const assignSlotRef = (key) => (el) => {
    if (el) slotRefs.current[key] = el;
  };

  return (
    <div className="dieline-experience-root">
      <h1 className="sr-only">
        J P Packaging — Corrugated Box Manufacturer in Vadodara, Gujarat
      </h1>

      {/* Persistent full-viewport 3D Three.js RSC Box & Connected Dieline Background */}
      <div
        className={`persistent-box-backdrop${heroInteractive ? " is-interactive" : ""}`}
      >
        <ProductScene
          storyStateRef={storyStateRef}
          interactive={heroInteractive}
        />
      </div>

      {/* Clear animated Scroll-Down cue when the box is closed (fades out as box opens) */}
      <div
        className={`hero-scroll-cue${heroInteractive ? " is-visible" : ""}`}
        aria-hidden={!heroInteractive}
      >
        <span className="hero-scroll-cue-label">
          Scroll down to explore
        </span>
        <span className="hero-scroll-cue-chevrons" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <polyline
              className="cue-chevron cue-chevron--top"
              points="3,2 8,7 13,2"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              className="cue-chevron cue-chevron--bottom"
              points="3,7 8,12 13,7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      {/* Independent solid HTML/CSS Foreground Layers emerging out of each zoomed box wall */}
      <div className="dieline-foreground-stage">
        <div className="dieline-panel-slot" ref={assignSlotRef("about")}>
          {aboutSection}
        </div>

        <div className="dieline-panel-slot" ref={assignSlotRef("products")}>
          {productsSection}
        </div>

        <div
          className="dieline-panel-slot"
          ref={assignSlotRef("manufacturing")}
        >
          {manufacturingSection}
        </div>

        <div className="dieline-panel-slot" ref={assignSlotRef("contact")}>
          {contactSection}
        </div>
      </div>

      {/* Extended Scroll Runway for smooth About/Products/Manufacturing reading & box closing */}
      <div
        className="dieline-scroll-track"
        id="home"
        ref={trackRef}
        aria-hidden="true"
      />
    </div>
  );
}

export default Hero;
