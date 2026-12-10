import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import ProductScene from "./ProductScene";
import { DEFAULT_STORY_STATE, DIELINE_PANELS } from "./MainPackagingBox";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const MOBILE_MEDIA_QUERY = "(max-width: 820px)";

const clamp = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * clamp(t);
const easeInOutQuad = (t) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInQuad = (t) => clamp(t) * clamp(t);

// Exact scroll progress fractions for each desktop dieline stage (shared with ScrollEffects anchor navigation)
export const DIELINE_SCROLL_TARGETS = {
  "#home": 0,
  "#box": 0,
  "#top": 0,
  "#about": 0.155,
  "#founder": 0.185,
  "#clients": 0.295,
  "#products": 0.452,
  "#manufacturing": 0.728,
  "#projects": 0.795,
  "#contact": 0.962,
};

const PANEL_BANDS = [
  {
    key: "about",
    enter: [0.126, 0.155],
    read: [0.155, 0.345],
    exit: [0.345, 0.375],
  },
  {
    key: "products",
    enter: [0.424, 0.452],
    read: [0.452, 0.625],
    exit: [0.625, 0.653],
  },
  {
    key: "manufacturing",
    enter: [0.702, 0.728],
    read: [0.728, 0.818],
    exit: [0.818, 0.845],
  },
  {
    key: "contact",
    enter: [0.938, 0.962],
    read: [0.962, 1.0],
    exit: [2.0, 2.0], // Stays active through end of scroll
  },
];

function applyWallEmergenceSlot(slotEl, p, band) {
  if (!slotEl) return false;

  const { enter, read, exit } = band;

  if (p < enter[0] || p >= exit[1]) {
    slotEl.style.visibility = "hidden";
    slotEl.style.opacity = "0";
    slotEl.style.pointerEvents = "none";
    slotEl.style.transform = "";
    return false;
  }

  let alpha = 1;
  let scaleVal = 1;

  if (p < enter[1]) {
    const tIn = clamp((p - enter[0]) / (enter[1] - enter[0]));
    scaleVal = lerp(0.16, 1.0, easeOutCubic(tIn));
    alpha = clamp(tIn * 4.5);
  } else if (p > exit[0]) {
    const tOut = clamp((p - exit[0]) / (exit[1] - exit[0]));
    scaleVal = lerp(1.0, 0.16, easeInQuad(tOut));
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
    const availH = Math.max(260, window.innerHeight - 102);
    const contentH = innerEl.scrollHeight;
    const overflowPx = Math.max(0, contentH - availH);
    const readT = clamp(
      (p - read[0]) / Math.max(0.001, read[1] - read[0])
    );
    innerEl.style.transform = `translate3d(0, ${-overflowPx * readT}px, 0)`;
  }

  return true;
}

function resetSlotInlineStyles(slotRefs) {
  Object.values(slotRefs.current).forEach((slotEl) => {
    if (!slotEl) return;
    slotEl.style.visibility = "";
    slotEl.style.opacity = "";
    slotEl.style.pointerEvents = "";
    slotEl.style.transformOrigin = "";
    slotEl.style.transform = "";
    if (slotEl.firstElementChild) {
      slotEl.firstElementChild.style.transform = "";
    }
  });
}

function Hero({
  aboutSection,
  productsSection,
  manufacturingSection,
  contactSection,
}) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const mobileUnfoldRef = useRef(null);
  const mobilePanProductsRef = useRef(null);
  const mobilePanMfgRef = useRef(null);
  const mobileCloseRef = useRef(null);
  const slotRefs = useRef({});
  const storyStateRef = useRef({ ...DEFAULT_STORY_STATE });
  const [heroInteractive, setHeroInteractive] = useState(true);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(MOBILE_MEDIA_QUERY).matches
      : false
  );
  const interactiveRef = useRef(true);
  const activeStageRef = useRef("home");

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    setIsMobile(mq.matches);
    const handleChange = (e) => {
      setIsMobile(e.matches);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const emitStage = (nextKey) => {
        if (nextKey !== activeStageRef.current) {
          activeStageRef.current = nextKey;
          window.dispatchEvent(
            new CustomEvent("dieline-stage-change", { detail: nextKey })
          );
        }
      };

      // ==================== MOBILE & PORTRAIT TABLET NATIVE 1:1 FLOW ====================
      if (isMobile) {
        resetSlotInlineStyles(slotRefs);
        const rootEl = rootRef.current;
        if (!rootEl) return undefined;

        const syncMobileScene = () => {
          const y = window.scrollY;
          const vh = Math.max(480, window.innerHeight);

          const unfoldEl = mobileUnfoldRef.current;
          const aboutEl = slotRefs.current.about;
          const panProdEl = mobilePanProductsRef.current;
          const prodEl = slotRefs.current.products;
          const panMfgEl = mobilePanMfgRef.current;
          const mfgEl = slotRefs.current.manufacturing;
          const closeEl = mobileCloseRef.current;
          const contactEl = slotRefs.current.contact;

          const st = storyStateRef.current;
          const unfoldStart = Math.max(80, (unfoldEl?.offsetTop ?? vh) - vh * 0.72);
          const aboutReady = (aboutEl?.offsetTop ?? vh * 1.45) - vh * 0.42;
          const panProdStart = (panProdEl?.offsetTop ?? aboutReady + 500) - vh * 0.65;
          const prodReady = (prodEl?.offsetTop ?? panProdStart + 180) - vh * 0.35;
          const panMfgStart = (panMfgEl?.offsetTop ?? prodReady + 500) - vh * 0.65;
          const mfgReady = (mfgEl?.offsetTop ?? panMfgStart + 180) - vh * 0.35;
          const closeStart = (closeEl?.offsetTop ?? mfgReady + 500) - vh * 0.65;
          const contactReady = (contactEl?.offsetTop ?? closeStart + vh * 0.45) - vh * 0.35;

          const shouldBeInteractive = y < unfoldStart * 0.7;
          if (shouldBeInteractive !== interactiveRef.current) {
            interactiveRef.current = shouldBeInteractive;
            setHeroInteractive(shouldBeInteractive);
          }

          if (prefersReducedMotion) {
            st.scrollBlend = 0;
            st.dielineUnfold = 0;
            st.tapePeel = 0;
            st.topMinorOpen = 0;
            st.topMajorOpen = 0;
            st.camX = 0;
            st.camY = 0.35;
            st.camZPull = 0;
            st.camLookX = 0;
            st.camLookY = 0;
          } else if (y < unfoldStart) {
            // Stage 1: Closed Interactive Hero Box
            st.scrollBlend = 0;
            st.targetPitch = 0.28;
            st.targetYaw = -0.52;
            st.targetRoll = 0.02;
            st.tapePeel = 0;
            st.topMinorOpen = 0;
            st.topMajorOpen = 0;
            st.flapFlare = 0;
            st.dielineUnfold = 0;
            st.continuousSpin = false;
            st.camX = 0;
            st.camY = 0.35;
            st.camZPull = 0;
            st.camLookX = 0;
            st.camLookY = 0;
          } else if (y < aboutReady) {
            // Stage 2 -> 3: Flaps open & dieline unfolds onto Wall 1 (About Us)
            const u = clamp((y - unfoldStart) / Math.max(1, aboutReady - unfoldStart));
            const openT = clamp(u / 0.5);
            const unfoldT = easeInOutQuad(clamp((u - 0.42) / 0.58));

            st.scrollBlend = THREE.MathUtils.smoothstep(u, 0, 0.16);
            st.tapePeel = clamp(openT / 0.35);
            st.topMinorOpen = easeInOutQuad(clamp((openT - 0.18) / 0.42));
            st.topMajorOpen = easeInOutQuad(clamp((openT - 0.38) / 0.52));
            st.flapFlare = Math.sin(clamp((openT - 0.2) / 0.8) * Math.PI) * (1 - unfoldT) * 0.4;
            st.dielineUnfold = unfoldT;
            st.continuousSpin = false;

            st.targetYaw = lerp(-0.34, 0, unfoldT);
            st.targetPitch = lerp(0.4, 0, unfoldT);
            st.targetRoll = 0;
            st.camX = 0;
            st.camY = lerp(1.15, DIELINE_PANELS.about.y, unfoldT);
            st.camZPull = lerp(0.25, 0, unfoldT);
            st.camLookX = 0;
            st.camLookY = lerp(0.1, DIELINE_PANELS.about.y, unfoldT);
          } else if (y < closeStart) {
            // Stage 4: Zoomed on Wall 1 (About) -> Wall 2 (Products) -> Wall 3 (Manufacturing)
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

            if (y >= panProdStart && y < prodReady) {
              const t = easeInOutQuad(clamp((y - panProdStart) / Math.max(1, prodReady - panProdStart)));
              cx = lerp(DIELINE_PANELS.about.x, DIELINE_PANELS.products.x, t);
              cy = lerp(DIELINE_PANELS.about.y, DIELINE_PANELS.products.y, t);
              pull = Math.sin(t * Math.PI) * 1.1;
              bankYaw = Math.sin(t * Math.PI) * 0.04;
            } else if (y >= prodReady && y < panMfgStart) {
              cx = DIELINE_PANELS.products.x;
              cy = DIELINE_PANELS.products.y;
            } else if (y >= panMfgStart && y < mfgReady) {
              const t = easeInOutQuad(clamp((y - panMfgStart) / Math.max(1, mfgReady - panMfgStart)));
              cx = lerp(DIELINE_PANELS.products.x, DIELINE_PANELS.manufacturing.x, t);
              cy = lerp(DIELINE_PANELS.products.y, DIELINE_PANELS.manufacturing.y, t);
              pull = Math.sin(t * Math.PI) * 1.6;
              bankYaw = -Math.sin(t * Math.PI) * 0.045;
            } else if (y >= mfgReady) {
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
            // Pre-Contact Close Beat -> Contact spins behind closed carton
            const c = clamp((y - closeStart) / Math.max(1, contactReady - closeStart));
            const closeWallsT = easeInOutQuad(clamp(c / 0.42));
            const closeMinorT = easeInOutQuad(clamp((c - 0.35) / 0.32));
            const closeFlapsT = easeInOutQuad(clamp((c - 0.5) / 0.32));
            const resealTapeT = clamp((c - 0.72) / 0.22);

            st.scrollBlend = 1;
            st.dielineUnfold = 1 - closeWallsT;
            st.topMinorOpen = 1 - closeMinorT;
            st.topMajorOpen = 1 - closeFlapsT;
            st.flapFlare = Math.sin(clamp((c - 0.34) / 0.4) * Math.PI) * 0.2;
            st.tapePeel = 1 - resealTapeT;

            const camResetT = easeInOutQuad(clamp(c / 0.55));
            st.camX = lerp(DIELINE_PANELS.manufacturing.x, 0, camResetT);
            st.camY = lerp(DIELINE_PANELS.manufacturing.y, 0.35, camResetT);
            st.camZPull = lerp(0, 0.15, camResetT);
            st.camLookX = lerp(DIELINE_PANELS.manufacturing.x, 0, camResetT);
            st.camLookY = 0;

            const spinDone = easeInOutQuad(clamp((c - 0.35) / 0.55));
            st.targetYaw = lerp(0, -0.45, spinDone);
            st.targetPitch = lerp(0, 0.24, spinDone);
            st.targetRoll = 0.02 * spinDone;
            st.continuousSpin = c >= 0.9;
          }

          // Active nav section tracking on mobile (smooth, never flashes back to "home")
          let activeKey = "home";
          if (y >= closeStart + (contactReady - closeStart) * 0.45) {
            activeKey = "contact";
          } else if (y >= panMfgStart + (mfgReady - panMfgStart) * 0.45) {
            activeKey = "manufacturing";
          } else if (y >= panProdStart + (prodReady - panProdStart) * 0.45) {
            activeKey = "products";
          } else if (y >= unfoldStart + (aboutReady - unfoldStart) * 0.45) {
            activeKey = "about";
          }
          emitStage(activeKey);
        };

        const mobileSt = ScrollTrigger.create({
          id: "mobile-dieline-story",
          trigger: rootEl,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: syncMobileScene,
        });

        syncMobileScene();
        requestAnimationFrame(() => ScrollTrigger.refresh());

        return () => {
          mobileSt.kill();
        };
      }

      // ==================== DESKTOP / LAPTOP FIXED DIELINE STAGE ====================
      const trackEl = trackRef.current;
      if (!trackEl) return undefined;

      const syncDielineScene = (self) => {
        const p = self ? self.progress : 0;
        const shouldBeInteractive = p < 0.025;

        if (shouldBeInteractive !== interactiveRef.current) {
          interactiveRef.current = shouldBeInteractive;
          setHeroInteractive(shouldBeInteractive);
        }

        const st = storyStateRef.current;

        if (p < 0.068) {
          // STAGE 1 -> STAGE 2: Sealed Home Box -> Top tape peels -> Top 4 flaps open naturally around edge hinges
          const blend = THREE.MathUtils.smoothstep(p, 0.005, 0.025);
          const raiseT = easeInOutQuad(clamp((p - 0.006) / 0.055));
          const flareT = Math.sin(clamp((p - 0.02) / 0.06) * Math.PI);

          st.scrollBlend = blend;
          st.targetYaw = lerp(-0.52, -0.34, raiseT);
          st.targetPitch = lerp(0.28, 0.44, raiseT);
          st.targetRoll = 0.02 * (1 - raiseT);
          st.tapePeel = clamp((p - 0.005) / 0.02);
          st.topMinorOpen = easeInOutQuad(clamp((p - 0.018) / 0.026));
          st.topMajorOpen = easeInOutQuad(clamp((p - 0.034) / 0.032));
          st.flapFlare = flareT;
          st.dielineUnfold = 0;
          st.continuousSpin = false;

          st.camX = 0;
          st.camY = lerp(0.35, 1.35, raiseT);
          st.camZPull = lerp(0, 0.4, raiseT);
          st.camLookX = 0;
          st.camLookY = lerp(0, 0.14, raiseT);
        } else if (p < 0.125) {
          // STAGE 3: Unfold connected RSC dieline & zoom close onto Wall 1 (Back Wall) before About Us emerges
          const unfoldT = easeInOutQuad(clamp((p - 0.068) / 0.052));
          const settleFlare = clamp(1 - (p - 0.068) / 0.036);

          st.scrollBlend = 1;
          st.targetYaw = lerp(-0.34, 0, unfoldT);
          st.targetPitch = lerp(0.44, 0, unfoldT);
          st.targetRoll = 0;
          st.tapePeel = 1;
          st.topMinorOpen = 1;
          st.topMajorOpen = 1;
          st.flapFlare = settleFlare * 0.42;
          st.dielineUnfold = unfoldT;
          st.continuousSpin = false;

          st.camX = 0;
          st.camY = lerp(1.35, DIELINE_PANELS.about.y, unfoldT);
          st.camZPull = lerp(0.4, 0, unfoldT);
          st.camLookX = 0;
          st.camLookY = lerp(0.14, DIELINE_PANELS.about.y, unfoldT);
        } else if (p < 0.845) {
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

          if (p >= 0.375 && p < 0.422) {
            const t = easeInOutQuad(clamp((p - 0.375) / 0.047));
            cx = lerp(DIELINE_PANELS.about.x, DIELINE_PANELS.products.x, t);
            cy = lerp(DIELINE_PANELS.about.y, DIELINE_PANELS.products.y, t);
            pull = Math.sin(t * Math.PI) * 1.45;
            bankYaw = Math.sin(t * Math.PI) * 0.045;
          } else if (p >= 0.422 && p < 0.653) {
            cx = DIELINE_PANELS.products.x;
            cy = DIELINE_PANELS.products.y;
          } else if (p >= 0.653 && p < 0.7) {
            const t = easeInOutQuad(clamp((p - 0.653) / 0.047));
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
            pull = Math.sin(t * Math.PI) * 2.1;
            bankYaw = -Math.sin(t * Math.PI) * 0.05;
          } else if (p >= 0.7) {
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
          const closeWallsT = easeInOutQuad(clamp((p - 0.845) / 0.036));
          const closeMinorT = easeInOutQuad(clamp((p - 0.875) / 0.024));
          const closeFlapsT = easeInOutQuad(clamp((p - 0.888) / 0.025));
          const resealTapeT = clamp((p - 0.908) / 0.015);

          st.scrollBlend = 1;
          st.dielineUnfold = 1 - closeWallsT;
          st.topMinorOpen = 1 - closeMinorT;
          st.topMajorOpen = 1 - closeFlapsT;
          st.flapFlare = Math.sin(clamp((p - 0.872) / 0.035) * Math.PI) * 0.22;
          st.tapePeel = 1 - resealTapeT;

          const camResetT = easeInOutQuad(clamp((p - 0.845) / 0.052));
          st.camX = lerp(DIELINE_PANELS.manufacturing.x, 0, camResetT);
          st.camY = lerp(DIELINE_PANELS.manufacturing.y, 0.35, camResetT);
          st.camZPull = lerp(0, 0.2, camResetT);
          st.camLookX = lerp(DIELINE_PANELS.manufacturing.x, 0, camResetT);
          st.camLookY = 0;

          const spinDone = easeInOutQuad(clamp((p - 0.875) / 0.042));
          st.targetYaw = lerp(0, -0.45, spinDone);
          st.targetPitch = lerp(0, 0.24, spinDone);
          st.targetRoll = 0.02 * spinDone;
          st.continuousSpin = p >= 0.92;
        }

        // Synchronize active foreground HTML section (strictly ONE visible at a time)
        for (const band of PANEL_BANDS) {
          applyWallEmergenceSlot(slotRefs.current[band.key], p, band);
        }

        // Keep floating navbar stage continuous across transitions (never flashing back to "home")
        let activeKey = "home";
        if (p >= 0.865) {
          activeKey = "contact";
        } else if (p >= 0.678) {
          activeKey = "manufacturing";
        } else if (p >= 0.398) {
          activeKey = "products";
        } else if (p >= 0.095) {
          activeKey = "about";
        }

        emitStage(activeKey);
      };

      if (prefersReducedMotion) {
        syncDielineScene({ progress: 0 });
        return undefined;
      }

      const masterSt = ScrollTrigger.create({
        id: "dieline-story",
        trigger: trackEl,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: syncDielineScene,
      });

      syncDielineScene(masterSt);

      return () => {
        masterSt.kill();
      };
    },
    { scope: rootRef, dependencies: [isMobile] }
  );

  const assignSlotRef = (key) => (el) => {
    if (el) slotRefs.current[key] = el;
  };

  return (
    <div
      ref={rootRef}
      className={`dieline-experience-root${
        isMobile ? " dieline-experience-root--mobile" : ""
      }`}
    >
      {/* Persistent full-viewport 3D Three.js RSC Box & Connected Dieline Background */}
      <div
        className={`persistent-box-backdrop${heroInteractive ? " is-interactive" : ""}`}
      >
        <ProductScene
          storyStateRef={storyStateRef}
          interactive={heroInteractive}
        />
      </div>

      {isMobile ? (
        <div className="dieline-mobile-flow">
          <div className="mobile-hero-runway" id="home">
            {heroInteractive && (
              <div className="mobile-hero-cue" aria-hidden="true">
                <span>Drag box to rotate</span>
                <span className="mobile-cue-dot">/</span>
                <span>Scroll down to open</span>
              </div>
            )}
          </div>

          <div
            className="mobile-unfold-runway"
            ref={mobileUnfoldRef}
            aria-hidden="true"
          />

          <div className="mobile-panel-slot" ref={assignSlotRef("about")}>
            {aboutSection}
          </div>

          <div
            className="mobile-pan-runway"
            ref={mobilePanProductsRef}
            aria-hidden="true"
          />

          <div className="mobile-panel-slot" ref={assignSlotRef("products")}>
            {productsSection}
          </div>

          <div
            className="mobile-pan-runway"
            ref={mobilePanMfgRef}
            aria-hidden="true"
          />

          <div
            className="mobile-panel-slot"
            ref={assignSlotRef("manufacturing")}
          >
            {manufacturingSection}
          </div>

          <div
            className="mobile-close-runway"
            ref={mobileCloseRef}
            aria-hidden="true"
          />

          <div className="mobile-panel-slot" ref={assignSlotRef("contact")}>
            {contactSection}
          </div>
        </div>
      ) : (
        <>
          {/* Independent solid HTML/CSS Foreground Layers emerging out of each zoomed box wall */}
          <div className="dieline-foreground-stage">
            <div className="dieline-panel-slot" ref={assignSlotRef("about")}>
              {aboutSection}
            </div>

            <div
              className="dieline-panel-slot"
              ref={assignSlotRef("products")}
            >
              {productsSection}
            </div>

            <div
              className="dieline-panel-slot"
              ref={assignSlotRef("manufacturing")}
            >
              {manufacturingSection}
            </div>

            <div
              className="dieline-panel-slot"
              ref={assignSlotRef("contact")}
            >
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
        </>
      )}
    </div>
  );
}

export default Hero;
