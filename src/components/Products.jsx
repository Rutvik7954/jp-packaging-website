import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PRODUCTS } from "../data/products";
import { warmProductAssets } from "../utils/cardboardTextures";
import { useScrollLock, useActiveStage } from "./ScrollEffects";
import Product3D from "./Product3D";

function Products() {
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const { setScrollLocked } = useScrollLock();
  const activeStage = useActiveStage();
  const isProductsActive = activeStage === "products";

  // Warm heavy product canvas textures only once the user reaches Products
  useEffect(() => {
    if (!isProductsActive) return undefined;
    if (typeof window === "undefined") return undefined;
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => warmProductAssets(), {
        timeout: 400,
      });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => warmProductAssets(), 100);
    return () => window.clearTimeout(timer);
  }, [isProductsActive]);

  // Freeze background scrolling completely while zoom modal is open
  useEffect(() => {
    const locked = Boolean(inspectedProduct);
    setScrollLocked(locked);
    return () => {
      if (locked) setScrollLocked(false);
    };
  }, [inspectedProduct, setScrollLocked]);

  useEffect(() => {
    if (!inspectedProduct) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") setInspectedProduct(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [inspectedProduct]);

  const modalNode =
    inspectedProduct &&
    createPortal(
      <div
        className="product-modal-backdrop"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label={`3D Zoom Inspector for ${inspectedProduct.title}`}
        onClick={() => setInspectedProduct(null)}
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
      >
        <div className="product-modal" onClick={(e) => e.stopPropagation()}>
          <div className="product-modal-header">
            <div>
              <span className="product-modal-spec">
                {inspectedProduct.number} / {inspectedProduct.spec} | Scroll or
                use + / - to zoom
              </span>
              <h3>{inspectedProduct.title}</h3>
            </div>
            <button
              type="button"
              className="product-modal-close"
              onClick={() => setInspectedProduct(null)}
              aria-label="Close 3D zoom inspector"
            >
              Close
            </button>
          </div>

          <div className="product-modal-stage">
            <Product3D
              type={inspectedProduct.type}
              cameraPosition={inspectedProduct.cameraPosition}
              allowWheelZoom
            />
          </div>

          <div className="product-modal-footer">
            <p>{inspectedProduct.description}</p>
            <a
              href="#contact"
              className="product-modal-quote"
              onClick={() => setInspectedProduct(null)}
            >
              Request Quote
            </a>
          </div>
        </div>
      </div>,
      document.body
    );

  return (
    <section className="products-section panel-surface panel-surface--light" id="products">
      <div className="products-heading">
        <span className="section-tag">OUR PRODUCTS</span>
        <h2>
          Engineered Protection
          <br />
          <span>Across Six Formats.</span>
        </h2>
        <p>
          JP Packaging offers a diverse range of packaging solutions designed
          to meet various industry needs. Drag to rotate, zoom, or inspect any
          format up close.
        </p>
      </div>

      <div className="products-grid" data-hinge="right">
        {PRODUCTS.map((product) => (
          <article className="product-card" key={product.id}>
            <div className="product-card-top">
              <span>{product.number} / {product.spec}</span>
              <span className="product-drag-hint">DRAG / ZOOM</span>
            </div>

            <div className="product-3d">
              <Product3D
                type={product.type}
                cameraPosition={product.cameraPosition}
                paused={!isProductsActive || Boolean(inspectedProduct)}
                onInspect={() => setInspectedProduct(product)}
              />
            </div>

            <div className="product-card-content">
              <h3>
                <a href={`/products/${product.slug}/`}>{product.title}</a>
              </h3>
              <p>{product.description}</p>
              <div className="product-card-actions">
                <button
                  type="button"
                  className="product-inspect-link"
                  onClick={() => setInspectedProduct(product)}
                >
                  Inspect 3D
                </button>
                <a href="#contact">Request Quote</a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {modalNode}
    </section>
  );
}

export default Products;
