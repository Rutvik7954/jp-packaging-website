import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import PackagingModel from "./PackagingModel";
import { createProductMaterialKit } from "../utils/cardboardTextures";

const PREFER_REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function ProductStageRig({
  children,
  dragStateRef,
  isDraggingRef,
  zoomMultiplierRef,
  baseCameraPos,
}) {
  const spinGroupRef = useRef(null);
  const reducedMotionRef = useRef(false);
  const { camera } = useThree();

  const velX = useRef(0);
  const velY = useRef(0);
  const currentRotX = useRef(0.14);
  const currentRotY = useRef(-0.52);

  useEffect(() => {
    const mq = window.matchMedia(PREFER_REDUCED_QUERY);
    reducedMotionRef.current = mq.matches;
    const onChange = (e) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useFrame((_, rawDelta) => {
    const group = spinGroupRef.current;
    if (!group) return;

    const delta = Math.min(rawDelta, 0.05);

    const zoomScale = zoomMultiplierRef.current;
    const targetX = baseCameraPos[0] * zoomScale;
    const targetY = baseCameraPos[1] * zoomScale;
    const targetZ = baseCameraPos[2] * zoomScale;
    const zoomLerp = 1 - Math.exp(-10 * delta);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, zoomLerp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, zoomLerp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, zoomLerp);
    camera.lookAt(0, 0, 0);

    if (dragStateRef.current.pendingDx !== 0 || dragStateRef.current.pendingDy !== 0) {
      const dx = dragStateRef.current.pendingDx;
      const dy = dragStateRef.current.pendingDy;
      dragStateRef.current.pendingDx = 0;
      dragStateRef.current.pendingDy = 0;

      const rotStepY = dx * 0.011;
      const rotStepX = dy * 0.0085;
      currentRotY.current += rotStepY;
      currentRotX.current = THREE.MathUtils.clamp(
        currentRotX.current + rotStepX,
        -0.58,
        0.88
      );

      velY.current = rotStepY / Math.max(delta, 1 / 120);
      velX.current = rotStepX / Math.max(delta, 1 / 120);
    } else if (!isDraggingRef.current) {
      currentRotY.current += velY.current * delta;
      currentRotX.current = THREE.MathUtils.clamp(
        currentRotX.current + velX.current * delta,
        -0.58,
        0.88
      );

      const damping = Math.exp(-5.5 * delta);
      velX.current *= damping;
      velY.current *= damping;

      if (!reducedMotionRef.current && Math.abs(velY.current) < 0.04) {
        currentRotY.current += 0.28 * delta;
      }
    }

    group.rotation.y = THREE.MathUtils.lerp(
      group.rotation.y,
      currentRotY.current,
      1 - Math.exp(-16 * delta)
    );
    group.rotation.x = THREE.MathUtils.lerp(
      group.rotation.x,
      currentRotX.current,
      1 - Math.exp(-16 * delta)
    );
  });

  return <group ref={spinGroupRef}>{children}</group>;
}

function ProductModelLoader({ hidden }) {
  return (
    <div
      className={`product-3d-loader${hidden ? " is-hidden" : ""}`}
      aria-hidden="true"
    >
      <div className="jp-cube-stage">
        <div className="jp-cube-shadow" />
        <div className="jp-cube-iso">
          <div className="jp-cube-spin">
            <div className="jp-cube-face jp-cube-face--bottom" />
            <div className="jp-cube-face jp-cube-face--front">
              <span className="jp-cube-mark">JP</span>
              <div className="jp-cube-flap jp-cube-flap--outer" />
            </div>
            <div className="jp-cube-face jp-cube-face--back">
              <span className="jp-cube-mark">JP</span>
              <div className="jp-cube-flap jp-cube-flap--outer" />
            </div>
            <div className="jp-cube-face jp-cube-face--right">
              <span className="jp-cube-tape" />
              <div className="jp-cube-flap jp-cube-flap--inner" />
            </div>
            <div className="jp-cube-face jp-cube-face--left">
              <span className="jp-cube-tape" />
              <div className="jp-cube-flap jp-cube-flap--inner" />
            </div>
          </div>
        </div>
      </div>

      <div className="jp-loader-meta">
        <span className="jp-loader-label">Preparing 3D model</span>
        <span className="jp-loader-track">
          <span className="jp-loader-bar" />
        </span>
      </div>
    </div>
  );
}

function ProductSceneContents({
  type,
  dragStateRef,
  isDraggingRef,
  zoomMultiplierRef,
  baseCameraPos,
  onReady,
}) {
  const materials = useMemo(() => createProductMaterialKit(), []);
  const reportedRef = useRef(false);

  useEffect(() => {
    return () => materials.dispose();
  }, [materials]);

  // Signal ready once the first rendered WebGL frame ticks
  useFrame(() => {
    if (!reportedRef.current) {
      reportedRef.current = true;
      onReady?.();
    }
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <hemisphereLight args={["#fff8ea", "#2a2d24", 0.6]} />
      <directionalLight
        position={[4.5, 6.2, 4.5]}
        intensity={1.75}
        color="#fff4e0"
        castShadow
        shadow-mapSize={[512, 512]}
      />
      <directionalLight
        position={[-3.8, 2.6, -3.4]}
        intensity={0.85}
        color="#d5e6ff"
      />
      <directionalLight
        position={[0, -3.2, 2.5]}
        intensity={0.45}
        color="#ffdba8"
      />

      <ProductStageRig
        dragStateRef={dragStateRef}
        isDraggingRef={isDraggingRef}
        zoomMultiplierRef={zoomMultiplierRef}
        baseCameraPos={baseCameraPos}
      >
        <PackagingModel type={type} materials={materials} />
      </ProductStageRig>
    </>
  );
}

function Product3D({
  type,
  cameraPosition = [3.1, 2.3, 3.6],
  onInspect,
  allowWheelZoom = false,
  paused = false,
}) {
  const trackRef = useRef(null);
  const [inView, setInView] = useState(allowWheelZoom);
  const [isModelReady, setIsModelReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const zoomMultiplierRef = useRef(1);
  const isDraggingRef = useRef(false);
  const dragStateRef = useRef({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    pendingDx: 0,
    pendingDy: 0,
  });

  useEffect(() => {
    if (!inView || paused) {
      setIsModelReady(false);
    }
  }, [inView, paused]);

  useEffect(() => {
    zoomMultiplierRef.current = 1 / zoomLevel;
  }, [zoomLevel]);

  useEffect(() => {
    if (allowWheelZoom) {
      setInView(true);
      return undefined;
    }

    const el = trackRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting);
        });
      },
      { rootMargin: "120px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [allowWheelZoom]);

  // Non-passive wheel listener inside modal so scrolling zooms 3D ONLY and never moves background page
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !allowWheelZoom) return undefined;

    const handleNativeWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY > 0 ? -0.16 : 0.16;
      setZoomLevel((prev) =>
        THREE.MathUtils.clamp(Number((prev + delta).toFixed(2)), 0.7, 3.0)
      );
    };

    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleNativeWheel);
  }, [allowWheelZoom]);

  const adjustZoom = (step) => {
    setZoomLevel((prev) =>
      THREE.MathUtils.clamp(Number((prev + step).toFixed(2)), 0.7, 3.0)
    );
  };

  const resetZoom = () => {
    setZoomLevel(1);
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") {
      return;
    }
    dragStateRef.current.active = true;
    dragStateRef.current.pointerId = e.pointerId;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastY = e.clientY;
    isDraggingRef.current = true;
    setIsDragging(true);

    if (e.pointerType !== "touch" && trackRef.current?.setPointerCapture) {
      try {
        trackRef.current.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unavailable
      }
    }
  };

  const handlePointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    if (drag.pointerId !== null && e.pointerId !== drag.pointerId) return;

    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;

    drag.pendingDx += dx;
    drag.pendingDy += dy;
  };

  const endDrag = (e) => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    drag.active = false;
    isDraggingRef.current = false;
    setIsDragging(false);

    if (
      drag.pointerId !== null &&
      e?.pointerType !== "touch" &&
      trackRef.current?.releasePointerCapture
    ) {
      try {
        trackRef.current.releasePointerCapture(drag.pointerId);
      } catch {
        // Ignore if already released
      }
    }
    drag.pointerId = null;
  };

  return (
    <div
      ref={trackRef}
      className={`product-3d-track${isDragging ? " is-dragging" : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      role="img"
      aria-label={`Interactive 3D preview of ${type}`}
    >
      <ProductModelLoader hidden={isModelReady} />

      {inView && !paused && (
        <div className={`product-3d-canvas-wrap${isModelReady ? " is-ready" : ""}`}>
          <Canvas
            dpr={[1, 1.25]}
            shadows={{ type: THREE.PCFShadowMap }}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
            camera={{ position: cameraPosition, fov: 38 }}
          >
            <ProductSceneContents
              type={type}
              dragStateRef={dragStateRef}
              isDraggingRef={isDraggingRef}
              zoomMultiplierRef={zoomMultiplierRef}
              baseCameraPos={cameraPosition}
              onReady={() => setIsModelReady(true)}
            />
          </Canvas>
        </div>
      )}

      <div
        className="product-zoom-bar"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="product-zoom-btn"
          onClick={() => adjustZoom(-0.3)}
          aria-label="Zoom out 3D product"
          title="Zoom out"
        >
          -
        </button>
        <button
          type="button"
          className="product-zoom-readout"
          onClick={resetZoom}
          aria-label="Reset zoom"
          title="Reset zoom"
        >
          {Math.round(zoomLevel * 100)}%
        </button>
        <button
          type="button"
          className="product-zoom-btn"
          onClick={() => adjustZoom(0.3)}
          aria-label="Zoom in 3D product"
          title="Zoom in"
        >
          +
        </button>
        {onInspect && (
          <button
            type="button"
            className="product-zoom-btn product-inspect-btn"
            onClick={onInspect}
            aria-label="Open full-screen 3D zoom inspector"
            title="Expand view"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M7.5 1.5H10.5V4.5M4.5 10.5H1.5V7.5M10.5 1.5L7 5M1.5 10.5L5 7"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default Product3D;
