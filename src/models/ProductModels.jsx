import { useEffect, useMemo } from "react";
import * as THREE from "three";

function createWallMaterials(outerMat, innerMat, edgeMat, outerFaceIndex) {
  // BoxGeometry face order: [+x, -x, +y, -y, +z, -z]
  return Array.from({ length: 6 }, (_, idx) => {
    if (idx === outerFaceIndex) return outerMat;
    if (idx === 4 || idx === 5 || idx === 0 || idx === 1) {
      return idx === (outerFaceIndex ^ 1) ? innerMat : edgeMat;
    }
    return edgeMat;
  });
}

function OpenCarton({
  width = 1.65,
  height = 1.05,
  depth = 1.25,
  thickness = 0.042,
  frontBranded = true,
  majorFlapTilt = 0.62,
  minorFlapTilt = 0.85,
  mats,
}) {
  const {
    kraftOuter,
    kraftInner,
    fluteEdge,
    brandedFace,
  } = mats;

  const frontMats = useMemo(
    () => [
      fluteEdge,
      fluteEdge,
      fluteEdge,
      fluteEdge,
      frontBranded ? brandedFace : kraftOuter,
      kraftInner,
    ],
    [fluteEdge, brandedFace, kraftOuter, kraftInner, frontBranded]
  );

  const backMats = useMemo(
    () => [
      fluteEdge,
      fluteEdge,
      fluteEdge,
      fluteEdge,
      kraftInner,
      kraftOuter,
    ],
    [fluteEdge, kraftInner, kraftOuter]
  );

  const leftMats = useMemo(
    () => [
      kraftInner,
      frontBranded ? brandedFace : kraftOuter,
      fluteEdge,
      fluteEdge,
      fluteEdge,
      fluteEdge,
    ],
    [fluteEdge, kraftInner, kraftOuter, brandedFace, frontBranded]
  );

  const rightMats = useMemo(
    () => [
      frontBranded ? brandedFace : kraftOuter,
      kraftInner,
      fluteEdge,
      fluteEdge,
      fluteEdge,
      fluteEdge,
    ],
    [fluteEdge, kraftInner, kraftOuter, brandedFace, frontBranded]
  );

  const flapMats = useMemo(
    () => [
      fluteEdge,
      fluteEdge,
      kraftInner,
      kraftOuter,
      fluteEdge,
      fluteEdge,
    ],
    [fluteEdge, kraftInner, kraftOuter]
  );

  const bottomMats = useMemo(
    () => [fluteEdge, fluteEdge, kraftInner, kraftOuter, fluteEdge, fluteEdge],
    [fluteEdge, kraftInner, kraftOuter]
  );

  const halfH = height / 2;
  const wallH = height - thickness;
  const majorFlapD = depth * 0.48;
  const minorFlapW = Math.min(width * 0.42, depth * 0.48);

  return (
    <group>
      {/* Bottom floor panel */}
      <mesh
        position={[0, -halfH + thickness / 2, 0]}
        material={bottomMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, thickness, depth]} />
      </mesh>

      {/* Four corrugated walls */}
      <mesh
        position={[0, thickness / 2, depth / 2 - thickness / 2]}
        material={frontMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, wallH, thickness]} />
      </mesh>
      <mesh
        position={[0, thickness / 2, -depth / 2 + thickness / 2]}
        material={backMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, wallH, thickness]} />
      </mesh>
      <mesh
        position={[-width / 2 + thickness / 2, thickness / 2, 0]}
        material={leftMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[thickness, wallH, depth - thickness * 2]} />
      </mesh>
      <mesh
        position={[width / 2 - thickness / 2, thickness / 2, 0]}
        material={rightMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[thickness, wallH, depth - thickness * 2]} />
      </mesh>

      {/* Flared top flaps showing corrugated thickness */}
      <group
        position={[0, halfH, depth / 2 - thickness / 2]}
        rotation={[-majorFlapTilt, 0, 0]}
      >
        <mesh
          position={[0, 0, majorFlapD / 2]}
          material={flapMats}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width - 0.02, thickness * 0.85, majorFlapD]} />
        </mesh>
      </group>

      <group
        position={[0, halfH, -depth / 2 + thickness / 2]}
        rotation={[majorFlapTilt, 0, 0]}
      >
        <mesh
          position={[0, 0, -majorFlapD / 2]}
          material={flapMats}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width - 0.02, thickness * 0.85, majorFlapD]} />
        </mesh>
      </group>

      <group
        position={[-width / 2 + thickness / 2, halfH, 0]}
        rotation={[0, 0, -minorFlapTilt]}
      >
        <mesh
          position={[-minorFlapW / 2, 0, 0]}
          material={flapMats}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[minorFlapW, thickness * 0.85, depth - thickness * 2]} />
        </mesh>
      </group>

      <group
        position={[width / 2 - thickness / 2, halfH, 0]}
        rotation={[0, 0, minorFlapTilt]}
      >
        <mesh
          position={[minorFlapW / 2, 0, 0]}
          material={flapMats}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[minorFlapW, thickness * 0.85, depth - thickness * 2]} />
        </mesh>
      </group>
    </group>
  );
}

export function CorrugatedRollModel({ mats }) {
  const rollHeight = 1.48;
  const ringRadii = [0.23, 0.31, 0.4, 0.49, 0.58, 0.67];

  const tailGeom = useMemo(() => {
    const shape = new THREE.Shape();
    const thickness = 0.028;
    // Unrolling corrugated curved sheet sweeping tangentially off the roll
    shape.moveTo(0.66, 0.08);
    shape.bezierCurveTo(0.95, 0.14, 1.18, -0.08, 1.32, -0.42);
    shape.lineTo(1.32 - thickness, -0.44);
    shape.bezierCurveTo(
      1.15 - thickness,
      -0.1,
      0.93 - thickness,
      0.11,
      0.66 - thickness,
      0.05
    );
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: rollHeight,
      bevelEnabled: false,
      curveSegments: 24,
    });
    geom.rotateX(-Math.PI / 2);
    geom.translate(0, -rollHeight / 2, 0);
    return geom;
  }, [rollHeight]);

  useEffect(() => () => tailGeom.dispose(), [tailGeom]);

  return (
    <group rotation={[0.16, -0.45, -0.14]} position={[-0.22, 0, 0]}>
      {/* Concentric wound corrugated roll layers with hollow center core */}
      {ringRadii.map((radius, i) => (
        <mesh
          key={radius}
          material={i === ringRadii.length - 1 ? mats.fluteWave : mats.kraftOuter}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[radius, radius, rollHeight, 44, 1, true]} />
        </mesh>
      ))}

      {/* Inner hollow kraft core wall */}
      <mesh material={mats.kraftInner} castShadow receiveShadow>
        <cylinderGeometry args={[0.21, 0.21, rollHeight, 32, 1, true]} />
      </mesh>

      {/* Top & bottom concentric fluted roll end-rings */}
      {ringRadii.slice(0, -1).map((innerR, i) => {
        const outerR = ringRadii[i + 1] - 0.012;
        return (
          <group key={`caps-${innerR}`}>
            <mesh
              position={[0, rollHeight / 2, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={mats.fluteEdge}
            >
              <ringGeometry args={[innerR, outerR, 44]} />
            </mesh>
            <mesh
              position={[0, -rollHeight / 2, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.fluteEdge}
            >
              <ringGeometry args={[innerR, outerR, 44]} />
            </mesh>
          </group>
        );
      })}

      {/* Unrolling corrugated sheet tail */}
      <mesh
        geometry={tailGeom}
        material={mats.fluteWave}
        castShadow
        receiveShadow
      />

      {/* Branded kraft belly wrap band around lower waist of roll */}
      <mesh
        position={[0, -rollHeight * 0.16, 0]}
        material={mats.navyStrap}
        castShadow
      >
        <cylinderGeometry args={[0.678, 0.678, 0.14, 44, 1, true]} />
      </mesh>
    </group>
  );
}

export function CorrugatedBoxModel({ mats }) {
  return (
    <group position={[0, -0.14, 0]}>
      <OpenCarton
        width={1.64}
        height={1.12}
        depth={1.26}
        thickness={0.044}
        frontBranded
        majorFlapTilt={0.55}
        minorFlapTilt={0.82}
        mats={mats}
      />
    </group>
  );
}

export function DieCutBoxModel({ mats }) {
  const w = 1.66;
  const h = 0.44;
  const d = 1.24;
  const t = 0.032;

  const frontTrayMats = useMemo(
    () => createWallMaterials(mats.brandedFace, mats.kraftInner, mats.fluteEdge, 4),
    [mats]
  );
  const backTrayMats = useMemo(
    () => createWallMaterials(mats.kraftLight, mats.kraftInner, mats.fluteEdge, 5),
    [mats]
  );
  const leftTrayMats = useMemo(
    () => createWallMaterials(mats.kraftLight, mats.kraftInner, mats.fluteEdge, 1),
    [mats]
  );
  const rightTrayMats = useMemo(
    () => createWallMaterials(mats.kraftLight, mats.kraftInner, mats.fluteEdge, 0),
    [mats]
  );
  const floorMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.kraftInner,
      mats.kraftLight,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );
  const lidMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.brandedFace,
      mats.kraftInner,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );
  const earLeftMats = useMemo(
    () => createWallMaterials(mats.kraftLight, mats.kraftInner, mats.fluteEdge, 1),
    [mats]
  );
  const earRightMats = useMemo(
    () => createWallMaterials(mats.kraftLight, mats.kraftInner, mats.fluteEdge, 0),
    [mats]
  );
  const tuckMats = useMemo(
    () => createWallMaterials(mats.kraftLight, mats.kraftInner, mats.fluteEdge, 4),
    [mats]
  );

  return (
    <group position={[0, -0.26, 0]}>
      {/* Solid Base Floor inset cleanly inside tray walls (no coplanar edge z-fighting) */}
      <mesh position={[0, t / 2, 0]} material={floorMats} castShadow receiveShadow>
        <boxGeometry args={[w - t * 2, t, d - t * 2]} />
      </mesh>

      {/* Clean butt-jointed Tray Walls (no corner overlap) */}
      <mesh
        position={[0, h / 2, d / 2 - t / 2]}
        material={frontTrayMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w, h, t]} />
      </mesh>
      <mesh
        position={[0, h / 2, -d / 2 + t / 2]}
        material={backTrayMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w, h, t]} />
      </mesh>
      <mesh
        position={[-w / 2 + t / 2, h / 2, 0]}
        material={leftTrayMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[t, h, d - t * 2]} />
      </mesh>
      <mesh
        position={[w / 2 - t / 2, h / 2, 0]}
        material={rightTrayMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[t, h, d - t * 2]} />
      </mesh>

      {/* Hinged Inward Dust Flaps attached directly to Top Edge of Tray Side Walls */}
      <group position={[-w / 2 + t / 2, h, 0]} rotation={[0, 0, -1.08]}>
        <mesh position={[0, 0.085, 0]} material={mats.kraftLight} castShadow>
          <boxGeometry args={[t, 0.17, d * 0.72]} />
        </mesh>
      </group>
      <group position={[w / 2 - t / 2, h, 0]} rotation={[0, 0, 1.08]}>
        <mesh position={[0, 0.085, 0]} material={mats.kraftLight} castShadow>
          <boxGeometry args={[t, 0.17, d * 0.72]} />
        </mesh>
      </group>

      {/* Hinged Top Mailer Lid anchored cleanly at back tray top seam */}
      <group position={[0, h, -d / 2 + t / 2]} rotation={[-0.78, 0, 0]}>
        {/* Main Lid Cover */}
        <mesh
          position={[0, -t / 2, (d - t) / 2]}
          material={lidMats}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[w, t, d]} />
        </mesh>

        {/* Left & Right Lid Side Ears attached cleanly under lid edges */}
        <group position={[-w / 2 + t / 2, -t / 2, d * 0.48]} rotation={[0, 0, 0.06]}>
          <mesh position={[0, -0.105, 0]} material={earLeftMats} castShadow>
            <boxGeometry args={[t, 0.21, d * 0.72]} />
          </mesh>
        </group>
        <group position={[w / 2 - t / 2, -t / 2, d * 0.48]} rotation={[0, 0, -0.06]}>
          <mesh position={[0, -0.105, 0]} material={earRightMats} castShadow>
            <boxGeometry args={[t, 0.21, d * 0.72]} />
          </mesh>
        </group>

        {/* Front Locking Tuck Tongue hinged right along lid front crease (zero gap) */}
        <group position={[0, -t / 2, d - t / 2]} rotation={[0.42, 0, 0]}>
          <mesh position={[0, -0.12, 0]} material={tuckMats} castShadow>
            <boxGeometry args={[w - t * 2.5, 0.24, t]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function PartitionBoxModel({ mats }) {
  const width = 1.68;
  const height = 0.88;
  const depth = 1.28;
  const divH = 0.74;
  const divT = 0.028;

  const longitudinalDivMats = useMemo(
    () => [
      mats.kraftLight,
      mats.kraftLight,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );

  const transverseDivMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.kraftLight,
      mats.kraftLight,
    ],
    [mats]
  );

  return (
    <group position={[0, -0.16, 0]}>
      <OpenCarton
        width={width}
        height={height}
        depth={depth}
        thickness={0.04}
        frontBranded
        majorFlapTilt={0.34}
        minorFlapTilt={0.48}
        mats={mats}
      />

      {/* Interlocking 3 x 2 corrugated partition divider grid */}
      {[-0.28, 0.28].map((xPos) => (
        <mesh
          key={`x-div-${xPos}`}
          position={[xPos, -0.02, 0]}
          material={longitudinalDivMats}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[divT, divH, depth - 0.11]} />
        </mesh>
      ))}
      <mesh
        position={[0, -0.02, 0]}
        material={transverseDivMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width - 0.11, divH, divT]} />
      </mesh>
    </group>
  );
}

export function CorrugatedSheetsModel({ mats }) {
  const sheetCount = 8;
  const sheetMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.kraftOuter,
      mats.kraftInner,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );

  const displayMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.brandedFace,
      mats.kraftInner,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );

  return (
    <group position={[-0.08, -0.25, 0]}>
      {/* Stacked multi-ply corrugated sheets with visible fluted edges */}
      {Array.from({ length: sheetCount }, (_, idx) => {
        const y = idx * 0.058;
        const microYaw = ((idx % 3) - 1) * 0.016;
        return (
          <mesh
            key={`sheet-${idx}`}
            position={[0, y, 0]}
            rotation={[0, microYaw, 0]}
            material={idx === sheetCount - 1 ? displayMats : sheetMats}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.66, 0.046, 1.22]} />
          </mesh>
        );
      })}

      {/* Upright leaning showcase sheet highlighting ply & branding */}
      <mesh
        position={[0.72, 0.62, 0.2]}
        rotation={[0.06, -0.35, -0.52]}
        material={displayMats}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.92, 0.046, 1.16]} />
      </mesh>
    </group>
  );
}

export function BrownWhiteBoxesModel({ mats }) {
  const brownBrandedWallsMats = useMemo(
    () => [
      mats.brandedFace,
      mats.brandedFace,
      mats.kraftLight,
      mats.kraftInner,
      mats.brandedFace,
      mats.kraftOuter,
    ],
    [mats]
  );

  const whiteClosedMats = useMemo(
    () => [
      mats.whiteBrandedFace,
      mats.whiteOuter,
      mats.whiteOuter,
      mats.whiteOuter,
      mats.whiteBrandedFace,
      mats.whiteOuter,
    ],
    [mats]
  );

  const whiteFloorMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.kraftInner,
      mats.whiteOuter,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );

  const whiteFrontWallMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.whiteBrandedFace,
      mats.kraftInner,
    ],
    [mats]
  );

  const whiteBackWallMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.kraftInner,
      mats.whiteOuter,
    ],
    [mats]
  );

  const whiteSideRightMats = useMemo(
    () => [
      mats.whiteBrandedFace,
      mats.kraftInner,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );

  const whiteSideLeftMats = useMemo(
    () => [
      mats.kraftInner,
      mats.whiteOuter,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );

  const whiteLidMats = useMemo(
    () => [
      mats.fluteEdge,
      mats.fluteEdge,
      mats.whiteOuter,
      mats.kraftInner,
      mats.fluteEdge,
      mats.fluteEdge,
    ],
    [mats]
  );

  const t = 0.028;

  return (
    <group position={[0, -0.56, 0]}>
      {/* Left side: Stacked Brown Kraft Corrugated RSC Boxes with Side-Wall Logos */}
      <group position={[-0.64, 0, 0.08]}>
        <mesh position={[0, 0.44, 0]} material={brownBrandedWallsMats} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.88, 0.92]} />
        </mesh>
        <mesh position={[0, 0.885, 0]} material={mats.kraftTape}>
          <boxGeometry args={[0.12, 0.008, 0.925]} />
        </mesh>
        <mesh position={[0, 0.77, 0.463]} material={mats.kraftTape}>
          <boxGeometry args={[0.12, 0.24, 0.006]} />
        </mesh>

        {/* Top smaller brown carton offset cleanly above bottom carton (zero coplanar z-fighting) */}
        <group position={[0.08, 0.886, -0.06]} rotation={[0, 0.14, 0]}>
          <mesh position={[0, 0.34, 0]} material={brownBrandedWallsMats} castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.68, 0.72]} />
          </mesh>
          <mesh position={[0, 0.684, 0]} material={mats.kraftTape}>
            <boxGeometry args={[0.1, 0.007, 0.725]} />
          </mesh>
          <mesh position={[0, 0.59, 0.362]} material={mats.kraftTape}>
            <boxGeometry args={[0.1, 0.2, 0.005]} />
          </mesh>
        </group>
      </group>

      {/* Right side: White Top & Walls / Kraft-Interior Corrugated Boxes with Side-Wall Logos */}
      <group position={[0.66, 0, -0.06]} rotation={[0, -0.18, 0]}>
        {/* Bottom closed white corrugated box (White Top + White Branded Side Walls) */}
        <mesh position={[0, 0.38, -0.12]} material={whiteClosedMats} castShadow receiveShadow>
          <boxGeometry args={[1.02, 0.76, 0.86]} />
        </mesh>

        {/* Top open-lid white-outer / kraft-inner corrugated box */}
        <group position={[0.06, 0.766, -0.12]} rotation={[0, 0.08, 0]}>
          <mesh position={[0, t / 2, 0]} material={whiteFloorMats} castShadow receiveShadow>
            <boxGeometry args={[0.78 - t * 2, t, 0.68 - t * 2]} />
          </mesh>
          <mesh position={[0, 0.26, 0.34 - t / 2]} material={whiteFrontWallMats} castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.52, t]} />
          </mesh>
          <mesh position={[0, 0.26, -0.34 + t / 2]} material={whiteBackWallMats} castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.52, t]} />
          </mesh>
          <mesh position={[0.39 - t / 2, 0.26, 0]} material={whiteSideRightMats} castShadow receiveShadow>
            <boxGeometry args={[t, 0.52, 0.68 - t * 2]} />
          </mesh>
          <mesh position={[-0.39 + t / 2, 0.26, 0]} material={whiteSideLeftMats} castShadow receiveShadow>
            <boxGeometry args={[t, 0.52, 0.68 - t * 2]} />
          </mesh>
          {/* Hinged White Top Lid anchored cleanly on back outer crease */}
          <group position={[0, 0.52, -0.34]} rotation={[-0.68, 0, 0]}>
            <mesh position={[0, -t / 2, 0.34]} material={whiteLidMats} castShadow>
              <boxGeometry args={[0.78, t, 0.68]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
