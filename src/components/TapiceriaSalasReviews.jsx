import { useEffect, useRef, useState } from 'react';

const FEATURED_REVIEWS = [
  {
    id: 'polanco',
    author: 'Mariana & Rodrigo C.',
    zone: 'Polanco · CDMX',
    piece: 'Sala en L Seccional',
    swatchName: 'Bouclé Marfil',
    swatchHex: '#EFE8DA',
    quoteTextile: 'Bouclé Editorial',
    scope: 'Restauración 5 Capas + HR 35 kg',
    days: '12 días',
    quote:
      'Pensamos en comprar una sala nueva de casi $90 mil pesos. Grupo CAB reforzó el casco original, cambió toda la espuma y la tapizó en bouclé marfil. Quedó literalmente de galería y ahorramos más de la mitad.',
  },
  {
    id: 'roma',
    author: 'Alejandro V.',
    zone: 'Roma Norte · CDMX',
    piece: 'Sofá 3 Plazas + Love Seat',
    swatchName: 'Terciopelo Bosque',
    swatchHex: '#2E4337',
    quoteTextile: 'Terciopelo Pet-Friendly',
    scope: 'Textil Pet-Friendly + Cincha Italiana',
    days: '11 días',
    quote:
      'Tenemos dos gatos y la sala anterior estaba destrozada. Con el terciopelo pet-friendly y el retensado de resortes se siente firme, silenciosa y cero marcas de uñas. Llevaron el muestrario a domicilio y el trato fue impecable.',
  },
  {
    id: 'pedregal',
    author: 'Valeria S.',
    zone: 'Jardines del Pedregal · CDMX',
    piece: 'Sofá Modular 4 Plazas',
    swatchName: 'Lino Arena',
    swatchHex: '#CBB99F',
    quoteTextile: 'Lino Antimanchas',
    scope: 'Escudo Antimanchas + Guata 250 g',
    days: '14 días',
    quote:
      'Se cayó café a la semana de entregarla y literalmente resbaló en gotas con un paño húmedo. Además cumplieron el día exacto de entrega con recolección y embalaje sin cobrarnos un peso extra.',
  },
  {
    id: 'del-valle',
    author: 'Fernando M.',
    zone: 'Del Valle · CDMX',
    piece: 'Sofá Vintage + 2 Butacas',
    swatchName: 'Piel Cognac',
    swatchHex: '#8C4D2D',
    quoteTextile: 'Piel / Vinil Premium',
    scope: 'Patas en Nogal + Costura Francesa',
    days: '13 días',
    quote:
      'Tenía una sala heredada con madera sólida increíble pero cojines totalmente hundidos. Reconstruyeron los asientos desde las bandas elásticas y las costuras en vivo quedaron milimétricas. Ya no se fabrican muebles así.',
  },
  {
    id: 'condesa',
    author: 'Camila R.',
    zone: 'Condesa · CDMX',
    piece: 'Sofá 3 Plazas + Ottoman',
    swatchName: 'Grafito Pet-Friendly',
    swatchHex: '#363A40',
    quoteTextile: 'Terciopelo Pet-Friendly',
    scope: 'Restauración Integral 5 Capas',
    days: '10 días',
    quote:
      'Mandé tres fotos por WhatsApp en la mañana y en diez minutos tenía opciones claras y cita con muestrarios físicos en mi departamento. En diez días hábiles ya estábamos estrenando sala sin movernos de casa.',
  },
];

const MICRO_REVIEWS = [
  { quote: 'Ahorré 45% vs. tienda y la espuma HR es otro mundo.', author: 'Sofía L. · Lomas' },
  { quote: 'Cero rayones de perro en el textil nuevo tras 6 meses.', author: 'Diego P. · Nápoles' },
  { quote: 'Puntuales al día y flete gratis real en CDMX.', author: 'Claudia G. · Santa Fe' },
  { quote: 'Las costuras parecen de firma italiana, detalle milimétrico.', author: 'Héctor B. · Anzures' },
  { quote: 'El muestrario en casa bajo nuestra luz definió todo.', author: 'Paulina T. · Coyoacán' },
  { quote: 'Revivieron una sala en L de 12 años en solo 12 días.', author: 'Andrés K. · Juárez' },
];

const getRelativeOffset = (idx, current, total = 5) =>
  ((idx - current + total + Math.floor(total / 2)) % total) - Math.floor(total / 2);

/**
 * Apple-style 3D spatial reviews deck and infinite floating micro-reviews ribbon.
 */
export default function TapiceriaSalasReviews({ onApplyTextile }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const centerCardRef = useRef(null);
  const touchStartXRef = useRef(null);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % FEATURED_REVIEWS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleStep = (dir) => {
    setActiveIdx((prev) => (prev + dir + FEATURED_REVIEWS.length) % FEATURED_REVIEWS.length);
  };

  const handleCardMouseMove = (e) => {
    if (window.innerWidth <= 991 || !centerCardRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const rx = ((0.5 - ny) * 8).toFixed(2);
    const ry = ((nx - 0.5) * 10).toFixed(2);

    centerCardRef.current.style.setProperty('--rx', `${rx}deg`);
    centerCardRef.current.style.setProperty('--ry', `${ry}deg`);
    centerCardRef.current.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    centerCardRef.current.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
  };

  const handleCardMouseLeave = () => {
    if (!centerCardRef.current) return;
    centerCardRef.current.style.setProperty('--rx', '0deg');
    centerCardRef.current.style.setProperty('--ry', '0deg');
    centerCardRef.current.style.setProperty('--mx', '50%');
    centerCardRef.current.style.setProperty('--my', '50%');
  };

  const handleApplyAndScroll = (quoteTextile) => {
    onApplyTextile?.(quoteTextile);
    const target = document.getElementById('cotizar-sala');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      className="ts-reviews-section"
      id="resenas-salas"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="ts-reviews-ambient" aria-hidden="true" />

      <div className="ts-container ts-reviews-inner">
        {/* Verified Rating Pill & Headline */}
        <div className="ts-reviews-header">
          <div className="ts-reviews-rating-pill">
            <span className="ts-reviews-stars" aria-label="4.9 de 5 estrellas">
              ★★★★★
            </span>
            <span className="ts-reviews-score">4.9 / 5.0</span>
            <span className="ts-reviews-sep">·</span>
            <span>+350 Salas Renovadas en CDMX</span>
            <span className="ts-reviews-sep ts-hide-xs">·</span>
            <span className="ts-hide-xs">Clientes Verificados</span>
          </div>

          <h2 className="ts-reviews-title">
            Salas que vuelven a ser{' '}
            <em>el centro de la casa</em>
            <span className="ts-gold-dot">.</span>
          </h2>
        </div>

        {/* Interactive 3D Perspective Floating Deck */}
        <div
          className="ts-reviews-stage"
          onTouchStart={(e) => {
            if (e.touches?.[0]) touchStartXRef.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null || !e.changedTouches?.[0]) return;
            const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
            if (deltaX < -40) handleStep(1);
            if (deltaX > 40) handleStep(-1);
            touchStartXRef.current = null;
          }}
        >
          {FEATURED_REVIEWS.map((review, idx) => {
            const rel = getRelativeOffset(idx, activeIdx, FEATURED_REVIEWS.length);
            const stateClass =
              rel === 0
                ? 'is-center'
                : rel === -1
                  ? 'is-prev'
                  : rel === 1
                    ? 'is-next'
                    : 'is-far';
            const isCenter = rel === 0;

            return (
              <article
                key={review.id}
                className={`ts-review-3d-card ${stateClass}`}
                onClick={() => {
                  if (!isCenter) setActiveIdx(idx);
                }}
                onMouseMove={isCenter ? handleCardMouseMove : undefined}
                onMouseLeave={isCenter ? handleCardMouseLeave : undefined}
                aria-hidden={Math.abs(rel) > 1}
              >
                <div
                  className="ts-review-tilt-inner"
                  ref={isCenter ? centerCardRef : null}
                >
                  <div className="ts-review-specular" aria-hidden="true" />

                  <div className="ts-review-card-top">
                    <div className="ts-review-stars-block">
                      <span className="ts-review-card-stars">★★★★★</span>
                      <span className="ts-review-zone">{review.zone}</span>
                    </div>

                    <div className="ts-review-swatch-badge">
                      <span
                        className="ts-review-swatch-orb"
                        style={{ backgroundColor: review.swatchHex }}
                      />
                      <span>{review.swatchName}</span>
                    </div>
                  </div>

                  <blockquote className="ts-review-quote">
                    “{review.quote}”
                  </blockquote>

                  <div className="ts-review-meta-grid">
                    <div className="ts-review-meta-item">
                      <span>PIEZA</span>
                      <strong>{review.piece}</strong>
                    </div>
                    <div className="ts-review-meta-item">
                      <span>INTERVENCIÓN</span>
                      <strong>{review.scope}</strong>
                    </div>
                    <div className="ts-review-meta-item">
                      <span>ENTREGA</span>
                      <strong>{review.days}</strong>
                    </div>
                  </div>

                  <div className="ts-review-card-footer">
                    <div className="ts-review-author">
                      <strong>{review.author}</strong>
                      <span>Cliente Verificado CAB</span>
                    </div>

                    <button
                      type="button"
                      className="ts-review-apply-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyAndScroll(review.quoteTextile);
                      }}
                    >
                      <span>Quiero un acabado así ↓</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Navigation Controls */}
        <div className="ts-reviews-controls">
          <button
            type="button"
            className="ts-review-nav-btn"
            onClick={() => handleStep(-1)}
            aria-label="Reseña anterior"
          >
            ←
          </button>

          <div className="ts-review-dots" role="tablist" aria-label="Seleccionar reseña">
            {FEATURED_REVIEWS.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                aria-label={`Ver reseña de ${r.author}`}
                className={`ts-review-dot ${activeIdx === idx ? 'is-active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              />
            ))}
          </div>

          <button
            type="button"
            className="ts-review-nav-btn"
            onClick={() => handleStep(1)}
            aria-label="Siguiente reseña"
          >
            →
          </button>
        </div>
      </div>

      {/* Floating Infinite Micro-Reviews Ribbon */}
      <div className="ts-reviews-marquee" aria-label="Más opiniones de clientes">
        <div className="ts-reviews-track">
          {[...MICRO_REVIEWS, ...MICRO_REVIEWS].map((item, i) => (
            <div className="ts-micro-pill" key={`${item.author}-${i}`}>
              <span className="ts-micro-star">★ 5.0</span>
              <span className="ts-micro-quote">“{item.quote}”</span>
              <span className="ts-micro-author">— {item.author}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
