import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Gift, RotateCcw } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import {
  attachStudioEnvironment,
  detectSoftwareGl,
  disposeSceneResources,
  scheduleAfterDraw,
} from '../utils/webgl';

interface MysteryGiftSectionProps {
  giftTitle: string;
  giftMessage: string;
}

export const MysteryGiftSection: React.FC<MysteryGiftSectionProps> = ({
  giftTitle,
  giftMessage,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(false);
  const openProgressRef = useRef(0);
  const [isOpened, setIsOpened] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 520;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060304');
    scene.fog = new THREE.Fog('#060304', 8, 18);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 2.5, 6.2);
    camera.lookAt(0, 0.45, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const envTex = attachStudioEnvironment(renderer, scene);

    // 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight('#e8d6c3', '#140408', 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff1e6', 2.0);
    keyLight.position.set(4, 6, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const crimsonRim = new THREE.DirectionalLight('#b20d2d', 1.3);
    crimsonRim.position.set(-4, 3, -3);
    scene.add(crimsonRim);

    const innerGlowLight = new THREE.PointLight('#ffca88', 0, 8, 1.5);
    innerGlowLight.position.set(0, 0.65, 0);
    scene.add(innerGlowLight);

    // Floor plane
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(5.5, 48),
      new THREE.MeshStandardMaterial({ color: '#090406', roughness: 0.78, metalness: 0.1 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.78;
    floor.receiveShadow = true;
    scene.add(floor);

    // Composite 3D Luxury Gift Box Group
    const giftGroup = new THREE.Group();
    scene.add(giftGroup);

    const boxWrapMat = new THREE.MeshPhysicalMaterial({
      color: '#240710',
      roughness: 0.52,
      metalness: 0.14,
      clearcoat: 0.35,
    });

    const innerLiningMat = new THREE.MeshStandardMaterial({
      color: '#5b0b21',
      roughness: 0.78,
      metalness: 0.05,
    });

    const roseGoldRibbonMat = new THREE.MeshPhysicalMaterial({
      color: '#c58a8a',
      metalness: 0.88,
      roughness: 0.2,
      clearcoat: 0.65,
    });

    // Part 1: Box Base (4 walls + floor so interior is hollow and glows!)
    const baseGroup = new THREE.Group();
    giftGroup.add(baseGroup);

    const bottomPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.1, 1.9),
      boxWrapMat,
    );
    bottomPlate.position.y = -0.7;
    bottomPlate.castShadow = true;
    baseGroup.add(bottomPlate);

    const wallThick = 0.1;
    const wallHeight = 1.4;
    const wallSpecs: Array<[number, number, number, number, number, number]> = [
      [1.9, wallHeight, wallThick, 0, 0, 0.9],
      [1.9, wallHeight, wallThick, 0, 0, -0.9],
      [wallThick, wallHeight, 1.7, 0.9, 0, 0],
      [wallThick, wallHeight, 1.7, -0.9, 0, 0],
    ];
    wallSpecs.forEach(([w, h, d, x, y, z]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxWrapMat);
      wall.position.set(x, y, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      baseGroup.add(wall);
    });

    // Inner velvet cushion
    const cushion = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.18, 1.62),
      innerLiningMat,
    );
    cushion.position.y = -0.56;
    baseGroup.add(cushion);

    // Glowing floating inner rose-gold heart token inside box
    const token = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 1),
      new THREE.MeshStandardMaterial({
        color: '#e8d6c3',
        emissive: '#b20d2d',
        emissiveIntensity: 1.5,
        metalness: 0.75,
        roughness: 0.15,
      }),
    );
    token.position.y = -0.15;
    baseGroup.add(token);

    // Side Ribbons on Base
    const sideRibbon1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 1.42, 1.93),
      roseGoldRibbonMat,
    );
    const sideRibbon2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.93, 1.42, 0.24),
      roseGoldRibbonMat,
    );
    baseGroup.add(sideRibbon1, sideRibbon2);

    // Part 2: Animated Hinged/Floating Lid + Bow
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.72, -0.96);
    giftGroup.add(lidPivot);

    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.04, 0.26, 2.04),
      boxWrapMat,
    );
    lidMesh.position.set(0, 0.08, 0.96);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);

    const lidRibbonX = new THREE.Mesh(
      new THREE.BoxGeometry(2.07, 0.28, 0.24),
      roseGoldRibbonMat,
    );
    lidRibbonX.position.set(0, 0.09, 0.96);
    const lidRibbonZ = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.28, 2.07),
      roseGoldRibbonMat,
    );
    lidRibbonZ.position.set(0, 0.09, 0.96);
    lidPivot.add(lidRibbonX, lidRibbonZ);

    // Sculpted 4-loop Satin Bow on Lid
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.28, 0.96);
    lidPivot.add(bowGroup);

    const bowLoopGeo = new THREE.TorusGeometry(0.22, 0.055, 12, 28);
    for (let i = 0; i < 4; i++) {
      const loop = new THREE.Mesh(bowLoopGeo, roseGoldRibbonMat);
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      loop.rotation.y = angle;
      loop.rotation.x = Math.PI * 0.22;
      loop.position.set(Math.cos(angle) * 0.16, 0.04, Math.sin(angle) * 0.16);
      bowGroup.add(loop);
    }
    const bowKnot = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      roseGoldRibbonMat,
    );
    bowGroup.add(bowKnot);

    // Celebration particles on open
    const pCount = 120;
    const pPos = new Float32Array(pCount * 3);
    const pVel = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const colA = new THREE.Color('#E8D6C3');
    const colB = new THREE.Color('#C58A8A');
    const colC = new THREE.Color('#B20D2D');

    for (let i = 0; i < pCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 2.4;
      pVel[i * 3] = Math.cos(a) * spd;
      pVel[i * 3 + 1] = 1.4 + Math.random() * 2.6;
      pVel[i * 3 + 2] = Math.sin(a) * spd;
      const pick = i % 3 === 0 ? colA : i % 3 === 1 ? colB : colC;
      pCol[i * 3] = pick.r;
      pCol[i * 3 + 1] = pick.g;
      pCol[i * 3 + 2] = pick.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pPoints = new THREE.Points(pGeo, pMat);
    scene.add(pPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 400;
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

      giftGroup.rotation.y = Math.sin(elapsed * 0.5) * 0.28 + 0.35;

      const targetOpen = openedRef.current ? 1 : 0;
      openProgressRef.current = THREE.MathUtils.damp(
        openProgressRef.current,
        targetOpen,
        3.2,
        delta,
      );
      const o = openProgressRef.current;

      // Tilt & lift lid gracefully
      lidPivot.rotation.x = -o * (Math.PI * 0.56);
      lidPivot.position.y = 0.72 + o * 0.22;

      // Inner crystal token rises and spins when opened
      token.position.y = -0.15 + o * 0.88 + Math.sin(elapsed * 2.5) * 0.06 * o;
      token.rotation.y += delta * (0.6 + o * 1.4);
      innerGlowLight.intensity = o * 14;

      // Particles burst smoothly on open
      const attr = pGeo.attributes.position as THREE.BufferAttribute;
      if (o > 0.05) {
        pMat.opacity = Math.max(0, 1 - o * 0.9);
        for (let i = 0; i < pCount; i++) {
          attr.setXYZ(
            i,
            pVel[i * 3] * o * 1.25,
            0.3 + pVel[i * 3 + 1] * o * 1.35 - 1.5 * o * o,
            pVel[i * 3 + 2] * o * 1.25,
          );
        }
        attr.needsUpdate = true;
      } else {
        pMat.opacity = 0;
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
      window.removeEventListener('resize', handleResize);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const toggleOpen = () => {
    const next = !isOpened;
    openedRef.current = next;
    setIsOpened(next);
  };

  return (
    <section
      id="gift"
      className="relative py-24 sm:py-32 px-5 sm:px-8 border-t border-[#C58A8A]/12 bg-gradient-to-b from-[#050505] via-[#130409] to-[#050505]"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: 3D Gift Viewport */}
        <div className="lg:col-span-6">
          <div
            onClick={toggleOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleOpen();
              }
            }}
            aria-label={isOpened ? 'Close 3D mystery gift box' : 'Open 3D mystery gift box'}
            className="rounded-2xl border border-[#C58A8A]/25 bg-[#060304] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A8A]"
          >
            <div ref={mountRef} className="w-full h-[360px] sm:h-[420px]" />
          </div>
        </div>

        {/* Right: Mystery Reveal Content */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          <p className="text-xs tracking-[0.24em] uppercase text-[#C58A8A] mb-3">
            Mystery Keepsake · Tap Box to Unwrap
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-5xl font-medium text-white text-balance mb-6">
            One Last Secret Kept Just for You
          </h2>

          {!isOpened ? (
            <>
              <p className="text-sm sm:text-base text-[#E8D6C3]/80 leading-relaxed mb-8 max-w-lg">
                Wrapped in deep burgundy and rose-gold ribbon is a quiet promise meant only for Dattaraj. Untie the bow to reveal what waits inside.
              </p>
              <MagneticButton onClick={toggleOpen} variant="crimson">
                <Gift className="w-4 h-4" />
                <span>Unwrap Mystery Gift</span>
              </MagneticButton>
            </>
          ) : (
            <div className="w-full p-7 sm:p-8 rounded-2xl border border-[#B20D2D]/55 bg-gradient-to-br from-[#240710]/85 via-[#110408] to-[#050505] animate-[fadeIn_0.55s_ease-out]">
              <p className="text-xs tracking-[0.22em] uppercase text-[#C58A8A] mb-2">
                Unlocked For OG
              </p>
              <h3 className="font-serif-editorial text-2xl sm:text-3xl text-white mb-4">
                {giftTitle}
              </h3>
              <p className="text-sm sm:text-base text-[#E8D6C3]/90 leading-relaxed mb-6">
                {giftMessage}
              </p>
              <button
                type="button"
                onClick={toggleOpen}
                className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#C58A8A] hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Wrap Box Again</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
