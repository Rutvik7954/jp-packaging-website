import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { DIELINE_SCROLL_TARGETS } from "./Hero";

gsap.registerPlugin(ScrollTrigger);

const ScrollControlContext = createContext({
  lenis: null,
  isScrollLocked: false,
  setScrollLocked: () => {},
});

export function useLenisScroll() {
  return useContext(ScrollControlContext).lenis;
}

export function useScrollLock() {
  return useContext(ScrollControlContext);
}

const NAV_ITEMS = [
  { href: "#home", label: "Home", stage: "home" },
  { href: "#about", label: "About Us", stage: "about" },
  { href: "#products", label: "Products", stage: "products" },
  { href: "#manufacturing", label: "Manufacturing", stage: "manufacturing" },
  { href: "#contact", label: "Contact", stage: "contact" },
];

function ScrollEffects({ children }) {
  const containerRef = useRef(null);
  const [lenisInstance, setLenisInstance] = useState(null);
  const lenisRef = useRef(null);
  const [isScrollLocked, setIsScrollLocked] = useState(false);
  const [showFloatingNav, setShowFloatingNav] = useState(false);
  const [activeStage, setActiveStage] = useState("home");
  const pastHeroRef = useRef(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateNavVisibility = () => {
      const st = ScrollTrigger.getById("dieline-story");
      const next = st
        ? st.progress >= 0.11
        : window.scrollY > window.innerHeight * 0.55;
      if (next !== pastHeroRef.current) {
        pastHeroRef.current = next;
        setShowFloatingNav(next);
      }
    };

    const handleStageEvent = (e) => {
      if (e?.detail) setActiveStage(e.detail);
    };
    window.addEventListener("dieline-stage-change", handleStageEvent);

    if (prefersReducedMotion) {
      window.addEventListener("scroll", updateNavVisibility, { passive: true });
      updateNavVisibility();
      ScrollTrigger.refresh();
      return () => {
        window.removeEventListener("dieline-stage-change", handleStageEvent);
        window.removeEventListener("scroll", updateNavVisibility);
      };
    }

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      anchors: false,
      autoRaf: false,
    });

    lenisRef.current = lenis;
    setLenisInstance(lenis);

    const handleScroll = () => {
      ScrollTrigger.update();
      updateNavVisibility();
    };

    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", handleScroll);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);
    updateNavVisibility();

    const refreshId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      updateNavVisibility();
    });

    return () => {
      cancelAnimationFrame(refreshId);
      window.removeEventListener("dieline-stage-change", handleStageEvent);
      gsap.ticker.remove(updateLenis);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.off("scroll", handleScroll);
      lenis.destroy();
      lenisRef.current = null;
      setLenisInstance(null);
    };
  }, []);

  const setScrollLocked = useCallback((locked) => {
    setIsScrollLocked(locked);
    const lenis = lenisRef.current;

    if (locked) {
      lenis?.stop();
      document.documentElement.classList.add("is-scroll-locked");
      document.body.classList.add("is-scroll-locked");
    } else {
      document.documentElement.classList.remove("is-scroll-locked");
      document.body.classList.remove("is-scroll-locked");
      lenis?.start();
    }
  }, []);

  const navigateHash = useCallback((href) => {
    const lenis = lenisRef.current;
    const masterSt = ScrollTrigger.getById("dieline-story");

    if (!masterSt) {
      if (href === "#home" || href === "#box" || href === "#top") {
        if (lenis) {
          lenis.scrollTo(0, { duration: 0.9, force: true });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      const selector = href === "#contact" ? "#contact-stage" : href;
      const targetEl = document.querySelector(selector);
      if (targetEl) {
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -66, duration: 0.95, force: true });
        } else {
          const top = Math.max(
            0,
            window.scrollY + targetEl.getBoundingClientRect().top - 66
          );
          window.scrollTo({ top, behavior: "smooth" });
        }
        return;
      }
    }

    const targetFraction = DIELINE_SCROLL_TARGETS[href];
    let target = 0;
    if (typeof targetFraction === "number" && masterSt) {
      target =
        masterSt.start + (masterSt.end - masterSt.start) * targetFraction;
    } else if (typeof targetFraction === "number") {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      target = maxScroll * targetFraction;
    }

    if (lenis) {
      lenis.scrollTo(target, { duration: 1.05, force: true });
    } else {
      window.scrollTo({ top: target, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const shell = containerRef.current;
    if (!shell) return undefined;

    const onAnchorClick = (e) => {
      const link = e.target?.closest?.('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      e.preventDefault();
      e.stopPropagation();
      navigateHash(href);
    };

    shell.addEventListener("click", onAnchorClick);
    return () => shell.removeEventListener("click", onAnchorClick);
  }, [navigateHash]);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget?.blur?.();
    navigateHash(href);
  };

  const contextValue = useMemo(
    () => ({
      lenis: lenisInstance,
      isScrollLocked,
      setScrollLocked,
    }),
    [lenisInstance, isScrollLocked, setScrollLocked]
  );

  return (
    <ScrollControlContext.Provider value={contextValue}>
      <div className="app-shell" ref={containerRef}>
        <nav
          className={`floating-box-nav${showFloatingNav ? " is-visible" : ""}`}
          aria-label="Section navigation"
          inert={!showFloatingNav}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={activeStage === item.stage ? "is-active" : undefined}
              tabIndex={showFloatingNav ? 0 : -1}
              onClick={(e) => handleNavClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {children}
      </div>
    </ScrollControlContext.Provider>
  );
}

export default ScrollEffects;
