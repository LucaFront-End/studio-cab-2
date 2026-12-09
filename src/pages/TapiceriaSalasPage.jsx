import { useEffect, useRef, useState } from 'react';
import { useDocumentSEO } from '../hooks/useDocumentSEO';
import { sendFormSubmit } from '../lib/formSubmit';
import { submitWixLead } from '../lib/wixCMS';
import TapiceriaSalas3DStage from '../components/TapiceriaSalas3DStage';
import TapiceriaSalasIsometric from '../components/TapiceriaSalasIsometric';
import TapiceriaSalasReviews from '../components/TapiceriaSalasReviews';
import './TapiceriaSalasPage.css';

const FABRIC_SWATCHES = [
  {
    id: 'boucle-marfil',
    name: 'Bouclé Marfil',
    hex: '#EFE8DA',
    roughness: 0.86,
    tag: 'Antimanchas · Tacto Galería',
    quoteOption: 'Bouclé Editorial',
  },
  {
    id: 'lino-arena',
    name: 'Lino Arena',
    hex: '#CBB99F',
    roughness: 0.78,
    tag: 'Fresco · Lino Natural',
    quoteOption: 'Lino Antimanchas',
  },
  {
    id: 'terciopelo-bosque',
    name: 'Terciopelo Bosque',
    hex: '#2E4337',
    roughness: 0.48,
    tag: 'Pet-Friendly · Alta Suavidad',
    quoteOption: 'Terciopelo Pet-Friendly',
  },
  {
    id: 'piel-cognac',
    name: 'Piel Cognac',
    hex: '#8C4D2D',
    roughness: 0.36,
    tag: 'Piel / Náutica Alto Tráfico',
    quoteOption: 'Piel / Vinil Premium',
  },
  {
    id: 'grafito-pet',
    name: 'Grafito Pet-Friendly',
    hex: '#363A40',
    roughness: 0.7,
    tag: 'Anti-Enganches · 80k Ciclos',
    quoteOption: 'Terciopelo Pet-Friendly',
  },
];

const TURNTABLE_CHAPTERS = [
  {
    num: '01',
    kicker: '01 · CONFORT ESTRUCTURAL',
    title: 'Adiós a los cojines hundidos.',
    body: 'Reemplazamos espumas vencidas por núcleos HR de 35 kg/m³ y cincha italiana tensada plaza por plaza para devolver la postura exacta de fábrica.',
  },
  {
    num: '02',
    kicker: '02 · TEXTILES INTELIGENTES',
    title: 'A prueba de vino, café y mascotas.',
    body: 'Selección exclusiva de más de 200 textiles importados con escudo molecular antimanchas y trama anti-enganches Pet-Friendly.',
  },
  {
    num: '03',
    kicker: '03 · INVERSIÓN INTELIGENTE',
    title: 'Ahorra hasta 50% vs. comprar sala nueva.',
    body: 'Conserva la estructura de madera maciza real de tu sala mientras personalizas tapiz, patas en nogal o latón y costuras en nuestro taller.',
  },
];

const PIECE_OPTIONS = [
  { id: 'sofa-3', title: 'Sofá 3 Plazas', sub: '200 – 240 cm' },
  { id: 'love-seat', title: 'Love Seat (2 Plazas)', sub: '145 – 180 cm' },
  { id: 'sala-l', title: 'Sala en L / Seccional', sub: 'Escuadra o Chaise' },
  { id: 'butaca', title: 'Sillón / Butaca', sub: 'Individual o Lounge' },
  { id: 'ottoman', title: 'Cojines / Ottoman', sub: 'Taburete o respaldo' },
];

const TEXTILE_OPTIONS = [
  'Bouclé Editorial',
  'Lino Antimanchas',
  'Terciopelo Pet-Friendly',
  'Piel / Vinil Premium',
  'Quiero ver muestrario en casa',
];

const DEPTH_OPTIONS = [
  {
    id: 'textil',
    title: 'Retapizado Textil Premium',
    desc: 'Confección nueva, ajuste de costuras y cambio total de tapiz.',
  },
  {
    id: 'espuma',
    title: 'Textil + Espumas HR Nuevas',
    desc: 'Tapiz nuevo más cambio de rellenos en asientos y respaldos.',
  },
  {
    id: 'integral',
    title: 'Restauración Integral 5 Capas',
    desc: 'Reconstrucción total: casco, resortes, espumas HR, guata y textil.',
  },
];

const BA_PROJECTS = [
  {
    id: 'condesa',
    num: '01',
    title: 'Sala & Butacas Condesa',
    fabric: 'Lino Arena Antimanchas',
    time: '12 días',
    before: '/before-after/before-condesa.webp',
    after: '/projects/condesa_after.png',
    hotspots: [
      { id: 1, x: 74, y: 60, text: 'Sofá reconstruido con espuma HR 35 kg/m³ y lino antimanchas.' },
      { id: 2, x: 34, y: 66, text: 'Par de butacas retapizadas en bouclé con madera restaurada.' },
    ],
  },
  {
    id: 'residencial',
    num: '02',
    title: 'Sala Lounge & Sillones Curvos',
    fabric: 'Bouclé Marfil Alta Densidad',
    time: '14 días',
    before: '/before-after/before-residencial.webp',
    after: '/interiorismo_residencial.png',
    hotspots: [
      { id: 1, x: 72, y: 66, text: 'Tapicería bouclé marfil con volumen escultórico y pespunte oculto.' },
      { id: 2, x: 20, y: 74, text: 'Sillones curvos con espuma suave envolvente de alta recuperación.' },
    ],
  },
  {
    id: 'velvet-sofa',
    num: '03',
    title: 'Sofá Clásico 3 Plazas',
    fabric: 'Terciopelo Bosque Pet-Friendly',
    time: '10 días',
    before: '/before-after/before-sofa-velvet.webp',
    after: '/before-after/after-sofa-velvet.webp',
    hotspots: [
      { id: 1, x: 50, y: 54, text: 'Capitoné y costuras reforzadas en terciopelo Pet-Friendly +80k ciclos.' },
      { id: 2, x: 32, y: 62, text: 'Cojines de asiento nuevos en espuma HR firme sin hundimientos.' },
    ],
  },
];

export default function TapiceriaSalasPage() {
  useDocumentSEO(
    'Tapicería de Salas en CDMX | Renovación Premium a Domicilio | Grupo CAB Studio',
    'Renueva tu sala en CDMX con tapicería de alta costura, +200 telas antimanchas y pet-friendly, espumas HR de alta densidad, recolección gratis y 3 años de garantía.'
  );

  // Active 3D Swatch
  const [activeSwatchIdx, setActiveSwatchIdx] = useState(0);
  const activeSwatch = FABRIC_SWATCHES[activeSwatchIdx];

  // Unified Hero + Turntable scroll progress (ref drives 60fps WebGL without re-renders)
  const stageWrapperRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const [heroFaded, setHeroFaded] = useState(false);
  const [activeChapter, setActiveChapter] = useState(-1);

  // Floating stat pods parallax refs
  const metricsSectionRef = useRef(null);
  const statPodRefs = useRef([]);

  // Before / After Interactive Slider
  const sliderFrameRef = useRef(null);
  const isDraggingSliderRef = useRef(false);
  const [activeBaIdx, setActiveBaIdx] = useState(0);
  const [sliderPct, setSliderPct] = useState(50);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const activeBa = BA_PROJECTS[activeBaIdx];

  // Floating Sticky Bottom Sales Bar visibility
  const [showFloatingBar, setShowFloatingBar] = useState(false);

  // Tailored 3-Step Express Quote State
  const [quoteStep, setQuoteStep] = useState(1);
  const [selectedPieces, setSelectedPieces] = useState(['Sofá 3 Plazas']);
  const [selectedTextile, setSelectedTextile] = useState(FABRIC_SWATCHES[0].quoteOption);
  const [selectedDepth, setSelectedDepth] = useState('Restauración Integral 5 Capas');
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [clientZone, setClientZone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Scroll choreography for 3D stage, floating pods, and sticky bottom CTA bar
  useEffect(() => {
    const handleScroll = () => {
      // 1. Unified 320vh Hero + Turntable progress
      const wrapper = stageWrapperRef.current;
      if (wrapper) {
        const rect = wrapper.getBoundingClientRect();
        const totalScrollable = Math.max(1, rect.height - window.innerHeight);
        const scrolled = Math.max(0, -rect.top);
        const progress = Math.max(0, Math.min(1, scrolled / totalScrollable));
        scrollProgressRef.current = progress;

        setHeroFaded(progress > 0.14);

        if (progress < 0.2) {
          setActiveChapter(-1);
        } else if (progress < 0.46) {
          setActiveChapter(0);
        } else if (progress < 0.72) {
          setActiveChapter(1);
        } else {
          setActiveChapter(2);
        }
      }

      // 2. Subtle floating parallax on stat pods
      const mSec = metricsSectionRef.current;
      if (mSec) {
        const mRect = mSec.getBoundingClientRect();
        const centerOffset = (mRect.top - window.innerHeight * 0.5) / window.innerHeight;
        const clampedOffset = Math.max(-1, Math.min(1, centerOffset));
        const speeds = [14, -18, 12];
        statPodRefs.current.forEach((pod, idx) => {
          if (pod && window.innerWidth > 768) {
            pod.style.transform = `translate3d(0, ${(clampedOffset * speeds[idx]).toFixed(1)}px, 0)`;
          } else if (pod) {
            pod.style.transform = 'none';
          }
        });
      }

      // 3. Sticky Bottom Bar visibility (hide near #cotizar-sala or footer)
      const quoteEl = document.getElementById('cotizar-sala');
      const footerEl = document.querySelector('.footer-section');
      const vh = window.innerHeight;
      const nearQuote = quoteEl
        ? quoteEl.getBoundingClientRect().top < vh * 0.88 &&
          quoteEl.getBoundingClientRect().bottom > 80
        : false;
      const nearFooter = footerEl ? footerEl.getBoundingClientRect().top < vh : false;
      setShowFloatingBar(window.scrollY > 620 && !nearQuote && !nearFooter);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelectSwatch = (idx) => {
    setActiveSwatchIdx(idx);
    setSelectedTextile(FABRIC_SWATCHES[idx].quoteOption);
  };

  const buildWhatsappHref = (customNote = '') => {
    const piecesStr = selectedPieces.length > 0 ? selectedPieces.join(', ') : 'mi sala';
    const text =
      customNote ||
      `SW- Hola Studio CAB. Quiero cotizar tapicería para *${piecesStr}* en acabado *${activeSwatch.name}* (${selectedDepth}). Te comparto fotos de mi sala.`;
    return `https://wa.me/525516406963?text=${encodeURIComponent(text)}`;
  };

  const updateSliderFromClientX = (clientX) => {
    const el = sliderFrameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    setSliderPct(Math.max(4, Math.min(96, pct)));
  };

  const togglePiece = (pieceTitle) => {
    setSelectedPieces((prev) => {
      if (prev.includes(pieceTitle)) {
        return prev.length > 1 ? prev.filter((item) => item !== pieceTitle) : prev;
      }
      return [...prev, pieceTitle];
    });
  };

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    if (!clientName.trim() || !clientContact.trim()) return;

    setIsSubmitting(true);
    const piecesSummary = selectedPieces.join(', ');
    const summaryText = `Cotizador Tapicería de Salas:\n- Piezas: ${piecesSummary}\n- Textil: ${selectedTextile}\n- Alcance: ${selectedDepth}\n- Zona CDMX: ${clientZone || 'No especificada'}`;

    try {
      await sendFormSubmit(
        {
          'Nombre Completo': clientName,
          'Medio de Contacto': clientContact,
          'Piezas a Renovar': piecesSummary,
          'Textil Seleccionado': selectedTextile,
          'Nivel de Renovación': selectedDepth,
          'Colonia / Zona CDMX': clientZone || 'No especificada',
          'Origen': 'Landing Tapicería de Salas',
        },
        `Cotización Tapicería de Salas — ${clientName}`
      );

      await submitWixLead({
        name: clientName,
        phone: !clientContact.includes('@') ? clientContact : '',
        email: clientContact.includes('@') ? clientContact : '',
        spaceType: `Tapicería de Salas (${piecesSummary})`,
        styleTheme: `${selectedTextile} · ${selectedDepth}`,
        areaSize: clientZone || 'CDMX',
        service: 'Tapicería de Salas',
        source: 'Landing Tapicería de Salas',
        message: summaryText,
      }).catch(() => {});

      setIsSuccess(true);
    } catch {
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToChapter = (chapterIdx) => {
    const wrapper = stageWrapperRef.current;
    if (!wrapper) return;
    const totalScrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    const targets = [0.3, 0.56, 0.84];
    window.scrollTo({
      top: wrapper.offsetTop + totalScrollable * targets[chapterIdx],
      behavior: 'smooth',
    });
  };

  return (
    <div className="tap-salas-page page-enter">
      {/* ═══ SECTIONS 1 & 2: UNIFIED 320VH APPLE HERO + STICKY 3D TURNTABLE ═══ */}
      <section className="ts-hero-track" ref={stageWrapperRef}>
        <div className="ts-hero-sticky">
          {/* Warm Studio Alabaster Backdrop */}
          <div className="ts-studio-glow" aria-hidden="true" />
          <div className="ts-cad-crosshair" aria-hidden="true" />

          {/* Levitating 3D Sofa + Tactile Orbital Satellites */}
          <TapiceriaSalas3DStage
            activeSwatch={activeSwatch}
            scrollProgressRef={scrollProgressRef}
          />

          {/* Top Editorial Hero Content (fades cleanly as sticky turntable starts) */}
          <div className={`ts-hero-top-layer ${heroFaded ? 'is-faded' : ''}`}>
            <div className="ts-hero-pill">
              <span className="ts-pill-dot" />
              <span>TAPICERÍA DE SALAS · TALLER PROPIO EN CDMX</span>
            </div>

            <h1 className="ts-hero-title">
              <span>Tu sala favorita.</span>{' '}
              <em className="ts-serif-italic">Mejor que nueva</em>
              <span className="ts-gold-dot">.</span>
            </h1>

            <p className="ts-hero-subtitle">
              Reconstrucción interior en 5 capas y más de 200 textiles antimanchas y pet-friendly.
              Estrena en 12 días ahorrando hasta 50%.
            </p>
          </div>

          {/* Left Sticky Editorial Turntable Chapters (appear as you scroll) */}
          <div className={`ts-turntable-chapters ${activeChapter >= 0 ? 'is-visible' : ''}`}>
            {TURNTABLE_CHAPTERS.map((chap, idx) => (
              <article
                key={chap.num}
                className={`ts-chapter-card ${activeChapter === idx ? 'is-active' : ''}`}
              >
                <span className="ts-chapter-kicker">{chap.kicker}</span>
                <h2 className="ts-chapter-title">{chap.title}</h2>
                <p className="ts-chapter-body">{chap.body}</p>
                <div className="ts-chapter-dots">
                  {TURNTABLE_CHAPTERS.map((dotItem, dIdx) => (
                    <button
                      key={dotItem.num}
                      type="button"
                      className={`ts-chapter-dot ${activeChapter === dIdx ? 'is-active' : ''}`}
                      onClick={() => scrollToChapter(dIdx)}
                      aria-label={`Ir al capítulo ${dotItem.num}`}
                    />
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* Persistent Bottom Control Deck: Live Swatch Bar + Hero Conversion CTAs */}
          <div className="ts-hero-bottom-deck">
            {/* Live Material Swatch Selector */}
            <div className="ts-swatch-dock">
              <div className="ts-swatch-meta">
                <span className="ts-swatch-hint">↻ ARRASTRA EN 360° O PRUEBA UN TEXTIL</span>
                <span className="ts-swatch-active-name">
                  <strong>{activeSwatch.name}</strong> — {activeSwatch.tag}
                </span>
              </div>

              <div className="ts-swatch-list" role="radiogroup" aria-label="Selector de textil en vivo">
                {FABRIC_SWATCHES.map((sw, idx) => (
                  <button
                    key={sw.id}
                    type="button"
                    role="radio"
                    aria-checked={activeSwatchIdx === idx}
                    aria-label={sw.name}
                    className={`ts-swatch-btn ${activeSwatchIdx === idx ? 'is-active' : ''}`}
                    onClick={() => handleSelectSwatch(idx)}
                    title={sw.name}
                  >
                    <span
                      className="ts-swatch-circle"
                      style={{ backgroundColor: sw.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Conversion Actions (prominent in Hero, compact during Turntable) */}
            <div className={`ts-hero-cta-row ${heroFaded ? 'is-compact' : ''}`}>
              <div className="ts-cta-buttons">
                <a
                  href={buildWhatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ts-btn-primary"
                >
                  <span>Cotizar mi sala por WhatsApp</span>
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>

                <a href="#cotizar-sala" className="ts-btn-secondary">
                  <span>Cotizador en 30 segundos ↓</span>
                </a>
              </div>

              <div className="ts-trust-pills">
                <span>Recolección y entrega $0 CDMX</span>
                <span className="ts-trust-sep">·</span>
                <span>Muestrario físico en tu casa</span>
                <span className="ts-trust-sep">·</span>
                <span>3 años de garantía escrita</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 3: DARK APPLE-PRO STICKY ISOMETRIC 5-LAYER ANATOMY ═══ */}
      <TapiceriaSalasIsometric />

      {/* ═══ SECTION 4: FLOATING METRICS, BEFORE/AFTER & SALES BENTO ═══ */}
      <section className="ts-proof-section" ref={metricsSectionRef}>
        <div className="ts-container">
          {/* 3 Floating Glass Stat Pods */}
          <div className="ts-stat-pods">
            <div
              className="ts-stat-pod"
              ref={(el) => { statPodRefs.current[0] = el; }}
            >
              <span className="ts-stat-kicker">[AHORRO INTELIGENTE]</span>
              <strong className="ts-stat-value">Hasta -50%</strong>
              <p className="ts-stat-label">vs. comprar una sala nueva de la misma gama de madera.</p>
            </div>

            <div
              className="ts-stat-pod ts-stat-pod-highlight"
              ref={(el) => { statPodRefs.current[1] = el; }}
            >
              <span className="ts-stat-kicker">[TIEMPO RÉCORD]</span>
              <strong className="ts-stat-value">10–15 Días</strong>
              <p className="ts-stat-label">Entrega garantizada por escrito desde la recolección.</p>
            </div>

            <div
              className="ts-stat-pod"
              ref={(el) => { statPodRefs.current[2] = el; }}
            >
              <span className="ts-stat-kicker">[LOGÍSTICA CDMX]</span>
              <strong className="ts-stat-value">$0 MXN</strong>
              <p className="ts-stat-label">Recolección, embalaje acolchado y entrega final sin costo.</p>
            </div>
          </div>

          {/* Interactive 3-Option Before / After Sala Slider */}
          <div className="ts-ba-block">
            <div className="ts-section-header">
              <span className="ts-eyebrow">RESULTADOS REALES</span>
              <h2 className="ts-section-title">
                Antes y <em>después</em>
                <span className="ts-gold-dot">.</span>
              </h2>
              <p className="ts-section-sub">
                Elige un proyecto y desliza para comparar el desgaste original contra la
                restauración confeccionada en nuestro taller.
              </p>
            </div>

            {/* 3 Project Option Tabs (Velvet Style) */}
            <div className="ts-ba-tabs" role="tablist" aria-label="Proyectos de antes y después">
              {BA_PROJECTS.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={activeBaIdx === idx}
                  className={`ts-ba-tab ${activeBaIdx === idx ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveBaIdx(idx);
                    setSliderPct(50);
                    setActiveHotspot(null);
                  }}
                >
                  <span className="ts-ba-tab-num">{proj.num}</span>
                  <span>{proj.title}</span>
                </button>
              ))}
            </div>

            {/* Hidden image preload cache for instant tab switching */}
            <div style={{ display: 'none' }} aria-hidden="true">
              {BA_PROJECTS.map((proj) => (
                <span key={proj.id}>
                  <img src={proj.before} alt="" />
                  <img src={proj.after} alt="" />
                </span>
              ))}
            </div>

            <div
              className="ts-ba-frame"
              ref={sliderFrameRef}
              onPointerDown={(e) => {
                isDraggingSliderRef.current = true;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                updateSliderFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (isDraggingSliderRef.current) {
                  updateSliderFromClientX(e.clientX);
                }
              }}
              onPointerUp={() => { isDraggingSliderRef.current = false; }}
              onPointerCancel={() => { isDraggingSliderRef.current = false; }}
            >
              {/* AFTER Layer */}
              <img
                src={activeBa.after}
                alt={`${activeBa.title} — después de tapicería por Grupo CAB Studio`}
                className="ts-ba-img"
                draggable="false"
              />
              <span
                className="ts-ba-badge right"
                style={{ opacity: sliderPct < 86 ? 1 : 0 }}
              >
                Después
              </span>

              {/* Hotspots visible on After side */}
              {activeBa.hotspots.map((spot) => {
                const isRevealed = spot.x > sliderPct;
                const isActive = activeHotspot === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    className={`ts-hotspot ${isRevealed ? 'is-revealed' : ''} ${isActive ? 'is-open' : ''}`}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveHotspot(isActive ? null : spot.id);
                    }}
                    aria-label={spot.text}
                  >
                    <span className="ts-hotspot-dot" />
                    <span className="ts-hotspot-tip">{spot.text}</span>
                  </button>
                );
              })}

              {/* BEFORE Layer clipped */}
              <div
                className="ts-ba-before-layer"
                style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
              >
                <img
                  src={activeBa.before}
                  alt={`${activeBa.title} — antes de restauración`}
                  className="ts-ba-img"
                  draggable="false"
                />
                <span
                  className="ts-ba-badge left"
                  style={{ opacity: sliderPct > 14 ? 1 : 0 }}
                >
                  Antes
                </span>
              </div>

              {/* Divider Handle */}
              <div className="ts-ba-divider" style={{ left: `${sliderPct}%` }}>
                <div className="ts-ba-handle" aria-hidden="true">
                  <span>‹ ›</span>
                </div>
              </div>
            </div>

            {/* Drag Hint & 3-Column Spec Bar */}
            <div className="ts-ba-drag-hint">
              <span>‹</span>
              <span>Arrastra para comparar</span>
              <span>›</span>
            </div>

            <div className="ts-ba-details">
              <div className="ts-ba-detail">
                <span className="ts-ba-detail-label">Proyecto</span>
                <strong className="ts-ba-detail-value">{activeBa.title}</strong>
              </div>
              <div className="ts-ba-detail">
                <span className="ts-ba-detail-label">Tela</span>
                <strong className="ts-ba-detail-value">{activeBa.fabric}</strong>
              </div>
              <div className="ts-ba-detail">
                <span className="ts-ba-detail-label">Tiempo</span>
                <strong className="ts-ba-detail-value">{activeBa.time}</strong>
              </div>
            </div>
          </div>

          {/* 4-Card Apple Sales Bento Grid */}
          <div className="ts-bento-block">
            <div className="ts-bento-grid">
              {/* Card 1: 7 cols */}
              <div className="ts-bento-card ts-bento-7 ts-bento-stone">
                <span className="ts-bento-tag">01 // VISITA SIN COSTO EN CDMX</span>
                <h3 className="ts-bento-title">
                  Llevamos +200 muestras físicas directo a tu sala.
                </h3>
                <p className="ts-bento-desc">
                  Nada de adivinar en pantalla. Nuestros asesores visitan tu hogar con muestrarios de
                  bouclé, lino, terciopelo antimanchas y pieles para que elijas el tono bajo la luz
                  real de tu espacio.
                </p>
                <div className="ts-bento-swatches">
                  {FABRIC_SWATCHES.map((s) => (
                    <span
                      key={s.id}
                      className="ts-bento-chip"
                      style={{ backgroundColor: s.hex }}
                      title={s.name}
                    />
                  ))}
                  <span className="ts-bento-more">+195 textiles</span>
                </div>
              </div>

              {/* Card 2: 5 cols */}
              <div className="ts-bento-card ts-bento-5 ts-bento-obsidian">
                <span className="ts-bento-tag gold">02 // CERO ESTRÉS</span>
                <h3 className="ts-bento-title">
                  Logística redonda gratis en CDMX y Área Metropolitana.
                </h3>
                <p className="ts-bento-desc">
                  Retiramos tu sala con embalaje acolchado profesional, la renovamos en nuestro taller
                  y la instalamos lista en tu hogar sin cargos ocultos de flete.
                </p>
                <span className="ts-bento-metric">$0 MXN FLETE</span>
              </div>

              {/* Card 3: 5 cols with real Studio CAB workshop image */}
              <div className="ts-bento-card ts-bento-5 ts-bento-photo">
                <img
                  src="/taller/DSC09051.jpg"
                  alt="Taller propio de carpintería y tapicería Grupo CAB Studio en CDMX"
                  className="ts-bento-bg-img"
                />
                <div className="ts-bento-photo-overlay" />
                <div className="ts-bento-photo-content">
                  <span className="ts-bento-tag gold">03 // TALLER PROPIO</span>
                  <h3 className="ts-bento-title">
                    Ebanistería + Tapicería bajo el mismo techo.
                  </h3>
                  <p className="ts-bento-desc">
                    Si quieres modernizar brazos, modificar altura del respaldo o estrenar patas de
                    nogal y latón, lo fabricamos sin intermediarios.
                  </p>
                </div>
              </div>

              {/* Card 4: 7 cols */}
              <div className="ts-bento-card ts-bento-7 ts-bento-alabaster">
                <span className="ts-bento-tag">04 // COTIZACIÓN EXPRESS</span>
                <h3 className="ts-bento-title">
                  Diagnóstico en 5 minutos por foto + Garantía escrita de 3 años.
                </h3>
                <p className="ts-bento-desc">
                  Mándanos una foto de tu sala por WhatsApp y recibe un estimado claro de telas,
                  espumas y fecha de entrega hoy mismo.
                </p>
                <a
                  href={buildWhatsappHref('SW- Hola Studio CAB. Quiero enviar fotos de mi sala para recibir un diagnóstico y cotización express.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ts-bento-cta"
                >
                  <span>Enviar foto por WhatsApp ahora</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 4B: APPLE 3D SPATIAL REVIEWS & FLOATING PROOF ═══ */}
      <TapiceriaSalasReviews onApplyTextile={(tex) => setSelectedTextile(tex)} />

      {/* ═══ SECTION 5: TAILORED 3-STEP "COTIZADOR EXPRESS DE SALAS" ═══ */}
      <section className="ts-quote-section" id="cotizar-sala">
        <div className="ts-container">
          <div className="ts-quote-card">
            <div className="ts-quote-header">
              <span className="ts-eyebrow">COTIZADOR EXPRESS // 30 SEGUNDOS</span>
              <h2 className="ts-section-title">
                Configura la renovación <em>de tu sala</em>
                <span className="ts-gold-dot">.</span>
              </h2>
              <p className="ts-section-sub">
                Selecciona tus piezas, textil y nivel de restauración para recibir tu presupuesto sin
                compromiso.
              </p>
            </div>

            {isSuccess ? (
              <div className="ts-quote-success">
                <div className="ts-success-check">✓</div>
                <h3 className="ts-success-title">Solicitud recibida, {clientName}</h3>
                <p className="ts-success-desc">
                  Registramos tu configuración para{' '}
                  <strong>{selectedPieces.join(', ')}</strong> en acabado{' '}
                  <strong>{selectedTextile}</strong> ({selectedDepth}). Un especialista de Grupo CAB
                  Studio se comunicará contigo por <strong>{clientContact}</strong>.
                </p>

                <div className="ts-success-actions">
                  <a
                    href={buildWhatsappHref(
                      `SW- Hola Studio CAB, soy ${clientName}. Acabo de enviar mi cotización para ${selectedPieces.join(', ')} en ${selectedTextile} (${selectedDepth}). Te mando fotos de mi sala para afinar el precio exacto.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ts-btn-primary"
                  >
                    <span>Enviar fotos de mi sala por WhatsApp para precio exacto →</span>
                  </a>

                  <button
                    type="button"
                    className="ts-btn-secondary"
                    onClick={() => {
                      setIsSuccess(false);
                      setQuoteStep(1);
                    }}
                  >
                    <span>Cotizar otra sala</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="ts-quote-form">
                {/* Stepper Progress */}
                <div className="ts-stepper">
                  {[
                    { num: 1, label: '01. Tus Piezas' },
                    { num: 2, label: '02. Textil y Capas' },
                    { num: 3, label: '03. Tus Datos' },
                  ].map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      className={`ts-step-tab ${quoteStep === s.num ? 'is-active' : ''} ${quoteStep > s.num ? 'is-done' : ''}`}
                      onClick={() => setQuoteStep(s.num)}
                    >
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>

                {/* STEP 1: Pieces Multi-select */}
                {quoteStep === 1 && (
                  <div className="ts-step-panel">
                    <p className="ts-step-prompt">
                      ¿Qué piezas quieres tapizar? <span>(Puedes elegir varias)</span>
                    </p>
                    <div className="ts-pieces-grid">
                      {PIECE_OPTIONS.map((piece) => {
                        const active = selectedPieces.includes(piece.title);
                        return (
                          <button
                            key={piece.id}
                            type="button"
                            className={`ts-piece-btn ${active ? 'is-selected' : ''}`}
                            onClick={() => togglePiece(piece.title)}
                          >
                            <span className="ts-piece-check">{active ? '✓' : '+'}</span>
                            <strong className="ts-piece-title">{piece.title}</strong>
                            <span className="ts-piece-sub">{piece.sub}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="ts-step-footer">
                      <a
                        href={buildWhatsappHref()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ts-wa-direct-link"
                      >
                        O cotizar directo por WhatsApp ahora →
                      </a>
                      <button
                        type="button"
                        className="ts-btn-primary"
                        onClick={() => setQuoteStep(2)}
                      >
                        <span>Siguiente: Textil y Alcance →</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Textile & Depth */}
                {quoteStep === 2 && (
                  <div className="ts-step-panel">
                    <p className="ts-step-prompt">Elige el acabado textil preferido:</p>
                    <div className="ts-chips-row">
                      {TEXTILE_OPTIONS.map((tex) => (
                        <button
                          key={tex}
                          type="button"
                          className={`ts-chip-btn ${selectedTextile === tex ? 'is-selected' : ''}`}
                          onClick={() => setSelectedTextile(tex)}
                        >
                          {tex}
                        </button>
                      ))}
                    </div>

                    <p className="ts-step-prompt ts-mt-md">Nivel de intervención:</p>
                    <div className="ts-depth-grid">
                      {DEPTH_OPTIONS.map((dep) => (
                        <button
                          key={dep.id}
                          type="button"
                          className={`ts-depth-btn ${selectedDepth === dep.title ? 'is-selected' : ''}`}
                          onClick={() => setSelectedDepth(dep.title)}
                        >
                          <strong>{dep.title}</strong>
                          <span>{dep.desc}</span>
                        </button>
                      ))}
                    </div>

                    <div className="ts-step-footer">
                      <button
                        type="button"
                        className="ts-btn-secondary"
                        onClick={() => setQuoteStep(1)}
                      >
                        ← Atrás
                      </button>
                      <button
                        type="button"
                        className="ts-btn-primary"
                        onClick={() => setQuoteStep(3)}
                      >
                        <span>Siguiente: Recibir Cotización →</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Contact Details */}
                {quoteStep === 3 && (
                  <div className="ts-step-panel">
                    <div className="ts-summary-pill">
                      <strong>Resumen:</strong> {selectedPieces.join(', ')} · {selectedTextile} ·{' '}
                      {selectedDepth}
                    </div>

                    <div className="ts-inputs-grid">
                      <label className="ts-field">
                        <span>Nombre completo *</span>
                        <input
                          type="text"
                          required
                          placeholder="Ej. Sofía Martínez"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                        />
                      </label>

                      <label className="ts-field">
                        <span>WhatsApp o Correo *</span>
                        <input
                          type="text"
                          required
                          placeholder="Ej. 55 1234 5678 o correo@dominio.com"
                          value={clientContact}
                          onChange={(e) => setClientContact(e.target.value)}
                        />
                      </label>

                      <label className="ts-field ts-field-full">
                        <span>Colonia / Alcaldía en CDMX (opcional — para agendar muestrario)</span>
                        <input
                          type="text"
                          placeholder="Ej. Polanco, Roma Norte, Del Valle, Coyoacán..."
                          value={clientZone}
                          onChange={(e) => setClientZone(e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="ts-step-footer">
                      <button
                        type="button"
                        className="ts-btn-secondary"
                        onClick={() => setQuoteStep(2)}
                      >
                        ← Atrás
                      </button>

                      <div className="ts-submit-group">
                        <a
                          href={buildWhatsappHref()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ts-wa-direct-link"
                        >
                          Enviar directo por WhatsApp
                        </a>
                        <button
                          type="submit"
                          className="ts-btn-primary"
                          disabled={isSubmitting}
                        >
                          <span>
                            {isSubmitting ? 'Enviando...' : 'Solicitar Presupuesto Gratis →'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ═══ FLOATING STICKY BOTTOM SALES BAR ═══ */}
      <div className={`ts-floating-bar ${showFloatingBar ? 'is-visible' : ''}`}>
        <div className="ts-floating-info">
          <span
            className="ts-floating-swatch"
            style={{ backgroundColor: activeSwatch.hex }}
          />
          <div className="ts-floating-text">
            <strong>Tapicería de Salas · {activeSwatch.name}</strong>
            <span>Recolección gratis CDMX · 3 años de garantía</span>
          </div>
        </div>
        <div className="ts-floating-actions">
          <a href="#cotizar-sala" className="ts-floating-link">
            Cotizador
          </a>
          <a
            href={buildWhatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="ts-floating-cta"
          >
            Cotizar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
