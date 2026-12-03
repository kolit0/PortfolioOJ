import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { MeadowSettings } from '../../types/os';
import {
  CLOUD_PASS_VERTEX_SHADER,
  CLOUD_PASS_FRAGMENT_SHADER,
  SKY_COMPOSITE_VERTEX_SHADER,
  SKY_COMPOSITE_FRAGMENT_SHADER,
} from '../../shaders/sky.glsl';
import {
  GRASS_VERTEX_SHADER,
  GRASS_FRAGMENT_SHADER,
  TERRAIN_VERTEX_SHADER,
  TERRAIN_FRAGMENT_SHADER,
  BG_GRASS_VERTEX_SHADER,
  BG_GRASS_FRAGMENT_SHADER,
} from '../../shaders/grass.glsl';
import { FLOWER_VERTEX_SHADER, FLOWER_FRAGMENT_SHADER } from '../../shaders/flower.glsl';
import { MeadowTrailSim, raycastHill, sampleGustLevel } from './meadowPhysics';
import { createCloudNoise3DTexture } from './cloudNoise3D';
import { CloudTrailSim } from './cloudTrailSim';
import {
  buildGrassGeometry,
  buildFlowerGeometry,
  buildTerrainGeometry,
  buildBgGrassGeometry,
  buildBgTerrainGeometry,
} from './meadowGeometry';

export interface BlissMeadowCanvasProps {
  settings: MeadowSettings;
  onWindSample?: (gustLevel: number, mouseSpeed: number) => void;
}

export const BlissMeadowCanvas: React.FC<BlissMeadowCanvasProps> = ({
  settings,
  onWindSample,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<MeadowSettings>(settings);
  const onWindSampleRef = useRef(onWindSample);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    onWindSampleRef.current = onWindSample;
  }, [onWindSample]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 640;

    // 52,000 total meadow elements on desktop (50,600 grass + 1,400 flowers)
    // Gracefully adapted to 26,000 on <640px mobile screens for 60fps
    const grassCount = isMobile ? 25300 : 50600;
    const flowerCount = isMobile ? 700 : 1400;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const fov = 44;
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 120);
    const baseCamPos = new THREE.Vector3(0, 2.25, 9.2);
    const lookTarget = new THREE.Vector3(0, 1.75, -10.0);
    camera.position.copy(baseCamPos);
    camera.lookAt(lookTarget);

    // Camera basis vectors for sky ray-casting
    const camForward = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const camUp = new THREE.Vector3();
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fov * 0.5));

    // Interactive 128x128 spring-damped meadow pointer trail + 128x72 cloud ribbon-stroke trail
    const trailSim = new MeadowTrailSim();
    const cloudTrailSim = new CloudTrailSim();
    // Precomputed 64^3 seamless 3D billow/erosion/weather Data3DTexture (~25ms startup, 15x faster raymarch!)
    const cloudNoiseTex = createCloudNoise3DTexture(64);

    // 1A. Offscreen Volumetric Cloud RenderTarget at RENDER_SCALE (keeps 44-step spherical raymarch at 60 FPS!)
    const cloudRenderScale = isMobile ? 0.48 : 0.58;
    const rtW = Math.max(128, Math.floor(width * pixelRatio * cloudRenderScale));
    const rtH = Math.max(72, Math.floor(height * pixelRatio * cloudRenderScale));
    const cloudRT = new THREE.WebGLRenderTarget(rtW, rtH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    });

    const cloudScene = new THREE.Scene();
    const cloudCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const cloudQuadGeo = new THREE.PlaneGeometry(2, 2);
    const cloudUniforms = {
      uTime: { value: 0 },
      uCloudTime: { value: 0 },
      uGoldenMix: { value: settingsRef.current.timeOfDay === 'golden' ? 1.0 : 0.0 },
      uCamForward: { value: new THREE.Vector3(0, 0, -1) },
      uCamRight: { value: new THREE.Vector3(1, 0, 0) },
      uCamUp: { value: new THREE.Vector3(0, 1, 0) },
      uTanHalfFov: { value: tanHalfFov },
      uAspect: { value: width / height },
      uCloudNoiseTex: { value: cloudNoiseTex },
      uCloudTrailTex: { value: cloudTrailSim.texture },
    };
    const cloudMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: CLOUD_PASS_VERTEX_SHADER,
      fragmentShader: CLOUD_PASS_FRAGMENT_SHADER,
      uniforms: cloudUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const cloudQuadMesh = new THREE.Mesh(cloudQuadGeo, cloudMat);
    cloudQuadMesh.frustumCulled = false;
    cloudScene.add(cloudQuadMesh);

    // 1B. Full-Resolution Sky Composite + Crisp 3-Layer Faceted Alpine Mountains (behind meadow)
    const skyGeo = new THREE.PlaneGeometry(2, 2);
    const skyUniforms = {
      uCloudSkyTex: { value: cloudRT.texture },
      uCloudTime: { value: 0 },
      uGoldenMix: { value: settingsRef.current.timeOfDay === 'golden' ? 1.0 : 0.0 },
      uCamForward: { value: new THREE.Vector3(0, 0, -1) },
      uCamRight: { value: new THREE.Vector3(1, 0, 0) },
      uCamUp: { value: new THREE.Vector3(0, 1, 0) },
      uTanHalfFov: { value: tanHalfFov },
      uAspect: { value: width / height },
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_COMPOSITE_VERTEX_SHADER,
      fragmentShader: SKY_COMPOSITE_FRAGMENT_SHADER,
      uniforms: skyUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -10;
    scene.add(skyMesh);

    // 2. Rolling Bliss Hillside Base Terrain
    const terrainGeo = buildTerrainGeometry();
    const terrainUniforms = {
      uTime: { value: 0 },
      uCloudTime: { value: 0 },
      uWindStrength: { value: settingsRef.current.windStrength },
      uGoldenMix: { value: skyUniforms.uGoldenMix.value },
      uCameraPos: { value: camera.position.clone() },
      uBgMix: { value: 0.0 },
    };
    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX_SHADER,
      fragmentShader: TERRAIN_FRAGMENT_SHADER,
      uniforms: terrainUniforms,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.frustumCulled = false;
    scene.add(terrainMesh);

    // 2B. Smaller, Softer Background Rolling Hill + Low-Quality Distant Meadow (1-triangle blades)
    const bgGrassCount = isMobile ? 2200 : 4500;
    const bgTerrainGeo = buildBgTerrainGeometry();
    const bgTerrainUniforms = {
      uTime: { value: 0 },
      uCloudTime: { value: 0 },
      uWindStrength: { value: settingsRef.current.windStrength },
      uGoldenMix: { value: skyUniforms.uGoldenMix.value },
      uCameraPos: { value: camera.position.clone() },
      uBgMix: { value: 1.0 },
    };
    const bgTerrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX_SHADER,
      fragmentShader: TERRAIN_FRAGMENT_SHADER,
      uniforms: bgTerrainUniforms,
    });
    const bgTerrainMesh = new THREE.Mesh(bgTerrainGeo, bgTerrainMat);
    bgTerrainMesh.frustumCulled = false;
    scene.add(bgTerrainMesh);

    const bgGrassGeo = buildBgGrassGeometry(bgGrassCount);
    const bgGrassUniforms = {
      uTime: { value: 0 },
      uWindStrength: { value: settingsRef.current.windStrength },
      uGoldenMix: { value: skyUniforms.uGoldenMix.value },
    };
    const bgGrassMat = new THREE.ShaderMaterial({
      vertexShader: BG_GRASS_VERTEX_SHADER,
      fragmentShader: BG_GRASS_FRAGMENT_SHADER,
      uniforms: bgGrassUniforms,
      side: THREE.DoubleSide,
    });
    const bgGrassMesh = new THREE.Mesh(bgGrassGeo, bgGrassMat);
    bgGrassMesh.frustumCulled = false;
    scene.add(bgGrassMesh);

    // 3. 50,600 GPU-Instanced Grass Blades (1 draw call)
    const grassGeo = buildGrassGeometry(grassCount);
    const grassUniforms = {
      uTime: { value: 0 },
      uCloudTime: { value: 0 },
      uWindStrength: { value: settingsRef.current.windStrength },
      uTrailTex: { value: trailSim.texture },
      uCameraPos: { value: camera.position.clone() },
      uGoldenMix: { value: skyUniforms.uGoldenMix.value },
    };
    const grassMat = new THREE.ShaderMaterial({
      vertexShader: GRASS_VERTEX_SHADER,
      fragmentShader: GRASS_FRAGMENT_SHADER,
      uniforms: grassUniforms,
      side: THREE.DoubleSide,
    });
    const grassMesh = new THREE.Mesh(grassGeo, grassMat);
    grassMesh.frustumCulled = false;
    scene.add(grassMesh);

    // 4. 1,400 GPU-Instanced 5-Petal Ivory Wildflowers (1 draw call)
    const flowerGeo = buildFlowerGeometry(flowerCount);
    const flowerUniforms = {
      uTime: { value: 0 },
      uCloudTime: { value: 0 },
      uWindStrength: { value: settingsRef.current.windStrength },
      uTrailTex: { value: trailSim.texture },
      uCameraPos: { value: camera.position.clone() },
      uFlowerGlow: { value: settingsRef.current.flowerGlow },
      uGoldenMix: { value: skyUniforms.uGoldenMix.value },
    };
    const flowerMat = new THREE.ShaderMaterial({
      vertexShader: FLOWER_VERTEX_SHADER,
      fragmentShader: FLOWER_FRAGMENT_SHADER,
      uniforms: flowerUniforms,
      side: THREE.DoubleSide,
    });
    const flowerMesh = new THREE.Mesh(flowerGeo, flowerMat);
    flowerMesh.frustumCulled = false;
    scene.add(flowerMesh);

    // --- Pointer Interaction (attached to window so UI overlays never block it) ---
    const targetMouseNDC = new THREE.Vector2(0, 0);
    let mouseSpeed = 0;

    const raycaster = new THREE.Raycaster();
    const hitPoint = new THREE.Vector3();
    const prevHitPoint = new THREE.Vector3();
    let hasPrevHit = false;
    let lastPointerTime = performance.now();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const u = (e.clientX - rect.left) / rect.width;
      const v = 1.0 - (e.clientY - rect.top) / rect.height;
      const nx = u * 2 - 1;
      const ny = v * 2 - 1;

      const now = performance.now();
      const dt = Math.max(0.008, (now - lastPointerTime) * 0.001);
      lastPointerTime = now;

      const vx = (nx - targetMouseNDC.x) / dt;
      const vy = (ny - targetMouseNDC.y) / dt;

      const instantSpeed = Math.min(1.0, Math.hypot(vx, vy) * 0.25);
      mouseSpeed = Math.max(mouseSpeed, instantSpeed);

      targetMouseNDC.set(nx, ny);

      if (settingsRef.current.motionPaused) return;

      // Raycast onto 3D hillside heightfield
      raycaster.setFromCamera(targetMouseNDC, camera);
      const hitHill = raycastHill(raycaster.ray.origin, raycaster.ray.direction, hitPoint);
      if (hitHill) {
        let sweepVX = 0;
        let sweepVZ = 0;
        if (hasPrevHit) {
          sweepVX = THREE.MathUtils.clamp((hitPoint.x - prevHitPoint.x) / dt, -14, 14);
          sweepVZ = THREE.MathUtils.clamp((hitPoint.z - prevHitPoint.z) / dt, -14, 14);
        }
        const worldSpeed = Math.hypot(sweepVX, sweepVZ);
        trailSim.applyBrush(hitPoint.x, hitPoint.z, sweepVX, sweepVZ, worldSpeed);
        prevHitPoint.copy(hitPoint);
        hasPrevHit = true;
        cloudTrailSim.resetStroke();
      } else {
        hasPrevHit = false;
        // Disperse cloud vapor strictly along the exact moved pointer stroke path
        cloudTrailSim.addStrokePoint(u, v, rect.width / rect.height);
      }
    };

    const handlePointerClear = () => {
      cloudTrailSim.resetStroke();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', handlePointerClear);
    document.addEventListener('pointerleave', handlePointerClear);

    // --- Resize Handling ---
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const scale = w < 640 ? 0.48 : 0.58;
      cloudRT.setSize(
        Math.max(128, Math.floor(w * dpr * scale)),
        Math.max(72, Math.floor(h * dpr * scale))
      );
      cloudUniforms.uAspect.value = w / h;
      skyUniforms.uAspect.value = w / h;
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    // --- Render Loop ---
    let rafId = 0;
    let lastFrameTime = performance.now();
    let meadowTime = 0;
    let cloudTime = 0;
    let goldenMix = settingsRef.current.timeOfDay === 'golden' ? 1.0 : 0.0;
    let lastSampleEmit = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);

      const dt = Math.min((now - lastFrameTime) * 0.001, 0.05);
      lastFrameTime = now;

      const cur = settingsRef.current;

      // Smoothly transition timeOfDay ('bliss' <-> 'golden')
      const targetGolden = cur.timeOfDay === 'golden' ? 1.0 : 0.0;
      goldenMix += (targetGolden - goldenMix) * Math.min(1, dt * 3.0);

      // Pointer speed decay for ambient wind rustle
      mouseSpeed *= Math.exp(-dt * 5.0);

      if (!cur.motionPaused) {
        meadowTime += dt;
        cloudTime += dt * cur.cloudSpeed;
        trailSim.step(dt);
        cloudTrailSim.step(dt);
      }

      // Static camera framing (no mouse-driven camera movement)
      camera.position.copy(baseCamPos);
      camera.lookAt(lookTarget);
      camera.updateMatrixWorld();

      // Update camera basis for sky ray-casting
      camera.matrixWorld.extractBasis(camRight, camUp, camForward);
      camForward.negate(); // Three.js camera looks down -Z

      // Update offscreen volumetric cloud pass uniforms
      cloudUniforms.uTime.value = meadowTime;
      cloudUniforms.uCloudTime.value = cloudTime;
      cloudUniforms.uGoldenMix.value = goldenMix;
      cloudUniforms.uCamForward.value.copy(camForward);
      cloudUniforms.uCamRight.value.copy(camRight);
      cloudUniforms.uCamUp.value.copy(camUp);

      // Update full-res sky/mountain composite uniforms
      skyUniforms.uCloudTime.value = cloudTime;
      skyUniforms.uGoldenMix.value = goldenMix;
      skyUniforms.uCamForward.value.copy(camForward);
      skyUniforms.uCamRight.value.copy(camRight);
      skyUniforms.uCamUp.value.copy(camUp);

      terrainUniforms.uTime.value = meadowTime;
      terrainUniforms.uCloudTime.value = cloudTime;
      terrainUniforms.uWindStrength.value = cur.windStrength;
      terrainUniforms.uGoldenMix.value = goldenMix;
      terrainUniforms.uCameraPos.value.copy(camera.position);

      bgTerrainUniforms.uTime.value = meadowTime;
      bgTerrainUniforms.uCloudTime.value = cloudTime;
      bgTerrainUniforms.uWindStrength.value = cur.windStrength;
      bgTerrainUniforms.uGoldenMix.value = goldenMix;
      bgTerrainUniforms.uCameraPos.value.copy(camera.position);

      bgGrassUniforms.uTime.value = meadowTime;
      bgGrassUniforms.uWindStrength.value = cur.windStrength;
      bgGrassUniforms.uGoldenMix.value = goldenMix;

      grassUniforms.uTime.value = meadowTime;
      grassUniforms.uCloudTime.value = cloudTime;
      grassUniforms.uWindStrength.value = cur.windStrength;
      grassUniforms.uGoldenMix.value = goldenMix;
      grassUniforms.uCameraPos.value.copy(camera.position);

      flowerUniforms.uTime.value = meadowTime;
      flowerUniforms.uCloudTime.value = cloudTime;
      flowerUniforms.uWindStrength.value = cur.windStrength;
      flowerUniforms.uFlowerGlow.value = cur.flowerGlow;
      flowerUniforms.uGoldenMix.value = goldenMix;
      flowerUniforms.uCameraPos.value.copy(camera.position);

      // Pass 1: Render 44-step spherical-shell volumetric clouds into 0.58x RenderTarget
      renderer.setRenderTarget(cloudRT);
      renderer.render(cloudScene, cloudCamera);
      renderer.setRenderTarget(null);

      // Pass 2: Render full-res Alpine Mountains + 52,000-element Meadow
      renderer.render(scene, camera);

      // Emit wind & pointer speed sample (~15 Hz) for ambient audio / UI meters
      if (onWindSampleRef.current && now - lastSampleEmit > 66) {
        lastSampleEmit = now;
        const gustLevel = cur.motionPaused ? 0 : sampleGustLevel(meadowTime, cur.windStrength);
        onWindSampleRef.current(gustLevel, mouseSpeed);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('blur', handlePointerClear);
      document.removeEventListener('pointerleave', handlePointerClear);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();

      cloudQuadGeo.dispose();
      cloudMat.dispose();
      cloudRT.dispose();
      cloudNoiseTex.dispose();
      cloudTrailSim.dispose();

      skyGeo.dispose();
      skyMat.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      bgTerrainGeo.dispose();
      bgTerrainMat.dispose();
      bgGrassGeo.dispose();
      bgGrassMat.dispose();
      grassGeo.dispose();
      grassMat.dispose();
      flowerGeo.dispose();
      flowerMat.dispose();
      trailSim.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    />
  );
};

export default BlissMeadowCanvas;
