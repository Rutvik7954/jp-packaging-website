import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { createPackagingBoxMaterials } from "../utils/cardboardTextures";

const WORLD_X = new THREE.Vector3(1, 0, 0);
const WORLD_Y = new THREE.Vector3(0, 1, 0);

// Balanced 3/4 Hero presentation angle showing Front, Right Side, and Top Flaps
const INITIAL_EULER = new THREE.Euler(0.28, -0.52, 0.02, "YXZ");

// Shared RSC Box & Unfolded Dieline physical dimensions
export const BOX_DIMS = {
  W: 3.2,
  H: 2.4,
  D: 3.2,
  t: 0.032,
  minorRatio: 0.44,
  flapGap: 0.015,
};

// Exact center coordinates of each unfolded textured kraft wall on the Z=0 dieline sheet
export const DIELINE_PANELS = {
  about: { x: 0, y: 0 }, // Wall 1: Back Wall Center (About Us)
  products: { x: -(BOX_DIMS.W + BOX_DIMS.D) / 2, y: 0 }, // Wall 2: Left Wall (-3.20, 0) (Products)
  manufacturing: { x: (BOX_DIMS.W + BOX_DIMS.D) / 2, y: 0 }, // Wall 3: Right Wall (+3.20, 0) (Manufacturing)
  front: { x: BOX_DIMS.W + BOX_DIMS.D, y: 0 }, // Extended Front Wall (+6.40, 0)
  bottom: { x: 0, y: -(BOX_DIMS.H + BOX_DIMS.D) / 2 }, // Extended Bottom Panel (0, -2.80)
};

export const DEFAULT_STORY_STATE = {
  scrollBlend: 0,
  targetPitch: INITIAL_EULER.x,
  targetYaw: INITIAL_EULER.y,
  targetRoll: INITIAL_EULER.z,
  tapePeel: 0,
  topMinorOpen: 0,
  topMajorOpen: 0,
  flapFlare: 0,
  dielineUnfold: 0,
  continuousSpin: false,
  camX: 0,
  camY: 0.35,
  camZPull: 0,
  camLookX: 0,
  camLookY: 0,
};

function MainPackagingBox({ containerRef, onDragChange, storyStateRef }) {
  const layoutGroupRef = useRef(null);
  const floatGroupRef = useRef(null);
  const pointerGroupRef = useRef(null);
  const dragGroupRef = useRef(null);
  const dielineRootRef = useRef(null);

  // Hinged dieline pivot refs
  const leftWallPivotRef = useRef(null);
  const rightWallPivotRef = useRef(null);
  const frontWallPivotRef = useRef(null);
  const bottomPanelPivotRef = useRef(null);

  // Top 4 flaps (each hinged strictly around its own top edge)
  const topLeftMinorPivotRef = useRef(null);
  const topRightMinorPivotRef = useRef(null);
  const topBackMajorPivotRef = useRef(null);
  const topFrontMajorPivotRef = useRef(null);

  // Top center packing tape seam
  const topTapeGroupRef = useRef(null);

  const { camera, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);

  const { W, H, D, t } = BOX_DIMS;
  const minorDepth = D * BOX_DIMS.minorRatio;
  const majorDepth = D * 0.5 - BOX_DIMS.flapGap;
  const tapeWidth = 0.24;
  const tapeThickness = 0.008;

  const boxAssets = useMemo(() => createPackagingBoxMaterials(), []);
  useEffect(() => {
    return () => boxAssets.dispose();
  }, [boxAssets]);

  const interactionRef = useRef({
    isDragging: false,
    activePointerId: null,
    lastX: 0,
    lastY: 0,
    pointerX: 0,
    pointerY: 0,
    pointerAnchorX: 0,
    pointerAnchorY: 0,
    anchorWeight: 0,
    velX: 0,
    velY: 0,
    keysPressed: new Set(),
    targetQuat: new THREE.Quaternion().setFromEuler(INITIAL_EULER),
    initialQuat: new THREE.Quaternion().setFromEuler(INITIAL_EULER),
    scrollPoseQuat: new THREE.Quaternion().setFromEuler(INITIAL_EULER),
    blendedQuat: new THREE.Quaternion().setFromEuler(INITIAL_EULER),
    scrollEuler: new THREE.Euler(0, 0, 0, "YXZ"),
    deltaQuatX: new THREE.Quaternion(),
    deltaQuatY: new THREE.Quaternion(),
    pointerQuat: new THREE.Quaternion(),
    elapsed: 0,
    reducedMotion: false,
    // Smoothed hinge & camera state
    tapePeel: 0,
    topMinorOpen: 0,
    topMajorOpen: 0,
    flapFlare: 0,
    dielineUnfold: 0,
    camX: 0,
    camY: 0.35,
    camZ: 7.0,
    camLookX: 0,
    camLookY: 0,
    contactSpinAngle: 0,
  });

  useEffect(() => {
    const state = interactionRef.current;
    state.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (dragGroupRef.current) {
      dragGroupRef.current.quaternion.copy(state.targetQuat);
    }
  }, []);

  // Unified Stage 1 Hero interaction: Mouse click/drag, touch swipe, double-click/R reset, Arrow/WASD keys
  useEffect(() => {
    const container = containerRef?.current;
    if (!container) return undefined;

    const state = interactionRef.current;

    const handlePointerDown = (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const storyBlend = storyStateRef?.current?.scrollBlend ?? 0;
      if (storyBlend > 0.25) return;

      if (pointerGroupRef.current && dragGroupRef.current) {
        state.pointerQuat.setFromEuler(pointerGroupRef.current.rotation);
        state.targetQuat.premultiply(state.pointerQuat).normalize();
        dragGroupRef.current.quaternion.premultiply(state.pointerQuat).normalize();
        pointerGroupRef.current.rotation.set(0, 0, 0);
      }

      state.isDragging = true;
      state.activePointerId = e.pointerId;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.velX = 0;
      state.velY = 0;

      if (e.pointerType !== "touch") {
        state.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
        state.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
        try {
          container.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if unsupported
        }
      }

      if (onDragChange) onDragChange(true);
    };

    const handlePointerMove = (e) => {
      if (e.pointerType !== "touch") {
        const nextPX = (e.clientX / window.innerWidth) * 2 - 1;
        const nextPY = -(e.clientY / window.innerHeight) * 2 + 1;

        if (!state.isDragging && state.anchorWeight > 0.001) {
          const moveDist = Math.hypot(
            nextPX - state.pointerX,
            nextPY - state.pointerY
          );
          state.anchorWeight *= Math.exp(-moveDist * 3.2);
          if (state.anchorWeight < 0.005) state.anchorWeight = 0;
        }

        state.pointerX = nextPX;
        state.pointerY = nextPY;
      }

      if (!state.isDragging || e.pointerId !== state.activePointerId) return;

      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;

      const dragSensitivity = e.pointerType === "touch" ? 0.0085 : 0.0068;
      const angleY = dx * dragSensitivity;
      const angleX = dy * dragSensitivity;

      state.deltaQuatY.setFromAxisAngle(WORLD_Y, angleY);
      state.deltaQuatX.setFromAxisAngle(WORLD_X, angleX);

      state.targetQuat.premultiply(state.deltaQuatY);
      state.targetQuat.premultiply(state.deltaQuatX);
      state.targetQuat.normalize();

      state.velY = THREE.MathUtils.lerp(state.velY, angleY * 60, 0.45);
      state.velX = THREE.MathUtils.lerp(state.velX, angleX * 60, 0.45);
    };

    const stopDragging = (e) => {
      if (!state.isDragging) return;
      if (e?.pointerId !== undefined && e.pointerId !== state.activePointerId) {
        return;
      }

      if (e?.pointerType !== "touch") {
        state.pointerAnchorX = state.pointerX;
        state.pointerAnchorY = state.pointerY;
        state.anchorWeight = 1;
      }

      try {
        if (
          state.activePointerId !== null &&
          container.hasPointerCapture?.(state.activePointerId)
        ) {
          container.releasePointerCapture(state.activePointerId);
        }
      } catch {
        // Ignore release errors
      }

      state.isDragging = false;
      state.activePointerId = null;
      if (onDragChange) onDragChange(false);
    };

    const handlePointerLeaveWindow = () => {
      state.pointerX = 0;
      state.pointerY = 0;
      state.anchorWeight = 0;
    };

    const handleDoubleClick = () => {
      state.velX = 0;
      state.velY = 0;
      state.targetQuat.copy(state.initialQuat);
    };

    const handleKeyDown = (e) => {
      const storyBlend = storyStateRef?.current?.scrollBlend ?? 0;
      if (storyBlend > 0.25) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (
        e.code === "ArrowLeft" ||
        e.code === "ArrowRight" ||
        e.code === "ArrowUp" ||
        e.code === "ArrowDown" ||
        e.code === "KeyA" ||
        e.code === "KeyD" ||
        e.code === "KeyW" ||
        e.code === "KeyS"
      ) {
        e.preventDefault();
        state.keysPressed.add(e.code);
      } else if (e.code === "KeyR") {
        state.velX = 0;
        state.velY = 0;
        state.targetQuat.copy(state.initialQuat);
      }
    };

    const handleKeyUp = (e) => {
      state.keysPressed.delete(e.code);
    };

    const clearKeys = () => {
      state.keysPressed.clear();
    };

    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("dblclick", handleDoubleClick);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
    window.addEventListener("blur", stopDragging);
    window.addEventListener("blur", clearKeys);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    document.documentElement.addEventListener(
      "mouseleave",
      handlePointerLeaveWindow
    );

    return () => {
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("dblclick", handleDoubleClick);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
      window.removeEventListener("blur", stopDragging);
      window.removeEventListener("blur", clearKeys);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      document.documentElement.removeEventListener(
        "mouseleave",
        handlePointerLeaveWindow
      );
    };
  }, [containerRef, onDragChange, storyStateRef]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const state = interactionRef.current;
    const story = storyStateRef?.current || DEFAULT_STORY_STATE;
    state.elapsed += delta;

    const blend = story.scrollBlend;
    const smoothK = 1 - Math.exp(-16 * delta);

    // 1. Subtle idle floating bob on closed Hero box (subsides cleanly once unfolded flat)
    if (floatGroupRef.current) {
      const floatAmp = state.reducedMotion ? 0 : 0.065 * (1 - blend);
      const targetY = Math.sin(state.elapsed * 1.15) * floatAmp;
      floatGroupRef.current.position.y = THREE.MathUtils.lerp(
        floatGroupRef.current.position.y,
        targetY,
        1 - Math.exp(-6 * delta)
      );
    }

    // 2. Subtle pointer parallax tilt on Hero only (zeros out flat during dieline scroll)
    if (pointerGroupRef.current && !state.isDragging) {
      const followStrength = state.reducedMotion ? 0 : 1 - blend;
      const effectivePX =
        state.pointerX - state.pointerAnchorX * state.anchorWeight;
      const effectivePY =
        state.pointerY - state.pointerAnchorY * state.anchorWeight;

      const targetRotY = effectivePX * 0.24 * followStrength;
      const targetRotX = -effectivePY * 0.14 * followStrength;

      const followFactor = 1 - Math.exp(-5 * delta);
      pointerGroupRef.current.rotation.y +=
        (targetRotY - pointerGroupRef.current.rotation.y) * followFactor;
      pointerGroupRef.current.rotation.x +=
        (targetRotX - pointerGroupRef.current.rotation.x) * followFactor;
    }

    // 3. Smooth Stage 1 interactive rotation <-> Stage 2-4 choreographed square orientation
    if (dragGroupRef.current) {
      if (!state.isDragging && blend < 0.08) {
        let keyYawRate = 0;
        let keyPitchRate = 0;
        if (state.keysPressed.has("ArrowLeft") || state.keysPressed.has("KeyA")) {
          keyYawRate -= 1.85;
        }
        if (state.keysPressed.has("ArrowRight") || state.keysPressed.has("KeyD")) {
          keyYawRate += 1.85;
        }
        if (state.keysPressed.has("ArrowUp") || state.keysPressed.has("KeyW")) {
          keyPitchRate -= 1.65;
        }
        if (state.keysPressed.has("ArrowDown") || state.keysPressed.has("KeyS")) {
          keyPitchRate += 1.65;
        }

        if (keyYawRate !== 0 || keyPitchRate !== 0) {
          state.deltaQuatY.setFromAxisAngle(WORLD_Y, keyYawRate * delta);
          state.deltaQuatX.setFromAxisAngle(WORLD_X, keyPitchRate * delta);
          state.targetQuat.premultiply(state.deltaQuatY);
          state.targetQuat.premultiply(state.deltaQuatX);
          state.targetQuat.normalize();
          state.velY = keyYawRate * 0.35;
          state.velX = keyPitchRate * 0.35;
        } else {
          const speedSq = state.velX * state.velX + state.velY * state.velY;
          if (speedSq > 0.0001) {
            state.deltaQuatY.setFromAxisAngle(WORLD_Y, state.velY * delta);
            state.deltaQuatX.setFromAxisAngle(WORLD_X, state.velX * delta);
            state.targetQuat.premultiply(state.deltaQuatY);
            state.targetQuat.premultiply(state.deltaQuatX);
            state.targetQuat.normalize();

            const damping = Math.exp(-4.8 * delta);
            state.velX *= damping;
            state.velY *= damping;
          } else if (!state.reducedMotion) {
            state.deltaQuatY.setFromAxisAngle(WORLD_Y, 0.065 * delta);
            state.targetQuat.premultiply(state.deltaQuatY);
            state.targetQuat.normalize();
          }
        }
      }

      if (story.continuousSpin) {
        state.contactSpinAngle += delta * 0.26;
      } else if (state.contactSpinAngle !== 0) {
        state.contactSpinAngle = THREE.MathUtils.lerp(
          state.contactSpinAngle,
          0,
          1 - Math.exp(-12 * delta)
        );
        if (Math.abs(state.contactSpinAngle) < 0.001) state.contactSpinAngle = 0;
      }

      state.scrollEuler.set(
        story.targetPitch,
        story.targetYaw + state.contactSpinAngle,
        story.targetRoll
      );
      state.scrollPoseQuat.setFromEuler(state.scrollEuler);

      state.blendedQuat
        .copy(state.targetQuat)
        .slerp(state.scrollPoseQuat, blend);

      const slerpFactor = 1 - Math.exp(-(state.isDragging ? 20 : 14) * delta);
      dragGroupRef.current.quaternion.slerp(state.blendedQuat, slerpFactor);
    }

    // 4. Genuine Physical Hinge Kinematics (Stage 1 Closed -> Stage 2 Top 4 Flaps -> Stage 3 Connected Dieline)
    state.tapePeel = THREE.MathUtils.lerp(state.tapePeel, story.tapePeel, smoothK);
    state.topMinorOpen = THREE.MathUtils.lerp(
      state.topMinorOpen,
      story.topMinorOpen,
      smoothK
    );
    state.topMajorOpen = THREE.MathUtils.lerp(
      state.topMajorOpen,
      story.topMajorOpen,
      smoothK
    );
    state.flapFlare = THREE.MathUtils.lerp(
      state.flapFlare,
      story.flapFlare,
      smoothK
    );
    state.dielineUnfold = THREE.MathUtils.lerp(
      state.dielineUnfold,
      story.dielineUnfold,
      smoothK
    );

    const fold = THREE.MathUtils.clamp(1 - state.dielineUnfold, 0, 1);

    // Keep closed box centered at origin, unfolding cleanly forward onto Z=0 sheet
    if (dielineRootRef.current) {
      dielineRootRef.current.position.z = -D * 0.5 * fold;
    }

    // Top packing tape peels smoothly upward before minor dust flaps open
    const tapeOpacity = THREE.MathUtils.clamp(1 - state.tapePeel * 1.25, 0, 1);
    boxAssets.tapeMat.opacity = tapeOpacity;
    if (topTapeGroupRef.current) {
      topTapeGroupRef.current.visible = tapeOpacity > 0.02;
      topTapeGroupRef.current.position.y =
        H / 2 + t + tapeThickness / 2 + state.tapePeel * 0.34;
    }

    // Stage 2: Top 4 flaps rotate around their own top hinge edges (+90 deg closed inward -> ~-22 deg open -> 0 deg flat dieline)
    const minorAngle =
      (1 - state.topMinorOpen) * (Math.PI * 0.5) -
      state.flapFlare * (Math.PI * 0.14);
    const majorAngle =
      (1 - state.topMajorOpen) * (Math.PI * 0.5) -
      state.flapFlare * (Math.PI * 0.12);

    if (topLeftMinorPivotRef.current) {
      topLeftMinorPivotRef.current.rotation.x = minorAngle;
    }
    if (topRightMinorPivotRef.current) {
      topRightMinorPivotRef.current.rotation.x = minorAngle;
    }
    if (topBackMajorPivotRef.current) {
      topBackMajorPivotRef.current.rotation.x = majorAngle;
    }
    if (topFrontMajorPivotRef.current) {
      topFrontMajorPivotRef.current.rotation.x = majorAngle;
    }

    // Stage 3: Walls and Bottom unfold symmetrically around their exact vertical & horizontal creases onto Z=0
    const wallFoldY = fold * (Math.PI * 0.5);
    if (leftWallPivotRef.current) {
      leftWallPivotRef.current.rotation.y = wallFoldY;
    }
    if (rightWallPivotRef.current) {
      rightWallPivotRef.current.rotation.y = -wallFoldY;
    }
    if (frontWallPivotRef.current) {
      frontWallPivotRef.current.rotation.y = -wallFoldY;
    }
    if (bottomPanelPivotRef.current) {
      bottomPanelPivotRef.current.rotation.x = -wallFoldY;
    }

    // 5. Smooth Zoomed Camera Tracking across Stage 1 -> Stage 2 -> Stage 3 -> Wall 1..3 -> Closed Contact
    // Desktop/laptop (aspect >= 1.15) stays unchanged at 7.2 / 2.15; narrower phones pull back dynamically so box corners never clip.
    const closedCamZ =
      aspect < 1.15
        ? Math.max(7.8, Math.min(18.5, 8.2 / Math.max(0.42, aspect)))
        : 7.2;
    const panelCamZ =
      aspect < 1.0
        ? Math.max(2.35, Math.min(3.15, 1.45 / Math.max(0.45, aspect)))
        : 2.15;

    const targetCamZ =
      THREE.MathUtils.lerp(closedCamZ, panelCamZ, state.dielineUnfold) +
      (story.camZPull || 0);

    state.camX = THREE.MathUtils.lerp(state.camX, story.camX ?? 0, smoothK);
    state.camY = THREE.MathUtils.lerp(state.camY, story.camY ?? 0.35, smoothK);
    state.camZ = THREE.MathUtils.lerp(state.camZ, targetCamZ, smoothK);
    state.camLookX = THREE.MathUtils.lerp(
      state.camLookX,
      story.camLookX ?? 0,
      smoothK
    );
    state.camLookY = THREE.MathUtils.lerp(
      state.camLookY,
      story.camLookY ?? 0,
      smoothK
    );

    camera.position.set(state.camX, state.camY, state.camZ);
    camera.lookAt(state.camLookX, state.camLookY, 0);
  });

  return (
    <group ref={layoutGroupRef}>
      <group ref={floatGroupRef}>
        <group ref={pointerGroupRef}>
          <group ref={dragGroupRef}>
            {/* === REAL CONNECTED RSC BOX DIELINE ROOT (Z=0 inner plane when unfolded flat) === */}
            <group ref={dielineRootRef} position={[0, 0, -D / 2]}>
              {/* PANEL 1: BACK WALL (Center Anchor — Home / Hero) */}
              <mesh
                position={[0, 0, -t / 2]}
                castShadow
                receiveShadow
                material={boxAssets.backWallMaterials}
              >
                <boxGeometry args={[W, H, t]} />
              </mesh>

              {/* Top Back Major Flap hinged along Back Wall's top edge */}
              <group ref={topBackMajorPivotRef} position={[0, H / 2, 0]}>
                <mesh
                  position={[0, majorDepth / 2, -t / 2]}
                  castShadow
                  receiveShadow
                  material={boxAssets.topBackFlapMaterials}
                >
                  <boxGeometry args={[W, majorDepth, t]} />
                </mesh>
              </group>

              {/* Visible score crease line at Top Back hinge */}
              <mesh position={[0, H / 2, 0.002]} material={boxAssets.creaseLineMat}>
                <boxGeometry args={[W - 0.02, 0.016, 0.004]} />
              </mesh>

              {/* PANEL 2: LEFT WALL (Hinged at Back Wall's left edge — About Us) */}
              <group ref={leftWallPivotRef} position={[-W / 2, 0, 0]}>
                <mesh
                  position={[-D / 2, 0, -t / 2]}
                  castShadow
                  receiveShadow
                  material={boxAssets.leftWallMaterials}
                >
                  <boxGeometry args={[D, H, t]} />
                </mesh>

                {/* Left Vertical Crease Line */}
                <mesh position={[0, 0, 0.002]} material={boxAssets.creaseLineMat}>
                  <boxGeometry args={[0.016, H - 0.02, 0.004]} />
                </mesh>

                {/* Top Left Minor Dust Flap hinged at Left Wall's top edge (slightly recessed inside major flaps when closed) */}
                <group
                  ref={topLeftMinorPivotRef}
                  position={[-D / 2, H / 2 - 0.014, 0]}
                >
                  <mesh
                    position={[0, minorDepth / 2, -t * 0.45]}
                    castShadow
                    receiveShadow
                    material={boxAssets.topMinorFlapMaterials}
                  >
                    <boxGeometry args={[D - 0.02, minorDepth, t * 0.85]} />
                  </mesh>
                </group>
              </group>

              {/* PANEL 3: RIGHT WALL (Hinged at Back Wall's right edge — Products) */}
              <group ref={rightWallPivotRef} position={[W / 2, 0, 0]}>
                <mesh
                  position={[D / 2, 0, -t / 2]}
                  castShadow
                  receiveShadow
                  material={boxAssets.rightWallMaterials}
                >
                  <boxGeometry args={[D, H, t]} />
                </mesh>

                {/* Right Vertical Crease Line */}
                <mesh position={[0, 0, 0.002]} material={boxAssets.creaseLineMat}>
                  <boxGeometry args={[0.016, H - 0.02, 0.004]} />
                </mesh>

                {/* Top Right Minor Dust Flap hinged at Right Wall's top edge */}
                <group
                  ref={topRightMinorPivotRef}
                  position={[D / 2, H / 2 - 0.014, 0]}
                >
                  <mesh
                    position={[0, minorDepth / 2, -t * 0.45]}
                    castShadow
                    receiveShadow
                    material={boxAssets.topMinorFlapMaterials}
                  >
                    <boxGeometry args={[D - 0.02, minorDepth, t * 0.85]} />
                  </mesh>
                </group>

                {/* PANEL 4: FRONT WALL (Hinged at Right Wall's outer edge — Manufacturing) */}
                <group ref={frontWallPivotRef} position={[D, 0, 0]}>
                  <mesh
                    position={[W / 2, 0, -t / 2]}
                    castShadow
                    receiveShadow
                    material={boxAssets.frontWallMaterials}
                  >
                    <boxGeometry args={[W, H, t]} />
                  </mesh>

                  {/* Outer Front-Right Vertical Crease Line */}
                  <mesh position={[0, 0, 0.002]} material={boxAssets.creaseLineMat}>
                    <boxGeometry args={[0.016, H - 0.02, 0.004]} />
                  </mesh>

                  {/* Top Front Major Flap hinged along Front Wall's top edge */}
                  <group ref={topFrontMajorPivotRef} position={[W / 2, H / 2, 0]}>
                    <mesh
                      position={[0, majorDepth / 2, -t / 2]}
                      castShadow
                      receiveShadow
                      material={boxAssets.topFrontFlapMaterials}
                    >
                      <boxGeometry args={[W, majorDepth, t]} />
                    </mesh>
                  </group>

                  <mesh
                    position={[W / 2, H / 2, 0.002]}
                    material={boxAssets.creaseLineMat}
                  >
                    <boxGeometry args={[W - 0.02, 0.016, 0.004]} />
                  </mesh>
                </group>
              </group>

              {/* PANEL 5: BOTTOM FLOOR PANEL (Hinged along Back Wall's bottom edge — Let's Connect / Contact) */}
              <group ref={bottomPanelPivotRef} position={[0, -H / 2, 0]}>
                <mesh
                  position={[0, -D / 2, -t / 2]}
                  castShadow
                  receiveShadow
                  material={boxAssets.bottomFloorMaterials}
                >
                  <boxGeometry args={[W, D, t]} />
                </mesh>

                {/* Bottom Horizontal Crease Line */}
                <mesh position={[0, 0, 0.002]} material={boxAssets.creaseLineMat}>
                  <boxGeometry args={[W - 0.02, 0.016, 0.004]} />
                </mesh>
              </group>

              {/* === TOP CENTER PACKING TAPE SEAM (peels open first in Stage 2) === */}
              <group
                ref={topTapeGroupRef}
                position={[0, H / 2 + t + tapeThickness / 2, D / 2]}
              >
                <mesh receiveShadow material={boxAssets.tapeMat}>
                  <boxGeometry args={[W * 0.99, tapeThickness, tapeWidth]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

export default MainPackagingBox;
