function BrandLogo({ variant = "light", compact = false }) {
  const isLight = variant === "light";
  const navy = "#0b2742";
  const navyLeft = "#103152";
  const gold = "#d5a46a";
  const sideBarColor = isLight ? "#d5a46a" : "#c5a474";
  const hexStroke = isLight ? "#d5a46a" : navy;
  const hexFill = isLight ? "#b88652" : "rgba(255, 255, 255, 0.72)";
  const primaryText = isLight ? "#f4efe4" : navy;
  const subText = isLight ? gold : "#6f5331";

  return (
    <div
      className={`brand-logo ${isLight ? "brand-logo--light" : "brand-logo--dark"}`}
    >
      <svg
        width={compact ? 50 : 60}
        height={compact ? 38 : 46}
        viewBox="-84 -64 168 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Flanking side trapezoid accent bars matching Main 3D Box */}
        <polygon points="-76,-22 -64,-29 -64,29 -76,22" fill={sideBarColor} />
        <polygon points="76,-22 64,-29 64,29 76,22" fill={sideBarColor} />

        {/* Outer hexagon frame with warm kraft backing on dark footer */}
        <polygon
          points="0,-58 54,-28 54,28 0,58 -54,28 -54,-28"
          stroke={hexStroke}
          strokeWidth="6.5"
          fill={hexFill}
          strokeLinejoin="round"
        />

        {/* Isometric 3D cube matching jp-logo.svg */}
        <polygon points="0,-39 36,-19 0,0 -36,-19" fill={navy} />
        <polygon points="-36,-19 0,0 0,41 -36,21" fill={navyLeft} />
        <polygon points="36,-19 0,0 0,41 36,21" fill={navy} />

        {/* Cube creases */}
        <polyline
          points="-36,-19 0,0 36,-19"
          stroke={gold}
          strokeWidth="2.8"
          fill="none"
        />
        <line x1="0" y1="0" x2="0" y2="41" stroke={gold} strokeWidth="2.8" />

        {/* Isometric J & P letterforms */}
        <text
          x="-18"
          y="20"
          textAnchor="middle"
          fill={gold}
          fontSize="25"
          fontWeight="800"
          fontFamily="Segoe UI, Arial, sans-serif"
        >
          J
        </text>
        <text
          x="18"
          y="20"
          textAnchor="middle"
          fill={gold}
          fontSize="25"
          fontWeight="800"
          fontFamily="Segoe UI, Arial, sans-serif"
        >
          P
        </text>
      </svg>

      <div className="brand-logo-text">
        <span className="brand-logo-title" style={{ color: primaryText }}>
          J P PACKAGING
        </span>
        <span className="brand-logo-tagline" style={{ color: subText }}>
          WRAPPING THE FUTURE
        </span>
      </div>
    </div>
  );
}

export default BrandLogo;
