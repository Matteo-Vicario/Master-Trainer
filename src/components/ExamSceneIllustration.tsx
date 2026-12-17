import React from 'react';
import type { AppLanguage, ExamSceneId } from '../types';
import { PinyinText } from '../utils/toneColor';

/**
 * Uniform editorial warm-gouache textbook SVG illustrations (viewBox 400x300, strictly zero text)
 * used across all HSK 3.0 multi-image choice questions (3-image A/B/C and 5-image A–E panels).
 */
export const ExamSceneSvg: React.FC<{ sceneId: ExamSceneId }> = ({ sceneId }) => {
  const ink = '#2C241D';
  const cream = '#FAF4E8';
  const sand = '#EFE4D0';
  const wood = '#C6925A';
  const woodDark = '#8E6236';
  const teal = '#2E6F77';
  const tealLight = '#CBE0E2';
  const red = '#B53831';
  const gold = '#D89A3C';
  const green = '#4E8259';
  const sky = '#DCE8F0';
  const night = '#27384C';

  const renderScene = () => {
    switch (sceneId) {
      case 'milk_drink':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="215" width="400" height="85" fill={wood} stroke={ink} strokeWidth="2.5" />
            <path d="M160 95 L240 95 L228 228 L172 228 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <path d="M165 130 L235 130 L226 225 L174 225 Z" fill="#F2F6FA" />
            <ellipse cx="200" cy="130" rx="35" ry="7" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
            <ellipse cx="200" cy="95" rx="40" ry="8" fill="#E8F1F5" stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'cooking_dinner':
        return (
          <>
            <rect width="400" height="300" fill="#F7ECDC" />
            <rect x="0" y="215" width="400" height="85" fill="#D5C7B2" stroke={ink} strokeWidth="2.5" />
            <ellipse cx="200" cy="210" rx="88" ry="26" fill="#3C3B3A" stroke={ink} strokeWidth="3" />
            <path d="M115 205 Q200 265 285 205 Z" fill="#2A2928" stroke={ink} strokeWidth="3" />
            <path d="M285 200 L335 182" stroke={woodDark} strokeWidth="9" strokeLinecap="round" />
            <circle cx="170" cy="198" r="14" fill={green} stroke={ink} strokeWidth="2" />
            <circle cx="205" cy="202" r="13" fill={red} stroke={ink} strokeWidth="2" />
            <circle cx="236" cy="196" r="12" fill={gold} stroke={ink} strokeWidth="2" />
            <path d="M170 165 Q160 135 178 110 M205 160 Q218 128 202 98 M238 165 Q250 138 236 112" fill="none" stroke="#B7A995" strokeWidth="4" strokeLinecap="round" />
          </>
        );

      case 'two_books':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="220" width="400" height="80" fill={wood} stroke={ink} strokeWidth="2.5" />
            <rect x="105" y="170" width="190" height="44" rx="6" fill={teal} stroke={ink} strokeWidth="3" />
            <rect x="112" y="182" width="176" height="20" fill="#F7F1E3" stroke={ink} strokeWidth="2" />
            <rect x="115" y="122" width="180" height="44" rx="6" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="122" y="134" width="166" height="20" fill="#F7F1E3" stroke={ink} strokeWidth="2" />
          </>
        );

      case 'sleeping_bed':
        return (
          <>
            <rect width="400" height="300" fill={sand} />
            <rect x="35" y="30" width="110" height="100" rx="6" fill={night} stroke={woodDark} strokeWidth="4" />
            <path d="M85 52 A22 22 0 1 0 105 90 A17 17 0 1 1 85 52 Z" fill="#F5D783" />
            <rect x="55" y="175" width="290" height="75" rx="10" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <rect x="55" y="135" width="20" height="135" rx="4" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            <rect x="325" y="160" width="20" height="110" rx="4" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            <ellipse cx="108" cy="172" rx="34" ry="16" fill="#E8EEF3" stroke={ink} strokeWidth="2.5" />
            <circle cx="118" cy="166" r="18" fill="#F3CBB0" stroke={ink} strokeWidth="2.5" />
            <path d="M112 168 Q116 172 120 168 M124 168 Q128 172 132 168" fill="none" stroke={ink} strokeWidth="2" />
            <path d="M138 164 L322 168 L322 246 L138 246 Z" fill={teal} stroke={ink} strokeWidth="3" />
          </>
        );

      case 'wooden_chair':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="242" width="400" height="58" fill="#E5D5BE" />
            <rect x="148" y="62" width="104" height="18" rx="5" fill={wood} stroke={ink} strokeWidth="3" />
            <rect x="152" y="80" width="12" height="90" fill={wood} stroke={ink} strokeWidth="2.5" />
            <rect x="180" y="80" width="10" height="90" fill={wood} stroke={ink} strokeWidth="2.5" />
            <rect x="210" y="80" width="10" height="90" fill={wood} stroke={ink} strokeWidth="2.5" />
            <rect x="236" y="80" width="12" height="90" fill={wood} stroke={ink} strokeWidth="2.5" />
            <rect x="138" y="168" width="124" height="18" rx="6" fill={woodDark} stroke={ink} strokeWidth="3" />
            <rect x="150" y="186" width="13" height="72" fill={wood} stroke={ink} strokeWidth="2.5" />
            <rect x="237" y="186" width="13" height="72" fill={wood} stroke={ink} strokeWidth="2.5" />
            <line x1="163" y1="226" x2="237" y2="226" stroke={woodDark} strokeWidth="6" />
          </>
        );

      case 'library_reading':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="28" y="24" width="344" height="165" fill={sand} stroke={woodDark} strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
              <rect
                key={i}
                x={42 + i * 26}
                y={48 + (i % 3) * 8}
                width="20"
                height={68 - (i % 3) * 8}
                fill={[teal, red, gold, green][i % 4]}
                stroke={ink}
                strokeWidth="2"
              />
            ))}
            <line x1="28" y1="120" x2="372" y2="120" stroke={woodDark} strokeWidth="5" />
            <rect x="0" y="212" width="400" height="88" fill={wood} stroke={ink} strokeWidth="2.5" />
            <path d="M120 226 Q160 202 200 224 Q240 202 280 226 L272 258 Q236 240 200 256 Q164 240 128 258 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <line x1="200" y1="224" x2="200" y2="256" stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'cold_winter':
        return (
          <>
            <rect width="400" height="300" fill="#DDE9F2" />
            <path d="M0 235 Q120 212 220 232 T400 226 L400 300 L0 300 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            {[
              [65, 55], [135, 42], [275, 52], [335, 78], [95, 118], [310, 132], [52, 165],
            ].map(([x, y], idx) => (
              <g key={idx} stroke="#5B86A8" strokeWidth="2.5" strokeLinecap="round">
                <line x1={x - 9} y1={y} x2={x + 9} y2={y} />
                <line x1={x} y1={y - 9} x2={x} y2={y + 9} />
                <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
                <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
              </g>
            ))}
            {/* Bundled person shivering with scarf & knit hat */}
            <circle cx="200" cy="120" r="28" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M170 116 Q200 72 230 116 Z" fill={red} stroke={ink} strokeWidth="3" />
            <circle cx="200" cy="84" r="9" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <rect x="174" y="144" width="52" height="16" rx="7" fill={gold} stroke={ink} strokeWidth="2.5" />
            <path d="M158 160 L242 160 L254 245 L146 245 Z" fill={teal} stroke={ink} strokeWidth="3" />
            {/* Shiver lines */}
            <path d="M132 168 Q124 185 132 202 M268 168 Q276 185 268 202" fill="none" stroke="#5B86A8" strokeWidth="3" strokeLinecap="round" />
          </>
        );

      case 'five_chairs':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="226" width="400" height="74" fill={sand} stroke={ink} strokeWidth="2" />
            {[40, 108, 176, 244, 312].map((x, idx) => (
              <g key={idx}>
                <rect x={x + 6} y="108" width="40" height="52" rx="4" fill={wood} stroke={ink} strokeWidth="2.5" />
                <rect x={x} y="160" width="52" height="12" rx="4" fill={woodDark} stroke={ink} strokeWidth="2.5" />
                <rect x={x + 6} y="172" width="7" height="60" fill={wood} stroke={ink} strokeWidth="2" />
                <rect x={x + 39} y="172" width="7" height="60" fill={wood} stroke={ink} strokeWidth="2" />
              </g>
            ))}
          </>
        );

      case 'headphones_music':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <circle cx="200" cy="164" r="92" fill={tealLight} opacity="0.55" />
            <path d="M126 175 A74 74 0 0 1 274 175" fill="none" stroke={ink} strokeWidth="14" strokeLinecap="round" />
            <path d="M126 175 A74 74 0 0 1 274 175" fill="none" stroke={teal} strokeWidth="7" strokeLinecap="round" />
            <rect x="108" y="160" width="32" height="66" rx="14" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="260" y="160" width="32" height="66" rx="14" fill={red} stroke={ink} strokeWidth="3" />
            {/* Musical notes */}
            <g fill={ink}>
              <circle cx="176" cy="186" r="10" />
              <rect x="183" y="138" width="5" height="48" />
              <circle cx="218" cy="176" r="10" />
              <rect x="225" y="128" width="5" height="48" />
              <path d="M183 138 L230 128 L230 140 L183 150 Z" />
            </g>
            <circle cx="90" cy="84" r="7" fill={gold} />
            <rect x="95" y="54" width="4" height="30" fill={gold} />
            <circle cx="312" cy="88" r="7" fill={gold} />
            <rect x="317" y="58" width="4" height="30" fill={gold} />
          </>
        );

      case 'fruit_basket':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="222" width="400" height="78" fill={sand} stroke={ink} strokeWidth="2" />
            {/* Bananas */}
            <path d="M235 128 Q292 104 304 166 Q272 152 240 164 Z" fill="#F2C94C" stroke={ink} strokeWidth="3" />
            {/* Green apple */}
            <circle cx="145" cy="148" r="30" fill={green} stroke={ink} strokeWidth="3" />
            {/* Red apples */}
            <circle cx="198" cy="142" r="32" fill={red} stroke={ink} strokeWidth="3" />
            <path d="M198 110 Q208 92 222 98 Q214 114 198 110 Z" fill={green} stroke={ink} strokeWidth="2" />
            <circle cx="250" cy="154" r="28" fill="#E67E22" stroke={ink} strokeWidth="3" />
            {/* Woven basket */}
            <path d="M98 168 L302 168 L274 242 L126 242 Z" fill={wood} stroke={ink} strokeWidth="3" />
            <line x1="108" y1="192" x2="292" y2="192" stroke={woodDark} strokeWidth="3" />
            <line x1="118" y1="216" x2="282" y2="216" stroke={woodDark} strokeWidth="3" />
            <line x1="160" y1="168" x2="170" y2="242" stroke={woodDark} strokeWidth="3" />
            <line x1="200" y1="168" x2="200" y2="242" stroke={woodDark} strokeWidth="3" />
            <line x1="240" y1="168" x2="230" y2="242" stroke={woodDark} strokeWidth="3" />
          </>
        );

      case 'hospital':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="236" width="400" height="64" fill="#C9D3C0" />
            <rect x="95" y="68" width="210" height="174" rx="8" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <rect x="172" y="28" width="56" height="44" rx="6" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            {/* Red medical cross */}
            <rect x="193" y="36" width="14" height="30" fill={red} />
            <rect x="185" y="44" width="30" height="14" fill={red} />
            {/* Windows */}
            {[118, 160, 212, 254].map((x) => (
              <React.Fragment key={x}>
                <rect x={x} y="96" width="28" height="30" rx="3" fill={tealLight} stroke={ink} strokeWidth="2" />
                <rect x={x} y="142" width="28" height="30" rx="3" fill={tealLight} stroke={ink} strokeWidth="2" />
              </React.Fragment>
            ))}
            <rect x="174" y="190" width="52" height="52" fill={teal} stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'white_dog':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <ellipse cx="200" cy="248" rx="95" ry="18" fill="#E3D7C3" />
            {/* Body */}
            <ellipse cx="215" cy="196" rx="62" ry="42" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            {/* Tail */}
            <path d="M275 186 Q304 162 292 142" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
            <path d="M275 186 Q304 162 292 142" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            {/* Legs */}
            <rect x="168" y="218" width="18" height="32" rx="8" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <rect x="236" y="218" width="18" height="32" rx="8" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            {/* Collar */}
            <path d="M150 156 Q172 174 195 156" fill="none" stroke={red} strokeWidth="9" strokeLinecap="round" />
            {/* Head */}
            <circle cx="158" cy="126" r="42" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            {/* Floppy ears */}
            <ellipse cx="118" cy="130" rx="14" ry="28" fill="#EDE4D5" stroke={ink} strokeWidth="3" />
            <ellipse cx="198" cy="128" rx="14" ry="26" fill="#EDE4D5" stroke={ink} strokeWidth="3" />
            <circle cx="144" cy="120" r="5" fill={ink} />
            <circle cx="172" cy="120" r="5" fill={ink} />
            <ellipse cx="158" cy="134" rx="8" ry="6" fill={ink} />
            <path d="M148 144 Q158 154 168 144" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          </>
        );

      case 'black_cat':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="115" y="198" width="170" height="18" rx="5" fill={wood} stroke={ink} strokeWidth="3" />
            <rect x="132" y="216" width="14" height="58" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            <rect x="254" y="216" width="14" height="58" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            {/* Black cat sitting on chair */}
            <ellipse cx="200" cy="166" rx="40" ry="36" fill="#232428" stroke={ink} strokeWidth="3" />
            <path d="M238 184 Q282 176 276 132" fill="none" stroke="#232428" strokeWidth="10" strokeLinecap="round" />
            <circle cx="200" cy="112" r="32" fill="#232428" stroke={ink} strokeWidth="3" />
            <polygon points="172,94 176,62 196,84" fill="#232428" stroke={ink} strokeWidth="2.5" />
            <polygon points="228,94 224,62 204,84" fill="#232428" stroke={ink} strokeWidth="2.5" />
            <circle cx="188" cy="110" r="5.5" fill="#F2C94C" />
            <circle cx="212" cy="110" r="5.5" fill="#F2C94C" />
            <circle cx="188" cy="110" r="2.2" fill={ink} />
            <circle cx="212" cy="110" r="2.2" fill={ink} />
            <path d="M164 120 L182 118 M164 126 L182 124 M218 118 L236 120 M218 124 L236 126" stroke="#CFC7BA" strokeWidth="2" />
          </>
        );

      case 'clothes_shop':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="242" width="400" height="58" fill={sand} />
            {/* Clothing rack */}
            <line x1="65" y1="88" x2="335" y2="88" stroke={ink} strokeWidth="6" strokeLinecap="round" />
            <line x1="78" y1="88" x2="78" y2="255" stroke={ink} strokeWidth="6" />
            <line x1="322" y1="88" x2="322" y2="255" stroke={ink} strokeWidth="6" />
            {/* 3 hanging shirts */}
            {[
              { x: 112, c: red },
              { x: 196, c: teal },
              { x: 276, c: gold },
            ].map(({ x, c }, idx) => (
              <g key={idx}>
                <path d={`M${x} 88 L${x} 102 M${x - 24} 116 L${x} 100 L${x + 24} 116`} fill="none" stroke={ink} strokeWidth="3" />
                <path
                  d={`M${x - 36} 122 L${x - 18} 112 L${x + 18} 112 L${x + 36} 122 L${x + 28} 146 L${x + 22} 142 L${x + 22} 214 L${x - 22} 214 L${x - 22} 142 L${x - 28} 146 Z`}
                  fill={c}
                  stroke={ink}
                  strokeWidth="2.5"
                />
              </g>
            ))}
          </>
        );

      case 'polite_bow':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <circle cx="200" cy="150" r="106" fill={sand} />
            {/* Two smiling figures shaking hands / greeting warmly */}
            <circle cx="145" cy="112" r="24" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M112 198 Q145 144 178 198 L178 242 L112 242 Z" fill={teal} stroke={ink} strokeWidth="3" />
            <circle cx="255" cy="112" r="24" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M222 198 Q255 144 288 198 L288 242 L222 242 Z" fill={red} stroke={ink} strokeWidth="3" />
            {/* Warm handshake / heart sparkle above */}
            <path d="M174 182 L226 182" stroke="#F4CEB4" strokeWidth="14" strokeLinecap="round" />
            <path d="M174 182 L226 182" stroke={ink} strokeWidth="3" strokeLinecap="round" />
            <path d="M200 72 C200 62 184 56 184 70 C184 82 200 92 200 92 C200 92 216 82 216 70 C216 56 200 62 200 72 Z" fill={gold} stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'locked_door':
        return (
          <>
            <rect width="400" height="300" fill={sand} />
            <rect x="122" y="34" width="156" height="236" rx="6" fill={wood} stroke={ink} strokeWidth="4" />
            <rect x="142" y="56" width="116" height="82" rx="4" fill={woodDark} opacity="0.35" stroke={ink} strokeWidth="2" />
            <rect x="142" y="156" width="116" height="86" rx="4" fill={woodDark} opacity="0.35" stroke={ink} strokeWidth="2" />
            <circle cx="256" cy="156" r="8" fill={gold} stroke={ink} strokeWidth="2.5" />
            {/* Big prominent padlock */}
            <path d="M178 148 L178 126 A22 22 0 0 1 222 126 L222 148" fill="none" stroke={ink} strokeWidth="8" />
            <rect x="166" y="146" width="68" height="58" rx="10" fill={red} stroke={ink} strokeWidth="3.5" />
            <circle cx="200" cy="171" r="7" fill="#FFF" />
            <rect x="197" y="174" width="6" height="16" rx="2" fill="#FFF" />
          </>
        );

      case 'cinema_screen':
        return (
          <>
            <rect width="400" height="300" fill="#232B35" />
            <rect x="52" y="30" width="296" height="152" rx="8" fill="#FAF4E8" stroke={gold} strokeWidth="4" />
            {/* Film clapper/play motif on screen */}
            <polygon points="184,78 184,134 234,106" fill={red} stroke={ink} strokeWidth="3" />
            {/* Cinema seats */}
            {[62, 118, 174, 230, 286].map((x) => (
              <g key={x}>
                <rect x={x} y="210" width="46" height="44" rx="10" fill={red} stroke={ink} strokeWidth="2.5" />
                <rect x={x - 4} y="238" width="54" height="18" rx="6" fill="#8C2320" stroke={ink} strokeWidth="2.5" />
              </g>
            ))}
          </>
        );

      case 'father_daughter':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="238" width="400" height="62" fill="#CFE0C8" />
            {/* Father */}
            <circle cx="162" cy="86" r="26" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M138 78 Q162 50 186 78 Z" fill={ink} />
            <rect x="132" y="114" width="60" height="78" rx="14" fill={teal} stroke={ink} strokeWidth="3" />
            <rect x="142" y="192" width="16" height="56" rx="6" fill="#3B4958" stroke={ink} strokeWidth="2.5" />
            <rect x="166" y="192" width="16" height="56" rx="6" fill="#3B4958" stroke={ink} strokeWidth="2.5" />
            {/* Young daughter holding hand */}
            <circle cx="246" cy="144" r="20" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <circle cx="222" cy="142" r="9" fill={ink} />
            <circle cx="270" cy="142" r="9" fill={ink} />
            <path d="M226 168 L266 168 L276 226 L216 226 Z" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="232" y="226" width="10" height="24" rx="4" fill="#F4CEB4" stroke={ink} strokeWidth="2" />
            <rect x="250" y="226" width="10" height="24" rx="4" fill="#F4CEB4" stroke={ink} strokeWidth="2" />
            {/* Holding hands */}
            <path d="M192 152 L226 174" stroke="#F4CEB4" strokeWidth="10" strokeLinecap="round" />
            <path d="M192 152 L226 174" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          </>
        );

      case 'bicycle':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="228" width="400" height="72" fill="#D5C8B2" />
            <circle cx="122" cy="204" r="46" fill="none" stroke={ink} strokeWidth="7" />
            <circle cx="278" cy="204" r="46" fill="none" stroke={ink} strokeWidth="7" />
            <circle cx="122" cy="204" r="7" fill={red} />
            <circle cx="278" cy="204" r="7" fill={red} />
            {/* Frame */}
            <path d="M122 204 L186 204 L244 134 L162 134 Z M186 204 L162 114 M278 204 L244 114 L268 106" fill="none" stroke={teal} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
            <line x1="146" y1="112" x2="178" y2="112" stroke={ink} strokeWidth="8" strokeLinecap="round" />
          </>
        );

      case 'breakfast_table':
        return (
          <>
            <rect width="400" height="300" fill="#FDF3DF" />
            {/* Sunrise window */}
            <rect x="28" y="24" width="120" height="106" rx="6" fill="#FCE2A6" stroke={woodDark} strokeWidth="4" />
            <circle cx="88" cy="96" r="24" fill="#F2994A" />
            {/* Table */}
            <rect x="0" y="186" width="400" height="114" fill={wood} stroke={ink} strokeWidth="3" />
            {/* Plate with fried egg & toast */}
            <ellipse cx="170" cy="236" rx="76" ry="34" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <ellipse cx="148" cy="234" rx="30" ry="20" fill="#FFFDF7" stroke={ink} strokeWidth="2" />
            <circle cx="150" cy="234" r="11" fill={gold} />
            <rect x="180" y="218" width="42" height="32" rx="6" fill="#E3B16F" stroke={ink} strokeWidth="2.5" />
            {/* Glass of milk */}
            <path d="M276 168 L322 168 L314 242 L284 242 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <ellipse cx="299" cy="186" rx="20" ry="5" fill="#EEF4F8" stroke={ink} strokeWidth="2" />
          </>
        );

      case 'hot_sun':
        return (
          <>
            <rect width="400" height="300" fill="#FFF3D1" />
            <circle cx="200" cy="130" r="56" fill="#F2994A" stroke={ink} strokeWidth="3" />
            <circle cx="200" cy="130" r="42" fill="#F7C948" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={200 + Math.cos(rad) * 68}
                  y1={130 + Math.sin(rad) * 68}
                  x2={200 + Math.cos(rad) * 92}
                  y2={130 + Math.sin(rad) * 92}
                  stroke="#E67E22"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              );
            })}
            {/* Thermometer rising red */}
            <rect x="322" y="88" width="24" height="128" rx="12" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <circle cx="334" cy="216" r="20" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="329" y="106" width="10" height="106" fill={red} />
          </>
        );

      case 'clock_608':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <circle cx="200" cy="150" r="108" fill={woodDark} stroke={ink} strokeWidth="4" />
            <circle cx="200" cy="150" r="94" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            {Array.from({ length: 12 }).map((_, i) => {
              const rad = ((i * 30 - 90) * Math.PI) / 180;
              return (
                <line
                  key={i}
                  x1={200 + Math.cos(rad) * 76}
                  y1={150 + Math.sin(rad) * 76}
                  x2={200 + Math.cos(rad) * 88}
                  y2={150 + Math.sin(rad) * 88}
                  stroke={ink}
                  strokeWidth={i % 3 === 0 ? 5 : 2.5}
                />
              );
            })}
            {/* 6:08 — hour hand straight down (~6), minute hand at 8 minutes (48 deg from 12) */}
            <line x1="200" y1="150" x2="196" y2="206" stroke={ink} strokeWidth="7" strokeLinecap="round" />
            <line x1="200" y1="150" x2="255" y2="99" stroke={red} strokeWidth="5" strokeLinecap="round" />
            <circle cx="200" cy="150" r="7" fill={ink} />
          </>
        );

      case 'doctor_patient':
        return (
          <>
            <rect width="400" height="300" fill="#EDF4F4" />
            <rect x="30" y="34" width="44" height="44" rx="8" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <rect x="48" y="42" width="8" height="28" fill={red} />
            <rect x="38" y="52" width="28" height="8" fill={red} />
            {/* Doctor in white coat + stethoscope */}
            <circle cx="148" cy="108" r="26" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M108 142 L188 142 L198 258 L98 258 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <path d="M132 142 Q148 188 164 142" fill="none" stroke={teal} strokeWidth="5" />
            <circle cx="164" cy="176" r="7" fill={teal} stroke={ink} strokeWidth="2" />
            {/* Seated patient */}
            <circle cx="272" cy="126" r="24" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M238 158 L306 158 L314 258 L230 258 Z" fill={gold} stroke={ink} strokeWidth="3" />
          </>
        );

      case 'train_station':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="226" width="400" height="74" fill="#CFC8BC" stroke={ink} strokeWidth="2.5" />
            {/* High-speed train */}
            <path d="M40 120 L292 120 Q348 120 364 180 L364 218 L40 218 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
            <rect x="40" y="182" width="320" height="16" fill={teal} />
            <rect x="74" y="140" width="48" height="30" rx="5" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            <rect x="142" y="140" width="48" height="30" rx="5" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            <rect x="210" y="140" width="48" height="30" rx="5" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            <path d="M280 140 L332 140 L346 170 L280 170 Z" fill="#3B4958" stroke={ink} strokeWidth="2.5" />
            <circle cx="110" cy="224" r="14" fill={ink} />
            <circle cx="290" cy="224" r="14" fill={ink} />
          </>
        );

      case 'birthday_cake':
        return (
          <>
            <rect width="400" height="300" fill="#FDF2E9" />
            <rect x="0" y="232" width="400" height="68" fill={sand} />
            <ellipse cx="200" cy="240" rx="112" ry="18" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <rect x="116" y="144" width="168" height="92" rx="14" fill="#F9D5A7" stroke={ink} strokeWidth="3" />
            <path d="M116 168 Q138 188 160 168 Q182 188 204 168 Q226 188 248 168 Q270 188 284 168 L284 144 L116 144 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            {/* 3 candles */}
            {[155, 200, 245].map((x) => (
              <g key={x}>
                <rect x={x - 6} y="96" width="12" height="48" rx="3" fill={red} stroke={ink} strokeWidth="2.5" />
                <path d={`M${x} 66 Q${x + 12} 84 ${x} 96 Q${x - 12} 84 ${x} 66 Z`} fill="#F2C94C" stroke="#D97706" strokeWidth="2" />
              </g>
            ))}
          </>
        );

      case 'smartphone':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="136" y="34" width="128" height="232" rx="22" fill="#23272D" stroke={ink} strokeWidth="4" />
            <rect x="148" y="54" width="104" height="186" rx="10" fill={tealLight} stroke={ink} strokeWidth="2" />
            <rect x="182" y="42" width="36" height="5" rx="2.5" fill="#5A636E" />
            <circle cx="200" cy="252" r="7" fill="#5A636E" />
            {/* App tiles */}
            {[
              [162, 74, red], [198, 74, gold], [162, 114, green], [198, 114, teal],
            ].map(([x, y, c], idx) => (
              <rect key={idx} x={x as number} y={y as number} width="32" height="32" rx="8" fill={c as string} stroke={ink} strokeWidth="2" />
            ))}
          </>
        );

      case 'black_car':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="218" width="400" height="82" fill="#C9C3B8" />
            <path d="M62 192 L82 148 L128 114 L264 114 L308 152 L338 164 L344 206 L58 206 Z" fill="#23262B" stroke={ink} strokeWidth="3.5" />
            <path d="M134 126 L194 126 L194 156 L102 156 Z" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            <path d="M206 126 L258 126 L290 156 L206 156 Z" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            <circle cx="118" cy="212" r="28" fill="#1A1C1F" stroke={ink} strokeWidth="3" />
            <circle cx="118" cy="212" r="12" fill="#D5D8DC" />
            <circle cx="284" cy="212" r="28" fill="#1A1C1F" stroke={ink} strokeWidth="3" />
            <circle cx="284" cy="212" r="12" fill="#D5D8DC" />
          </>
        );

      case 'soccer_play':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="180" width="400" height="120" fill="#639A67" stroke={ink} strokeWidth="2.5" />
            {/* Goal post */}
            <path d="M250 184 L250 96 L362 96 L362 184" fill="none" stroke="#FFFFFF" strokeWidth="7" />
            {/* Soccer ball */}
            <circle cx="164" cy="214" r="34" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
            <polygon points="164,196 178,206 173,222 155,222 150,206" fill={ink} />
            <path d="M164 196 L164 180 M178 206 L195 200 M150 206 L133 200 M173 222 L184 240 M155 222 L144 240" stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'airplane':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <ellipse cx="95" cy="228" rx="58" ry="22" fill="#FFFFFF" opacity="0.9" />
            <ellipse cx="312" cy="84" rx="54" ry="20" fill="#FFFFFF" opacity="0.9" />
            {/* Plane body */}
            <path d="M68 170 L300 120 Q342 114 334 134 L104 196 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
            <path d="M174 146 L232 82 L252 84 L218 142 Z" fill={teal} stroke={ink} strokeWidth="3" />
            <path d="M172 178 L236 226 L256 220 L214 166 Z" fill={teal} stroke={ink} strokeWidth="3" />
            <path d="M74 170 L58 134 L82 130 L108 164 Z" fill={red} stroke={ink} strokeWidth="3" />
          </>
        );

      case 'rice_veggies':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Rice bowl */}
            <path d="M72 184 Q134 128 196 184 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <path d="M64 182 L204 182 Q194 246 134 246 Q74 246 64 182 Z" fill={teal} stroke={ink} strokeWidth="3" />
            {/* Plate of green veggies */}
            <ellipse cx="290" cy="212" rx="76" ry="30" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <ellipse cx="272" cy="204" rx="22" ry="13" fill={green} stroke={ink} strokeWidth="2" />
            <ellipse cx="308" cy="208" rx="24" ry="13" fill="#3B6E47" stroke={ink} strokeWidth="2" />
            <ellipse cx="290" cy="196" rx="20" ry="12" fill="#639A67" stroke={ink} strokeWidth="2" />
            {/* Chopsticks */}
            <line x1="150" y1="126" x2="262" y2="102" stroke={woodDark} strokeWidth="5" strokeLinecap="round" />
            <line x1="154" y1="138" x2="266" y2="118" stroke={woodDark} strokeWidth="5" strokeLinecap="round" />
          </>
        );

      case 'supermarket':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="236" width="400" height="64" fill={sand} />
            {/* Shopping cart filled with groceries */}
            <path d="M76 94 L112 94 L142 198 L296 198 L318 118 L120 118" fill="none" stroke={ink} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
            <line x1="168" y1="118" x2="178" y2="198" stroke={ink} strokeWidth="3" />
            <line x1="216" y1="118" x2="216" y2="198" stroke={ink} strokeWidth="3" />
            <line x1="264" y1="118" x2="254" y2="198" stroke={ink} strokeWidth="3" />
            <line x1="132" y1="158" x2="306" y2="158" stroke={ink} strokeWidth="3" />
            <circle cx="164" cy="226" r="16" fill={ink} />
            <circle cx="274" cy="226" r="16" fill={ink} />
            {/* Groceries peeking out */}
            <rect x="148" y="76" width="38" height="42" rx="4" fill={red} stroke={ink} strokeWidth="2.5" />
            <circle cx="218" cy="96" r="22" fill={green} stroke={ink} strokeWidth="2.5" />
            <rect x="248" y="72" width="32" height="46" rx="4" fill={gold} stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'waitress_tray':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <circle cx="164" cy="98" r="26" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M126 132 L202 132 L214 256 L114 256 Z" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="132" y="170" width="64" height="86" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            {/* Tray with cloche & teapot */}
            <rect x="208" y="160" width="136" height="12" rx="5" fill={woodDark} stroke={ink} strokeWidth="3" />
            <path d="M226 160 A44 44 0 0 1 314 160 Z" fill="#D5D8DC" stroke={ink} strokeWidth="3" />
            <circle cx="270" cy="112" r="7" fill={gold} stroke={ink} strokeWidth="2" />
          </>
        );

      case 'park_walk':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <path d="M0 198 Q200 172 400 198 L400 300 L0 300 Z" fill="#82B078" stroke={ink} strokeWidth="2.5" />
            <path d="M150 300 Q192 240 218 190 L248 190 Q242 240 264 300 Z" fill="#E8DAC2" />
            {/* Trees */}
            <rect x="74" y="138" width="18" height="68" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            <circle cx="83" cy="110" r="42" fill={green} stroke={ink} strokeWidth="3" />
            <rect x="308" y="132" width="18" height="72" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            <circle cx="317" cy="102" r="44" fill="#3B6E47" stroke={ink} strokeWidth="3" />
            {/* Bench */}
            <rect x="148" y="176" width="84" height="14" rx="3" fill={wood} stroke={ink} strokeWidth="2.5" />
            <line x1="160" y1="190" x2="160" y2="212" stroke={ink} strokeWidth="4" />
            <line x1="220" y1="190" x2="220" y2="212" stroke={ink} strokeWidth="4" />
          </>
        );

      case 'taxi_station':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="216" width="400" height="84" fill="#C9C3B8" />
            {/* Yellow/Gold Taxi */}
            <rect x="172" y="92" width="56" height="22" rx="5" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <path d="M62 192 L84 148 L126 114 L264 114 L308 152 L338 164 L344 206 L58 206 Z" fill="#F2C94C" stroke={ink} strokeWidth="3.5" />
            <rect x="70" y="172" width="268" height="12" fill={teal} />
            <path d="M134 126 L194 126 L194 156 L104 156 Z" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            <path d="M206 126 L258 126 L290 156 L206 156 Z" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            <circle cx="118" cy="212" r="28" fill="#1A1C1F" stroke={ink} strokeWidth="3" />
            <circle cx="284" cy="212" r="28" fill="#1A1C1F" stroke={ink} strokeWidth="3" />
          </>
        );

      case 'keys_chair':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="232" width="400" height="68" fill={sand} />
            {/* Chair on left */}
            <rect x="78" y="88" width="84" height="72" rx="6" fill={wood} stroke={ink} strokeWidth="3" />
            <rect x="70" y="160" width="100" height="16" rx="5" fill={woodDark} stroke={ink} strokeWidth="3" />
            <rect x="82" y="176" width="12" height="66" fill={wood} stroke={ink} strokeWidth="2.5" />
            <rect x="146" y="176" width="12" height="66" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Prominent golden keys right next to chair */}
            <circle cx="256" cy="212" r="24" fill="none" stroke={gold} strokeWidth="8" />
            <circle cx="256" cy="212" r="24" fill="none" stroke={ink} strokeWidth="2" />
            <rect x="278" y="206" width="66" height="12" rx="4" fill={gold} stroke={ink} strokeWidth="2.5" />
            <rect x="314" y="218" width="9" height="14" fill={gold} stroke={ink} strokeWidth="2" />
            <rect x="330" y="218" width="9" height="18" fill={gold} stroke={ink} strokeWidth="2" />
          </>
        );

      case 'airport_gate':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="196" width="400" height="104" fill="#E6DFD2" stroke={ink} strokeWidth="2.5" />
            {/* Terminal glass window + plane outside */}
            <line x1="133" y1="0" x2="133" y2="196" stroke="#8C99A6" strokeWidth="4" />
            <line x1="266" y1="0" x2="266" y2="196" stroke="#8C99A6" strokeWidth="4" />
            <path d="M180 120 L330 96 Q356 94 348 110 L204 136 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <path d="M238 110 L272 74 L288 76 L266 106 Z" fill={teal} stroke={ink} strokeWidth="2.5" />
            {/* Suitcase */}
            <rect x="82" y="158" width="62" height="90" rx="10" fill={red} stroke={ink} strokeWidth="3" />
            <path d="M98 158 L98 134 L128 134 L128 158" fill="none" stroke={ink} strokeWidth="4" />
            <circle cx="96" cy="254" r="7" fill={ink} />
            <circle cx="130" cy="254" r="7" fill={ink} />
          </>
        );

      case 'sick_bed':
        return (
          <>
            <rect width="400" height="300" fill={sand} />
            <rect x="46" y="164" width="248" height="84" rx="10" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <ellipse cx="96" cy="162" rx="30" ry="15" fill="#E8EEF3" stroke={ink} strokeWidth="2.5" />
            <circle cx="106" cy="154" r="20" fill="#F4CEB4" stroke={ink} strokeWidth="2.5" />
            {/* Cool compress on forehead */}
            <rect x="92" y="136" width="28" height="10" rx="3" fill={tealLight} stroke={ink} strokeWidth="2" />
            <path d="M126 158 L294 162 L294 248 L126 248 Z" fill="#82A7B8" stroke={ink} strokeWidth="3" />
            {/* Hot water cup & medicine bottle on nightstand */}
            <rect x="308" y="176" width="64" height="72" rx="6" fill={wood} stroke={ink} strokeWidth="3" />
            <rect x="322" y="142" width="28" height="34" rx="4" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <path d="M332 134 Q338 122 332 110 M342 134 Q348 122 342 110" fill="none" stroke="#9C8E7B" strokeWidth="2.5" />
          </>
        );

      case 'shanghai_travel':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="226" width="400" height="74" fill="#5D8AA8" />
            {/* Oriental Pearl Tower silhouette */}
            <line x1="250" y1="26" x2="250" y2="226" stroke={ink} strokeWidth="5" />
            <circle cx="250" cy="86" r="16" fill={red} stroke={ink} strokeWidth="3" />
            <circle cx="250" cy="156" r="26" fill={red} stroke={ink} strokeWidth="3" />
            <line x1="216" y1="226" x2="236" y2="176" stroke={ink} strokeWidth="5" />
            <line x1="284" y1="226" x2="264" y2="176" stroke={ink} strokeWidth="5" />
            {/* Travel suitcase */}
            <rect x="76" y="142" width="76" height="104" rx="10" fill={gold} stroke={ink} strokeWidth="3" />
            <path d="M98 142 L98 118 L130 118 L130 142" fill="none" stroke={ink} strokeWidth="4" />
            <rect x="92" y="168" width="44" height="18" rx="4" fill={teal} stroke={ink} strokeWidth="2" />
          </>
        );

      case 'morning_jog':
        return (
          <>
            <rect width="400" height="300" fill="#FCE9C5" />
            <circle cx="318" cy="72" r="34" fill="#F2994A" />
            <rect x="0" y="224" width="400" height="76" fill="#9BB58C" stroke={ink} strokeWidth="2.5" />
            {/* Runner silhouette */}
            <circle cx="192" cy="96" r="20" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M188 118 L174 172 L214 196 L204 236 M174 172 L138 208 L118 200 M184 134 L224 148 M184 134 L144 150" fill="none" stroke={teal} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            {/* 6:00 clock badge in corner */}
            <circle cx="76" cy="74" r="34" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <line x1="76" y1="74" x2="76" y2="50" stroke={red} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="76" y1="74" x2="76" y2="96" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
          </>
        );

      case 'subway_home':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="226" width="400" height="74" fill="#CFC8BC" />
            {/* House on left */}
            <polygon points="48,148 116,90 184,148" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="64" y="148" width="104" height="84" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <rect x="102" y="182" width="28" height="50" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Subway entrance right next to house */}
            <rect x="228" y="116" width="128" height="116" rx="14" fill={teal} stroke={ink} strokeWidth="3.5" />
            <rect x="246" y="138" width="92" height="54" rx="8" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            <circle cx="264" cy="212" r="9" fill="#F2C94C" />
            <circle cx="320" cy="212" r="9" fill="#F2C94C" />
          </>
        );

      case 'chopsticks_bowl':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Two bowls */}
            <path d="M58 186 L168 186 Q158 242 113 242 Q68 242 58 186 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <path d="M232 186 L342 186 Q332 242 287 242 Q242 242 232 186 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            {/* Two pairs of chopsticks */}
            <line x1="70" y1="92" x2="156" y2="162" stroke={red} strokeWidth="6" strokeLinecap="round" />
            <line x1="90" y1="82" x2="174" y2="152" stroke={red} strokeWidth="6" strokeLinecap="round" />
            <line x1="244" y1="92" x2="330" y2="162" stroke={red} strokeWidth="6" strokeLinecap="round" />
            <line x1="264" y1="82" x2="348" y2="152" stroke={red} strokeWidth="6" strokeLinecap="round" />
          </>
        );

      case 'restaurant_table':
        return (
          <>
            <rect width="400" height="300" fill="#F6E9D7" />
            {/* Hanging red lantern */}
            <line x1="200" y1="0" x2="200" y2="38" stroke={ink} strokeWidth="3" />
            <ellipse cx="200" cy="70" rx="34" ry="26" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="184" y="40" width="32" height="8" fill={gold} stroke={ink} strokeWidth="2" />
            <rect x="184" y="92" width="32" height="8" fill={gold} stroke={ink} strokeWidth="2" />
            {/* Dining table with dishes */}
            <rect x="52" y="180" width="296" height="24" rx="6" fill={woodDark} stroke={ink} strokeWidth="3" />
            <rect x="86" y="204" width="18" height="72" fill={wood} stroke={ink} strokeWidth="2.5" />
            <rect x="296" y="204" width="18" height="72" fill={wood} stroke={ink} strokeWidth="2.5" />
            <ellipse cx="144" cy="174" rx="36" ry="12" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <ellipse cx="252" cy="174" rx="36" ry="12" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'coffee_two_books':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* 2 books left */}
            <rect x="46" y="176" width="156" height="38" rx="5" fill={teal} stroke={ink} strokeWidth="3" />
            <rect x="56" y="136" width="144" height="38" rx="5" fill={red} stroke={ink} strokeWidth="3" />
            {/* Hot coffee cup right */}
            <path d="M244 152 L322 152 L312 220 L254 220 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <path d="M320 166 Q344 166 344 186 Q344 206 315 206" fill="none" stroke={ink} strokeWidth="5" />
            <ellipse cx="283" cy="152" rx="39" ry="9" fill="#6F4E37" stroke={ink} strokeWidth="2.5" />
            <path d="M268 128 Q260 106 274 90 M292 126 Q302 104 288 86" fill="none" stroke="#A69884" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );

      case 'tired_clock12':
        return (
          <>
            <rect width="400" height="300" fill={night} />
            {/* Midnight clock 12:00 */}
            <circle cx="286" cy="94" r="46" fill="#FFFFFF" stroke={gold} strokeWidth="4" />
            <line x1="286" y1="94" x2="286" y2="58" stroke={ink} strokeWidth="5" strokeLinecap="round" />
            <line x1="286" y1="94" x2="286" y2="66" stroke={red} strokeWidth="3" strokeLinecap="round" />
            {/* Person yawning / head on desk */}
            <rect x="30" y="218" width="340" height="82" fill={wood} stroke={ink} strokeWidth="3" />
            <circle cx="146" cy="186" r="34" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M130 184 L142 184 M154 184 L166 184" stroke={ink} strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="148" cy="202" rx="8" ry="6" fill={red} />
          </>
        );

      case 'bank_left':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            {/* Left-turn arrow */}
            <path d="M312 240 L312 132 L218 132" fill="none" stroke={teal} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
            <polygon points="224,104 176,132 224,160" fill={teal} />
            {/* Bank classical building on the left */}
            <polygon points="36,118 112,68 188,118" fill={gold} stroke={ink} strokeWidth="3" />
            <rect x="46" y="118" width="132" height="118" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            {[62, 92, 122, 152].map((x) => (
              <rect key={x} x={x} y="130" width="12" height="90" fill={sand} stroke={ink} strokeWidth="2" />
            ))}
            <rect x="36" y="226" width="152" height="16" fill={woodDark} stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'classroom_exam':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            {/* Green chalkboard */}
            <rect x="64" y="28" width="272" height="118" rx="6" fill="#2F5E4E" stroke={woodDark} strokeWidth="6" />
            {/* Two desks with exam papers */}
            <rect x="52" y="196" width="128" height="62" rx="6" fill={wood} stroke={ink} strokeWidth="3" />
            <rect x="86" y="182" width="58" height="38" rx="3" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
            <rect x="220" y="196" width="128" height="62" rx="6" fill={wood} stroke={ink} strokeWidth="3" />
            <rect x="254" y="182" width="58" height="38" rx="3" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
          </>
        );

      case 'wide_road':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="148" width="400" height="152" fill="#7CA872" />
            <polygon points="154,148 246,148 378,300 22,300" fill="#525860" stroke={ink} strokeWidth="3" />
            <line x1="200" y1="158" x2="200" y2="294" stroke="#F2C94C" strokeWidth="6" strokeDasharray="16 14" />
            <circle cx="88" cy="112" r="32" fill={green} stroke={ink} strokeWidth="2.5" />
            <circle cx="316" cy="112" r="32" fill={green} stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'sunglasses_sun':
        return (
          <>
            <rect width="400" height="300" fill="#FFF3D1" />
            <circle cx="316" cy="72" r="36" fill="#F2994A" />
            {/* Large sunglasses */}
            <rect x="68" y="128" width="114" height="72" rx="20" fill="#22272E" stroke={ink} strokeWidth="5" />
            <rect x="218" y="128" width="114" height="72" rx="20" fill="#22272E" stroke={ink} strokeWidth="5" />
            <path d="M182 152 Q200 138 218 152" fill="none" stroke={ink} strokeWidth="7" />
            <line x1="90" y1="146" x2="122" y2="178" stroke="#FFFFFF" strokeWidth="5" opacity="0.35" strokeLinecap="round" />
            <line x1="240" y1="146" x2="272" y2="178" stroke="#FFFFFF" strokeWidth="5" opacity="0.35" strokeLinecap="round" />
          </>
        );

      case 'cruise_ship':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="210" width="400" height="90" fill="#4A89A8" />
            <path d="M56 172 L344 172 L316 226 L84 226 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
            <rect x="108" y="124" width="184" height="48" rx="6" fill={tealLight} stroke={ink} strokeWidth="3" />
            <rect x="166" y="76" width="32" height="48" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="214" y="88" width="28" height="36" fill={red} stroke={ink} strokeWidth="3" />
            <circle cx="144" cy="148" r="9" fill={ink} />
            <circle cx="188" cy="148" r="9" fill={ink} />
            <circle cx="232" cy="148" r="9" fill={ink} />
          </>
        );

      case 'family_photo':
        return (
          <>
            <rect width="400" height="300" fill={sand} />
            <rect x="78" y="42" width="244" height="206" rx="8" fill={woodDark} stroke={ink} strokeWidth="4" />
            <rect x="96" y="60" width="208" height="170" fill="#FFFDF8" stroke={ink} strokeWidth="2.5" />
            {/* 4 smiling family members inside frame */}
            {[
              { x: 136, y: 128, r: 18, c: teal },
              { x: 182, y: 122, r: 20, c: red },
              { x: 228, y: 130, r: 17, c: gold },
              { x: 266, y: 152, r: 14, c: green },
            ].map(({ x, y, r, c }, idx) => (
              <g key={idx}>
                <circle cx={x} cy={y} r={r} fill="#F4CEB4" stroke={ink} strokeWidth="2.5" />
                <path d={`M${x - r - 4} 230 Q${x} ${y + r + 8} ${x + r + 4} 230 Z`} fill={c} stroke={ink} strokeWidth="2.5" />
              </g>
            ))}
          </>
        );

      case 'painting_easel':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <line x1="200" y1="36" x2="124" y2="270" stroke={woodDark} strokeWidth="9" strokeLinecap="round" />
            <line x1="200" y1="36" x2="276" y2="270" stroke={woodDark} strokeWidth="9" strokeLinecap="round" />
            <rect x="116" y="64" width="168" height="136" rx="4" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
            {/* Landscape painting on canvas */}
            <path d="M120 196 L170 128 L212 164 L248 118 L280 196 Z" fill={green} />
            <circle cx="246" cy="96" r="14" fill={gold} />
            {/* Palette */}
            <ellipse cx="326" cy="224" rx="40" ry="26" fill={wood} stroke={ink} strokeWidth="3" />
            <circle cx="312" cy="216" r="6" fill={red} />
            <circle cx="332" cy="212" r="6" fill={teal} />
            <circle cx="344" cy="226" r="6" fill={gold} />
          </>
        );

      case 'swimming_pool':
        return (
          <>
            <rect width="400" height="300" fill="#B8DFF0" />
            <line x1="0" y1="90" x2="400" y2="90" stroke={red} strokeWidth="6" strokeDasharray="18 14" />
            <line x1="0" y1="215" x2="400" y2="215" stroke={red} strokeWidth="6" strokeDasharray="18 14" />
            {/* Swimmer */}
            <circle cx="242" cy="146" r="22" fill={gold} stroke={ink} strokeWidth="3" />
            <path d="M104 162 Q168 134 220 156" fill="none" stroke="#F4CEB4" strokeWidth="14" strokeLinecap="round" />
            <path d="M62 184 Q112 168 162 184 T262 184 T362 184" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          </>
        );

      case 'map_directions':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            {/* Folded paper map */}
            <polygon points="56,64 152,44 248,64 344,44 344,236 248,256 152,236 56,256" fill="#FAF6EB" stroke={ink} strokeWidth="3.5" />
            <line x1="152" y1="44" x2="152" y2="236" stroke="#D5C8B2" strokeWidth="2.5" />
            <line x1="248" y1="64" x2="248" y2="256" stroke="#D5C8B2" strokeWidth="2.5" />
            <path d="M88 206 Q160 170 202 146 T304 108" fill="none" stroke={teal} strokeWidth="6" strokeDasharray="10 8" />
            {/* Red map pin */}
            <path d="M248 92 C230 92 220 108 220 122 C220 144 248 168 248 168 C248 168 276 144 276 122 C276 108 266 92 248 92 Z" fill={red} stroke={ink} strokeWidth="3" />
            <circle cx="248" cy="122" r="10" fill="#FFFFFF" />
          </>
        );

      case 'classroom_light':
        return (
          <>
            <rect width="400" height="300" fill="#2A3442" />
            <polygon points="200,96 76,280 324,280" fill="#FBE8A6" opacity="0.28" />
            <line x1="200" y1="0" x2="200" y2="72" stroke="#D5D8DC" strokeWidth="4" />
            <path d="M164 96 Q200 58 236 96 Z" fill={gold} stroke={ink} strokeWidth="3" />
            <circle cx="200" cy="102" r="14" fill="#FFF7CC" stroke={gold} strokeWidth="3" />
            {/* Empty desk below lit lamp */}
            <rect x="128" y="216" width="144" height="18" rx="4" fill={wood} stroke={ink} strokeWidth="3" />
            <rect x="142" y="234" width="12" height="46" fill={woodDark} />
            <rect x="246" y="234" width="12" height="46" fill={woodDark} />
          </>
        );

      case 'beach_sea':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <circle cx="310" cy="70" r="32" fill="#F7C948" />
            <rect x="0" y="156" width="400" height="68" fill="#4A89A8" />
            <path d="M0 218 Q180 198 400 226 L400 300 L0 300 Z" fill="#EBD09B" stroke={ink} strokeWidth="2.5" />
            {/* Beach umbrella */}
            <line x1="146" y1="138" x2="146" y2="256" stroke={woodDark} strokeWidth="6" />
            <path d="M74 152 Q146 86 218 152 Z" fill={red} stroke={ink} strokeWidth="3" />
            <path d="M114 152 Q146 98 178 152 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'thick_dictionary':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="226" width="400" height="74" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Thick dictionary + magnifying glass */}
            <rect x="96" y="110" width="186" height="122" rx="10" fill={red} stroke={ink} strokeWidth="3.5" />
            <rect x="112" y="176" width="164" height="44" rx="4" fill="#FAF4E8" stroke={ink} strokeWidth="2.5" />
            <line x1="122" y1="190" x2="264" y2="190" stroke="#C5B9A5" strokeWidth="2" />
            <line x1="122" y1="204" x2="264" y2="204" stroke="#C5B9A5" strokeWidth="2" />
            <circle cx="282" cy="144" r="34" fill={tealLight} fillOpacity="0.65" stroke={ink} strokeWidth="6" />
            <line x1="306" y1="168" x2="342" y2="204" stroke={woodDark} strokeWidth="10" strokeLinecap="round" />
          </>
        );

      case 'writing_desk':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="198" width="400" height="102" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Open notebook with ruled lines */}
            <rect x="78" y="102" width="212" height="148" rx="8" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <line x1="184" y1="102" x2="184" y2="250" stroke={ink} strokeWidth="2.5" />
            {[132, 156, 180, 204, 226].map((y) => (
              <g key={y} stroke="#CFC5B4" strokeWidth="2.5">
                <line x1="96" y1={y} x2="168" y2={y} />
                <line x1="200" y1={y} x2="272" y2={y} />
              </g>
            ))}
            {/* Calligraphy-style pen angled onto the page */}
            <g transform="rotate(-32 252 152)">
              <rect x="242" y="42" width="18" height="118" rx="6" fill={red} stroke={ink} strokeWidth="3" />
              <polygon points="242,160 260,160 251,184" fill={gold} stroke={ink} strokeWidth="2.5" />
              <polygon points="248,176 254,176 251,185" fill={ink} />
            </g>
            {/* Ink strokes being written */}
            <path d="M206 168 L224 168 M215 158 L215 178 M206 178 L224 178" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          </>
        );

      case 'single_cup':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Shiny ceramic mug with handle & sparkle */}
            <path d="M254 128 C294 128 294 192 254 192" fill="none" stroke={teal} strokeWidth="14" strokeLinecap="round" />
            <path d="M254 128 C294 128 294 192 254 192" fill="none" stroke={ink} strokeWidth="3" />
            <rect x="142" y="104" width="114" height="122" rx="18" fill={teal} stroke={ink} strokeWidth="3.5" />
            <ellipse cx="199" cy="108" rx="57" ry="12" fill={tealLight} stroke={ink} strokeWidth="3" />
            <path d="M164 142 L164 196" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
            {/* Sparkles for brand-new shine */}
            <path d="M108 86 L114 70 L120 86 L136 92 L120 98 L114 114 L108 98 L92 92 Z" fill={gold} stroke={ink} strokeWidth="2" />
            <path d="M294 74 L298 62 L302 74 L314 78 L302 82 L298 94 L294 82 L282 78 Z" fill={gold} stroke={ink} strokeWidth="2" />
          </>
        );

      case 'tea_cup':
        return (
          <>
            <rect width="400" height="300" fill="#F8F0E0" />
            <rect x="0" y="216" width="400" height="84" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Clay teapot on left */}
            <ellipse cx="144" cy="186" rx="54" ry="42" fill={red} stroke={ink} strokeWidth="3" />
            <path d="M196 174 Q228 158 228 140" fill="none" stroke={red} strokeWidth="12" strokeLinecap="round" />
            <path d="M196 174 Q228 158 228 140" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
            <path d="M90 168 C62 168 62 204 92 204" fill="none" stroke={ink} strokeWidth="6" />
            <ellipse cx="144" cy="144" rx="28" ry="8" fill={red} stroke={ink} strokeWidth="2.5" />
            <circle cx="144" cy="133" r="8" fill={gold} stroke={ink} strokeWidth="2.5" />
            {/* Steaming teacup on right */}
            <path d="M250 174 L318 174 L308 224 L260 224 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <ellipse cx="284" cy="176" rx="34" ry="8" fill="#89A86A" stroke={ink} strokeWidth="2.5" />
            <path d="M270 156 Q262 134 274 114 M296 154 Q306 132 294 112" fill="none" stroke="#B6A58C" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );

      case 'open_door':
        return (
          <>
            <rect width="400" height="300" fill={sand} />
            <rect x="0" y="244" width="400" height="56" fill="#DFD1BA" />
            {/* Warm sunlit open doorway */}
            <rect x="128" y="42" width="144" height="206" fill="#FFF7D6" stroke={woodDark} strokeWidth="6" />
            {/* Warm light rays entering room */}
            <polygon points="128,248 272,248 332,300 78,300" fill="#FCEAB5" opacity="0.7" />
            {/* Door swung wide open inward */}
            <polygon points="128,42 204,64 204,230 128,248" fill={wood} stroke={ink} strokeWidth="3" />
            <circle cx="192" cy="152" r="7" fill={gold} stroke={ink} strokeWidth="2.5" />
            {/* Welcoming green plant beside doorway */}
            <rect x="294" y="206" width="38" height="40" rx="5" fill={red} stroke={ink} strokeWidth="2.5" />
            <ellipse cx="313" cy="186" rx="22" ry="24" fill={green} stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'snowfall':
        return (
          <>
            <rect width="400" height="300" fill="#CFE0EE" />
            {/* Snowy rolling ground */}
            <path d="M0 218 Q110 194 210 216 T400 208 L400 300 L0 300 Z" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            {/* Pine trees covered in snow */}
            {[95, 295].map((cx, i) => (
              <g key={i}>
                <rect x={cx - 9} y="198" width="18" height="36" fill={woodDark} stroke={ink} strokeWidth="2.5" />
                <polygon points={`${cx},94 ${cx - 52},198 ${cx + 52},198`} fill={green} stroke={ink} strokeWidth="3" />
                <polygon points={`${cx},94 ${cx - 26},144 ${cx + 26},144`} fill="#FFFFFF" stroke={ink} strokeWidth="2" />
              </g>
            ))}
            {/* Snowman in center */}
            <circle cx="200" cy="212" r="32" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <circle cx="200" cy="164" r="22" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <rect x="178" y="180" width="44" height="10" rx="4" fill={red} stroke={ink} strokeWidth="2" />
            <polygon points="200,164 220,168 200,172" fill={gold} stroke={ink} strokeWidth="2" />
            {/* Falling snowflakes */}
            {[
              [60, 48], [140, 38], [215, 62], [272, 40], [346, 68], [164, 112], [250, 116], [54, 128],
            ].map(([x, y], idx) => (
              <circle key={idx} cx={x} cy={y} r="6" fill="#FFFFFF" stroke="#6E92B2" strokeWidth="2" />
            ))}
          </>
        );

      case 'rain_umbrella':
        return (
          <>
            <rect width="400" height="300" fill="#CBD8E4" />
            <rect x="0" y="232" width="400" height="68" fill="#8B98A5" stroke={ink} strokeWidth="2.5" />
            {/* Falling diagonal raindrops */}
            {[45, 95, 145, 195, 245, 295, 345].map((x, idx) => (
              <g key={idx} stroke="#3B6E9C" strokeWidth="3" strokeLinecap="round">
                <line x1={x} y1={28 + (idx % 3) * 18} x2={x - 10} y2={54 + (idx % 3) * 18} />
                <line x1={x + 18} y1={82 + (idx % 2) * 20} x2={x + 8} y2={108 + (idx % 2) * 20} />
              </g>
            ))}
            {/* Two open colorful umbrellas */}
            <g>
              <line x1="146" y1="148" x2="146" y2="238" stroke={ink} strokeWidth="5" />
              <path d="M146 238 C146 250 130 250 130 238" fill="none" stroke={ink} strokeWidth="4" />
              <path d="M68 164 Q146 86 224 164 Z" fill={red} stroke={ink} strokeWidth="3" />
              <path d="M110 164 Q146 98 182 164 Z" fill={gold} stroke={ink} strokeWidth="2.5" />
            </g>
            <g>
              <line x1="278" y1="168" x2="278" y2="244" stroke={ink} strokeWidth="5" />
              <path d="M214 180 Q278 116 342 180 Z" fill={teal} stroke={ink} strokeWidth="3" />
            </g>
          </>
        );

      case 'clock_920':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <circle cx="200" cy="150" r="106" fill={woodDark} stroke={ink} strokeWidth="3.5" />
            <circle cx="200" cy="150" r="92" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
              const a = (i * 30 - 90) * (Math.PI / 180);
              const r1 = i % 3 === 0 ? 70 : 77;
              const r2 = 85;
              return (
                <line
                  key={i}
                  x1={200 + Math.cos(a) * r1}
                  y1={150 + Math.sin(a) * r1}
                  x2={200 + Math.cos(a) * r2}
                  y2={150 + Math.sin(a) * r2}
                  stroke={ink}
                  strokeWidth={i % 3 === 0 ? 5 : 2.5}
                  strokeLinecap="round"
                />
              );
            })}
            {/* Hour hand pointing just past 9 (~280 deg from 12 => -170 deg) */}
            <line x1="200" y1="150" x2="146" y2="142" stroke={ink} strokeWidth="8" strokeLinecap="round" />
            {/* Minute hand pointing at 4 (20 minutes = 120 deg from 12 => 30 deg) */}
            <line x1="200" y1="150" x2="264" y2="187" stroke={red} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="200" cy="150" r="8" fill={gold} stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'sister_brother':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="236" width="400" height="64" fill={sand} />
            {/* Older sister (left, taller) */}
            <circle cx="152" cy="108" r="30" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M120 112 Q122 68 152 68 Q182 68 184 112 L188 148 L174 148 L174 106 Q152 88 130 106 L130 148 L116 148 Z" fill={ink} />
            <path d="M118 148 L186 148 L196 242 L108 242 Z" fill={red} stroke={ink} strokeWidth="3" />
            <path d="M142 118 Q152 126 162 118" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
            {/* Younger brother (right, shorter) */}
            <circle cx="254" cy="148" r="24" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M230 142 Q254 114 278 142 Z" fill={ink} />
            <rect x="228" y="176" width="52" height="66" rx="12" fill={teal} stroke={ink} strokeWidth="3" />
            <path d="M246 156 Q254 162 262 156" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
            {/* Holding hands */}
            <path d="M186 184 Q208 196 228 194" fill="none" stroke="#F4CEB4" strokeWidth="10" strokeLinecap="round" />
          </>
        );

      case 'steamed_buns':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Bamboo steamer basket */}
            <ellipse cx="200" cy="214" rx="108" ry="30" fill={gold} stroke={ink} strokeWidth="3" />
            <rect x="92" y="176" width="216" height="38" fill="#DFB56B" stroke={ink} strokeWidth="3" />
            <ellipse cx="200" cy="176" rx="108" ry="30" fill="#E8CA8C" stroke={ink} strokeWidth="3" />
            {/* Three plump white steamed baozi buns */}
            {[
              [154, 168], [244, 168], [200, 152],
            ].map(([x, y], idx) => (
              <g key={idx}>
                <ellipse cx={x} cy={y} rx="36" ry="26" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
                <path d={`M${x - 10} ${y - 14} Q${x} ${y - 6} ${x + 10} ${y - 14}`} fill="none" stroke="#C7BCAE" strokeWidth="2.5" />
                <circle cx={x} cy={y - 16} r="4" fill="#EFE7DA" stroke={ink} strokeWidth="1.5" />
              </g>
            ))}
            {/* Steam wisps */}
            <path d="M156 112 Q146 86 160 66 M202 100 Q214 74 200 52 M248 112 Q258 86 244 66" fill="none" stroke="#B7A995" strokeWidth="4" strokeLinecap="round" />
          </>
        );

      case 'phone_two_cups':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="212" width="400" height="88" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Smartphone on left */}
            <rect x="64" y="96" width="84" height="134" rx="14" fill="#2A323B" stroke={ink} strokeWidth="3" />
            <rect x="74" y="112" width="64" height="98" rx="6" fill={tealLight} />
            <circle cx="106" cy="220" r="4" fill="#A0AAB4" />
            {/* Two ceramic cups on right */}
            {[194, 282].map((x, idx) => (
              <g key={idx}>
                <path d={`M${x + 58} 152 C${x + 80} 152 ${x + 80} 194 ${x + 58} 194`} fill="none" stroke={ink} strokeWidth="5" />
                <rect x={x} y="138" width="58" height="86" rx="10" fill={idx === 0 ? red : gold} stroke={ink} strokeWidth="3" />
                <ellipse cx={x + 29} cy="140" rx="29" ry="7" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
              </g>
            ))}
          </>
        );

      case 'dumplings_plate':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="214" width="400" height="86" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Large oval serving plate */}
            <ellipse cx="192" cy="196" rx="122" ry="48" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
            <ellipse cx="192" cy="196" rx="98" ry="34" fill={sand} stroke="#D5C8B3" strokeWidth="2" />
            {/* Crescent dumplings (jiaozi) */}
            {[
              [142, 184], [202, 174], [248, 192], [178, 206], [226, 208],
            ].map(([x, y], idx) => (
              <path
                key={idx}
                d={`M${x - 28} ${y + 6} Q${x} ${y - 26} ${x + 28} ${y + 6} Q${x} ${y + 18} ${x - 28} ${y + 6} Z`}
                fill="#FFF8EA"
                stroke={ink}
                strokeWidth="2.5"
              />
            ))}
            {/* Small vinegar dipping dish & chopsticks */}
            <ellipse cx="332" cy="212" rx="28" ry="14" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <ellipse cx="332" cy="212" rx="18" ry="8" fill="#5A2A1F" />
            <line x1="274" y1="118" x2="358" y2="152" stroke={woodDark} strokeWidth="5" strokeLinecap="round" />
            <line x1="278" y1="106" x2="362" y2="140" stroke={woodDark} strokeWidth="5" strokeLinecap="round" />
          </>
        );

      case 'laptop_night':
        return (
          <>
            <rect width="400" height="300" fill={night} />
            {/* Night window with crescent moon & stars */}
            <rect x="34" y="28" width="112" height="104" rx="8" fill="#1C2938" stroke="#53687E" strokeWidth="4" />
            <path d="M88 48 A22 22 0 1 0 108 86 A17 17 0 1 1 88 48 Z" fill="#F5D783" />
            <circle cx="58" cy="56" r="3" fill="#F5D783" />
            <circle cx="122" cy="52" r="3.5" fill="#F5D783" />
            {/* Desk */}
            <rect x="0" y="220" width="400" height="80" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            {/* Glowing open laptop */}
            <rect x="132" y="108" width="166" height="108" rx="10" fill="#2A323B" stroke={ink} strokeWidth="3" />
            <rect x="144" y="120" width="142" height="84" rx="4" fill="#CBE6F2" />
            <polygon points="110,216 320,216 338,236 92,236" fill="#B5BDC5" stroke={ink} strokeWidth="3" />
          </>
        );

      case 'two_matching_cups':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Two identical striped mugs side-by-side */}
            {[102, 224].map((x, idx) => (
              <g key={idx}>
                <path d={`M${x + 76} 130 C${x + 102} 130 ${x + 102} 192 ${x + 76} 192`} fill="none" stroke={ink} strokeWidth="6" />
                <rect x={x} y="114" width="76" height="112" rx="12" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
                <rect x={x} y="146" width="76" height="22" fill={teal} stroke={ink} strokeWidth="2" />
                <rect x={x} y="182" width="76" height="14" fill={gold} stroke={ink} strokeWidth="2" />
                <ellipse cx={x + 38} cy="116" rx="38" ry="9" fill={sand} stroke={ink} strokeWidth="2.5" />
              </g>
            ))}
          </>
        );

      case 'eggs_milk':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Open egg carton with 6 eggs */}
            <rect x="52" y="176" width="184" height="54" rx="8" fill="#D9B785" stroke={ink} strokeWidth="3" />
            {[82, 122, 162, 202].map((x, idx) => (
              <ellipse key={idx} cx={x} cy="172" rx="18" ry="24" fill="#FFF4DC" stroke={ink} strokeWidth="2.5" />
            ))}
            {/* Tall glass milk bottle on right */}
            <path d="M286 78 L322 78 L324 114 L340 138 L340 230 L268 230 L268 138 L284 114 Z" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <rect x="271" y="148" width="66" height="79" fill="#EDF5FA" />
            <rect x="282" y="68" width="44" height="14" rx="4" fill={teal} stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'cat_sofa':
        return (
          <>
            <rect width="400" height="300" fill={sand} />
            {/* Cozy teal sofa */}
            <rect x="46" y="114" width="308" height="106" rx="20" fill={teal} stroke={ink} strokeWidth="3.5" />
            <rect x="34" y="156" width="44" height="84" rx="14" fill="#23575E" stroke={ink} strokeWidth="3" />
            <rect x="322" y="156" width="44" height="84" rx="14" fill="#23575E" stroke={ink} strokeWidth="3" />
            <rect x="74" y="182" width="252" height="58" rx="12" fill={tealLight} stroke={ink} strokeWidth="3" />
            {/* Curled-up white sleeping cat on the cushion */}
            <ellipse cx="204" cy="184" rx="54" ry="28" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <circle cx="164" cy="176" r="22" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <polygon points="148,162 152,140 166,156" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <polygon points="168,156 180,140 184,162" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <path d="M154 178 Q159 182 164 178 M168 178 Q173 182 178 178" fill="none" stroke={ink} strokeWidth="2.5" />
            <path d="M254 186 Q278 174 268 198" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
            <path d="M254 186 Q278 174 268 198" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          </>
        );

      case 'student_computer':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Desktop monitor & keyboard */}
            <rect x="172" y="88" width="164" height="106" rx="10" fill="#2A323B" stroke={ink} strokeWidth="3" />
            <rect x="184" y="100" width="140" height="82" rx="4" fill={tealLight} />
            <rect x="242" y="194" width="24" height="24" fill="#5D6770" stroke={ink} strokeWidth="2.5" />
            <rect x="214" y="214" width="80" height="10" rx="4" fill="#5D6770" stroke={ink} strokeWidth="2.5" />
            {/* Code/block bars on screen */}
            <rect x="198" y="114" width="66" height="10" rx="3" fill={teal} />
            <rect x="198" y="134" width="96" height="10" rx="3" fill={gold} />
            <rect x="198" y="154" width="52" height="10" rx="3" fill={red} />
            {/* Student sitting at left */}
            <circle cx="106" cy="128" r="28" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M78 122 Q106 86 134 122 Z" fill={ink} />
            <path d="M68 162 L144 162 L152 240 L60 240 Z" fill={teal} stroke={ink} strokeWidth="3" />
          </>
        );

      case 'moving_house':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="226" width="400" height="74" fill="#A4BF94" stroke={ink} strokeWidth="2.5" />
            {/* Cozy house */}
            <rect x="78" y="122" width="164" height="114" fill="#FFF8EB" stroke={ink} strokeWidth="3" />
            <polygon points="60,126 160,52 260,126" fill={red} stroke={ink} strokeWidth="3" />
            <rect x="136" y="168" width="44" height="68" rx="4" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            <rect x="94" y="144" width="32" height="32" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            {/* Stacked cardboard moving boxes outside */}
            <rect x="262" y="180" width="76" height="58" rx="4" fill="#D5A66C" stroke={ink} strokeWidth="3" />
            <line x1="262" y1="202" x2="338" y2="202" stroke={woodDark} strokeWidth="4" />
            <rect x="274" y="134" width="56" height="46" rx="4" fill="#E3BC86" stroke={ink} strokeWidth="3" />
            <line x1="302" y1="134" x2="302" y2="180" stroke={woodDark} strokeWidth="4" />
          </>
        );

      case 'two_blue_cups':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="218" width="400" height="82" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Two bright blue teacups on saucers */}
            {[126, 274].map((cx, idx) => (
              <g key={idx}>
                <ellipse cx={cx} cy="224" rx="56" ry="12" fill="#DCE9F5" stroke={ink} strokeWidth="2.5" />
                <path d={`M${cx - 42} 148 L${cx + 42} 148 L${cx + 32} 218 L${cx - 32} 218 Z`} fill="#2C6FB2" stroke={ink} strokeWidth="3" />
                <path d={`M${cx + 38} 162 C${cx + 62} 162 ${cx + 62} 198 ${cx + 34} 198`} fill="none" stroke="#2C6FB2" strokeWidth="9" />
                <path d={`M${cx + 38} 162 C${cx + 62} 162 ${cx + 62} 198 ${cx + 34} 198`} fill="none" stroke={ink} strokeWidth="2.5" />
                <ellipse cx={cx} cy="150" rx="42" ry="9" fill="#6AA1D8" stroke={ink} strokeWidth="2.5" />
              </g>
            ))}
          </>
        );

      case 'hotpot_dinner':
        return (
          <>
            <rect width="400" height="300" fill="#F8EEE0" />
            <rect x="0" y="212" width="400" height="88" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Big bubbling copper/red hotpot in center */}
            <rect x="116" y="168" width="168" height="58" rx="18" fill="#524C46" stroke={ink} strokeWidth="3" />
            <ellipse cx="200" cy="168" rx="84" ry="32" fill="#C43B2B" stroke={ink} strokeWidth="3" />
            {/* Yin-yang split broth divider */}
            <path d="M200 136 Q218 152 200 168 Q182 184 200 200" fill="none" stroke="#FAF4E8" strokeWidth="4" />
            {/* Floating veggies & tofu inside broth */}
            <circle cx="164" cy="166" r="11" fill={green} stroke={ink} strokeWidth="2" />
            <circle cx="236" cy="164" r="10" fill="#FFF2D6" stroke={ink} strokeWidth="2" />
            <circle cx="222" cy="182" r="9" fill={gold} stroke={ink} strokeWidth="2" />
            {/* Chopsticks & rising steam */}
            <line x1="252" y1="88" x2="348" y2="148" stroke={woodDark} strokeWidth="5" strokeLinecap="round" />
            <line x1="264" y1="78" x2="358" y2="138" stroke={woodDark} strokeWidth="5" strokeLinecap="round" />
            <path d="M168 118 Q156 90 170 68 M206 112 Q218 84 204 60" fill="none" stroke="#C0AD93" strokeWidth="4" strokeLinecap="round" />
          </>
        );

      case 'office_phone_call':
        return (
          <>
            <rect width="400" height="300" fill={sand} />
            <rect x="0" y="214" width="400" height="86" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Tall stack of office papers on left */}
            <rect x="48" y="142" width="78" height="78" rx="4" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <line x1="48" y1="162" x2="126" y2="162" stroke="#C5B9A5" strokeWidth="2.5" />
            <line x1="48" y1="182" x2="126" y2="182" stroke="#C5B9A5" strokeWidth="2.5" />
            <line x1="48" y1="202" x2="126" y2="202" stroke="#C5B9A5" strokeWidth="2.5" />
            {/* Office worker holding smartphone to ear */}
            <circle cx="224" cy="112" r="30" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M194 106 Q224 68 254 106 Z" fill={ink} />
            <path d="M174 148 L274 148 L284 220 L164 220 Z" fill={teal} stroke={ink} strokeWidth="3" />
            <polygon points="224,148 214,196 224,208 234,196" fill={red} stroke={ink} strokeWidth="2" />
            {/* Phone held to ear + ringing waves */}
            <rect x="252" y="100" width="18" height="38" rx="5" fill="#2A323B" stroke={ink} strokeWidth="2.5" />
            <path d="M282 100 Q296 116 282 132 M296 90 Q314 116 296 142" fill="none" stroke={gold} strokeWidth="3.5" strokeLinecap="round" />
          </>
        );

      case 'noodles_water':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="216" width="400" height="84" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Steaming bowl of noodles on left */}
            <path d="M68 176 Q152 252 236 176 Z" fill={red} stroke={ink} strokeWidth="3" />
            <ellipse cx="152" cy="176" rx="84" ry="22" fill="#F5DFB0" stroke={ink} strokeWidth="3" />
            {/* Wavy noodle strands & chopsticks lifting noodles */}
            <path d="M112 174 Q130 162 152 176 T192 174 M120 184 Q146 172 178 184" fill="none" stroke={gold} strokeWidth="5" strokeLinecap="round" />
            <line x1="146" y1="168" x2="146" y2="112" stroke={gold} strokeWidth="6" />
            <line x1="158" y1="168" x2="158" y2="112" stroke={gold} strokeWidth="6" />
            <line x1="120" y1="112" x2="236" y2="96" stroke={woodDark} strokeWidth="5" strokeLinecap="round" />
            <line x1="120" y1="122" x2="236" y2="108" stroke={woodDark} strokeWidth="5" strokeLinecap="round" />
            {/* Cold glass of ice water on right */}
            <path d="M280 120 L342 120 L332 224 L290 224 Z" fill="#DDF0F8" stroke={ink} strokeWidth="3" />
            <rect x="294" y="140" width="18" height="18" rx="3" fill="#FFFFFF" stroke="#7AAEC6" strokeWidth="2" />
            <rect x="310" y="160" width="18" height="18" rx="3" fill="#FFFFFF" stroke="#7AAEC6" strokeWidth="2" />
          </>
        );

      case 'reading_newspaper':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="236" width="400" height="64" fill={sand} />
            {/* Armchair */}
            <rect x="108" y="96" width="184" height="148" rx="22" fill={gold} stroke={ink} strokeWidth="3" />
            {/* Grandpa with white hair & glasses */}
            <circle cx="200" cy="110" r="28" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M172 104 Q200 72 228 104" fill="#ECECEC" stroke={ink} strokeWidth="2.5" />
            <circle cx="190" cy="112" r="8" fill="none" stroke={ink} strokeWidth="2.5" />
            <circle cx="210" cy="112" r="8" fill="none" stroke={ink} strokeWidth="2.5" />
            <line x1="198" y1="112" x2="202" y2="112" stroke={ink} strokeWidth="2.5" />
            {/* Open folded newspaper held up */}
            <polygon points="104,148 200,162 296,148 286,238 200,248 114,238" fill="#FAF8F2" stroke={ink} strokeWidth="3" />
            <line x1="200" y1="162" x2="200" y2="248" stroke={ink} strokeWidth="2.5" />
            {[176, 194, 212, 228].map((y) => (
              <g key={y} stroke="#A8A195" strokeWidth="3">
                <line x1="124" y1={y} x2="184" y2={y + 4} />
                <line x1="216" y1={y + 4} x2="276" y2={y} />
              </g>
            ))}
          </>
        );

      case 'speaking_chinese':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="236" width="400" height="64" fill={sand} />
            {/* Smiling woman speaking warmly */}
            <circle cx="154" cy="134" r="34" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M118 136 Q120 84 154 84 Q188 84 190 136 L194 176 L176 176 L176 126 Q154 108 132 126 L132 176 L114 176 Z" fill={ink} />
            <path d="M144 146 Q154 154 164 146" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M110 176 L198 176 L210 248 L98 248 Z" fill={teal} stroke={ink} strokeWidth="3" />
            {/* Colorful speech bubbles representing fluent conversation */}
            <rect x="218" y="64" width="132" height="62" rx="18" fill={gold} stroke={ink} strokeWidth="3" />
            <polygon points="228,124 210,138 244,126" fill={gold} stroke={ink} strokeWidth="2.5" />
            <line x1="242" y1="88" x2="326" y2="88" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            <line x1="242" y1="104" x2="304" y2="104" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            <rect x="242" y="144" width="110" height="48" rx="16" fill={tealLight} stroke={ink} strokeWidth="3" />
            <line x1="262" y1="168" x2="332" y2="168" stroke={teal} strokeWidth="5" strokeLinecap="round" />
          </>
        );

      case 'wristwatch':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            {/* Leather watch straps top & bottom */}
            <rect x="172" y="28" width="56" height="86" rx="10" fill={woodDark} stroke={ink} strokeWidth="3" />
            <rect x="172" y="186" width="56" height="86" rx="10" fill={woodDark} stroke={ink} strokeWidth="3" />
            {/* Watch dial */}
            <circle cx="200" cy="150" r="62" fill={gold} stroke={ink} strokeWidth="3.5" />
            <circle cx="200" cy="150" r="50" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <rect x="260" y="140" width="12" height="20" rx="3" fill={gold} stroke={ink} strokeWidth="2.5" />
            <line x1="200" y1="150" x2="200" y2="116" stroke={ink} strokeWidth="5" strokeLinecap="round" />
            <line x1="200" y1="150" x2="226" y2="150" stroke={red} strokeWidth="4" strokeLinecap="round" />
            <circle cx="200" cy="150" r="5" fill={ink} />
            {/* Gift bow beside watch */}
            <path d="M294 218 L342 218 L342 260 L294 260 Z" fill={red} stroke={ink} strokeWidth="2.5" />
            <line x1="318" y1="218" x2="318" y2="260" stroke={gold} strokeWidth="7" />
            <line x1="294" y1="239" x2="342" y2="239" stroke={gold} strokeWidth="7" />
          </>
        );

      case 'hotel_room':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="232" width="400" height="68" fill="#DFCBB0" />
            {/* Framed artwork above bed */}
            <rect x="150" y="42" width="100" height="58" rx="6" fill={tealLight} stroke={woodDark} strokeWidth="4" />
            <circle cx="182" cy="66" r="10" fill={gold} />
            {/* Bedside table + warm glowing lamp */}
            <rect x="38" y="182" width="54" height="56" rx="4" fill={wood} stroke={ink} strokeWidth="2.5" />
            <line x1="65" y1="152" x2="65" y2="182" stroke={ink} strokeWidth="4" />
            <polygon points="44,154 86,154 78,122 52,122" fill={gold} stroke={ink} strokeWidth="2.5" />
            {/* Crisp tidy hotel bed with two white pillows */}
            <rect x="110" y="128" width="240" height="114" rx="10" fill={woodDark} stroke={ink} strokeWidth="3" />
            <rect x="122" y="164" width="216" height="72" rx="8" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <rect x="122" y="196" width="216" height="40" rx="6" fill={teal} stroke={ink} strokeWidth="2.5" />
            <rect x="136" y="142" width="78" height="28" rx="10" fill="#F6F8FA" stroke={ink} strokeWidth="2.5" />
            <rect x="242" y="142" width="78" height="28" rx="10" fill="#F6F8FA" stroke={ink} strokeWidth="2.5" />
          </>
        );

      case 'overcoat':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            {/* Coat hanger */}
            <path d="M200 42 C200 28 214 28 214 40 C214 48 200 50 200 60" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <polygon points="122,88 200,58 278,88" fill="none" stroke={woodDark} strokeWidth="6" strokeLinejoin="round" />
            {/* Warm tailored long winter overcoat */}
            <path d="M138 86 L262 86 L296 220 L264 228 L250 156 L256 266 L144 266 L150 156 L136 228 L104 220 Z" fill="#8C593A" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
            {/* Lapel collar & double buttons */}
            <polygon points="168,86 200,136 154,132" fill="#B57E56" stroke={ink} strokeWidth="2.5" />
            <polygon points="232,86 200,136 246,132" fill="#B57E56" stroke={ink} strokeWidth="2.5" />
            <line x1="200" y1="136" x2="200" y2="266" stroke={ink} strokeWidth="2.5" />
            {[164, 196, 228].map((y) => (
              <g key={y}>
                <circle cx="186" cy={y} r="5" fill={gold} stroke={ink} strokeWidth="2" />
                <circle cx="214" cy={y} r="5" fill={gold} stroke={ink} strokeWidth="2" />
              </g>
            ))}
          </>
        );

      case 'office_files':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="220" width="400" height="80" fill={wood} stroke={ink} strokeWidth="2.5" />
            {/* Three neat upright folders */}
            {[
              [82, teal], [142, red], [202, gold],
            ].map(([x, color], idx) => (
              <g key={idx}>
                <rect x={Number(x)} y="88" width="52" height="140" rx="6" fill={String(color)} stroke={ink} strokeWidth="3" />
                <rect x={Number(x) + 12} y="112" width="28" height="44" rx="3" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
                <circle cx={Number(x) + 26} cy="196" r="9" fill="#FAF4E8" stroke={ink} strokeWidth="2.5" />
              </g>
            ))}
            {/* Neat paper stack beside folders */}
            <rect x="274" y="156" width="84" height="72" rx="6" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
            <line x1="288" y1="178" x2="344" y2="178" stroke="#B6ACA0" strokeWidth="3" />
            <line x1="288" y1="196" x2="344" y2="196" stroke="#B6ACA0" strokeWidth="3" />
            <line x1="288" y1="214" x2="330" y2="214" stroke="#B6ACA0" strokeWidth="3" />
          </>
        );

      case 'tall_son_dad':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <rect x="0" y="242" width="400" height="58" fill={sand} />
            {/* Height comparison dashed line */}
            <line x1="90" y1="98" x2="310" y2="98" stroke={red} strokeWidth="2.5" strokeDasharray="7 6" />
            {/* Taller younger brother on right */}
            <circle cx="246" cy="74" r="24" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M222 68 Q246 38 270 68 Z" fill={ink} />
            <rect x="218" y="102" width="56" height="142" rx="14" fill={teal} stroke={ink} strokeWidth="3" />
            {/* Dad on left (noticeably shorter, smiling proudly) */}
            <circle cx="148" cy="122" r="24" fill="#F4CEB4" stroke={ink} strokeWidth="3" />
            <path d="M124 116 Q148 88 172 116 Z" fill="#5A514A" />
            <rect x="120" y="150" width="56" height="94" rx="14" fill={gold} stroke={ink} strokeWidth="3" />
          </>
        );

      case 'city_bus':
        return (
          <>
            <rect width="400" height="300" fill={sky} />
            <rect x="0" y="220" width="400" height="80" fill="#5E646C" stroke={ink} strokeWidth="2.5" />
            <line x1="20" y1="262" x2="380" y2="262" stroke="#F4D37E" strokeWidth="5" strokeDasharray="24 18" />
            {/* Friendly city bus */}
            <rect x="64" y="100" width="272" height="118" rx="18" fill={green} stroke={ink} strokeWidth="3.5" />
            <rect x="64" y="170" width="272" height="16" fill={gold} stroke={ink} strokeWidth="2" />
            {/* Passenger windows */}
            {[86, 146, 206, 266].map((x, idx) => (
              <rect key={idx} x={x} y="116" width="48" height="42" rx="6" fill={tealLight} stroke={ink} strokeWidth="2.5" />
            ))}
            {/* Wheels */}
            <circle cx="128" cy="220" r="24" fill="#2A2F35" stroke={ink} strokeWidth="3" />
            <circle cx="128" cy="220" r="10" fill="#D5DADF" />
            <circle cx="276" cy="220" r="24" fill="#2A2F35" stroke={ink} strokeWidth="3" />
            <circle cx="276" cy="220" r="10" fill="#D5DADF" />
          </>
        );

      case 'lecture_hall':
        return (
          <>
            <rect width="400" height="300" fill={sand} />
            {/* Large auditorium green chalkboard */}
            <rect x="46" y="26" width="308" height="112" rx="8" fill="#2F5943" stroke={woodDark} strokeWidth="6" />
            <line x1="78" y1="62" x2="218" y2="62" stroke="#FAF4E8" strokeWidth="4" strokeLinecap="round" />
            <line x1="78" y1="88" x2="278" y2="88" stroke="#FAF4E8" strokeWidth="4" strokeLinecap="round" />
            <line x1="78" y1="114" x2="178" y2="114" stroke="#F2D078" strokeWidth="4" strokeLinecap="round" />
            {/* Professor at podium */}
            <circle cx="200" cy="146" r="20" fill="#F4CEB4" stroke={ink} strokeWidth="2.5" />
            <rect x="172" y="168" width="56" height="58" rx="6" fill={woodDark} stroke={ink} strokeWidth="3" />
            {/* Audience heads in foreground rows */}
            {[74, 134, 266, 326].map((x, idx) => (
              <g key={idx}>
                <circle cx={x} cy="236" r="18" fill={ink} />
                <path d={`M${x - 26} 288 Q${x} 248 ${x + 26} 288 Z`} fill={idx % 2 === 0 ? teal : red} stroke={ink} strokeWidth="2.5" />
              </g>
            ))}
          </>
        );

      case 'reception_form':
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            {/* Reception counter */}
            <rect x="0" y="196" width="400" height="104" fill={wood} stroke={ink} strokeWidth="3" />
            <rect x="0" y="182" width="400" height="18" fill={woodDark} stroke={ink} strokeWidth="2.5" />
            {/* Clipboard with form lines */}
            <rect x="132" y="64" width="136" height="164" rx="10" fill="#D5A66C" stroke={ink} strokeWidth="3" />
            <rect x="174" y="52" width="52" height="22" rx="6" fill="#707880" stroke={ink} strokeWidth="2.5" />
            <rect x="146" y="82" width="108" height="132" rx="4" fill="#FFFFFF" stroke={ink} strokeWidth="2" />
            {[104, 126, 148, 170, 192].map((y) => (
              <g key={y}>
                <rect x="158" y={y - 6} width="12" height="12" rx="2" fill={tealLight} stroke={teal} strokeWidth="2" />
                <line x1="178" y1={y} x2="240" y2={y} stroke="#A89F92" strokeWidth="3" />
              </g>
            ))}
            {/* Desk service bell on right */}
            <path d="M294 182 A28 24 0 0 1 350 182 Z" fill={gold} stroke={ink} strokeWidth="3" />
            <rect x="316" y="152" width="12" height="8" rx="3" fill={ink} />
          </>
        );

      default:
        return (
          <>
            <rect width="400" height="300" fill={cream} />
            <circle cx="200" cy="150" r="70" fill={sand} stroke={ink} strokeWidth="3" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full block"
      role="img"
      aria-label="Exam scene illustration"
    >
      {renderScene()}
    </svg>
  );
};

export interface ExamImageChoiceItem {
  sceneId: ExamSceneId;
  py?: string;
  zh?: string;
  it: string;
  en?: string;
  isCorrect: boolean;
}

interface ExamImageChoiceGridProps {
  layout: 'grid3' | 'match5';
  options: ExamImageChoiceItem[];
  resolved: boolean;
  selectedIdx: number | null;
  lang: AppLanguage;
  toneColors: boolean;
  isMobileView?: boolean;
  onSelect: (idx: number) => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export const ExamImageChoiceGrid: React.FC<ExamImageChoiceGridProps> = ({
  layout,
  options,
  resolved,
  selectedIdx,
  lang,
  toneColors,
  isMobileView = false,
  onSelect,
}) => {
  const gridClass =
    layout === 'match5'
      ? isMobileView
        ? 'grid grid-cols-3 gap-1.5 w-full'
        : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 w-full'
      : isMobileView
      ? 'grid grid-cols-3 gap-1.5 w-full'
      : 'grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-[720px] mx-auto';

  return (
    <div className={gridClass}>
      {options.map((opt, idx) => {
        const letter = CHOICE_LETTERS[idx] ?? String(idx + 1);
        const isSelected = selectedIdx === idx;
        const isCorrectCard = resolved && opt.isCorrect;
        const isWrongCard = resolved && isSelected && !opt.isCorrect;
        const isDimmed = resolved && !opt.isCorrect && !isSelected;
        const isNeutralSelected = !resolved && isSelected;

        let cardCls =
          'border-[var(--border)] bg-white hover:border-[var(--slate-teal)] hover:shadow-md hover:-translate-y-0.5 cursor-pointer';
        let badgeCls = 'bg-white/95 text-[var(--ink)] border border-[var(--border)]';
        let badgeText: string = letter;

        if (isCorrectCard) {
          cardCls =
            'border-[var(--forest-green)] bg-[var(--forest-green-light)] ring-2 ring-[var(--forest-green)]/25';
          badgeCls = 'bg-[var(--forest-green)] text-white border border-[var(--forest-green)]';
          badgeText = `${letter} ✓`;
        } else if (isWrongCard) {
          cardCls =
            'border-[var(--hsk-red)] bg-[var(--hsk-red-light)] ring-2 ring-[var(--hsk-red)]/25';
          badgeCls = 'bg-[var(--hsk-red)] text-white border border-[var(--hsk-red)]';
          badgeText = `${letter} ✗`;
        } else if (isDimmed) {
          cardCls = 'border-[var(--border)] bg-white opacity-60';
        } else if (isNeutralSelected) {
          cardCls =
            'border-[var(--slate-teal)] bg-[var(--slate-teal-light)]/60 ring-2 ring-[var(--slate-teal)]/30 shadow-md cursor-pointer';
          badgeCls = 'bg-[var(--slate-teal)] text-white border border-[var(--slate-teal)]';
          badgeText = letter;
        }

        return (
          <button
            key={`${opt.sceneId}_${idx}`}
            type="button"
            disabled={resolved}
            onClick={() => onSelect(idx)}
            aria-pressed={isNeutralSelected}
            className={`group relative flex flex-col overflow-hidden border-2 text-left transition-all duration-150 ${
              isMobileView ? 'rounded-xl' : 'rounded-2xl'
            } ${cardCls}`}
          >
            <span
              className={`absolute z-10 inline-flex items-center justify-center font-extrabold shadow-xs ${
                isMobileView
                  ? 'left-1.5 top-1.5 h-5 min-w-5 rounded-md px-1.5 text-[10px]'
                  : 'left-2.5 top-2.5 h-7 min-w-7 rounded-lg px-2 text-xs'
              } ${badgeCls}`}
            >
              {badgeText}
            </span>

            {isNeutralSelected && (
              <span
                className={`absolute z-10 inline-flex items-center rounded-md bg-[var(--slate-teal)] font-extrabold text-white shadow-xs ${
                  isMobileView
                    ? 'right-1.5 top-1.5 px-1.5 py-0.5 text-[9px]'
                    : 'right-2.5 top-2.5 px-2 py-0.5 text-[10px]'
                }`}
              >
                {lang === 'en' ? 'Selected' : 'Scelta'}
              </span>
            )}

            <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF4E8]">
              <ExamSceneSvg sceneId={opt.sceneId} />
            </div>

            {resolved && (
              <div
                className={`flex flex-col gap-0.5 border-t border-[var(--border)]/70 text-center ${
                  isMobileView ? 'px-1 py-1.5' : 'px-2.5 py-2'
                }`}
              >
                <div
                  className={`font-extrabold text-[var(--ink)] leading-tight ${
                    isMobileView ? 'text-[10px]' : 'text-xs'
                  }`}
                >
                  <PinyinText text={opt.py || ''} toneColors={toneColors} />
                </div>
                {opt.zh && (
                  <div
                    className={`font-bold text-[var(--slate-teal-dark)] leading-tight ${
                      isMobileView ? 'text-[10px]' : 'text-xs'
                    }`}
                  >
                    {opt.zh}
                  </div>
                )}
                <div
                  className={`text-[var(--muted)] leading-snug ${
                    isMobileView ? 'text-[9px]' : 'text-[11px]'
                  }`}
                >
                  {lang === 'en' ? opt.en || opt.it : opt.it}
                </div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

