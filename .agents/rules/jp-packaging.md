# JP Packaging Website — Antigravity Workspace Rules

## Core Vision (Non-Negotiable)
- This is NOT a conventional corporate website with a hero headline, paragraph, CTA buttons, or visible opening navbar.
- The opening viewport (100vh / 100svh) must display ONLY one centered, realistic, interactive 3D corrugated cardboard shipping box on a dark olive background (`#171a14`).
- The 3D box is the core brand identity and will later unfold/transform via scroll into the website sections.

## Tech Stack & Environment
- OS/Shell: Windows + PowerShell, Node.js v26.14.0
- Frontend: React + Vite (ES modules)
- 3D: Three.js, `@react-three/fiber`, `@react-three/drei`
- Animation: `gsap`, `@gsap/react` (Lenis to be added ONLY in Stage 3)
- Future Backend: Python FastAPI (Stage 9 only — do not fabricate backend submissions now)

## Visual Palette
- Background: Dark olive `#171a14`
- Cardboard: Natural kraft brown (`#b88652` / `#c49360` / `#9f6e3f`)
- Branding Ink: Dark olive/charcoal (`#232a20`), printed physically onto the surface (textures/decals, not floating text)
- Packing Tape: Light kraft beige (`#d8bc8b`)
- Accent: Muted gold

## Strict Engineering Guardrails
1. **Inspect First, Never Rebuild:** Always read existing repository files before editing. Preserve the existing React/Vite setup and downstream sections (`Products`, `Manufacturing`, `Contact`, `Footer`).
2. **Stage Discipline:** Follow the 10-stage roadmap in strict order. Do NOT install Lenis or start scroll-unfolding until Stage 1 & Stage 2 are visually verified and `npm run build` passes.
3. **Six-Face Branding:** `JP PACKAGING` must appear cleanly printed and upright on all 6 faces (Front, Back, Left, Right, Top, Bottom) with zero z-fighting.
4. **No Competing Rotation Systems:** Do not let `OrbitControls` camera rotation fight `useFrame` box rotation. Use one unified interaction controller supporting full-viewport mouse follow, 360° click/touch drag with inertia, and subtle idle float.
5. **R3F & Three.js Hygiene:** Use lowercase JSX geometry tags (e.g., `<boxGeometry />`, `<coneGeometry />`). Avoid deprecated `THREE.Clock` usage; accumulate `delta` in `useFrame`. Dispose procedural textures and materials on unmount.
6. **GSAP Scope:** Keep shared scroll-reveal animations centralized in `ScrollEffects.jsx`; remove stale selectors (like `.hero-content`) and avoid duplicate GSAP animations on the same elements.
7. **No Fabricated Data:** Never invent JP Packaging phone numbers, addresses, clients, projects, certifications, or performance claims. Clearly mark placeholder product entries.
8. **Performance:** Avoid multiple simultaneous heavy WebGL `<Canvas>` instances where avoidable; keep polygon counts and shadow maps lean for desktop and mobile.
9. **Mandatory Verification:** After any substantial change, run `npm run build` in PowerShell and fix all errors/warnings before reporting completion.

## Roadmap Order
1. Main 3D Box Redesign (realistic geometry, kraft textures, 6-face branding, lighting)
2. Interactive Box (full-viewport pointer follow, unified 360° drag + touch, idle float)
3. Smooth Scrolling (Lenis + GSAP ScrollTrigger sync)
4. Box-to-Website Scroll Transformation (Front=Home, Right=Products, Back=About, Left=Projects, Top=Manufacturing, Bottom=Contact)
5. Website Redesign in packaging-box visual language
6. Data-driven 10+ Products showcase (`src/data/products.js`)
7. Material/Model polish & optimization
8. Responsive & GPU performance pass
9. FastAPI enquiry backend
10. Final testing & deployment