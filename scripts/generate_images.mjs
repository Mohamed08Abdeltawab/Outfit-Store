import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const fashionDir = path.join(process.cwd(), "public", "img", "fashion");
fs.mkdirSync(fashionDir, { recursive: true });

const svgTemplates = {
  "tailored-slim-formal-suit.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="navySuit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E3A5F"/>
          <stop offset="100%" stop-color="#0F1E36"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Blazer -->
        <path d="M270 150 L345 125 L400 185 L455 125 L530 150 L585 380 L525 395 L495 250 L495 450 L305 450 L305 250 L275 395 L215 380 Z" fill="url(#navySuit)"/>
        <!-- White Dress Shirt & Tie -->
        <polygon points="348,128 452,128 400,295" fill="#ffffff"/>
        <polygon points="392,155 408,155 412,265 400,290 388,265" fill="#7F1D1D"/>
        <!-- Lapels -->
        <polygon points="345,125 395,285 352,265 330,175" fill="#274975"/>
        <polygon points="455,125 405,285 448,265 470,175" fill="#274975"/>
        <!-- Trousers -->
        <path d="M315 455 L485 455 L505 710 L425 710 L400 545 L375 710 L295 710 Z" fill="#162B47"/>
        <!-- Buttons -->
        <circle cx="400" cy="330" r="6" fill="#0A1322"/>
        <circle cx="400" cy="375" r="6" fill="#0A1322"/>
      </g>
    </svg>
  `,
  "premium-cotton-tracksuit.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="grayFleece" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#9CA3AF"/>
          <stop offset="100%" stop-color="#6B7280"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.16"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Sweatshirt -->
        <path d="M265 145 L350 120 Q400 145 450 120 L535 145 L595 360 L535 380 L495 240 L495 430 L305 430 L305 240 L265 380 L205 360 Z" fill="url(#grayFleece)"/>
        <rect x="305" y="410" width="190" height="22" rx="6" fill="#4B5563"/>
        <!-- Half Zip -->
        <line x1="400" y1="138" x2="400" y2="235" stroke="#111827" stroke-width="5" stroke-linecap="round"/>
        <!-- Joggers -->
        <path d="M315 445 L485 445 L505 695 L430 695 L400 540 L370 695 L295 695 Z" fill="#6B7280"/>
        <rect x="315" y="445" width="170" height="22" rx="6" fill="#4B5563"/>
        <line x1="392" y1="467" x2="386" y2="510" stroke="#F9FAFB" stroke-width="4" stroke-linecap="round"/>
        <line x1="408" y1="467" x2="414" y2="510" stroke="#F9FAFB" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>
  `,
  "urban-leather-sneakers.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="whiteLeather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#E5E7EB"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="20" stdDeviation="16" flood-opacity="0.16"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Sole -->
        <path d="M135 505 Q135 545 180 548 L630 548 Q665 545 660 505 Z" fill="#F3F4F6" stroke="#D1D5DB" stroke-width="3"/>
        <!-- Upper -->
        <path d="M150 505 L165 340 Q200 320 260 360 L375 280 L470 360 Q575 395 645 450 Q665 480 655 505 Z" fill="url(#whiteLeather)" stroke="#D1D5DB" stroke-width="2"/>
        <!-- Heel tab -->
        <path d="M162 342 Q195 328 222 342 L205 390 L158 390 Z" fill="#1F2937"/>
        <!-- Laces -->
        <line x1="365" y1="305" x2="415" y2="335" stroke="#D1D5DB" stroke-width="7" stroke-linecap="round"/>
        <line x1="395" y1="330" x2="445" y2="360" stroke="#D1D5DB" stroke-width="7" stroke-linecap="round"/>
        <line x1="425" y1="355" x2="475" y2="385" stroke="#D1D5DB" stroke-width="7" stroke-linecap="round"/>
      </g>
    </svg>
  `,
  "suede-casual-loafers.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="camelSuede" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#D4B082"/>
          <stop offset="100%" stop-color="#A67C52"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="20" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Sole -->
        <path d="M145 500 L650 505 Q665 535 625 540 L155 535 Z" fill="#3F2E21"/>
        <!-- Loafer Body -->
        <path d="M155 500 L165 375 Q225 355 290 385 Q375 315 470 365 Q595 405 645 465 Q655 488 648 505 Z" fill="url(#camelSuede)"/>
        <!-- Penny Strap -->
        <rect x="345" y="365" width="95" height="32" rx="12" transform="rotate(-12 390 380)" fill="#8C6239"/>
        <!-- Stitching -->
        <path d="M445 395 Q540 415 615 468" fill="none" stroke="#6F4E37" stroke-width="3" stroke-dasharray="6 5"/>
      </g>
    </svg>
  `,
  "oxford-formal-leather-shoes.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="blackLeather" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#374151"/>
          <stop offset="45%" stop-color="#111827"/>
          <stop offset="100%" stop-color="#030712"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="20" stdDeviation="16" flood-opacity="0.2"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Heel & Sole -->
        <path d="M145 500 L265 500 L265 552 L145 552 Z" fill="#1F2937"/>
        <path d="M265 505 L665 505 Q675 528 635 532 L265 528 Z" fill="#1F2937"/>
        <!-- Upper -->
        <path d="M150 500 L165 360 Q220 355 280 390 L375 335 L495 395 Q615 425 665 480 Q670 500 660 505 Z" fill="url(#blackLeather)"/>
        <!-- Cap Toe Seam -->
        <path d="M515 412 Q535 460 535 505" fill="none" stroke="#4B5563" stroke-width="2.5"/>
        <!-- Laces -->
        <line x1="375" y1="355" x2="415" y2="375" stroke="#9CA3AF" stroke-width="4" stroke-linecap="round"/>
        <line x1="398" y1="368" x2="438" y2="388" stroke="#9CA3AF" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>
  `,
  "chelsea-leather-boots.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="brownBoot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8B5A2B"/>
          <stop offset="100%" stop-color="#4A2C11"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="20" stdDeviation="16" flood-opacity="0.2"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Pull Tab -->
        <path d="M210 190 L235 160 L255 190 Z" fill="#2D1B0B"/>
        <!-- Lug Sole -->
        <path d="M190 540 L315 540 L315 595 L190 595 Z" fill="#111827"/>
        <path d="M315 545 L625 545 Q645 572 605 578 L315 575 Z" fill="#111827"/>
        <!-- Boot Shaft & Vamp -->
        <path d="M210 195 L385 195 L395 405 Q525 435 615 495 Q635 522 622 545 L195 545 Z" fill="url(#brownBoot)"/>
        <!-- Elastic Side Gore -->
        <path d="M265 245 Q305 240 345 255 L340 420 Q300 430 265 415 Z" fill="#1F2937"/>
      </g>
    </svg>
  `,
  "structured-leather-handbag.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="bagBlack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#27272A"/>
          <stop offset="100%" stop-color="#09090B"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Top Handles -->
        <path d="M300 295 C300 175 500 175 500 295" fill="none" stroke="#18181B" stroke-width="24" stroke-linecap="round"/>
        <!-- Bag Body -->
        <path d="M200 300 L600 300 L635 615 Q635 640 605 640 L195 640 Q165 640 165 615 Z" fill="url(#bagBlack)"/>
        <!-- Flap / Seam -->
        <path d="M200 300 L600 300 L585 410 Q400 440 215 410 Z" fill="#18181B"/>
        <!-- Gold Clasp -->
        <rect x="372" y="395" width="56" height="44" rx="8" fill="#D4AF37"/>
        <circle cx="400" cy="417" r="7" fill="#111827"/>
      </g>
    </svg>
  `,
  "quilted-shoulder-bag.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Chain Strap -->
        <path d="M230 345 C230 140 570 140 570 345" fill="none" stroke="#D4AF37" stroke-width="12" stroke-dasharray="14 8" stroke-linecap="round"/>
        <!-- Bag Body -->
        <rect x="180" y="340" width="440" height="280" rx="28" fill="#18181B"/>
        <!-- Quilted Grid -->
        <path d="M210 380 L590 580 M290 350 L590 500 M200 460 L480 610 M590 380 L210 580 M510 350 L210 500 M600 460 L320 610" stroke="#27272A" stroke-width="3"/>
        <!-- Flap -->
        <path d="M180 340 L620 340 L620 475 Q400 520 180 475 Z" fill="#111827" stroke="#27272A" stroke-width="2"/>
        <!-- Gold Lock -->
        <rect x="378" y="472" width="44" height="32" rx="6" fill="#D4AF37"/>
      </g>
    </svg>
  `,
  "minimalist-travel-backpack.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="packDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#374151"/>
          <stop offset="100%" stop-color="#111827"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Top Loop -->
        <path d="M355 165 C355 115 445 115 445 165" fill="none" stroke="#1F2937" stroke-width="20" stroke-linecap="round"/>
        <!-- Main Pack -->
        <rect x="225" y="165" width="350" height="480" rx="65" fill="url(#packDark)"/>
        <!-- Front Pocket -->
        <rect x="255" y="385" width="290" height="220" rx="30" fill="#1F2937" stroke="#4B5563" stroke-width="2"/>
        <!-- Zippers -->
        <line x1="275" y1="405" x2="525" y2="405" stroke="#9CA3AF" stroke-width="4" stroke-linecap="round"/>
        <rect x="392" y="397" width="16" height="24" rx="4" fill="#D1D5DB"/>
      </g>
    </svg>
  `,
  "compact-crossbody-bag.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Strap -->
        <path d="M270 300 C270 135 530 135 530 300" fill="none" stroke="#111827" stroke-width="22" stroke-linecap="round"/>
        <!-- Bag -->
        <rect x="245" y="290" width="310" height="350" rx="34" fill="#1F2937"/>
        <!-- Front Zip Pocket -->
        <rect x="268" y="425" width="264" height="185" rx="22" fill="#111827"/>
        <line x1="285" y1="445" x2="515" y2="445" stroke="#A3E635" stroke-width="4" stroke-linecap="round"/>
        <rect x="392" y="438" width="16" height="22" rx="4" fill="#A3E635"/>
      </g>
    </svg>
  `,
  "cotton-baseball-cap.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="capGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#27272A"/>
          <stop offset="100%" stop-color="#09090B"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Crown -->
        <path d="M195 455 C195 235 545 235 545 455 Z" fill="url(#capGrad)"/>
        <!-- Button -->
        <circle cx="370" cy="272" r="10" fill="#3F3F46"/>
        <!-- Seam Lines -->
        <path d="M370 282 Q335 365 320 455" fill="none" stroke="#3F3F46" stroke-width="2.5"/>
        <path d="M370 282 Q420 365 445 455" fill="none" stroke="#3F3F46" stroke-width="2.5"/>
        <!-- Brim -->
        <path d="M365 445 Q555 430 665 495 Q555 530 355 475 Z" fill="#18181B"/>
      </g>
    </svg>
  `,
  "italian-leather-belt.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="beltLeather" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3F2E21"/>
          <stop offset="100%" stop-color="#1C140E"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Coiled Leather Strap -->
        <ellipse cx="410" cy="400" rx="220" ry="165" fill="none" stroke="url(#beltLeather)" stroke-width="58"/>
        <ellipse cx="400" cy="400" rx="170" ry="125" fill="none" stroke="#2D2016" stroke-width="32"/>
        <!-- Metal Buckle -->
        <rect x="145" y="345" width="95" height="110" rx="14" fill="none" stroke="#D1D5DB" stroke-width="16"/>
        <line x1="160" y1="400" x2="225" y2="400" stroke="#9CA3AF" stroke-width="10" stroke-linecap="round"/>
      </g>
    </svg>
  `,
  "minimalist-analog-watch.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F3F4F6"/>
          <stop offset="50%" stop-color="#D1D5DB"/>
          <stop offset="100%" stop-color="#9CA3AF"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Bracelet Top & Bottom -->
        <rect x="335" y="100" width="130" height="170" rx="14" fill="url(#steel)"/>
        <rect x="335" y="530" width="130" height="170" rx="14" fill="url(#steel)"/>
        <!-- Case & Crown -->
        <rect x="545" y="382" width="22" height="36" rx="6" fill="#9CA3AF"/>
        <circle cx="400" cy="400" r="155" fill="url(#steel)" stroke="#6B7280" stroke-width="4"/>
        <!-- Dial -->
        <circle cx="400" cy="400" r="132" fill="#111827"/>
        <!-- Hour Markers -->
        <line x1="400" y1="285" x2="400" y2="305" stroke="#D4AF37" stroke-width="6" stroke-linecap="round"/>
        <line x1="400" y1="495" x2="400" y2="515" stroke="#D4AF37" stroke-width="6" stroke-linecap="round"/>
        <line x1="285" y1="400" x2="305" y2="400" stroke="#D4AF37" stroke-width="6" stroke-linecap="round"/>
        <line x1="495" y1="400" x2="515" y2="400" stroke="#D4AF37" stroke-width="6" stroke-linecap="round"/>
        <!-- Hands -->
        <line x1="400" y1="400" x2="400" y2="315" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
        <line x1="400" y1="400" x2="465" y2="435" stroke="#D4AF37" stroke-width="5" stroke-linecap="round"/>
        <circle cx="400" cy="400" r="9" fill="#D4AF37"/>
      </g>
    </svg>
  `,
  "polarized-uv-sunglasses.png": `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="lensGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#374151"/>
          <stop offset="100%" stop-color="#030712"/>
        </linearGradient>
        <filter id="sh"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-opacity="0.18"/></filter>
      </defs>
      <rect width="800" height="800" fill="#f5f5f5"/>
      <g filter="url(#sh)">
        <!-- Left & Right Frame -->
        <rect x="125" y="305" width="235" height="175" rx="45" fill="#111827"/>
        <rect x="440" y="305" width="235" height="175" rx="45" fill="#111827"/>
        <!-- Bridge -->
        <path d="M355 345 Q400 325 445 345" fill="none" stroke="#111827" stroke-width="22" stroke-linecap="round"/>
        <!-- Lenses -->
        <rect x="145" y="325" width="195" height="135" rx="32" fill="url(#lensGrad)"/>
        <rect x="460" y="325" width="195" height="135" rx="32" fill="url(#lensGrad)"/>
        <!-- Reflections -->
        <line x1="175" y1="355" x2="225" y2="405" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="10" stroke-linecap="round"/>
        <line x1="490" y1="355" x2="540" y2="405" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="10" stroke-linecap="round"/>
      </g>
    </svg>
  `,
};

async function run() {
  for (const [filename, svg] of Object.entries(svgTemplates)) {
    const outPath = path.join(fashionDir, filename);
    await sharp(Buffer.from(svg.trim())).resize(800, 800).png({ quality: 92 }).toFile(outPath);
    console.log("Generated:", filename);
  }
  console.log("All fashion studio assets generated successfully!");
}

run();
