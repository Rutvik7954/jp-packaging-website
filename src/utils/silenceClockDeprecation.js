/**
 * @react-three/fiber v9 instantiates `new THREE.Clock()` internally on each <Canvas> mount,
 * which emits a non-fatal deprecation warning in Three.js r183+ (`Clock` -> `Timer`).
 * Application code relies on R3F's `useFrame((_, delta))` and does not use `THREE.Clock`.
 * Remove this filter once upgrading to @react-three/fiber v10+.
 */
if (typeof console !== "undefined" && typeof console.warn === "function") {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    const first = args[0];
    if (
      typeof first === "string" &&
      first.includes("THREE.Clock: This module has been deprecated")
    ) {
      return;
    }
    originalWarn.apply(console, args);
  };
}
