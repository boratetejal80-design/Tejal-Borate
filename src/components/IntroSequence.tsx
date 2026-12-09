import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import {
  attachStudioEnvironment,
  detectSoftwareGl,
  disposeSceneResources,
  scheduleAfterDraw,
} from '../utils/webgl';

interface IntroSequenceProps {
  onEnterWorld: () => void;
}

export const IntroSequence: React.FC<IntroSequenceProps> = ({ onEnterWorld }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const redGlowRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLParagraphElement>(null);
  const line2Ref = useRef<HTMLHeadingElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);

  const enteringRef = useRef(false);
  const burstProgressRef = useRef(0);
  const [isEntering, setIsEntering] = useState(false);

  // Three.js 3D Glowing Faceted Heart + Orbital Rose-Gold Rings + Stardust Particles
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050505');
    scene.fog = new THREE.FogExp2('#050505', 0.055);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const envTex = attachStudioEnvironment(renderer, scene);

    // 3-point warm/cool luxury lighting rig
    const hemiLight = new THREE.HemisphereLight('#c58a8a', '#160409', 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff0e5', 2.4);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#b20d2d', 18, 22, 1.5);
    rimLight.position.set(-3.2, -1.5, 3.2);
    scene.add(rimLight);

    const heartCoreLight = new THREE.PointLight('#ff3b5c', 10, 12, 1.8);
    heartCoreLight.position.set(0, 0.2, 1.6);
    scene.add(heartCoreLight);

    // Build parametric 3D Heart Shape
    const heartShape = new THREE.Shape();
    const s = 0.085;
    heartShape.moveTo(0, 5 * s);
    heartShape.bezierCurveTo(0, 5 * s, -1.5 * s, 12 * s, -7.5 * s, 12 * s);
    heartShape.bezierCurveTo(-15 * s, 12 * s, -15 * s, 3 * s, -15 * s, 3 * s);
    heartShape.bezierCurveTo(-15 * s, -4 * s, -8 * s, -10.5 * s, 0, -16 * s);
    heartShape.bezierCurveTo(8 * s, -10.5 * s, 15 * s, -4 * s, 15 * s, 3 * s);
    heartShape.bezierCurveTo(15 * s, 3 * s, 15 * s, 12 * s, 7.5 * s, 12 * s);
    heartShape.bezierCurveTo(1.5 * s, 12 * s, 0, 5 * s, 0, 5 * s);

    const outerGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.34,
      bevelSize: 0.28,
      bevelSegments: 8,
      curveSegments: 36,
    });
    outerGeo.center();

    const innerGeo = outerGeo.clone();
    innerGeo.scale(0.62, 0.62, 0.62);

    const heartGroup = new THREE.Group();
    heartGroup.position.set(0, 0.38, 0);
    scene.add(heartGroup);

    // Part 1: Outer Ruby Glass / Lacquered Crimson Shell
    const outerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#8e0922'),
      emissive: new THREE.Color('#2d020b'),
      emissiveIntensity: 0.9,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.42,
      thickness: 1.2,
      ior: 1.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.88 : 0.96,
    });
    const outerHeartMesh = new THREE.Mesh(outerGeo, outerMat);
    heartGroup.add(outerHeartMesh);

    // Part 2: Inner Luminous Crimson Core
    const innerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ff2b4e'),
      emissive: new THREE.Color('#b20d2d'),
      emissiveIntensity: 2.2,
      roughness: 0.25,
      metalness: 0.4,
    });
    const innerHeartMesh = new THREE.Mesh(innerGeo, innerMat);
    heartGroup.add(innerHeartMesh);

    // Part 3 & 4: Rose-Gold Sculpted Orbital Rings
    const roseGoldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c58a8a'),
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.6,
    });
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.016, 16, 96),
      roseGoldMat,
    );
    ring1.rotation.set(Math.PI * 0.38, Math.PI * 0.15, 0);
    heartGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.42, 0.012, 16, 96),
      roseGoldMat,
    );
    ring2.rotation.set(-Math.PI * 0.32, Math.PI * 0.28, 0.4);
    heartGroup.add(ring2);

    // Part 5: Floating Particle Constellation + Burst Particles
    const particleCount = 260;
    const pPositions = new Float32Array(particleCount * 3);
    const pBasePos = new Float32Array(particleCount * 3);
    const pDirs = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);

    const cCrimson = new THREE.Color('#B20D2D');
    const cRose = new THREE.Color('#C58A8A');
    const cChampagne = new THREE.Color('#E8D6C3');

    for (let i = 0; i < particleCount; i++) {
      const r = 1.8 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      const z = (Math.random() - 0.5) * 4.5;

      pPositions[i * 3] = pBasePos[i * 3] = x;
      pPositions[i * 3 + 1] = pBasePos[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = pBasePos[i * 3 + 2] = z;

      const dir = new THREE.Vector3(x, y, z).normalize();
      pDirs[i * 3] = dir.x;
      pDirs[i * 3 + 1] = dir.y;
      pDirs[i * 3 + 2] = dir.z;

      const pick = Math.random();
      const col = pick < 0.45 ? cRose : pick < 0.8 ? cChampagne : cCrimson;
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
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

      // Heartbeat pulse + gentle orbital motion
      const beat = 1 + Math.sin(elapsed * 2.1) * 0.025 + Math.sin(elapsed * 4.2) * 0.012;
      const burst = burstProgressRef.current;

      const scaleTarget = beat * (1 + burst * 1.45);
      heartGroup.scale.setScalar(scaleTarget);

      heartGroup.rotation.y =
        THREE.MathUtils.damp(
          heartGroup.rotation.y,
          Math.sin(elapsed * 0.45) * 0.35 + pointerX * 0.25 + burst * Math.PI * 1.2,
          3.5,
          delta,
        );
      heartGroup.rotation.x = THREE.MathUtils.damp(
        heartGroup.rotation.x,
        pointerY * 0.14,
        3.5,
        delta,
      );

      ring1.rotation.z += delta * 0.28;
      ring2.rotation.z -= delta * 0.22;
      innerMat.emissiveIntensity = 1.9 + Math.sin(elapsed * 2.1) * 0.5 + burst * 2.5;
      heartCoreLight.intensity = 9 + Math.sin(elapsed * 2.1) * 2.5 + burst * 18;

      // Slow cinematic camera zoom
      const baseZ = 7.2 - Math.min(elapsed * 0.045, 0.75) - burst * 3.4;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, baseZ, 2.5, delta);

      // Update particles (gentle drift + radial burst on enter)
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const bx = pBasePos[i * 3];
        const by = pBasePos[i * 3 + 1];
        const bz = pBasePos[i * 3 + 2];

        const dx = pDirs[i * 3];
        const dy = pDirs[i * 3 + 1];
        const dz = pDirs[i * 3 + 2];

        const floatY = Math.sin(elapsed * 0.65 + i * 0.4) * 0.14;
        const floatX = Math.cos(elapsed * 0.45 + i * 0.3) * 0.08;

        posAttr.setXYZ(
          i,
          bx + floatX + dx * burst * 9.5,
          by + floatY + dy * burst * 9.5,
          bz + dz * burst * 8.0,
        );
      }
      posAttr.needsUpdate = true;
      particleMat.opacity = Math.max(0, 0.85 - burst * 0.7);
      outerMat.opacity = Math.max(0, (isSoftwareGl ? 0.88 : 0.96) - burst * 0.95);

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
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      disposeSceneResources(scene);
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // GSAP Cinematic Opening Sequence Text Timeline
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        redGlowRef.current,
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1, duration: 2.0 },
      )
        .fromTo(
          line1Ref.current,
          { opacity: 0, y: 20, letterSpacing: '0.32em' },
          { opacity: 1, y: 0, letterSpacing: '0.24em', duration: 1.4 },
          '-=1.0',
        )
        .fromTo(
          line2Ref.current,
          { opacity: 0, y: 26, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 1.4 },
          '-=0.45',
        )
        .fromTo(
          ctaWrapRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 1.0 },
          '-=0.4',
        );
    });

    return () => ctx.revert();
  }, []);

  const handleEnter = () => {
    if (enteringRef.current) return;
    enteringRef.current = true;
    setIsEntering(true);

    const tl = gsap.timeline({
      onComplete: () => {
        onEnterWorld();
      },
    });

    tl.to(burstProgressRef, {
      current: 1,
      duration: 1.25,
      ease: 'power2.inOut',
    })
      .to(
        [line1Ref.current, line2Ref.current, ctaWrapRef.current],
        {
          opacity: 0,
          y: -16,
          stagger: 0.08,
          duration: 0.65,
          ease: 'power2.in',
        },
        0,
      )
      .to(
        overlayRef.current,
        {
          opacity: 0,
          duration: 0.75,
          ease: 'power2.inOut',
        },
        0.75,
      );
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-end pb-14 sm:pb-20 px-6 bg-[#050505] overflow-hidden"
    >
      {/* Isolated WebGL canvas container (no backdrop-blur on top) */}
      <div
        ref={mountRef}
        aria-hidden="true"
        className="absolute inset-0 z-0 h-full w-full"
      />

      {/* Subtle crimson radial light behind heart */}
      <div
        ref={redGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[56%] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(178,13,45,0.22)_0%,rgba(36,7,16,0.1)_45%,transparent_72%)]"
      />

      {/* Bottom editorial prologue copy & CTA */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto">
        <p
          ref={line1Ref}
          className="text-[11px] sm:text-xs font-medium tracking-[0.24em] text-[#C58A8A] uppercase mb-3"
        >
          Every beautiful story has a special person...
        </p>

        <h1
          ref={line2Ref}
          className="font-serif-editorial text-3xl sm:text-5xl md:text-6xl font-medium tracking-wide text-white mb-8 text-balance"
        >
          And mine is you, <span className="italic text-[#E8D6C3]">OG.</span>
        </h1>

        <div ref={ctaWrapRef}>
          <MagneticButton
            onClick={handleEnter}
            disabled={isEntering}
            variant="crimson"
            aria-label="Enter Your World"
          >
            <span>Enter Your World</span>
            <ArrowRight className="w-4 h-4" />
          </MagneticButton>
        </div>
      </div>
    </div>
  );
};
