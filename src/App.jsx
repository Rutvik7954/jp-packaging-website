import Hero from "./components/Hero";
import AboutUsSection from "./components/AboutUsSection";
import Products from "./components/Products";
import Manufacturing from "./components/Manufacturing";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ScrollEffects from "./components/ScrollEffects";

import "./App.css";

function App() {
  return (
    <ScrollEffects>
      <Hero
        aboutSection={<AboutUsSection />}
        productsSection={<Products />}
        manufacturingSection={<Manufacturing />}
        contactSection={
          <div
            className="contact-footer-bundle panel-surface panel-surface--contact"
            id="contact-stage"
          >
            <Contact />
            <Footer />
          </div>
        }
      />
    </ScrollEffects>
  );
}

export default App;
