import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Self-contained Three.js stage rendering a floating 3D sofa and 4 tactile
 * material satellites with live swatch morphing and 60fps scroll choreography.
 */
export default function TapiceriaSalas3DStage({ activeSwatch, scrollProgressRef }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [modelReady, setModelReady] = useState(false);

  // Target swatch refs updated from React without recreating the WebGL context
  const targetColorRef = useRef(new THREE.Color(activeSwatch?.hex || '#EFE8DA'));
  const targetRoughnessRef = useRef(
    typeof activeSwatch?.roughness === 'number' ? activeSwatch.roughness : 0.78
  );

  useEffect(() => {
    if (activeSwatch?.hex) {
      targetColorRef.current.set(activeSwatch.hex);
    }
    if (typeof activeSwatch?.roughness === 'number') {
      targetRoughnessRef.current = activeSwatch.roughness;
    }
  }, [activeSwatch]);

  const pointerRef = useRef({
    isDragging: false,
    prevX: 0,
    dragRotY: 0,
    targetDragRotY: 0,
    mouseTargetX: 0,
    mouseTargetY: 0,
    mouseCurrentX: 0,
    mouseCurrentY: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 40);
    camera.position.set(0, isMobile ? 0.56 : 0.42, isMobile ? 5.65 : 4.65);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Studio lighting rig
    const ambientLight = new THREE.AmbientLight(0xfff9f0, 1.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.5);
    keyLight.position.set(4, 5.5, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe8f2ff, 1.35);
    fillLight.position.set(-4.2, 3.0, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffbb55, 1.2);
    rimLight.position.set(0.5, 3.2, -3.8);
    scene.add(rimLight);

    const groundY = -0.52;

    // Soft radial floor shadow beneath levitating sofa
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(18, 15, 10, 0.34)');
    grad.addColorStop(0.45, 'rgba(18, 15, 10, 0.14)');
    grad.addColorStop(0.8, 'rgba(18, 15, 10, 0.03)');
    grad.addColorStop(1, 'rgba(18, 15, 10, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 256, 256);

    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(3.7, 2.25);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, groundY - 0.02, 0);
    scene.add(shadowMesh);

    // Track geometries & cloned materials for clean unmount disposal
    const disposableGeometries = [shadowGeo];
    const disposableMaterials = [shadowMat];
    const fabricMaterials = [];

    // 4 Floating Tactile Material Satellites
    const satelliteGroup = new THREE.Group();
    scene.add(satelliteGroup);

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.22,
      metalness: 0.92,
      envMapIntensity: 1.4,
    });
    const walnutMat = new THREE.MeshStandardMaterial({
      color: 0x3b2416,
      roughness: 0.36,
      metalness: 0.05,
      envMapIntensity: 1.15,
    });
    const swatchOrbMat = new THREE.MeshStandardMaterial({
      color: targetColorRef.current.clone(),
      roughness: targetRoughnessRef.current,
      metalness: 0.0,
      envMapIntensity: 1.25,
    });
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xf5efe4,
      roughness: 0.85,
      metalness: 0.0,
      envMapIntensity: 0.9,
    });
    disposableMaterials.push(brassMat, walnutMat, swatchOrbMat, foamMat);

    // 1. Brushed Brass Ring (upper-left)
    const torusGeo = new THREE.TorusGeometry(0.11, 0.024, 20, 48);
    const brassRing = new THREE.Mesh(torusGeo, brassMat);
    disposableGeometries.push(torusGeo);

    // 2. Kiln-Dried Walnut Block with thin brass inlay band (lower-left)
    const walnutPivot = new THREE.Group();
    const blockGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const inlayGeo = new THREE.BoxGeometry(0.186, 0.018, 0.186);
    const walnutMesh = new THREE.Mesh(blockGeo, walnutMat);
    const inlayMesh = new THREE.Mesh(inlayGeo, brassMat);
    walnutPivot.add(walnutMesh, inlayMesh);
    disposableGeometries.push(blockGeo, inlayGeo);

    // 3. Live Textile Swatch Orb (upper-right)
    const orbGeo = new THREE.SphereGeometry(0.13, 36, 36);
    const textileOrb = new THREE.Mesh(orbGeo, swatchOrbMat);
    disposableGeometries.push(orbGeo);

    // 4. HR-35 Foam Micro-Cushion (lower-right)
    const foamGeo = new THREE.BoxGeometry(0.22, 0.11, 0.22);
    const foamPrism = new THREE.Mesh(foamGeo, foamMat);
    disposableGeometries.push(foamGeo);

    const satellites = [
      {
        mesh: brassRing,
        base: new THREE.Vector3(-1.75, 0.62, -0.35),
        drift: new THREE.Vector3(-0.35, 0.22, 0.15),
        speed: 1.15,
        phase: 0.2,
        rotSpeed: new THREE.Vector3(0.32, 0.45, 0.15),
      },
      {
        mesh: walnutPivot,
        base: new THREE.Vector3(-1.65, -0.18, 0.45),
        drift: new THREE.Vector3(-0.28, -0.15, 0.2),
        speed: 0.95,
        phase: 1.6,
        rotSpeed: new THREE.Vector3(0.22, 0.36, 0.12),
      },
      {
        mesh: textileOrb,
        base: new THREE.Vector3(1.72, 0.56, -0.25),
        drift: new THREE.Vector3(0.38, 0.24, 0.18),
        speed: 1.25,
        phase: 3.1,
        rotSpeed: new THREE.Vector3(0.12, 0.28, 0.08),
      },
      {
        mesh: foamPrism,
        base: new THREE.Vector3(1.58, -0.22, 0.48),
        drift: new THREE.Vector3(0.3, -0.18, 0.22),
        speed: 1.05,
        phase: 4.4,
        rotSpeed: new THREE.Vector3(0.18, -0.34, 0.2),
      },
    ];

    satellites.forEach((sat) => {
      sat.mesh.position.copy(sat.base);
      satelliteGroup.add(sat.mesh);
    });

    const applySatelliteResponsiveVisibility = (viewportW) => {
      if (viewportW < 640) {
        satelliteGroup.visible = false;
      } else {
        satelliteGroup.visible = true;
        const satScale = viewportW < 992 ? 0.78 : 1.0;
        satelliteGroup.scale.setScalar(satScale);
      }
    };
    applySatelliteResponsiveVisibility(width);

    // Shared in-memory GLTF cache so raw cached scenes stay pristine
    if (!window.__STUDIO_CAB_GLTF_CACHE) {
      window.__STUDIO_CAB_GLTF_CACHE = {};
    }
    const cache = window.__STUDIO_CAB_GLTF_CACHE;

    const loadSingleModel = (path) => {
      if (cache[path]) {
        return Promise.resolve(cache[path]);
      }
      return new Promise((resolve, reject) => {
        const loader = new GLTFLoader();
        loader.load(
          path,
          (gltf) => {
            cache[path] = gltf;
            resolve(gltf);
          },
          undefined,
          (err) => reject(err)
        );
      });
    };

    let sofaPivot = null;
    let sofaBaseScale = 1;
    let isDisposed = false;

    const setupSofa = (clonedRoot) => {
      if (isDisposed) return;

      const toRemove = [];
      const fallbackMeshMats = [];

      clonedRoot.traverse((child) => {
        if (child.isLight || (child.type && child.type.includes('Light'))) {
          toRemove.push(child);
        } else if (child.isMesh) {
          child.frustumCulled = false;
          child.visible = true;

          const nameLower = (child.name || '').toLowerCase();
          const isArray = Array.isArray(child.material);
          const rawMats = isArray ? child.material : [child.material];

          const clonedMats = rawMats.map((rawMat) => {
            if (!rawMat) return rawMat;
            // CRITICAL: Clone material so live color morphing never mutates '/' cached sofa
            const mat = rawMat.clone();
            mat.side = THREE.DoubleSide;
            mat.envMapIntensity = 1.4;
            disposableMaterials.push(mat);

            const matNameLower = (mat.name || '').toLowerCase();
            const combined = `${nameLower} ${matNameLower}`;

            if (combined.includes('legs') || combined.includes('frame') && !combined.includes('fabric')) {
              mat.color.set(0x2c1d14);
              mat.roughness = 0.34;
              mat.metalness = 0.04;
            } else if (combined.includes('feet')) {
              mat.color.set(0xd4af37);
              mat.roughness = 0.22;
              mat.metalness = 0.92;
            } else if (
              combined.includes('fabric') ||
              combined.includes('paisley') ||
              combined.includes('striped') ||
              combined.includes('brown')
            ) {
              mat.color.copy(targetColorRef.current);
              mat.roughness = targetRoughnessRef.current;
              mat.metalness = 0.0;
              fabricMaterials.push(mat);
            } else {
              fallbackMeshMats.push(mat);
            }

            mat.needsUpdate = true;
            return mat;
          });

          child.material = isArray ? clonedMats : clonedMats[0];
        }
      });

      toRemove.forEach((node) => {
        if (node.parent) node.parent.remove(node);
      });

      // Fallback if model uses unexpected mesh naming
      if (fabricMaterials.length === 0 && fallbackMeshMats.length > 0) {
        fallbackMeshMats.forEach((mat) => {
          mat.color.copy(targetColorRef.current);
          mat.roughness = targetRoughnessRef.current;
          fabricMaterials.push(mat);
        });
      }

      clonedRoot.position.set(0, 0, 0);
      clonedRoot.rotation.set(0, 0, 0);
      clonedRoot.scale.set(1, 1, 1);
      clonedRoot.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(clonedRoot);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxWidth = Math.max(size.x, 0.001);
      const targetWorldWidth = isMobile ? 1.85 : 2.7;
      sofaBaseScale = targetWorldWidth / maxWidth;

      const pivot = new THREE.Group();
      clonedRoot.position.set(-center.x, -box.min.y, -center.z);
      pivot.add(clonedRoot);

      pivot.scale.setScalar(0.001);
      pivot.position.set(0, groundY - 2.2, 0);
      scene.add(pivot);
      sofaPivot = pivot;
      setModelReady(true);
    };

    loadSingleModel('/models/glam-velvet-sofa.glb')
      .catch(() => loadSingleModel('/models/sheen-wood-sofa.glb'))
      .then((gltf) => {
        if (!isDisposed && gltf?.scene) {
          setupSofa(gltf.scene.clone(true));
        }
      })
      .catch((err) => {
        console.warn('[TapiceriaSalas3DStage] Unable to load 3D sofa model:', err);
      });

    // 60FPS Animation Loop
    const clock = new THREE.Clock();
    let animId = null;
    let entranceStart = null;
    let scrollCurrent = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const ptr = pointerRef.current;

      // Smooth pointer & scroll damping
      ptr.mouseCurrentX += (ptr.mouseTargetX - ptr.mouseCurrentX) * 0.055;
      ptr.mouseCurrentY += (ptr.mouseTargetY - ptr.mouseCurrentY) * 0.055;
      ptr.dragRotY += (ptr.targetDragRotY - ptr.dragRotY) * 0.08;

      const targetScroll = scrollProgressRef?.current ?? 0;
      scrollCurrent += (targetScroll - scrollCurrent) * 0.08;

      const curW = container.clientWidth || window.innerWidth;
      const mobileNow = curW < 768;
      const tabletOrMobileNow = curW <= 991;

      camera.position.x = ptr.mouseCurrentX * 0.22;
      camera.position.y = (mobileNow ? 0.56 : 0.42) - ptr.mouseCurrentY * 0.14;
      camera.lookAt(0, 0.05, 0);

      // Smooth live fabric swatch color & roughness morphing
      const desiredColor = targetColorRef.current;
      const desiredRough = targetRoughnessRef.current;
      for (let i = 0; i < fabricMaterials.length; i += 1) {
        const fm = fabricMaterials[i];
        fm.color.lerp(desiredColor, 0.08);
        fm.roughness += (desiredRough - fm.roughness) * 0.08;
      }
      swatchOrbMat.color.lerp(desiredColor, 0.08);
      swatchOrbMat.roughness += (desiredRough - swatchOrbMat.roughness) * 0.08;

      // Sofa levitation + scroll turntable choreography
      const levitation = Math.sin(elapsed * 1.35) * 0.032;

      if (sofaPivot) {
        if (entranceStart === null) entranceStart = elapsed;
        const tIntro = Math.min(1, Math.max(0, (elapsed - entranceStart) / 1.05));
        const easeIntro = 1 - Math.pow(1 - tIntro, 3);

        const turntableT = Math.max(0, Math.min(1, (scrollCurrent - 0.15) / 0.85));
        const smoothTurntable =
          turntableT * turntableT * (3 - 2 * turntableT);

        const targetX = tabletOrMobileNow ? 0 : smoothTurntable * 0.92;
        const targetY =
          (tabletOrMobileNow ? groundY + 0.22 * smoothTurntable : groundY) + levitation;
        const curY = (groundY - 2.0) * (1 - easeIntro) + targetY * easeIntro;

        sofaPivot.position.set(targetX, curY, 0);
        sofaPivot.scale.setScalar(sofaBaseScale * (0.25 + 0.75 * easeIntro));
        sofaPivot.rotation.y =
          -0.22 + smoothTurntable * 3.35 + ptr.dragRotY + (1 - easeIntro) * 0.4;
        sofaPivot.rotation.x = 0.04 + Math.sin(smoothTurntable * Math.PI) * 0.1;

        shadowMesh.position.x = targetX;
        const shadowPulse = 1 - levitation * 1.4;
        shadowMesh.scale.setScalar(
          (mobileNow ? 0.72 : 1.0) * easeIntro * shadowPulse
        );
        shadowMat.opacity = 0.68 * easeIntro * shadowPulse;
      }

      // Satellite orbital levitation + depth parallax on scroll
      satellites.forEach((sat) => {
        const bobY = Math.sin(elapsed * sat.speed + sat.phase) * 0.055;
        const bobX = Math.cos(elapsed * sat.speed * 0.7 + sat.phase) * 0.03;

        sat.mesh.position.set(
          sat.base.x + sat.drift.x * scrollCurrent + bobX + ptr.mouseCurrentX * 0.08,
          sat.base.y + sat.drift.y * scrollCurrent + bobY - ptr.mouseCurrentY * 0.06,
          sat.base.z + sat.drift.z * scrollCurrent
        );
        sat.mesh.rotation.x = elapsed * sat.rotSpeed.x;
        sat.mesh.rotation.y = elapsed * sat.rotSpeed.y + ptr.dragRotY * 0.25;
        sat.mesh.rotation.z = elapsed * sat.rotSpeed.z;
      });

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const mob = w < 768;
      camera.aspect = w / Math.max(h, 1);
      camera.position.z = mob ? 5.65 : 4.65;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      applySatelliteResponsiveVisibility(w);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isDisposed = true;
      window.removeEventListener('resize', handleResize);
      if (animId) cancelAnimationFrame(animId);
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      shadowTexture.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [scrollProgressRef]);

  const handlePointerDown = (e) => {
    pointerRef.current.isDragging = true;
    pointerRef.current.prevX = e.clientX;
  };

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    pointerRef.current.mouseTargetX = nx;
    pointerRef.current.mouseTargetY = ny;

    if (pointerRef.current.isDragging) {
      const dx = e.clientX - pointerRef.current.prevX;
      pointerRef.current.prevX = e.clientX;
      pointerRef.current.targetDragRotY += dx * 0.011;
    }
  };

  const handlePointerUp = () => {
    pointerRef.current.isDragging = false;
  };

  return (
    <div
      ref={containerRef}
      className={`ts-3d-stage ${modelReady ? 'is-ready' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp();
        pointerRef.current.mouseTargetX = 0;
        pointerRef.current.mouseTargetY = 0;
      }}
    >
      <canvas ref={canvasRef} className="ts-3d-canvas" />
    </div>
  );
}
