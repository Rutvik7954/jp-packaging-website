import BrandLogo from "./BrandLogo";
import { SITE_DETAILS } from "../data/siteDetails";

function Footer() {
  const { company, contact, credit } = SITE_DETAILS;
  const creditLabel =
    typeof credit === "string" ? credit : credit?.label || "";
  const creditName =
    typeof credit === "object" && credit?.name ? credit.name : "";
  const accentStart = creditName ? creditLabel.indexOf(creditName) : -1;
  const accentEnd =
    accentStart >= 0 ? accentStart + creditName.length : -1;
  const prefixText =
    accentStart > 0 ? creditLabel.slice(0, accentStart).trim() : creditLabel;
  const nameText =
    accentStart >= 0 ? creditLabel.slice(accentStart, accentEnd) : "";

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <BrandLogo variant="light" compact />

          <p>{company.summary}</p>
          {contact.gstNumber && (
            <p className="footer-gst">GSTIN: {contact.gstNumber}</p>
          )}
        </div>

        <div className="footer-links">
          <h4>QUICK LINKS</h4>
          <a href="#home">Home</a>
          <a href="#about">About Us</a>
          <a href="#founder">Founder</a>
          <a href="#products">Products</a>
          <a href="#manufacturing">Manufacturing</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="footer-links">
          <h4>PRODUCT RANGE</h4>
          <a href="/products/">All Packaging Products</a>
          <a href="/products/corrugated-rolls/">Corrugated Rolls</a>
          <a href="/products/corrugated-boxes/">Corrugated Boxes</a>
          <a href="/products/die-cut-boxes/">Die Cut Boxes</a>
          <a href="/products/partition-boxes/">Partition Boxes</a>
          <a href="/products/corrugated-sheets/">Corrugated Sheets</a>
          <a href="/products/brown-white-boxes/">Brown &amp; White Boxes</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          {new Date().getFullYear()} {company.name}. {company.tagline}.
        </p>
        {credit && (
          <div className="footer-credit">
            <span className="footer-credit-animated" aria-label={creditLabel}>
              {prefixText && (
                <span
                  className="footer-credit-row footer-credit-row--prefix"
                  aria-hidden="true"
                >
                  {Array.from(prefixText).map((char, idx) => (
                    <span
                      key={`pre-${idx}`}
                      className="footer-credit-char"
                      style={{ "--char-index": idx }}
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  ))}
                </span>
              )}
              {nameText && (
                <span
                  className="footer-credit-row footer-credit-row--name"
                  aria-hidden="true"
                >
                  {Array.from(nameText).map((char, idx) => (
                    <span
                      key={`name-${idx}`}
                      className="footer-credit-char footer-credit-char--accent"
                      style={{ "--char-index": prefixText.length + idx + 1 }}
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  ))}
                </span>
              )}
            </span>
            {typeof credit === "object" && (credit.phone || credit.email) && (
              <div className="footer-credit-links">
                {credit.phone && (
                  <a href={`tel:${credit.phone.replace(/\s+/g, "")}`}>
                    {credit.phone}
                  </a>
                )}
                {credit.phone && credit.email && (
                  <span className="footer-credit-sep" aria-hidden="true">
                    /
                  </span>
                )}
                {credit.email && (
                  <a href={`mailto:${credit.email}`}>{credit.email}</a>
                )}
              </div>
            )}
          </div>
        )}
        <a href="#home">Back to top</a>
      </div>
    </footer>
  );
}

export default Footer;
