import { useEffect, useRef, useState } from 'react';

const ANATOMY_LAYERS = [
  {
    id: 'textil',
    num: '05',
    badge: 'CAPA EXTERIOR // ALTA COSTURA',
    title: 'Textil Técnico & Escudo Antimanchas',
    subtitle: 'Más de 200 textiles importados, Pet-Friendly y +80,000 ciclos.',
    description:
      'Confección con doble pespunte francés, vivos perfectamente alineados y protección molecular repelente a vino, café y rasguños de mascota.',
    spec: 'MARTINDALE > 80,000',
  },
  {
    id: 'guata',
    num: '04',
    badge: 'CAPA CONFORT // MEMBRANA SILENCIOSA',
    title: 'Guata Termofijada & Forro Envolvente',
    subtitle: 'Volumen escultórico de galería sin arrugas ni fricción.',
    description:
      'Fibra hipoalergénica de 250 g/m² que envuelve cada cojín y brazo, suavizando aristas para lograr una caída textil impecable.',
    spec: 'FIBRA 250 g/m²',
  },
  {
    id: 'espuma',
    num: '03',
    badge: 'NÚCLEO ERGONÓMICO // ALTA RESILIENCIA',
    title: 'Espuma HR 35 kg/m³ Calibrada',
    subtitle: 'Adiós definitivo a los cojines hundidos o deformados.',
    description:
      'Sustituimos el relleno vencido por espuma de Alta Resiliencia certificada a tu firmeza ideal (Firme, Media o Lounge) con recuperación del 100%.',
    spec: 'DENSIDAD 35 kg/m³',
  },
  {
    id: 'suspension',
    num: '02',
    badge: 'SUSPENSIÓN // INGENIERÍA CERO RUIDOS',
    title: 'Resortes Zig-Zag & Cincha Italiana',
    subtitle: 'Soporte elástico uniforme calibrado plaza por plaza.',
    description:
      'Retensamos y reemplazamos bandas elásticas entrelazadas y resortes de acero templado calibre 9 para devolver la ergonomía original.',
    spec: 'ACERO CAL. 9',
  },
  {
    id: 'casco',
    num: '01',
    badge: 'ESTRUCTURA // MADERA ESTUFADA',
    title: 'Casco Reforzado & Patas de Autor',
    subtitle: 'La solidez de la madera real que hoy ya no se fabrica.',
    description:
      'Desarmamos, re-encolamos y escuadramos el armazón interno en taller, con opción de renovar patas en nogal americano o latón cepillado.',
    spec: 'GARANTÍA 3 AÑOS',
  },
];

/**
 * Dark Apple-Pro sticky isometric exploded 5-layer sofa anatomy section.
 */
export default function TapiceriaSalasIsometric() {
  const sectionRef = useRef(null);
  const layerRefs = useRef([]);
  const [activeLayer, setActiveLayer] = useState(0);
  const [allLit, setAllLit] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      const progress = Math.max(0, Math.min(1, scrolled / totalScrollable));

      // Compute vertical explosion spread factor (0 -> 1 -> 0.38)
      let spread = 0;
      if (progress < 0.15) {
        const p = progress / 0.15;
        spread = 1 - Math.pow(1 - p, 2.5);
      } else if (progress <= 0.9) {
        spread = 1;
      } else {
        const p = (progress - 0.9) / 0.1;
        spread = 1 - 0.62 * p;
      }

      // Layer vertical displacement around the core foam layer (index 2)
      const baseOffsets = [-112, -56, 0, 56, 112];
      baseOffsets.forEach((offset, idx) => {
        const g = layerRefs.current[idx];
        if (g) {
          g.style.transform = `translate3d(0, ${(offset * spread).toFixed(1)}px, 0)`;
        }
      });

      if (progress > 0.9) {
        setAllLit(true);
        setActiveLayer(0);
      } else {
        setAllLit(false);
        const layerRatio = Math.max(0, Math.min(0.999, (progress - 0.12) / 0.78));
        const idx = Math.floor(layerRatio * ANATOMY_LAYERS.length);
        setActiveLayer(Math.max(0, Math.min(ANATOMY_LAYERS.length - 1, idx)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToLayer = (idx) => {
    const section = sectionRef.current;
    if (!section) return;
    const totalScrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const targetProgress = 0.15 + ((idx + 0.45) / ANATOMY_LAYERS.length) * 0.72;
    window.scrollTo({
      top: section.offsetTop + totalScrollable * targetProgress,
      behavior: 'smooth',
    });
  };

  const currentItem = ANATOMY_LAYERS[activeLayer];

  return (
    <section className="ts-iso-section" ref={sectionRef} id="anatomia-sala">
      <div className="ts-iso-grid-bg" aria-hidden="true" />

      <div className="ts-iso-sticky">
        <div className="ts-iso-container">
          {/* Left Column: Dark Editorial Story + Layer Selector */}
          <div className="ts-iso-copy">
            <span className="ts-iso-eyebrow">INGENIERÍA INTERIOR // 5 CAPAS</span>
            <h2 className="ts-iso-heading">
              No solo cambiamos la tela.
              <br />
              <em>Reconstruimos tu sala por dentro</em>
              <span className="ts-gold-dot">.</span>
            </h2>

            {/* Active Layer Card */}
            <div className="ts-iso-active-card" key={currentItem.id}>
              <div className="ts-iso-card-top">
                <span className="ts-iso-card-badge">{currentItem.badge}</span>
                <span className="ts-iso-card-spec">{currentItem.spec}</span>
              </div>
              <div className="ts-iso-card-title-row">
                <span className="ts-iso-card-num">{currentItem.num}</span>
                <h3 className="ts-iso-card-title">{currentItem.title}</h3>
              </div>
              <p className="ts-iso-card-sub">{currentItem.subtitle}</p>
              <p className="ts-iso-card-desc">{currentItem.description}</p>
            </div>

            {/* Interactive 5-Layer Index Pills */}
            <div className="ts-iso-pills" role="tablist" aria-label="Capas de ingeniería">
              {ANATOMY_LAYERS.map((layer, idx) => {
                const isSelected = allLit || activeLayer === idx;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`ts-iso-pill ${activeLayer === idx && !allLit ? 'is-active' : ''} ${allLit ? 'is-lit' : ''}`}
                    onClick={() => scrollToLayer(idx)}
                  >
                    <span className="ts-iso-pill-num">{layer.num}</span>
                    <span className="ts-iso-pill-label">{layer.title.split('&')[0].trim()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Precision 30° Isometric Exploded Sofa Diagram */}
          <div className="ts-iso-stage">
            <div className="ts-iso-canvas-card">
              <div className="ts-iso-hud-tl">[CORTE ISOMÉTRICO 30° // SOFÁ 3 PLAZAS]</div>
              <div className="ts-iso-hud-br">
                {allLit ? '[ENSAMBLE COMPLETO CAB]' : `[CAPA ${currentItem.num} // ${currentItem.spec}]`}
              </div>

              <svg
                viewBox="0 0 680 580"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="ts-iso-svg"
                aria-label="Diagrama isométrico explosionado de las 5 capas de tapicería de sala"
              >
                <defs>
                  <linearGradient id="tsGoldGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#EFBF04" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#EFBF04" stopOpacity="0.06" />
                  </linearGradient>
                  <linearGradient id="tsFoamGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F7F2E2" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#F7F2E2" stopOpacity="0.06" />
                  </linearGradient>
                  <linearGradient id="tsWalnutGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#8B5A3C" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#4A2C1A" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Base Isometric Grid Floor & 4 Vertical Dashed CAD Axes */}
                <g className="ts-iso-floor">
                  <polygon
                    points="120,350 340,476 560,350 340,224"
                    stroke="rgba(247, 242, 226, 0.14)"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <line x1="230" y1="287" x2="450" y2="413" stroke="rgba(247, 242, 226, 0.06)" strokeWidth="1" />
                  <line x1="230" y1="413" x2="450" y2="287" stroke="rgba(247, 242, 226, 0.06)" strokeWidth="1" />
                  {/* Vertical dashed alignment guides connecting all 5 layers */}
                  <line x1="170" y1="110" x2="170" y2="430" stroke="rgba(239, 191, 4, 0.28)" strokeWidth="1" strokeDasharray="3 5" />
                  <line x1="340" y1="80" x2="340" y2="495" stroke="rgba(239, 191, 4, 0.22)" strokeWidth="1" strokeDasharray="3 5" />
                  <line x1="510" y1="110" x2="510" y2="430" stroke="rgba(239, 191, 4, 0.28)" strokeWidth="1" strokeDasharray="3 5" />
                </g>

                {/* LAYER 01 (index 4): Casco Estructural en Madera Estufada + Patas */}
                <g
                  ref={(el) => { layerRefs.current[4] = el; }}
                  className={`ts-iso-layer ${allLit || activeLayer === 4 ? 'is-active' : 'is-dim'}`}
                >
                  {/* 4 Tapered Walnut Legs with Brass Tips */}
                  <polygon points="184,344 194,349 190,382 182,378" fill="#5A3924" stroke="#EFBF04" strokeWidth="1" />
                  <polygon points="182,374 190,378 189,386 181,382" fill="#EFBF04" />

                  <polygon points="336,420 346,425 344,458 334,453" fill="#5A3924" stroke="#EFBF04" strokeWidth="1" />
                  <polygon points="334,450 344,455 343,463 333,458" fill="#EFBF04" />

                  <polygon points="484,335 494,340 492,373 482,368" fill="#5A3924" stroke="#EFBF04" strokeWidth="1" />
                  <polygon points="482,365 492,370 491,378 481,373" fill="#EFBF04" />

                  {/* Isometric Hardwood Frame Rails */}
                  <polygon
                    points="170,320 340,222 510,320 340,418"
                    fill="rgba(74, 44, 26, 0.35)"
                    stroke="#C79263"
                    strokeWidth="1.6"
                  />
                  {/* Front/Right Frame Depth Extrusion */}
                  <polygon points="170,320 340,418 340,436 170,338" fill="url(#tsWalnutGrad)" stroke="#E5B98A" strokeWidth="1.2" />
                  <polygon points="340,418 510,320 510,338 340,436" fill="#3B2314" stroke="#C79263" strokeWidth="1.2" />
                  {/* Inner Structural Cross-Beams */}
                  <line x1="227" y1="287" x2="397" y2="385" stroke="#C79263" strokeWidth="2.2" />
                  <line x1="283" y1="255" x2="453" y2="353" stroke="#C79263" strokeWidth="2.2" />
                  {/* Backrest Structural Uprights */}
                  <polygon points="170,320 340,222 340,175 170,273" fill="rgba(74, 44, 26, 0.45)" stroke="#C79263" strokeWidth="1.4" />
                  <line x1="226" y1="241" x2="226" y2="288" stroke="#E5B98A" strokeWidth="1.5" />
                  <line x1="283" y1="208" x2="283" y2="255" stroke="#E5B98A" strokeWidth="1.5" />

                  {/* Spec Callout */}
                  <g className={`ts-iso-callout ${allLit || activeLayer === 4 ? 'is-visible' : ''}`}>
                    <polyline points="478,348 536,348 564,330" stroke="#EFBF04" strokeWidth="1.2" />
                    <circle cx="478" cy="348" r="3.5" fill="#EFBF04" />
                    <text x="568" y="333" fill="#EFBF04" fontSize="10" fontWeight="700" fontFamily="monospace">CASCO &amp; PATAS</text>
                  </g>
                </g>

                {/* LAYER 02 (index 3): Suspensión Zig-Zag & Cincha Italiana */}
                <g
                  ref={(el) => { layerRefs.current[3] = el; }}
                  className={`ts-iso-layer ${allLit || activeLayer === 3 ? 'is-active' : 'is-dim'}`}
                >
                  <polygon
                    points="178,314 340,221 502,314 340,407"
                    fill="rgba(239, 191, 4, 0.06)"
                    stroke="rgba(239, 191, 4, 0.72)"
                    strokeWidth="1.3"
                  />
                  {/* Interwoven Italian Webbing Straps */}
                  <line x1="205" y1="299" x2="367" y2="392" stroke="#EFBF04" strokeWidth="3.5" strokeOpacity="0.45" />
                  <line x1="245" y1="276" x2="407" y2="369" stroke="#EFBF04" strokeWidth="3.5" strokeOpacity="0.45" />
                  <line x1="285" y1="253" x2="447" y2="346" stroke="#EFBF04" strokeWidth="3.5" strokeOpacity="0.45" />
                  {/* Zig-Zag Tempered Steel Springs */}
                  <path
                    d="M 215,326 L 232,311 L 248,321 L 265,305 L 281,315 L 298,299 L 314,309 L 331,293 L 347,303 L 364,287 L 380,297 L 397,281"
                    stroke="#F7F2E2"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 255,349 L 272,334 L 288,344 L 305,328 L 321,338 L 338,322 L 354,332 L 371,316 L 387,326 L 404,310 L 420,320 L 437,304"
                    stroke="#F7F2E2"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 295,372 L 312,357 L 328,367 L 345,351 L 361,361 L 378,345 L 394,355 L 411,339 L 427,349 L 444,333 L 460,343 L 477,327"
                    stroke="#F7F2E2"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />

                  <g className={`ts-iso-callout ${allLit || activeLayer === 3 ? 'is-visible' : ''}`}>
                    <polyline points="205,314 140,314 114,296" stroke="#EFBF04" strokeWidth="1.2" />
                    <circle cx="205" cy="314" r="3.5" fill="#EFBF04" />
                    <text x="16" y="299" fill="#EFBF04" fontSize="10" fontWeight="700" fontFamily="monospace">RESORTES ZIG-ZAG</text>
                  </g>
                </g>

                {/* LAYER 03 (index 2): Núcleo Espuma HR 35 kg/m³ */}
                <g
                  ref={(el) => { layerRefs.current[2] = el; }}
                  className={`ts-iso-layer ${allLit || activeLayer === 2 ? 'is-active' : 'is-dim'}`}
                >
                  {/* 3 Sculpted Seat Foam Blocks */}
                  {[0, 1, 2].map((b) => {
                    const dx = b * 54;
                    const dy = -b * 31;
                    return (
                      <g key={b} transform={`translate(${dx}, ${dy})`}>
                        {/* Top face */}
                        <polygon
                          points="222,318 272,289 336,326 286,355"
                          fill="url(#tsFoamGrad)"
                          stroke="#F7F2E2"
                          strokeWidth="1.3"
                        />
                        {/* Left front face */}
                        <polygon
                          points="222,318 286,355 286,376 222,339"
                          fill="rgba(247, 242, 226, 0.12)"
                          stroke="rgba(247, 242, 226, 0.65)"
                          strokeWidth="1.1"
                        />
                        {/* Right side face */}
                        <polygon
                          points="286,355 336,326 336,347 286,376"
                          fill="rgba(247, 242, 226, 0.08)"
                          stroke="rgba(247, 242, 226, 0.55)"
                          strokeWidth="1.1"
                        />
                      </g>
                    );
                  })}

                  {/* Backrest HR Foam Volume */}
                  <polygon
                    points="182,272 340,181 360,192 202,283"
                    fill="rgba(239, 191, 4, 0.16)"
                    stroke="#EFBF04"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points="202,283 360,192 360,238 202,329"
                    fill="rgba(247, 242, 226, 0.10)"
                    stroke="rgba(247, 242, 226, 0.72)"
                    strokeWidth="1.2"
                  />

                  <g className={`ts-iso-callout ${allLit || activeLayer === 2 ? 'is-visible' : ''}`}>
                    <polyline points="445,274 522,274 552,256" stroke="#EFBF04" strokeWidth="1.2" />
                    <circle cx="445" cy="274" r="3.5" fill="#EFBF04" />
                    <text x="556" y="259" fill="#EFBF04" fontSize="10" fontWeight="700" fontFamily="monospace">ESPUMA HR 35 kg</text>
                  </g>
                </g>

                {/* LAYER 04 (index 1): Guata Termofijada & Forro Silencioso */}
                <g
                  ref={(el) => { layerRefs.current[1] = el; }}
                  className={`ts-iso-layer ${allLit || activeLayer === 1 ? 'is-active' : 'is-dim'}`}
                >
                  <polygon
                    points="174,274 340,178 504,273 338,369"
                    fill="rgba(255, 255, 255, 0.08)"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="1.3"
                    strokeDasharray="6 3"
                  />
                  <polygon
                    points="174,274 338,369 338,390 174,295"
                    fill="rgba(255, 255, 255, 0.05)"
                    stroke="rgba(255, 255, 255, 0.55)"
                    strokeWidth="1.1"
                  />
                  <polygon
                    points="338,369 504,273 504,294 338,390"
                    fill="rgba(255, 255, 255, 0.04)"
                    stroke="rgba(255, 255, 255, 0.5)"
                    strokeWidth="1.1"
                  />

                  <g className={`ts-iso-callout ${allLit || activeLayer === 1 ? 'is-visible' : ''}`}>
                    <polyline points="200,262 138,262 110,242" stroke="#EFBF04" strokeWidth="1.2" />
                    <circle cx="200" cy="262" r="3.5" fill="#EFBF04" />
                    <text x="16" y="245" fill="#EFBF04" fontSize="10" fontWeight="700" fontFamily="monospace">GUATA 250 g/m²</text>
                  </g>
                </g>

                {/* LAYER 05 (index 0): Alta Costura Textil Exterior & Vivos */}
                <g
                  ref={(el) => { layerRefs.current[0] = el; }}
                  className={`ts-iso-layer ${allLit || activeLayer === 0 ? 'is-active' : 'is-dim'}`}
                >
                  {/* Sculpted Backrest Upholstered Shell */}
                  <polygon
                    points="166,246 340,146 368,162 194,262"
                    fill="url(#tsGoldGrad)"
                    stroke="#EFBF04"
                    strokeWidth="1.6"
                  />
                  <polygon
                    points="194,262 368,162 368,236 194,336"
                    fill="rgba(239, 191, 4, 0.14)"
                    stroke="#F7F2E2"
                    strokeWidth="1.5"
                  />

                  {/* Left Armrest */}
                  <polygon points="166,246 194,262 248,293 220,277" fill="rgba(247, 242, 226, 0.18)" stroke="#F7F2E2" strokeWidth="1.4" />
                  <polygon points="166,246 220,277 220,336 166,305" fill="rgba(247, 242, 226, 0.10)" stroke="#F7F2E2" strokeWidth="1.4" />

                  {/* Right Armrest */}
                  <polygon points="368,162 496,236 468,252 340,178" fill="rgba(247, 242, 226, 0.14)" stroke="#F7F2E2" strokeWidth="1.3" />
                  <polygon points="468,252 496,236 496,296 468,312" fill="rgba(247, 242, 226, 0.10)" stroke="#F7F2E2" strokeWidth="1.4" />

                  {/* Main Upholstered Seat Deck & Front Apron */}
                  <polygon
                    points="204,284 368,190 486,258 322,352"
                    fill="rgba(239, 191, 4, 0.22)"
                    stroke="#EFBF04"
                    strokeWidth="1.6"
                  />
                  <polygon
                    points="204,284 322,352 322,374 204,306"
                    fill="rgba(247, 242, 226, 0.15)"
                    stroke="#F7F2E2"
                    strokeWidth="1.4"
                  />
                  <polygon
                    points="322,352 486,258 486,280 322,374"
                    fill="rgba(247, 242, 226, 0.10)"
                    stroke="#F7F2E2"
                    strokeWidth="1.4"
                  />

                  {/* French Seam / Piping Lines across cushions */}
                  <line x1="258" y1="253" x2="376" y2="321" stroke="#EFBF04" strokeWidth="1.4" strokeDasharray="4 3" />
                  <line x1="313" y1="221" x2="431" y2="289" stroke="#EFBF04" strokeWidth="1.4" strokeDasharray="4 3" />

                  <g className={`ts-iso-callout ${allLit || activeLayer === 0 ? 'is-visible' : ''}`}>
                    <polyline points="355,172 478,136 534,136" stroke="#EFBF04" strokeWidth="1.2" />
                    <circle cx="355" cy="172" r="3.5" fill="#EFBF04" />
                    <text x="538" y="139" fill="#EFBF04" fontSize="10" fontWeight="700" fontFamily="monospace">ALTA COSTURA</text>
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
