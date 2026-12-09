import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Flame, RotateCcw } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import {
  attachStudioEnvironment,
  detectSoftwareGl,
  disposeSceneResources,
  scheduleAfterDraw,
} from '../utils/webgl';

export const BirthdayCakeSection: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const wishedRef = useRef(false);
  const wishAnimRef = useRef(0);
  const [hasWished, setHasWished] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090305');
    scene.fog = new THREE.Fog('#090305', 10, 22);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 3.35, 7.1);
    camera.lookAt(0, 1.35, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const envTex = attachStudioEnvironment(renderer, scene);

    // 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight('#e8d6c3', '#160409', 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2e6', 1.85);
    keyLight.position.set(4.5, 7, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#b20d2d', 1.1);
    rimLight.position.set(-4, 4, -4);
    scene.add(rimLight);

    const candleGlowLight = new THREE.PointLight('#ffaa44', 5.2, 9, 1.8);
    candleGlowLight.position.set(0, 3.2, 0.4);
    scene.add(candleGlowLight);

    // Subtle ground table plane + radial contact shadow
    const tableGeo = new THREE.CircleGeometry(6, 48);
    const tableMat = new THREE.MeshStandardMaterial({
      color: '#0c0407',
      roughness: 0.72,
      metalness: 0.15,
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.rotation.x = -Math.PI / 2;
    table.receiveShadow = true;
    scene.add(table);

    // Composite Cake Group (12+ distinct parts)
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Materials with varied roughness & metalness
    const roseGoldMat = new THREE.MeshPhysicalMaterial({
      color: '#c58a8a',
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.5,
    });

    const obsidianGanacheMat = new THREE.MeshStandardMaterial({
      color: '#1b0b10',
      roughness: 0.48,
      metalness: 0.06,
    });

    const burgundyVelvetMat = new THREE.MeshStandardMaterial({
      color: '#3e0a1a',
      roughness: 0.62,
      metalness: 0.04,
    });

    const champagneFondantMat = new THREE.MeshStandardMaterial({
      color: '#e8d6c3',
      roughness: 0.42,
      metalness: 0.05,
    });

    // Part 1: Pedestal Stand via LatheGeometry
    const standProfile = [
      new THREE.Vector2(0, 0.02),
      new THREE.Vector2(1.35, 0.02),
      new THREE.Vector2(1.25, 0.08),
      new THREE.Vector2(0.32, 0.16),
      new THREE.Vector2(0.24, 0.48),
      new THREE.Vector2(1.92, 0.56),
      new THREE.Vector2(1.98, 0.64),
      new THREE.Vector2(0, 0.64),
    ];
    const standMesh = new THREE.Mesh(
      new THREE.LatheGeometry(standProfile, 48),
      roseGoldMat,
    );
    standMesh.castShadow = true;
    standMesh.receiveShadow = true;
    cakeGroup.add(standMesh);

    // Part 2: Tier 1 (Bottom Obsidian Ganache)
    const tier1 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.62, 1.66, 0.72, 48),
      obsidianGanacheMat,
    );
    tier1.position.y = 0.64 + 0.36;
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    cakeGroup.add(tier1);

    // Part 3: Tier 1 Rose-Gold Rim Band
    const band1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.63, 0.032, 12, 64),
      roseGoldMat,
    );
    band1.rotation.x = Math.PI / 2;
    band1.position.y = 0.66;
    cakeGroup.add(band1);

    // Part 4: Tier 2 (Middle Deep Burgundy Velvet)
    const tier2 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.22, 1.26, 0.66, 48),
      burgundyVelvetMat,
    );
    tier2.position.y = 1.36 + 0.33;
    tier2.castShadow = true;
    tier2.receiveShadow = true;
    cakeGroup.add(tier2);

    // Part 5: Tier 2 Piped Pearl Beads (InstancedMesh)
    const pearlCount = 28;
    const pearlGeo = new THREE.SphereGeometry(0.048, 12, 12);
    const pearls = new THREE.InstancedMesh(pearlGeo, champagneFondantMat, pearlCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < pearlCount; i++) {
      const a = (i / pearlCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 1.26, 1.38, Math.sin(a) * 1.26);
      dummy.updateMatrix();
      pearls.setMatrixAt(i, dummy.matrix);
    }
    pearls.instanceMatrix.needsUpdate = true;
    pearls.computeBoundingSphere();
    cakeGroup.add(pearls);

    // Part 6: Tier 3 (Top Champagne Fondant)
    const tier3 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.87, 0.58, 48),
      champagneFondantMat,
    );
    tier3.position.y = 2.02 + 0.29;
    tier3.castShadow = true;
    tier3.receiveShadow = true;
    cakeGroup.add(tier3);

    // Part 7: Crimson Velvet Ribbon on Tier 3
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: '#b20d2d',
      roughness: 0.32,
      metalness: 0.15,
    });
    const tier3Ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.875, 0.88, 0.1, 48, 1, true),
      ribbonMat,
    );
    tier3Ribbon.position.y = 2.1;
    cakeGroup.add(tier3Ribbon);

    // Part 8: Top Rose-Gold Medallion Crest
    const crestRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.025, 12, 64),
      roseGoldMat,
    );
    crestRing.rotation.x = Math.PI / 2;
    crestRing.position.y = 2.6;
    cakeGroup.add(crestRing);

    // Part 9-13: 5 Tapered Candles + Flames + Smoke wisps
    const candleOffsets = [
      [0, 0],
      [-0.36, 0.22],
      [0.36, 0.22],
      [-0.24, -0.34],
      [0.24, -0.34],
    ];

    const waxMat = new THREE.MeshStandardMaterial({
      color: '#fff7ee',
      roughness: 0.38,
      metalness: 0.05,
    });
    const flameMat = new THREE.MeshBasicMaterial({
      color: '#ffd27a',
      transparent: true,
      opacity: 0.95,
    });
    const innerFlameMat = new THREE.MeshBasicMaterial({
      color: '#ff6a2b',
      transparent: true,
      opacity: 0.85,
    });

    const flames: THREE.Group[] = [];
    const smokePuffs: THREE.Mesh[] = [];
    const smokeMat = new THREE.MeshBasicMaterial({
      color: '#d7c8c0',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    candleOffsets.forEach(([cx, cz], idx) => {
      const candleHolder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 0.05, 16),
        roseGoldMat,
      );
      candleHolder.position.set(cx, 2.62, cz);
      cakeGroup.add(candleHolder);

      const h = idx === 0 ? 0.58 : 0.46;
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.04, h, 16),
        waxMat,
      );
      candle.position.set(cx, 2.64 + h / 2, cz);
      candle.castShadow = true;
      cakeGroup.add(candle);

      const wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8),
        new THREE.MeshBasicMaterial({ color: '#111111' }),
      );
      wick.position.set(cx, 2.64 + h + 0.03, cz);
      cakeGroup.add(wick);

      const flameGroup = new THREE.Group();
      flameGroup.position.set(cx, 2.64 + h + 0.11, cz);

      const outerFlame = new THREE.Mesh(
        new THREE.ConeGeometry(0.048, 0.16, 12),
        flameMat,
      );
      const coreFlame = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 10),
        innerFlameMat,
      );
      coreFlame.position.y = -0.03;
      flameGroup.add(outerFlame, coreFlame);
      cakeGroup.add(flameGroup);
      flames.push(flameGroup);

      const smoke = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        smokeMat,
      );
      smoke.position.set(cx, 2.64 + h + 0.14, cz);
      cakeGroup.add(smoke);
      smokePuffs.push(smoke);
    });

    // Celebration Particle Burst
    const burstCount = 140;
    const bPos = new Float32Array(burstCount * 3);
    const bVel = new Float32Array(burstCount * 3);
    const bColors = new Float32Array(burstCount * 3);
    const c1 = new THREE.Color('#E8D6C3');
    const c2 = new THREE.Color('#C58A8A');
    const c3 = new THREE.Color('#B20D2D');

    for (let i = 0; i < burstCount; i++) {
      bPos[i * 3] = (Math.random() - 0.5) * 0.4;
      bPos[i * 3 + 1] = 2.9;
      bPos[i * 3 + 2] = (Math.random() - 0.5) * 0.4;

      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.8;
      bVel[i * 3] = Math.cos(angle) * speed;
      bVel[i * 3 + 1] = 1.5 + Math.random() * 2.8;
      bVel[i * 3 + 2] = Math.sin(angle) * speed;

      const c = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
      bColors[i * 3] = c.r;
      bColors[i * 3 + 1] = c.g;
      bColors[i * 3 + 2] = c.b;
    }

    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    burstGeo.setAttribute('color', new THREE.BufferAttribute(bColors, 3));
    const burstMat = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    scene.add(burstPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Subtle drag rotation
    let dragging = false;
    let lastX = 0;
    let targetRotY = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.008;
      lastX = e.clientX;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let timerId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!dragging) {
        targetRotY += delta * 0.24;
      }
      cakeGroup.rotation.y = THREE.MathUtils.damp(cakeGroup.rotation.y, targetRotY, 5, delta);

      const wished = wishedRef.current;
      if (wished) {
        wishAnimRef.current = Math.min(1, wishAnimRef.current + delta * 0.75);
      } else {
        wishAnimRef.current = Math.max(0, wishAnimRef.current - delta * 2.5);
      }
      const w = wishAnimRef.current;

      // Animate candle flames & glow
      const flameScale = Math.max(0, 1 - w * 1.6);
      flames.forEach((fg, idx) => {
        const flicker =
          1 + Math.sin(elapsed * 12 + idx * 1.7) * 0.12 + Math.cos(elapsed * 19 + idx) * 0.07;
        fg.scale.set(flameScale, flameScale * flicker, flameScale);
        fg.rotation.z = Math.sin(elapsed * 9 + idx) * 0.08;
        fg.visible = flameScale > 0.01;
      });
      candleGlowLight.intensity = (5.0 + Math.sin(elapsed * 10) * 0.45) * (1 - w);

      // Animate smoke wisps when extinguished
      if (w > 0.05 && w < 0.95) {
        smokeMat.opacity = Math.sin(w * Math.PI) * 0.32;
        smokePuffs.forEach((sp, idx) => {
          sp.position.y = 3.25 + w * (1.0 + idx * 0.12);
          sp.position.x = candleOffsets[idx][0] + Math.sin(elapsed * 3 + idx) * 0.06;
          sp.scale.setScalar(1 + w * 1.6);
        });
      } else {
        smokeMat.opacity = 0;
      }

      // Animate burst particles
      const attr = burstGeo.attributes.position as THREE.BufferAttribute;
      if (wished && w > 0) {
        burstMat.opacity = Math.max(0, 1 - w * 0.95);
        for (let i = 0; i < burstCount; i++) {
          const px = bVel[i * 3] * w * 1.4;
          const py = 2.9 + bVel[i * 3 + 1] * w * 1.4 - 2.2 * w * w;
          const pz = bVel[i * 3 + 2] * w * 1.4;
          attr.setXYZ(i, px, py, pz);
        }
        attr.needsUpdate = true;
      } else {
        burstMat.opacity = 0;
        for (let i = 0; i < burstCount; i++) {
          attr.setXYZ(i, 0, 2.9, 0);
        }
        attr.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      scheduleAfterDraw(renderer, tick, (id) => {
        timerId = id;
      });
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  const handleWish = () => {
    wishedRef.current = true;
    setHasWished(true);
  };

  const handleRelight = () => {
    wishedRef.current = false;
    setHasWished(false);
  };

  return (
    <section
      id="cake"
      className="relative py-24 sm:py-32 px-5 sm:px-8 border-t border-[#C58A8A]/12 bg-[#090305]"
    >
      <div className="max-w-6xl mx-auto text-center">
        <p className="text-xs tracking-[0.24em] uppercase text-[#C58A8A] mb-3">
          Interactive 3D Ritual · Drag to Rotate
        </p>
        <h2 className="font-serif-editorial text-3xl sm:text-5xl font-medium text-white text-balance mb-4">
          Close Your Eyes &amp; Make a Wish, OG
        </h2>
        <p className="text-sm text-[#E8D6C3]/75 max-w-lg mx-auto mb-10">
          Rotate the bespoke birthday cake, take a quiet breath, and blow out the candles when you are ready.
        </p>

        {/* Isolated WebGL viewport */}
        <div className="relative max-w-3xl mx-auto rounded-2xl border border-[#C58A8A]/25 overflow-hidden bg-[#090305]">
          <div
            ref={mountRef}
            className="w-full h-[380px] sm:h-[460px] cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D Birthday Cake"
          />
        </div>

        <div className="mt-8 flex flex-col items-center gap-5">
          {!hasWished ? (
            <MagneticButton onClick={handleWish} variant="crimson">
              <Flame className="w-4 h-4" />
              <span>Make a Wish</span>
            </MagneticButton>
          ) : (
            <div className="flex flex-col items-center gap-4 animate-[fadeIn_0.6s_ease-out]">
              <p className="font-serif-editorial italic text-2xl sm:text-4xl text-[#E8D6C3]">
                Your wishes will come true, OG.
              </p>
              <button
                type="button"
                onClick={handleRelight}
                className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#C58A8A] hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Relight Candles</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
