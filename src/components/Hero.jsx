import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import './Hero.css';

const DISCIPLINES = [
  {
    id: 'arquitectura',
    num: '01',
    title: 'Arquitectura',
    subtitle: 'Espacio, estructura y luz natural',
    location: 'Obra Residencial & Comercial · CDMX',
    image: '/interiorismo_residencial.png',
  },
  {
    id: 'interiores',
    num: '02',
    title: 'Diseño de Interiores',
    subtitle: 'Atmósfera, proporción y materialidad noble',
    location: 'Curaduría Integral Llave en Mano · CDMX',
    image: '/projects/condesa_after.png',
  },
  {
    id: 'mobiliario',
    num: '03',
    title: 'Muebles sobre Diseño',
    subtitle: 'Ebanistería arquitectónica de precisión',
    location: 'Manufactura en Taller Propio · CDMX',
    image: '/carpinteria_diseno.png',
  },
];

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uTexCurrent;
  uniform sampler2D uTexNext;
  uniform vec2 uResolution;
  uniform float uTexAspectCurrent;
  uniform float uTexAspectNext;
  uniform float uTransition;
  uniform float uIntro;
  uniform float uBlueprintMode;
  uniform vec2 uMouse;
  uniform vec2 uLensPos;
  uniform float uLensStrength;
  uniform float uTime;

  varying vec2 vUv;

  vec2 getCoverUv(vec2 uv, vec2 res, float imgAspect, float zoom, vec2 parallax) {
    float screenAspect = res.x / max(res.y, 1.0);
    vec2 ratio = vec2(
      min(screenAspect / imgAspect, 1.0),
      min(imgAspect / screenAspect, 1.0)
    );
    vec2 centered = (uv - 0.5) * ratio / zoom + 0.5 + parallax;
    return clamp(centered, 0.002, 0.998);
  }

  float luma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  vec3 computeBlueprint(sampler2D tex, vec2 uv, vec2 texel) {
    float tl = luma(texture2D(tex, uv + vec2(-texel.x,  texel.y)).rgb);
    float t  = luma(texture2D(tex, uv + vec2( 0.0,       texel.y)).rgb);
    float tr = luma(texture2D(tex, uv + vec2( texel.x,  texel.y)).rgb);
    float l  = luma(texture2D(tex, uv + vec2(-texel.x,  0.0    )).rgb);
    float c  = luma(texture2D(tex, uv).rgb);
    float r  = luma(texture2D(tex, uv + vec2( texel.x,  0.0    )).rgb);
    float bl = luma(texture2D(tex, uv + vec2(-texel.x, -texel.y)).rgb);
    float b  = luma(texture2D(tex, uv + vec2( 0.0,      -texel.y)).rgb);
    float br = luma(texture2D(tex, uv + vec2( texel.x, -texel.y)).rgb);

    float gx = -tl - 2.0 * l - bl + tr + 2.0 * r + br;
    float gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
    float grad = length(vec2(gx, gy));

    float fineEdge = smoothstep(0.055, 0.28, grad);
    float boldEdge = smoothstep(0.22, 0.62, grad);

    // Subtle architectural CAD grid in CSS pixel space
    vec2 px = vUv * uResolution;
    float minorGrid = step(0.978, max(fract(px.x / 48.0), fract(px.y / 48.0))) * 0.045;
    float majorGrid = step(0.992, max(fract(px.x / 240.0), fract(px.y / 240.0))) * 0.085;

    vec3 obsidian = vec3(0.047, 0.055, 0.068);
    vec3 tonalWash = vec3(0.09, 0.095, 0.105) * c;
    vec3 ivoryLine = vec3(0.94, 0.91, 0.84);
    vec3 brassLine = vec3(0.937, 0.749, 0.016);

    vec3 col = obsidian + tonalWash + ivoryLine * (minorGrid + majorGrid);
    col = mix(col, ivoryLine * 0.88, fineEdge * 0.82);
    col = mix(col, brassLine, boldEdge * 0.68);
    return col;
  }

  void main() {
    vec2 parallax = (uMouse - 0.5) * vec2(-0.018, -0.014);
    float introZoom = mix(1.09, 1.03, uIntro);

    // Architectural vertical louver transition across 10 tectonic slats
    float slats = 10.0;
    float slatIndex = floor(vUv.x * slats) / slats;
    float slatLocal = fract(vUv.x * slats);
    float stagger = slatIndex * 0.28;
    float localT = clamp((uTransition * 1.28 - stagger), 0.0, 1.0);
    float easedT = localT * localT * (3.0 - 2.0 * localT);

    float displace = sin(easedT * 3.14159265) * 0.035;
    vec2 uvCurr = getCoverUv(
      vUv + vec2(displace * (0.5 - slatLocal), 0.0),
      uResolution,
      uTexAspectCurrent,
      introZoom + easedT * 0.04,
      parallax
    );
    vec2 uvNext = getCoverUv(
      vUv - vec2((1.0 - easedT) * 0.03, 0.0),
      uResolution,
      uTexAspectNext,
      1.07 - easedT * 0.04,
      parallax
    );

    vec2 texel = vec2(1.0 / 1024.0);

    vec3 photoCurr = texture2D(uTexCurrent, uvCurr).rgb;
    vec3 photoNext = texture2D(uTexNext, uvNext).rgb;
    vec3 cadCurr   = computeBlueprint(uTexCurrent, uvCurr, texel);
    vec3 cadNext   = computeBlueprint(uTexNext, uvNext, texel);

    // Mid-transition passes through glowing CAD blueprint state
    float transCadFlash = sin(easedT * 3.14159265);
    vec3 photoMix = mix(photoCurr, photoNext, easedT);
    vec3 cadMix   = mix(cadCurr, cadNext, easedT);

    // Intro sweep: space first appears as architectural CAD, then sunlit reality wipes across
    float introWave = smoothstep(vUv.x * 0.55 + (1.0 - vUv.y) * 0.18, vUv.x * 0.55 + (1.0 - vUv.y) * 0.18 + 0.36, uIntro * 1.28);

    // Interactive cursor drafting loupe (smooth circular architectural X-ray)
    vec2 aspectCorr = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    float distToLens = length((vUv - uLensPos) * aspectCorr);
    float lensRadius = 0.135;
    float lensMask = (1.0 - smoothstep(lensRadius * 0.72, lensRadius, distToLens)) * uLensStrength;
    float lensRing = smoothstep(lensRadius - 0.0025, lensRadius - 0.0008, distToLens)
                   * (1.0 - smoothstep(lensRadius - 0.0008, lensRadius + 0.0018, distToLens))
                   * uLensStrength;

    // Combine CAD reveal factors: intro sweep, transition flash, full blueprint toggle, and cursor lens
    float cadFactor = 1.0 - introWave;
    cadFactor = max(cadFactor, transCadFlash * 0.85);
    cadFactor = max(cadFactor, uBlueprintMode);
    cadFactor = clamp(mix(cadFactor, 1.0 - uBlueprintMode, lensMask * 0.92), 0.0, 1.0);

    // Subtle breathing warm grading on built photo
    vec3 gradedPhoto = pow(photoMix, vec3(1.03)) * vec3(1.01, 0.995, 0.97);
    vec3 finalCol = mix(gradedPhoto, cadMix, cadFactor);

    // Subtle golden ring around active cursor X-ray loupe
    finalCol += vec3(0.937, 0.78, 0.22) * lensRing * 0.55;

    // Subtle slat hairline during transition
    float slatLine = step(0.985, slatLocal) * sin(easedT * 3.14159265) * 0.22;
    finalCol += vec3(0.94, 0.88, 0.68) * slatLine;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export default function Hero({ topEyebrow, fraseCorta, excerptPgina, seoTitle }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [blueprintMode, setBlueprintMode] = useState(false);
  const [entered, setEntered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const glStateRef = useRef({
    uniforms: null,
    textures: [],
    aspects: [1, 1, 1],
    activeIdx: 0,
    transActive: false,
    transStart: 0,
    blueprintTarget: 0,
    mouseTarget: { x: 0.5, y: 0.5 },
    mouseCurrent: { x: 0.5, y: 0.5 },
    lensTarget: 0,
    lensCurrent: 0,
  });

  // Trigger masked typography entrance right after mount
  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 120);
    return () => clearTimeout(t);
  }, []);

  // Sync blueprint toggle target with WebGL render loop
  useEffect(() => {
    glStateRef.current.blueprintTarget = blueprintMode ? 1 : 0;
  }, [blueprintMode]);

  // Initialize Three.js Custom GLSL Shader Engine
  useEffect(() => {
    const container = stageRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const loader = new THREE.TextureLoader();
    const state = glStateRef.current;

    const loadedTextures = DISCIPLINES.map((d, i) => {
      const tex = loader.load(d.image, (loaded) => {
        if (loaded.image && loaded.image.width && loaded.image.height) {
          state.aspects[i] = loaded.image.width / loaded.image.height;
          if (state.uniforms && i === state.activeIdx) {
            state.uniforms.uTexAspectCurrent.value = state.aspects[i];
          }
        }
      });
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      return tex;
    });
    state.textures = loadedTextures;

    const uniforms = {
      uTexCurrent: { value: loadedTextures[0] },
      uTexNext: { value: loadedTextures[0] },
      uResolution: { value: new THREE.Vector2(width, height) },
      uTexAspectCurrent: { value: 1.0 },
      uTexAspectNext: { value: 1.0 },
      uTransition: { value: 0.0 },
      uIntro: { value: 0.0 },
      uBlueprintMode: { value: 0.0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uLensPos: { value: new THREE.Vector2(0.5, 0.5) },
      uLensStrength: { value: 0.0 },
      uTime: { value: 0.0 },
    };
    state.uniforms = uniforms;

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const startTime = performance.now();
    let animId = null;

    const renderLoop = (now) => {
      const elapsed = (now - startTime) * 0.001;
      uniforms.uTime.value = elapsed;

      // Smooth 1.8s CAD-to-Reality intro materialization
      if (uniforms.uIntro.value < 1.0) {
        const rawIntro = Math.max(0, Math.min(1, (elapsed - 0.15) / 1.75));
        uniforms.uIntro.value = 1 - Math.pow(1 - rawIntro, 3);
      }

      // Smooth architectural slat transition between disciplines
      if (state.transActive) {
        const t = Math.min(1, (now - state.transStart) / 1050);
        uniforms.uTransition.value = t;
        if (t >= 1) {
          uniforms.uTexCurrent.value = uniforms.uTexNext.value;
          uniforms.uTexAspectCurrent.value = uniforms.uTexAspectNext.value;
          uniforms.uTransition.value = 0;
          state.transActive = false;
        }
      }

      // Smooth damping for full blueprint toggle
      uniforms.uBlueprintMode.value += (state.blueprintTarget - uniforms.uBlueprintMode.value) * 0.085;

      // Smooth damping for cursor parallax & X-ray drafting lens
      state.mouseCurrent.x += (state.mouseTarget.x - state.mouseCurrent.x) * 0.075;
      state.mouseCurrent.y += (state.mouseTarget.y - state.mouseCurrent.y) * 0.075;
      uniforms.uMouse.value.set(state.mouseCurrent.x, state.mouseCurrent.y);
      uniforms.uLensPos.value.set(state.mouseCurrent.x, state.mouseCurrent.y);

      state.lensCurrent += (state.lensTarget - state.lensCurrent) * 0.09;
      uniforms.uLensStrength.value = state.lensCurrent;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animId) cancelAnimationFrame(animId);
      geometry.dispose();
      material.dispose();
      loadedTextures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  // Trigger discipline change in both React UI and WebGL shader
  const triggerSelect = (nextIdx) => {
    const state = glStateRef.current;
    if (nextIdx === state.activeIdx && !state.transActive) return;

    if (state.uniforms && state.textures[nextIdx]) {
      if (state.transActive) {
        state.uniforms.uTexCurrent.value = state.uniforms.uTexNext.value;
        state.uniforms.uTexAspectCurrent.value = state.uniforms.uTexAspectNext.value;
      }
      state.uniforms.uTexNext.value = state.textures[nextIdx];
      state.uniforms.uTexAspectNext.value = state.aspects[nextIdx] || 1.0;
      state.uniforms.uTransition.value = 0;
      state.transStart = performance.now();
      state.transActive = true;
    }

    state.activeIdx = nextIdx;
    setActiveIdx(nextIdx);
  };

  // Gentle auto-cycle every 6.5s unless paused by user interaction
  useEffect(() => {
    if (isPaused || blueprintMode) return undefined;
    const timer = setInterval(() => {
      const next = (glStateRef.current.activeIdx + 1) % DISCIPLINES.length;
      triggerSelect(next);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused, blueprintMode]);

  const handleStageMouseMove = (e) => {
    if (window.innerWidth <= 991) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1.0 - (e.clientY - rect.top) / rect.height;
    glStateRef.current.mouseTarget = { x, y };

    // Hide X-ray lens when hovering over interactive UI controls so text stays crystal clear
    const overUi = Boolean(e.target.closest('.wow-ui-shield'));
    glStateRef.current.lensTarget = overUi ? 0 : 1;
  };

  const handleStageMouseLeave = () => {
    glStateRef.current.lensTarget = 0;
    glStateRef.current.mouseTarget = { x: 0.5, y: 0.5 };
  };

  const activeItem = DISCIPLINES[activeIdx];
  const isDynamicCity = Boolean(topEyebrow);
  const HeadlineTag = isDynamicCity ? 'h2' : 'h1';
  const manifestoText =
    excerptPgina ||
    fraseCorta ||
    'Del trazo estructural y la luz natural al último ensamble en madera y piedra, ejecutado desde nuestro propio taller en Ciudad de México.';
  const seoImgTitle =
    seoTitle ||
    topEyebrow ||
    'Arquitectura, Diseño de Interiores y Muebles sobre Diseño en CDMX | Grupo CAB Studio';

  return (
    <section
      ref={stageRef}
      className={`wow-hero ${entered ? 'is-entered' : ''}`}
      onMouseMove={handleStageMouseMove}
      onMouseLeave={handleStageMouseLeave}
    >
      {/* Hidden SEO-indexed image for Google Images */}
      <img
        src="/interiorismo_residencial.png"
        alt={seoImgTitle}
        title={seoImgTitle}
        style={{ position: 'absolute', opacity: 0, width: '1px', height: '1px', pointerEvents: 'none' }}
      />

      {/* Fallback image layer behind WebGL canvas */}
      <div
        className="wow-hero-fallback"
        style={{ backgroundImage: `url(${activeItem.image})` }}
        aria-hidden="true"
      />

      {/* Full-Viewport 60fps GLSL Architectural Shader Canvas */}
      <canvas ref={canvasRef} className="wow-hero-canvas" />

      {/* Subtle Architectural Lighting Vignette for High-Contrast Minimalist Type */}
      <div className="wow-hero-vignette" aria-hidden="true" />

      {/* Main Minimalist Spatial Overlay */}
      <div className="wow-hero-overlay">
        {/* Top Minimalist Mode Bar (right below transparent Header) */}
        <div className="wow-top-row wow-ui-shield">
          {isDynamicCity ? (
            <h1 className="wow-location-tag">{topEyebrow}</h1>
          ) : (
            <span className="wow-location-tag">
              CDMX — ESTUDIO DE ARQUITECTURA INTEGRAL
            </span>
          )}

          <button
            type="button"
            className={`wow-cad-pill ${blueprintMode ? 'is-active' : ''}`}
            onClick={() => setBlueprintMode((prev) => !prev)}
          >
            <span className="wow-cad-dot" />
            <span>{blueprintMode ? 'VER ESPACIO CONSTRUIDO' : 'MODO PLANO CAD'}</span>
          </button>
        </div>

        {/* Sculptural Editorial Centerpiece */}
        <div className="wow-center-editorial">
          <HeadlineTag className="wow-headline">
            <span className="wow-line-mask">
              <span className="wow-line-inner d-1">Arquitectura,</span>
            </span>
            <span className="wow-line-mask">
              <span className="wow-line-inner wow-serif-italic d-2">
                diseño de interiores
              </span>
            </span>
            <span className="wow-line-mask">
              <span className="wow-line-inner d-3">
                y muebles sobre diseño<span className="wow-gold-dot">.</span>
              </span>
            </span>
          </HeadlineTag>

          <p className="wow-manifesto">{manifestoText}</p>

          <div className="wow-actions wow-ui-shield">
            <a href="#cta-configurator" className="wow-cta-primary">
              <span>Iniciar proyecto</span>
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>

            <Link to="/proyectos" className="wow-cta-ghost">
              <span>Ver obras seleccionadas</span>
            </Link>
          </div>
        </div>

        {/* Bottom Minimalist 3-Pillar Architectural Dock */}
        <div
          className="wow-bottom-dock wow-ui-shield"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          role="tablist"
          aria-label="Disciplinas de Grupo CAB Studio"
        >
          {DISCIPLINES.map((item, idx) => {
            const isActive = activeIdx === idx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`wow-dock-item ${isActive ? 'is-active' : ''}`}
                onMouseEnter={() => {
                  if (window.innerWidth > 991) triggerSelect(idx);
                }}
                onClick={() => triggerSelect(idx)}
              >
                <span
                  key={isActive && !isPaused && !blueprintMode ? `fill-${activeIdx}` : `idle-${idx}`}
                  className={`wow-dock-line ${isActive ? 'is-active' : ''} ${isPaused || blueprintMode ? 'is-paused' : ''}`}
                />
                <div className="wow-dock-top">
                  <span className="wow-dock-num">{item.num}</span>
                  <span className="wow-dock-loc">{item.location}</span>
                </div>
                <span className="wow-dock-title">{item.title}</span>
                <span className="wow-dock-sub">{item.subtitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
