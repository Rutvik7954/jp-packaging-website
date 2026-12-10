import * as THREE from "three";
import jpLogoSvgUrl from "../assets/jp-logo.svg";

const PALETTE = {
  kraftBase: "#b88652",
  kraftLight: "#c49360",
  kraftMid: "#b3814e",
  kraftDark: "#9b6b3c",
  ink: "#232a20",
  tapeBase: "#d8bc8b",
};

// Deterministic pseudo-random generator so cardboard grain looks consistent across reloads
function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawKraftSurface(ctx, w, h, baseColor, seed = 101, options = {}) {
  const { fluteDirection = "vertical", edgeCrease = true } = options;
  const rand = mulberry32(seed);

  // Base warm kraft fill
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Broad organic pulp mottling
  for (let i = 0; i < 24; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const radius = Math.max(w, h) * (0.12 + rand() * 0.22);
    const radial = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    const tone =
      rand() > 0.5
        ? `rgba(244, 219, 180, ${0.025 + rand() * 0.03})`
        : `rgba(70, 42, 16, ${0.025 + rand() * 0.035})`;
    radial.addColorStop(0, tone);
    radial.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle natural directional lighting gradient across sheet
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "rgba(255, 236, 205, 0.07)");
  grad.addColorStop(0.5, "rgba(0, 0, 0, 0)");
  grad.addColorStop(1, "rgba(60, 35, 15, 0.09)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle corrugated flute ghosting beneath outer linerboard
  const ribSpacing = 14;
  if (fluteDirection === "vertical") {
    for (let x = 0; x < w; x += ribSpacing) {
      ctx.fillStyle = "rgba(68, 41, 18, 0.036)";
      ctx.fillRect(x, 0, 3, h);
      ctx.fillStyle = "rgba(255, 235, 200, 0.028)";
      ctx.fillRect(x + 3, 0, 2, h);
    }
  } else {
    for (let y = 0; y < h; y += ribSpacing) {
      ctx.fillStyle = "rgba(68, 41, 18, 0.038)";
      ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = "rgba(255, 235, 200, 0.03)";
      ctx.fillRect(0, y + 3, w, 2);
    }
  }

  // Recycled paper fibers & organic flecks
  const fiberCount = Math.floor((w * h) / 240);
  for (let i = 0; i < fiberCount; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 4 + rand() * 14;
    const angle = (rand() - 0.5) * 0.75;
    ctx.strokeStyle =
      rand() > 0.5
        ? `rgba(74, 46, 20, ${0.045 + rand() * 0.075})`
        : `rgba(240, 214, 175, ${0.035 + rand() * 0.065})`;
    ctx.lineWidth = 0.6 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Tiny pulp speckles
  const speckCount = Math.floor((w * h) / 850);
  for (let i = 0; i < speckCount; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.5 + rand() * 1.4;
    ctx.fillStyle =
      rand() > 0.35
        ? `rgba(55, 34, 16, ${0.07 + rand() * 0.12})`
        : `rgba(235, 210, 170, ${0.06 + rand() * 0.09})`;
    ctx.fillRect(x, y, r, r);
  }

  if (edgeCrease) {
    // Soft folded-edge crease darkening & subtle die-cut score lines
    const edgeSize = Math.min(w, h) * 0.048;

    const topG = ctx.createLinearGradient(0, 0, 0, edgeSize);
    topG.addColorStop(0, "rgba(38, 22, 10, 0.28)");
    topG.addColorStop(1, "rgba(38, 22, 10, 0)");
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, w, edgeSize);

    const botG = ctx.createLinearGradient(0, h, 0, h - edgeSize);
    botG.addColorStop(0, "rgba(38, 22, 10, 0.28)");
    botG.addColorStop(1, "rgba(38, 22, 10, 0)");
    ctx.fillStyle = botG;
    ctx.fillRect(0, h - edgeSize, w, edgeSize);

    const leftG = ctx.createLinearGradient(0, 0, edgeSize, 0);
    leftG.addColorStop(0, "rgba(38, 22, 10, 0.24)");
    leftG.addColorStop(1, "rgba(38, 22, 10, 0)");
    ctx.fillStyle = leftG;
    ctx.fillRect(0, 0, edgeSize, h);

    const rightG = ctx.createLinearGradient(w, 0, w - edgeSize, 0);
    rightG.addColorStop(0, "rgba(38, 22, 10, 0.24)");
    rightG.addColorStop(1, "rgba(38, 22, 10, 0)");
    ctx.fillStyle = rightG;
    ctx.fillRect(w - edgeSize, 0, edgeSize, h);

    // Subtle scored fold bead highlight just inside the folded perimeter
    const scoreInset = Math.max(4, Math.round(Math.min(w, h) * 0.012));
    ctx.strokeStyle = "rgba(248, 225, 186, 0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      scoreInset,
      scoreInset,
      w - scoreInset * 2,
      h - scoreInset * 2
    );
  }
}

function drawPrintedBranding(ctx, w, h, fontSize, seed = 202, logoImg = null) {
  const rand = mulberry32(seed);

  ctx.save();
  ctx.translate(w / 2, h / 2);

  if (logoImg) {
    // Render designer-provided SVG crest + wordmark centered cleanly on the panel
    const maxW = w * 0.62;
    const maxH = h * 0.62;
    const aspect = (logoImg.naturalWidth || 360) / (logoImg.naturalHeight || 220);
    let drawW = maxW;
    let drawH = drawW / aspect;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * aspect;
    }
    ctx.globalAlpha = 0.9;
    ctx.drawImage(logoImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.globalAlpha = 1;
  } else {
    // Immediate synchronous fallback matching the JP Packaging PDF hexagon emblem
    const isShortFlap = h < w * 0.56;
    const hexSize = isShortFlap ? fontSize * 0.68 : fontSize * 0.92;

    if (isShortFlap) {
      // Compact horizontal lockup for narrow top/bottom flaps
      drawJPHexCrest(ctx, -w * 0.24, 0, hexSize, "#0b2742", "#c8a675");
      ctx.fillStyle = "rgba(11, 39, 66, 0.92)";
      ctx.font = `800 ${Math.round(fontSize * 0.9)}px "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("J P PACKAGING", -w * 0.14, -fontSize * 0.14);

      ctx.fillStyle = "rgba(70, 50, 26, 0.85)";
      ctx.font = `700 ${Math.round(fontSize * 0.38)}px "Segoe UI", Arial, sans-serif`;
      ctx.fillText("WRAPPING THE FUTURE", -w * 0.14, fontSize * 0.42);
    } else {
      drawJPHexCrest(ctx, 0, -fontSize * 0.85, hexSize, "#0b2742", "#c8a675");

      ctx.fillStyle = "rgba(11, 39, 66, 0.92)";
      ctx.font = `800 ${Math.round(fontSize * 0.92)}px "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("J P PACKAGING", 0, fontSize * 0.62);

      ctx.fillStyle = "rgba(70, 50, 26, 0.84)";
      ctx.font = `700 ${Math.round(fontSize * 0.36)}px "Segoe UI", Arial, sans-serif`;
      ctx.fillText("WRAPPING THE FUTURE", 0, fontSize * 1.24);
    }
  }

  // Micro paper-fiber break-up over the ink so it feels physically flexo-printed
  ctx.fillStyle = "rgba(184, 134, 82, 0.14)";
  for (let i = 0; i < 140; i++) {
    const rx = (rand() - 0.5) * w * 0.55;
    const ry = (rand() - 0.5) * h * 0.55;
    ctx.fillRect(rx, ry, 1.5 + rand() * 3.5, 0.8 + rand() * 1.2);
  }

  ctx.restore();
}

let cachedLogoImagePromise = null;
function loadBrandLogoImage() {
  if (typeof Image === "undefined") return null;
  if (!cachedLogoImagePromise) {
    cachedLogoImagePromise = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = jpLogoSvgUrl;
    });
  }
  return cachedLogoImagePromise;
}

function drawInteriorWatermarkPattern(ctx, w, h, logoImg) {
  ctx.save();

  // Subtle dashed corrugated dieline border along inner edge
  ctx.strokeStyle = "rgba(56, 34, 14, 0.22)";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(20, 20, w - 40, h - 40);
  ctx.setLineDash([]);

  // Crisp tiled JP Packaging logos across the interior box walls matching main box emblem
  const cols = 4;
  const rows = 3;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offsetX = r % 2 === 1 ? cellW * 0.35 : 0;
      const cx = (c + 0.5) * cellW + offsetX - cellW * 0.15;
      const cy = (r + 0.5) * cellH;
      if (cx < 80 || cx > w - 80) continue;

      ctx.save();
      ctx.globalAlpha = 0.62;
      if (logoImg) {
        const aspect =
          (logoImg.naturalWidth || 360) / (logoImg.naturalHeight || 220);
        const maxW = cellW * 0.68;
        const maxH = cellH * 0.62;
        let drawW = maxW;
        let drawH = drawW / aspect;
        if (drawH > maxH) {
          drawH = maxH;
          drawW = drawH * aspect;
        }
        ctx.drawImage(logoImg, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
      } else {
        drawJPHexCrest(
          ctx,
          cx,
          cy - cellH * 0.08,
          Math.min(cellW, cellH) * 0.19,
          "#0b2742",
          "#d6b47e"
        );
        ctx.font = '800 13px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = "rgba(11, 39, 66, 0.85)";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText("J P PACKAGING", cx, cy + cellH * 0.15);
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

function createColorTexture({
  width,
  height,
  baseColor = PALETTE.kraftBase,
  branded = true,
  watermarkTiled = false,
  fontSize = 68,
  seed = 101,
  fluteDirection = "vertical",
  onRedraw = null,
}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const paintFace = (logoImg = null) => {
    drawKraftSurface(ctx, width, height, baseColor, seed, { fluteDirection });
    if (branded) {
      drawPrintedBranding(ctx, width, height, fontSize, seed + 50, logoImg);
    } else if (watermarkTiled) {
      drawInteriorWatermarkPattern(ctx, width, height, logoImg);
    }
  };

  paintFace(null);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  if (branded || watermarkTiled) {
    let disposed = false;
    const originalDispose = texture.dispose.bind(texture);
    texture.dispose = () => {
      disposed = true;
      originalDispose();
    };
    loadBrandLogoImage()?.then((img) => {
      if (img && !disposed) {
        paintFace(img);
        texture.needsUpdate = true;
        onRedraw?.();
      }
    });
  }

  return texture;
}

function createSurfaceDetailMaps(size = 1024, fiberCount = 3600) {
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  const rand = mulberry32(777);

  // Neutral mid-gray bump + high matte roughness baseline (~0.90)
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = "#e5e5e5";
  rCtx.fillRect(0, 0, size, size);

  // Corrugated flute wave ridges (subtle pressed linerboard undulation)
  const period = 16;
  for (let x = 0; x < size; x++) {
    const wave = Math.sin((x / period) * Math.PI * 2);
    const bVal = Math.round(128 + wave * 14);
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fillRect(x, 0, 1, size);

    const rVal = Math.round(229 + wave * 8);
    rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.fillRect(x, 0, 1, size);
  }

  // Tactile kraft paper fiber grain
  for (let i = 0; i < fiberCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 3 + rand() * 10;
    const angle = (rand() - 0.5) * 0.8;
    const shade = rand() > 0.5 ? 158 : 98;
    bCtx.strokeStyle = `rgba(${shade},${shade},${shade},0.22)`;
    bCtx.lineWidth = 0.8 + rand() * 0.8;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    bCtx.stroke();

    const rShade = rand() > 0.5 ? 248 : 206;
    rCtx.fillStyle = `rgba(${rShade},${rShade},${rShade},0.20)`;
    rCtx.fillRect(x, y, len * 0.7, 1.4);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  return { bumpMap, roughnessMap };
}

function createCorrugatedEdgeTexture() {
  const w = 256;
  const h = 48;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  // Outer & inner kraft liners
  ctx.fillStyle = "#b07d4a";
  ctx.fillRect(0, 0, w, h);

  // Dark fluted core cavity
  ctx.fillStyle = "#4d3017";
  ctx.fillRect(0, 8, w, h - 16);

  // Shadow under top liner
  ctx.fillStyle = "rgba(25, 14, 5, 0.4)";
  ctx.fillRect(0, 8, w, 4);

  // Sinusoidal kraft flute medium wave inside the edge
  ctx.strokeStyle = "#bd8a55";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 2) {
    const y = h / 2 + Math.sin((x / 16) * Math.PI * 2) * (h * 0.28);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Crisp outer liner edges
  ctx.fillStyle = "#c18f5b";
  ctx.fillRect(0, 0, w, 6);
  ctx.fillRect(0, h - 6, w, 6);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(7, 1);
  return texture;
}

function createTapeTextures() {
  const w = 512;
  const h = 160;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  const rand = mulberry32(909);

  ctx.fillStyle = PALETTE.tapeBase;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, w, h);

  // Subtle center seam dip where the tape settles into the flap gap
  const seamGrad = ctx.createLinearGradient(0, h * 0.38, 0, h * 0.62);
  seamGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
  seamGrad.addColorStop(0.5, "rgba(75, 52, 24, 0.14)");
  seamGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = seamGrad;
  ctx.fillRect(0, h * 0.38, w, h * 0.24);

  const bumpSeam = bCtx.createLinearGradient(0, h * 0.38, 0, h * 0.62);
  bumpSeam.addColorStop(0, "rgb(128, 128, 128)");
  bumpSeam.addColorStop(0.5, "rgb(82, 82, 82)");
  bumpSeam.addColorStop(1, "rgb(128, 128, 128)");
  bCtx.fillStyle = bumpSeam;
  bCtx.fillRect(0, h * 0.38, w, h * 0.24);

  // Lengthwise adhesive sheen streaks & micro tension wrinkles
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(255, 245, 222, ${0.03 + rand() * 0.05})`
        : `rgba(120, 88, 48, ${0.02 + rand() * 0.04})`;
    ctx.fillRect(0, y, w, 2);

    const bShade = rand() > 0.5 ? 142 : 114;
    bCtx.fillStyle = `rgba(${bShade}, ${bShade}, ${bShade}, 0.25)`;
    bCtx.fillRect(0, y, w, 1.5);
  }

  // Diagonal tension micro-creases near tape edges
  for (let i = 0; i < 28; i++) {
    const x = rand() * w;
    const y = rand() > 0.5 ? rand() * (h * 0.3) : h * 0.7 + rand() * (h * 0.3);
    const len = 10 + rand() * 24;
    const angle = (rand() - 0.5) * 0.55;
    bCtx.strokeStyle = "rgba(170, 170, 170, 0.35)";
    bCtx.lineWidth = 1.1;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    bCtx.stroke();
  }

  // Crisp tape edge highlights
  ctx.fillStyle = "rgba(255, 244, 220, 0.26)";
  ctx.fillRect(0, 0, w, 3);
  ctx.fillRect(0, h - 3, w, 3);

  const tapeMap = new THREE.CanvasTexture(colorCanvas);
  tapeMap.colorSpace = THREE.SRGBColorSpace;
  tapeMap.anisotropy = 4;

  const tapeBumpMap = new THREE.CanvasTexture(bumpCanvas);
  tapeBumpMap.anisotropy = 4;

  return { tapeMap, tapeBumpMap };
}

export function createPackagingBoxMaterials() {
  const { bumpMap, roughnessMap } = createSurfaceDetailMaps();
  const edgeMap = createCorrugatedEdgeTexture();
  const { tapeMap, tapeBumpMap } = createTapeTextures();

  // Aspect-matched face textures so typography is crisp and never stretched
  let frontLeftMap = null;
  let frontRightMap = null;
  const frontMap = createColorTexture({
    width: 1024,
    height: 800,
    baseColor: PALETTE.kraftBase,
    branded: true,
    fontSize: 74,
    seed: 11,
    onRedraw: () => {
      if (frontLeftMap) frontLeftMap.needsUpdate = true;
      if (frontRightMap) frontRightMap.needsUpdate = true;
    },
  });

  frontLeftMap = frontMap.clone();
  frontLeftMap.repeat.set(0.5, 1);
  frontLeftMap.offset.set(0, 0);
  frontLeftMap.needsUpdate = true;

  frontRightMap = frontMap.clone();
  frontRightMap.repeat.set(0.5, 1);
  frontRightMap.offset.set(0.5, 0);
  frontRightMap.needsUpdate = true;

  const backMap = createColorTexture({
    width: 1024,
    height: 800,
    baseColor: PALETTE.kraftBase,
    branded: true,
    fontSize: 74,
    seed: 22,
  });

  const rightMap = createColorTexture({
    width: 800,
    height: 880,
    baseColor: PALETTE.kraftMid,
    branded: true,
    fontSize: 56,
    seed: 33,
  });

  const leftMap = createColorTexture({
    width: 800,
    height: 880,
    baseColor: PALETTE.kraftMid,
    branded: true,
    fontSize: 56,
    seed: 44,
  });

  const topBrandedFlapMap = createColorTexture({
    width: 1024,
    height: 680,
    baseColor: PALETTE.kraftLight,
    branded: true,
    fontSize: 64,
    seed: 55,
    fluteDirection: "vertical",
  });
  topBrandedFlapMap.center.set(0.5, 0.5);
  topBrandedFlapMap.rotation = Math.PI;

  const topPlainFlapMap = createColorTexture({
    width: 1024,
    height: 360,
    baseColor: "#bd8b57",
    branded: false,
    seed: 66,
    fluteDirection: "horizontal",
  });

  const bottomBrandedFlapMap = createColorTexture({
    width: 1024,
    height: 680,
    baseColor: "#b17f4d",
    branded: true,
    fontSize: 64,
    seed: 77,
    fluteDirection: "vertical",
  });
  bottomBrandedFlapMap.center.set(0.5, 0.5);
  bottomBrandedFlapMap.rotation = Math.PI;

  const bottomPlainFlapMap = createColorTexture({
    width: 1024,
    height: 360,
    baseColor: "#aa7847",
    branded: false,
    seed: 88,
    fluteDirection: "horizontal",
  });

  // Interior walls match warm kraft grain plus subtle repeated JP logo watermarks
  const innerWallMap = createColorTexture({
    width: 1024,
    height: 800,
    baseColor: PALETTE.kraftBase,
    branded: false,
    watermarkTiled: true,
    seed: 91,
    fluteDirection: "vertical",
  });

  const makeCardboardMat = (map) =>
    new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.011,
      roughnessMap,
      roughness: 0.94,
      metalness: 0.02,
    });

  const frontMat = makeCardboardMat(frontMap);
  const frontLeftMat = makeCardboardMat(frontLeftMap);
  const frontRightMat = makeCardboardMat(frontRightMap);
  const backMat = makeCardboardMat(backMap);
  const rightMat = makeCardboardMat(rightMap);
  const leftMat = makeCardboardMat(leftMap);

  const topBrandedMat = makeCardboardMat(topBrandedFlapMap);
  const topPlainMat = makeCardboardMat(topPlainFlapMap);
  const bottomBrandedMat = makeCardboardMat(bottomBrandedFlapMap);
  const bottomPlainMat = makeCardboardMat(bottomPlainFlapMap);

  const innerShadowMat = new THREE.MeshStandardMaterial({
    color: "#57391e",
    roughness: 0.98,
    metalness: 0,
  });

  const minorFlapMat = new THREE.MeshStandardMaterial({
    color: "#98693c",
    bumpMap,
    bumpScale: 0.01,
    roughness: 0.96,
    metalness: 0,
  });

  const corrugatedEdgeMat = new THREE.MeshStandardMaterial({
    map: edgeMap,
    bumpMap,
    bumpScale: 0.015,
    roughness: 0.95,
    metalness: 0,
  });

  const seamStripMat = new THREE.MeshStandardMaterial({
    color: PALETTE.kraftDark,
    bumpMap,
    bumpScale: 0.01,
    roughness: 0.95,
    metalness: 0,
  });

  const innerLinerMat = makeCardboardMat(innerWallMap);

  const tapeMat = new THREE.MeshStandardMaterial({
    map: tapeMap,
    bumpMap: tapeBumpMap,
    bumpScale: 0.008,
    roughness: 0.44,
    metalness: 0.03,
    transparent: true,
    opacity: 1,
  });

  const creaseLineMat = new THREE.MeshStandardMaterial({
    color: "#7c532d",
    bumpMap,
    bumpScale: 0.008,
    roughness: 0.98,
    metalness: 0,
  });

  // BoxGeometry material order: [+x, -x, +y, -y, +z, -z]
  // Unfolded RSC Dieline orientation:
  // index 4 (+Z local) is ALWAYS the exposed blank kraft interior sheet in Stage 4;
  // index 5 (-Z local) faces outward when folded closed into the 3D carton in Stage 1.
  const frontWallMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    frontMat,
  ];

  const backWallMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    backMat,
  ];

  // Back-anchored unfolded dieline orientation:
  // Closed box puts index 5 (-Z local) on the outside face of Left, Right, Top, Bottom & Front doors,
  // and index 4 (+Z local) as the exposed inner kraft liner when opened flat toward the camera.
  const frontLeftWallMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    frontLeftMat,
  ];

  const frontRightWallMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    frontRightMat,
  ];

  const rightWallMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    rightMat,
  ];

  const leftWallMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    leftMat,
  ];

  const topRoofMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    topBrandedMat,
  ];

  const bottomFloorMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    bottomBrandedMat,
  ];

  const bodyMaterials = [
    rightMat,
    leftMat,
    innerShadowMat,
    innerShadowMat,
    frontMat,
    backMat,
  ];

  const topFrontFlapMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    topPlainMat,
  ];

  const topBackFlapMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    topBrandedMat,
  ];

  const topMinorFlapMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    minorFlapMat,
  ];

  const bottomFrontFlapMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    bottomBrandedMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
  ];

  const bottomBackFlapMaterials = [
    corrugatedEdgeMat,
    corrugatedEdgeMat,
    innerLinerMat,
    bottomPlainMat,
    corrugatedEdgeMat,
    corrugatedEdgeMat,
  ];

  const allTextures = [
    bumpMap,
    roughnessMap,
    edgeMap,
    tapeMap,
    tapeBumpMap,
    frontMap,
    frontLeftMap,
    frontRightMap,
    backMap,
    rightMap,
    leftMap,
    topBrandedFlapMap,
    topPlainFlapMap,
    bottomBrandedFlapMap,
    bottomPlainFlapMap,
    innerWallMap,
  ];

  const allMaterials = [
    frontMat,
    frontLeftMat,
    frontRightMat,
    backMat,
    rightMat,
    leftMat,
    topBrandedMat,
    topPlainMat,
    bottomBrandedMat,
    bottomPlainMat,
    innerShadowMat,
    innerLinerMat,
    minorFlapMat,
    corrugatedEdgeMat,
    seamStripMat,
    creaseLineMat,
    tapeMat,
  ];

  return {
    bodyMaterials,
    frontWallMaterials,
    frontLeftWallMaterials,
    frontRightWallMaterials,
    backWallMaterials,
    rightWallMaterials,
    leftWallMaterials,
    topRoofMaterials,
    bottomFloorMaterials,
    topFrontFlapMaterials,
    topBackFlapMaterials,
    topMinorFlapMaterials,
    bottomFrontFlapMaterials,
    bottomBackFlapMaterials,
    minorFlapMat,
    innerLinerMat,
    seamStripMat,
    creaseLineMat,
    tapeMat,
    dispose: () => {
      allTextures.forEach((tex) => tex.dispose());
      allMaterials.forEach((mat) => mat.dispose());
    },
  };
}

function drawJPHexCrest(ctx, cx, cy, size, navy = "#0b2742", tan = "#c8a675") {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer hexagon frame matching JP Packaging profile emblem
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const vx = Math.cos(angle) * size;
    const vy = Math.sin(angle) * size;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.strokeStyle = navy;
  ctx.lineWidth = Math.max(3, size * 0.11);
  ctx.stroke();

  // Isometric 3-face cube inside hexagon
  const r = size * 0.62;
  const topY = -r;
  const midY = -r * 0.08;
  const botY = r * 0.92;
  const dx = r * 0.866;
  const dy = r * 0.48;

  // Top face (navy)
  ctx.beginPath();
  ctx.moveTo(0, topY);
  ctx.lineTo(dx, topY + dy);
  ctx.lineTo(0, midY);
  ctx.lineTo(-dx, topY + dy);
  ctx.closePath();
  ctx.fillStyle = navy;
  ctx.fill();

  // Left face (dark navy container with tan J)
  ctx.beginPath();
  ctx.moveTo(-dx, topY + dy);
  ctx.lineTo(0, midY);
  ctx.lineTo(0, botY);
  ctx.lineTo(-dx, botY - dy);
  ctx.closePath();
  ctx.fillStyle = "#102f4d";
  ctx.fill();

  // Right face (navy container with tan P)
  ctx.beginPath();
  ctx.moveTo(dx, topY + dy);
  ctx.lineTo(0, midY);
  ctx.lineTo(0, botY);
  ctx.lineTo(dx, botY - dy);
  ctx.closePath();
  ctx.fillStyle = navy;
  ctx.fill();

  // Flanking side trapezoid bars matching Main 3D Box crest
  ctx.fillStyle = tan;
  ctx.beginPath();
  ctx.moveTo(-size * 1.4, -size * 0.38);
  ctx.lineTo(-size * 1.18, -size * 0.5);
  ctx.lineTo(-size * 1.18, size * 0.5);
  ctx.lineTo(-size * 1.4, size * 0.38);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(size * 1.4, -size * 0.38);
  ctx.lineTo(size * 1.18, -size * 0.5);
  ctx.lineTo(size * 1.18, size * 0.5);
  ctx.lineTo(size * 1.4, size * 0.38);
  ctx.closePath();
  ctx.fill();

  // Crisp cube edge creases
  ctx.strokeStyle = tan;
  ctx.lineWidth = Math.max(1.8, size * 0.055);
  ctx.beginPath();
  ctx.moveTo(-dx, topY + dy);
  ctx.lineTo(0, midY);
  ctx.lineTo(dx, topY + dy);
  ctx.moveTo(0, midY);
  ctx.lineTo(0, botY);
  ctx.stroke();

  // Crisp isometric J and P glyphs
  ctx.fillStyle = tan;
  ctx.font = `800 ${Math.round(size * 0.42)}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("J", -dx * 0.46, r * 0.18);
  ctx.fillText("P", dx * 0.46, r * 0.18);

  ctx.restore();
}

function createPalletWoodMaps() {
  const w = 512;
  const h = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  const rand = mulberry32(4321);

  ctx.fillStyle = "#c8ab7c";
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, w, h);

  // Warm pine growth-ring streaks
  for (let y = 0; y < h; y += 3) {
    const shade = Math.sin(y * 0.14) * 10 + (rand() - 0.5) * 14;
    const r = Math.min(255, Math.max(0, Math.round(196 + shade)));
    const g = Math.min(255, Math.max(0, Math.round(166 + shade * 0.85)));
    const b = Math.min(255, Math.max(0, Math.round(118 + shade * 0.7)));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, w, 3);

    const bVal = Math.min(255, Math.max(0, Math.round(128 + shade * 1.4)));
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fillRect(0, y, w, 3);
  }

  // Long fibrous grain lines
  for (let i = 0; i < 450; i++) {
    const y = rand() * h;
    ctx.strokeStyle = `rgba(98, 68, 32, ${0.06 + rand() * 0.1})`;
    ctx.lineWidth = 0.8 + rand() * 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + (rand() - 0.5) * 6);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createFluteSheetMaps() {
  const w = 512;
  const h = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  // Single-face exposed corrugated flute ribs (characteristic of corrugated rolls)
  const pitch = 16;
  for (let x = 0; x < w; x++) {
    const t = Math.sin((x / pitch) * Math.PI * 2);
    const tone = 168 + t * 24;
    const r = Math.round(tone * 1.04);
    const g = Math.round(tone * 0.77);
    const b = Math.round(tone * 0.49);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, 0, 1, h);

    const bumpVal = Math.round(128 + t * 82);
    bCtx.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
    bCtx.fillRect(x, 0, 1, h);
  }

  // Subtle paper fibers along the flutes
  const rand = mulberry32(612);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle =
      rand() > 0.5 ? "rgba(70, 42, 18, 0.08)" : "rgba(245, 220, 182, 0.06)";
    ctx.fillRect(x, y, 2, 5 + rand() * 8);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);

  return { map, bumpMap };
}

function createBrandedProductFaceTexture(
  baseColor = "#b6834f",
  accentColor = "#d6b47e"
) {
  const w = 512;
  const h = 384;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  drawKraftSurface(ctx, w, h, baseColor, 314, {
    fluteDirection: "vertical",
    edgeCrease: true,
  });

  // PDF Brand Alignment: Navy hexagon JP cube + J P PACKAGING + Wrapping the Future
  drawJPHexCrest(ctx, w / 2, h * 0.37, 46, "#0b2742", accentColor);

  ctx.fillStyle = "rgba(11, 39, 66, 0.92)";
  ctx.font = '800 34px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("JP PACKAGING", w / 2, h * 0.68);

  ctx.fillStyle = "rgba(11, 39, 66, 0.68)";
  ctx.font = 'italic 600 17px "Segoe UI", Arial, sans-serif';
  ctx.fillText("Wrapping the Future", w / 2, h * 0.8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

let cachedProductBitmaps = null;

function wrapCanvasTexture(canvas, options = {}) {
  const { srgb = true, repeat = null, wrapT = THREE.RepeatWrapping, anisotropy = 4 } = options;
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = wrapT;
  if (repeat) tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function getProductBitmaps() {
  if (cachedProductBitmaps) return cachedProductBitmaps;

  const surface = createSurfaceDetailMaps(512, 1200);
  const fluteEdgeTex = createCorrugatedEdgeTexture();
  const kraftOuterTex = createColorTexture({
    width: 384,
    height: 384,
    baseColor: "#b88551",
    branded: false,
    seed: 501,
  });
  const kraftLightTex = createColorTexture({
    width: 384,
    height: 384,
    baseColor: "#cca26e",
    branded: false,
    seed: 502,
  });
  const kraftDarkTex = createColorTexture({
    width: 384,
    height: 384,
    baseColor: "#9c6d3e",
    branded: false,
    seed: 503,
  });
  const brandedTex = createBrandedProductFaceTexture();
  const whiteBrandedTex = createBrandedProductFaceTexture("#f4f2ec", "#c8a472");
  const palletTex = createPalletWoodMaps();
  const fluteSheetTex = createFluteSheetMaps();

  cachedProductBitmaps = {
    bumpCanvas: surface.bumpMap.image,
    roughCanvas: surface.roughnessMap.image,
    fluteEdgeCanvas: fluteEdgeTex.image,
    kraftOuterCanvas: kraftOuterTex.image,
    kraftLightCanvas: kraftLightTex.image,
    kraftDarkCanvas: kraftDarkTex.image,
    brandedCanvas: brandedTex.image,
    whiteBrandedCanvas: whiteBrandedTex.image,
    palletColorCanvas: palletTex.map.image,
    palletBumpCanvas: palletTex.bumpMap.image,
    fluteSheetColorCanvas: fluteSheetTex.map.image,
    fluteSheetBumpCanvas: fluteSheetTex.bumpMap.image,
  };

  // Dispose initial temporary Three textures after extracting reusable canvas bitmaps
  [
    surface.bumpMap,
    surface.roughnessMap,
    fluteEdgeTex,
    kraftOuterTex,
    kraftLightTex,
    kraftDarkTex,
    brandedTex,
    whiteBrandedTex,
    palletTex.map,
    palletTex.bumpMap,
    fluteSheetTex.map,
    fluteSheetTex.bumpMap,
  ].forEach((t) => t.dispose());

  return cachedProductBitmaps;
}

export function warmProductAssets() {
  getProductBitmaps();
}

export function createProductMaterialKit() {
  const bitmaps = getProductBitmaps();

  const bumpMap = wrapCanvasTexture(bitmaps.bumpCanvas, {
    srgb: false,
    repeat: [2, 2],
  });
  const roughnessMap = wrapCanvasTexture(bitmaps.roughCanvas, {
    srgb: false,
    repeat: [2, 2],
  });
  const fluteEdgeMap = wrapCanvasTexture(bitmaps.fluteEdgeCanvas, {
    repeat: [6, 1],
    wrapT: THREE.ClampToEdgeWrapping,
  });
  const kraftOuterMap = wrapCanvasTexture(bitmaps.kraftOuterCanvas);
  const kraftLightMap = wrapCanvasTexture(bitmaps.kraftLightCanvas);
  const kraftDarkMap = wrapCanvasTexture(bitmaps.kraftDarkCanvas);
  const brandedMap = wrapCanvasTexture(bitmaps.brandedCanvas, {
    wrapT: THREE.ClampToEdgeWrapping,
  });
  const whiteBrandedMap = wrapCanvasTexture(bitmaps.whiteBrandedCanvas, {
    wrapT: THREE.ClampToEdgeWrapping,
  });
  const palletColorMap = wrapCanvasTexture(bitmaps.palletColorCanvas);
  const palletBumpMap = wrapCanvasTexture(bitmaps.palletBumpCanvas, { srgb: false });
  const fluteSheetMap = wrapCanvasTexture(bitmaps.fluteSheetColorCanvas, {
    repeat: [3, 1],
  });
  const fluteSheetBumpMap = wrapCanvasTexture(bitmaps.fluteSheetBumpCanvas, {
    srgb: false,
    repeat: [3, 1],
  });

  const kraftOuter = new THREE.MeshStandardMaterial({
    map: kraftOuterMap,
    bumpMap,
    bumpScale: 0.015,
    roughnessMap,
    roughness: 0.9,
    metalness: 0.01,
  });

  const kraftLight = new THREE.MeshStandardMaterial({
    map: kraftLightMap,
    bumpMap,
    bumpScale: 0.014,
    roughnessMap,
    roughness: 0.88,
    metalness: 0.01,
  });

  const kraftInner = new THREE.MeshStandardMaterial({
    map: kraftDarkMap,
    bumpMap,
    bumpScale: 0.014,
    roughnessMap,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const fluteEdge = new THREE.MeshStandardMaterial({
    map: fluteEdgeMap,
    roughness: 0.92,
    metalness: 0.0,
  });

  const fluteWave = new THREE.MeshStandardMaterial({
    map: fluteSheetMap,
    bumpMap: fluteSheetBumpMap,
    bumpScale: 0.025,
    roughness: 0.9,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });

  const brandedFace = new THREE.MeshStandardMaterial({
    map: brandedMap,
    bumpMap,
    bumpScale: 0.015,
    roughnessMap,
    roughness: 0.88,
    metalness: 0.02,
  });

  const palletWood = new THREE.MeshStandardMaterial({
    map: palletColorMap,
    bumpMap: palletBumpMap,
    bumpScale: 0.018,
    roughness: 0.86,
    metalness: 0.02,
  });

  const navyStrap = new THREE.MeshStandardMaterial({
    color: "#0b2742",
    roughness: 0.38,
    metalness: 0.08,
  });

  const kraftTape = new THREE.MeshStandardMaterial({
    color: "#d8bc8b",
    roughness: 0.45,
    metalness: 0.03,
  });

  const whiteOuter = new THREE.MeshStandardMaterial({
    color: "#f4f2ec",
    bumpMap,
    bumpScale: 0.012,
    roughnessMap,
    roughness: 0.84,
    metalness: 0.01,
  });

  const whiteBrandedFace = new THREE.MeshStandardMaterial({
    map: whiteBrandedMap,
    bumpMap,
    bumpScale: 0.012,
    roughnessMap,
    roughness: 0.84,
    metalness: 0.02,
  });

  const textures = [
    bumpMap,
    roughnessMap,
    fluteEdgeMap,
    kraftOuterMap,
    kraftLightMap,
    kraftDarkMap,
    brandedMap,
    whiteBrandedMap,
    palletColorMap,
    palletBumpMap,
    fluteSheetMap,
    fluteSheetBumpMap,
  ];

  const materials = [
    kraftOuter,
    kraftLight,
    kraftInner,
    fluteEdge,
    fluteWave,
    brandedFace,
    palletWood,
    navyStrap,
    kraftTape,
    whiteOuter,
    whiteBrandedFace,
  ];

  return {
    kraftOuter,
    kraftLight,
    kraftInner,
    fluteEdge,
    fluteWave,
    brandedFace,
    palletWood,
    navyStrap,
    kraftTape,
    whiteOuter,
    whiteBrandedFace,
    dispose: () => {
      textures.forEach((tex) => tex.dispose());
      materials.forEach((mat) => mat.dispose());
    },
  };
}
