import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createKardonScene } from '../three/createSceneAssets';
import type { SceneControlState, SectionId } from '../types/site';

interface GlobalThreeCanvasProps {
  state: SceneControlState;
}

// Reusable module-scope math objects (zero GC allocations inside render tick)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _partTarget = new THREE.Vector3();
const _nodeTarget = new THREE.Vector3();
const _dummyMatrix = new THREE.Matrix4();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _euler = new THREE.Euler();

const SECTION_CAMERA: Record<
  SectionId,
  { pos: [number, number, number]; look: [number, number, number]; rootOffset: [number, number, number]; rootYaw: number; extraExplode: number }
> = {
  hero: {
    pos: [0.35, 1.45, 7.6],
    look: [-1.15, -0.1, 0],
    rootOffset: [1.85, 0.0, -0.4],
    rootYaw: -0.35,
    extraExplode: 0.0,
  },
  about: {
    pos: [-1.0, 1.75, 8.2],
    look: [1.15, -0.1, 0],
    rootOffset: [-2.15, -0.05, -1.0],
    rootYaw: 0.55,
    extraExplode: 0.18,
  },
  services: {
    pos: [1.4, 2.25, 8.9],
    look: [-0.95, -0.25, 0],
    rootOffset: [2.25, -0.2, -1.5],
    rootYaw: 1.55,
    extraExplode: 0.4,
  },
  'why-us': {
    pos: [-1.25, 2.1, 8.6],
    look: [1.0, -0.15, 0],
    rootOffset: [-2.1, -0.2, -1.3],
    rootYaw: 2.55,
    extraExplode: 0.22,
  },
  process: {
    pos: [-0.6, 3.6, 8.2],
    look: [1.3, -0.25, 0],
    rootOffset: [-2.0, -0.25, -1.2],
    rootYaw: 3.35,
    extraExplode: 0.48,
  },
  contact: {
    pos: [0.0, 1.35, 7.5],
    look: [-1.35, -0.15, 0],
    rootOffset: [1.9, 0.05, -0.7],
    rootYaw: 4.15,
    extraExplode: 0.06,
  },
};

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function GlobalThreeCanvas({ state }: GlobalThreeCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<SceneControlState>(state);
  const [contextLost, setContextLost] = useState(false);

  // Sync latest React props to ref without tearing down WebGL context
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D architectural software model');
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    scene.fog = new THREE.Fog(0xffffff, 11.5, 27);

    // Mandatory studio environment map for crisp obsidian metal & crimson lacquer reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / window.innerHeight,
      0.1,
      60,
    );
    camera.position.set(0.35, 1.45, 7.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(-1.15, -0.1, 0);
    controls.enabled = false;

    let userInteractingExplore = false;
    const onControlStart = () => {
      if (stateRef.current.exploreMode) {
        userInteractingExplore = true;
      }
    };
    controls.addEventListener('start', onControlStart);

    // Balanced 3-point studio lighting rig (Warm key + cool hemisphere + crisp rim)
    const keyLight = new THREE.DirectionalLight(0xfff5ec, 2.35);
    keyLight.position.set(6.5, 9.5, 6.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -5.5;
      keyLight.shadow.camera.right = 5.5;
      keyLight.shadow.camera.top = 5.5;
      keyLight.shadow.camera.bottom = -5.5;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xf1f5ff, 0xe8e8ec, 1.15);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.15);
    rimLight.position.set(-6.0, 4.0, -7.0);
    scene.add(rimLight);

    const redBounce = new THREE.PointLight(0xdc2626, 2.4, 9, 2);
    redBounce.position.set(1.2, -0.4, 1.8);
    scene.add(redBounce);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const bundle = createKardonScene(maxAniso);
    scene.add(bundle.root);
    scene.add(bundle.floorGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track pointer parallax gently for ambient 3D depth on scroll views
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.exploreMode || prefersReducedMotion) return;
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let lastExploreMode = stateRef.current.exploreMode;
    let currentExplode = stateRef.current.explode;
    let lastWireframe = stateRef.current.wireframe;

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Smooth software-WebGL pacing helper (never blocks main thread)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const st = stateRef.current;

      // Sync OrbitControls toggle
      if (st.exploreMode !== lastExploreMode) {
        lastExploreMode = st.exploreMode;
        controls.enabled = st.exploreMode;
        if (st.exploreMode) {
          userInteractingExplore = false;
        }
      }

      // Sync Wireframe toggle
      if (st.wireframe !== lastWireframe) {
        lastWireframe = st.wireframe;
        bundle.wireframeMaterials.forEach((mat) => {
          if ('wireframe' in mat) {
            (mat as THREE.MeshStandardMaterial).wireframe = st.wireframe;
          }
        });
      }

      if (!st.enabled3D) {
        // Keep loop idling lightly when 3D is switched off
        frameId = window.setTimeout(tick, 180);
        return;
      }

      elapsed += prefersReducedMotion ? 0 : delta;

      const preset = SECTION_CAMERA[st.activeSection] ?? SECTION_CAMERA.hero;
      const isNarrow = window.innerWidth < 1024;
      const dampLambda = isSoftwareGl ? 6.0 : 4.2;

      // Determine camera & sculpture framing
      const isPhone = window.innerWidth < 640;

      if (st.exploreMode) {
        if (!userInteractingExplore) {
          _targetPos.set(0.15, 1.05, isPhone ? 9.8 : isNarrow ? 8.6 : 7.2);
          _targetLook.set(0, 0, 0);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 4.5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 4.5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 4.5, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 4.5, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 4.5, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 4.5, delta);
        }
        bundle.root.position.x = THREE.MathUtils.damp(bundle.root.position.x, 0, 4.5, delta);
        bundle.root.position.y = THREE.MathUtils.damp(bundle.root.position.y, 0.1, 4.5, delta);
        bundle.root.position.z = THREE.MathUtils.damp(bundle.root.position.z, 0, 4.5, delta);
        controls.update();
      } else {
        // Scroll-linked subtle choreography with pointer parallax
        const scrollProgress = Math.min(
          1,
          window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
        );
        const offsetX = isNarrow ? 0 : preset.rootOffset[0];
        // On mobile hero, frame the waving robot clearly above the headline
        const offsetY = isNarrow
          ? st.activeSection === 'hero'
            ? 1.55
            : 0.35
          : preset.rootOffset[1];
        const offsetZ = isNarrow ? -1.4 : preset.rootOffset[2];

        bundle.root.position.x = THREE.MathUtils.damp(bundle.root.position.x, offsetX, dampLambda, delta);
        bundle.root.position.y = THREE.MathUtils.damp(
          bundle.root.position.y,
          offsetY + Math.sin(elapsed * 0.85) * 0.08,
          dampLambda,
          delta,
        );
        bundle.root.position.z = THREE.MathUtils.damp(bundle.root.position.z, offsetZ, dampLambda, delta);

        const targetYaw = isNarrow
          ? preset.rootYaw * 0.25 + pointerX * 0.18
          : preset.rootYaw + scrollProgress * 1.1 + pointerX * 0.22;
        const targetPitch = pointerY * 0.1 + Math.sin(elapsed * 0.45) * 0.04;
        bundle.root.rotation.y = THREE.MathUtils.damp(bundle.root.rotation.y, targetYaw, 3.2, delta);
        bundle.root.rotation.x = THREE.MathUtils.damp(bundle.root.rotation.x, targetPitch, 3.2, delta);

        _targetPos.set(
          (isNarrow ? 0 : preset.pos[0]) + pointerX * 0.35,
          (isNarrow ? 1.15 : preset.pos[1]) - pointerY * 0.2,
          preset.pos[2] + (isPhone ? 3.2 : isNarrow ? 2.1 : 0),
        );
        _targetLook.set(isNarrow ? 0 : preset.look[0], isNarrow ? -0.15 : preset.look[1], preset.look[2]);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 3.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 3.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 3.2, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 3.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 3.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 3.2, delta);
        camera.lookAt(controls.target);
      }

      // Smoothly damp exploded factor & formation morphing
      const desiredExplode = st.exploreMode ? st.explode : Math.max(st.explode, preset.extraExplode);
      currentExplode = THREE.MathUtils.damp(currentExplode, desiredExplode, 5.0, delta);

      const formation = st.formation;
      bundle.parts.forEach((p) => {
        const fPos = p.formationOffsets[formation];
        const fRot = p.formationRots[formation];
        _partTarget.copy(fPos).addScaledVector(p.explodeDir, currentExplode * 0.85);

        p.mesh.position.x = THREE.MathUtils.damp(p.mesh.position.x, _partTarget.x, 4.8, delta);
        p.mesh.position.y = THREE.MathUtils.damp(p.mesh.position.y, _partTarget.y, 4.8, delta);
        p.mesh.position.z = THREE.MathUtils.damp(p.mesh.position.z, _partTarget.z, 4.8, delta);

        // Add lifelike head cursor look-at, playful right-arm wave, and gentle left-arm idle swing
        let extraX = fRot.x;
        let extraY = fRot.y;
        let extraZ = fRot.z;

        if (p.mesh === bundle.headGroup) {
          extraY += pointerX * 0.34 + Math.sin(elapsed * 0.7) * 0.06;
          extraX += pointerY * 0.16;
          extraZ += Math.sin(elapsed * 0.9) * 0.045;
        } else if (p.mesh === bundle.rightArmGroup && formation === 'core' && currentExplode < 0.35) {
          // Cute waving hello motion!
          extraZ += Math.sin(elapsed * 4.2) * 0.24;
        } else if (p.mesh === bundle.leftArmGroup && formation === 'core') {
          extraZ -= Math.sin(elapsed * 1.6) * 0.06;
        }

        p.mesh.rotation.x = THREE.MathUtils.damp(p.mesh.rotation.x, extraX, 4.8, delta);
        p.mesh.rotation.y = THREE.MathUtils.damp(p.mesh.rotation.y, extraY, 4.8, delta);
        p.mesh.rotation.z = THREE.MathUtils.damp(p.mesh.rotation.z, extraZ, 5.2, delta);
      });

      // Cute periodic eye blink (smooth close & reopen every ~3.4 seconds)
      const blinkCycle = elapsed % 3.4;
      const eyeScaleY =
        blinkCycle > 3.12 && blinkCycle < 3.28
          ? Math.max(0.08, Math.abs(blinkCycle - 3.2) / 0.08)
          : 1;
      bundle.leftEye.scale.y = THREE.MathUtils.damp(bundle.leftEye.scale.y, eyeScaleY, 24, delta);
      bundle.rightEye.scale.y = THREE.MathUtils.damp(bundle.rightEye.scale.y, eyeScaleY, 24, delta);

      // Gentle antenna wiggle
      bundle.antennaGroup.rotation.z = Math.sin(elapsed * 3.1) * 0.09;
      bundle.antennaGroup.rotation.x = Math.cos(elapsed * 2.2) * 0.05;

      // Continuous subtle orbital ring motion
      bundle.outerGimbal.rotation.z += delta * 0.14;
      bundle.outerGimbal.rotation.x = Math.PI * 0.44 + Math.sin(elapsed * 0.4) * 0.08;
      bundle.innerGimbal.rotation.y -= delta * 0.22;
      bundle.innerGimbal.rotation.z = -0.18 + Math.cos(elapsed * 0.5) * 0.12;

      // Update instanced orbital micro-cubes (zero GC)
      const count = bundle.nodeData.length;
      const spread = 1 + currentExplode * 0.42;
      for (let i = 0; i < count; i++) {
        const nd = bundle.nodeData[i];
        const targetVec =
          formation === 'layers' ? nd.layerPos : formation === 'network' ? nd.netPos : nd.basePos;
        _nodeTarget.copy(targetVec).multiplyScalar(spread);
        _nodeTarget.y += Math.sin(elapsed * 0.9 + nd.phase) * 0.08;

        _euler.set(elapsed * 0.25 + nd.phase, elapsed * 0.32 + nd.phase, 0);
        _dummyQuat.setFromEuler(_euler);
        _dummyScale.setScalar(nd.scale);
        _dummyMatrix.compose(_nodeTarget, _dummyQuat, _dummyScale);
        bundle.nodesMesh.setMatrixAt(i, _dummyMatrix);
      }
      bundle.nodesMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTarget.dispose();
      bundle.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-0 bg-white transition-opacity duration-300 ${state.exploreMode ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
        }`}
      aria-hidden={!state.exploreMode}
    >
      {/* Pure CSS drafting grid fallback when 3D is toggled off or WebGL context is unavailable */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${!state.enabled3D || contextLost ? 'opacity-100' : 'opacity-0'
          }`}
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(11,11,13,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,11,13,0.045) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 76% 42%, rgba(220,38,38,0.06) 0%, rgba(255,255,255,0) 48%)',
          }}
        />
      </div>

      {/* Dedicated isolated WebGL canvas mount */}
      <div
        ref={mountRef}
        className={`h-full w-full transition-opacity duration-300 ${state.enabled3D && !contextLost ? 'opacity-100' : 'opacity-0'
          }`}
      />
    </div>
  );
}
