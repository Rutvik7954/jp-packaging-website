import { useRef, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

import MainPackagingBox from "./MainPackagingBox";

function ProductScene({ storyStateRef, interactive = true }) {
  const sceneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const isCompactViewport =
    typeof window !== "undefined" && window.innerWidth <= 820;

  return (
    <div
      className={`hero-3d${isDragging ? " is-dragging" : ""}${interactive ? "" : " is-backdrop-passive"}`}
      ref={sceneRef}
      role="img"
      aria-label="Interactive 3D JP Packaging corrugated cardboard box"
    >
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={isCompactViewport ? [1, 1.2] : [1, 1.5]}
        camera={{
          position: [0, 0.32, 7.0],
          fov: 34,
          near: 0.1,
          far: 60,
        }}
        gl={{
          antialias: !isCompactViewport,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
      >
        {/* Soft ambient base to keep both exterior and unfolded blank kraft evenly lit */}
        <ambientLight intensity={0.62} color="#f5ebd8" />

        {/* Warm studio key light covering closed carton and full unfolded dieline */}
        <directionalLight
          position={[4.5, 7.5, 8.5]}
          intensity={2.1}
          color="#fff4e4"
          castShadow
          shadow-mapSize-width={isCompactViewport ? 512 : 1024}
          shadow-mapSize-height={isCompactViewport ? 512 : 1024}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
          shadow-camera-near={0.5}
          shadow-camera-far={28}
          shadow-bias={-0.0004}
        />

        {/* Subtle warm kraft rim light to define crease folds and edges */}
        <directionalLight
          position={[-6, 3.5, 4.5]}
          intensity={1.05}
          color="#d8b98b"
        />

        {/* Gentle bottom bounce fill for base panel and lower dieline */}
        <directionalLight
          position={[0, -5, 4]}
          intensity={0.55}
          color="#c7ab82"
        />

        {/* 100% local procedural studio reflections */}
        <Environment frames={1} resolution={64} environmentIntensity={0.4}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#fff6e8"
            position={[0, 6, 4]}
            scale={[14, 6, 1]}
            rotation-x={Math.PI / 2}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#dce8f5"
            position={[-7, 2, 3]}
            scale={[7, 5, 1]}
            rotation-y={Math.PI / 2}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#ffd8a4"
            position={[8, 2, 2]}
            scale={[7, 5, 1]}
            rotation-y={-Math.PI / 2}
          />
        </Environment>

        <MainPackagingBox
          containerRef={sceneRef}
          onDragChange={setIsDragging}
          storyStateRef={storyStateRef}
        />

        <ContactShadows
          position={[0, -1.65, 0]}
          opacity={0.38}
          scale={11}
          blur={2.8}
          far={4.5}
          color="#060805"
        />
      </Canvas>
    </div>
  );
}

export default ProductScene;
