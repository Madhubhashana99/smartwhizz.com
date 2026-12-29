import * as THREE from 'three';
import type { SceneFormation } from '../types/site';

export interface AssemblyPart {
  mesh: THREE.Object3D;
  origin: THREE.Vector3;
  explodeDir: THREE.Vector3;
  baseRot: THREE.Euler;
  formationOffsets: Record<SceneFormation, THREE.Vector3>;
  formationRots: Record<SceneFormation, THREE.Euler>;
}

export interface OrbitalNodeData {
  basePos: THREE.Vector3;
  layerPos: THREE.Vector3;
  netPos: THREE.Vector3;
  phase: number;
  scale: number;
}

export interface KardonSceneBundle {
  root: THREE.Group;
  headGroup: THREE.Group;
  leftEye: THREE.Group;
  rightEye: THREE.Group;
  rightArmGroup: THREE.Group;
  leftArmGroup: THREE.Group;
  antennaGroup: THREE.Group;
  outerGimbal: THREE.Mesh;
  innerGimbal: THREE.Mesh;
  parts: AssemblyPart[];
  nodesMesh: THREE.InstancedMesh;
  nodeData: OrbitalNodeData[];
  wireframeMaterials: THREE.Material[];
  floorGroup: THREE.Group;
  dispose: () => void;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(11, 11, 13, 0.28)');
    grad.addColorStop(0.45, 'rgba(11, 11, 13, 0.12)');
    grad.addColorStop(0.8, 'rgba(11, 11, 13, 0.02)');
    grad.addColorStop(1, 'rgba(11, 11, 13, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArchitecturalGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(11, 11, 13, 0.055)';
    ctx.lineWidth = 1.5;
    const step = size / 8;
    for (let i = 0; i <= 8; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
    ctx.lineWidth = 2;
    const c = size / 2;
    ctx.beginPath();
    ctx.moveTo(c - 12, c);
    ctx.lineTo(c + 12, c);
    ctx.moveTo(c, c - 12);
    ctx.lineTo(c, c + 12);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel = 0.14,
): THREE.ExtrudeGeometry {
  const hw = width / 2 - radius - bevel * 0.5;
  const hh = height / 2 - radius - bevel * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh - radius);
  shape.lineTo(hw, -hh - radius);
  shape.quadraticCurveTo(hw + radius, -hh - radius, hw + radius, -hh);
  shape.lineTo(hw + radius, hh);
  shape.quadraticCurveTo(hw + radius, hh + radius, hw, hh + radius);
  shape.lineTo(-hw, hh + radius);
  shape.quadraticCurveTo(-hw - radius, hh + radius, -hw - radius, hh);
  shape.lineTo(-hw - radius, -hh);
  shape.quadraticCurveTo(-hw - radius, -hh - radius, -hw, -hh - radius);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.08, depth - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 8,
    curveSegments: 16,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.center();
  return geo;
}

export function createKardonScene(maxAnisotropy: number): KardonSceneBundle {
  const root = new THREE.Group();
  root.scale.setScalar(0.58);
  const disposables: Array<{ dispose: () => void }> = [];
  const parts: AssemblyPart[] = [];
  const wireframeMaterials: THREE.Material[] = [];

  const shadowTex = createRadialShadowTexture();
  const gridTex = createArchitecturalGridTexture(maxAnisotropy);
  disposables.push(shadowTex, gridTex);

  // Calibrated PBR Materials: Glossy Ceramic White, Anodized Obsidian Black, Crimson Accent
  const ceramicWhite = new THREE.MeshPhysicalMaterial({
    color: 0xf7f7f8,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
  });

  const matteDarkJoint = new THREE.MeshStandardMaterial({
    color: 0x1b1b1f,
    roughness: 0.56,
    metalness: 0.35,
  });

  const visorGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0b0b0e,
    roughness: 0.08,
    metalness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const crimsonLacquer = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.18,
    metalness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    emissive: 0x450a0a,
    emissiveIntensity: 0.15,
  });

  const eyeGlow = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.15,
    metalness: 0.0,
    emissive: 0xffffff,
    emissiveIntensity: 1.15,
  });

  const cheekGlow = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    roughness: 0.35,
    metalness: 0.0,
    emissive: 0xdc2626,
    emissiveIntensity: 0.85,
  });

  const crimsonRingMat = new THREE.MeshStandardMaterial({
    color: 0xef2b2d,
    roughness: 0.25,
    metalness: 0.45,
    emissive: 0xdc2626,
    emissiveIntensity: 0.45,
  });

  const allMats = [
    ceramicWhite,
    matteDarkJoint,
    visorGlass,
    crimsonLacquer,
    eyeGlow,
    cheekGlow,
    crimsonRingMat,
  ];
  wireframeMaterials.push(...allMats);
  disposables.push(...allMats);

  const registerPart = (
    obj: THREE.Object3D,
    parent: THREE.Object3D,
    origin: THREE.Vector3,
    explodeDir: THREE.Vector3,
    layerOffset: THREE.Vector3,
    netOffset: THREE.Vector3,
    baseRot = new THREE.Euler(0, 0, 0),
    layerRot = new THREE.Euler(0, 0, 0),
    netRot = new THREE.Euler(0, 0, 0),
  ) => {
    obj.position.copy(origin);
    obj.rotation.copy(baseRot);
    obj.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    parent.add(obj);
    parts.push({
      mesh: obj,
      origin: origin.clone(),
      explodeDir: explodeDir.clone(),
      baseRot: baseRot.clone(),
      formationOffsets: {
        core: origin.clone(),
        layers: layerOffset.clone(),
        network: netOffset.clone(),
      },
      formationRots: {
        core: baseRot.clone(),
        layers: layerRot.clone(),
        network: netRot.clone(),
      },
    });
  };

  // =========================================================================
  // 1. HEAD GROUP (Cute oversized rounded ceramic helmet + black visor + eyes)
  // =========================================================================
  const headGroup = new THREE.Group();

  // Outer white rounded head shell
  const headGeo = createRoundedBoxGeometry(2.02, 1.56, 1.52, 0.34, 0.2);
  const headShell = new THREE.Mesh(headGeo, ceramicWhite);
  headShell.castShadow = true;
  headShell.receiveShadow = true;
  headGroup.add(headShell);
  disposables.push(headGeo);

  // Recessed glossy black face visor
  const visorGeo = createRoundedBoxGeometry(1.58, 1.04, 0.3, 0.26, 0.08);
  const visor = new THREE.Mesh(visorGeo, visorGlass);
  visor.position.set(0, -0.02, 0.65);
  headGroup.add(visor);
  disposables.push(visorGeo);

  // Subtle crimson brow trim bar inside visor top
  const browTrimGeo = new THREE.BoxGeometry(0.42, 0.035, 0.02);
  const browTrim = new THREE.Mesh(browTrimGeo, crimsonLacquer);
  browTrim.position.set(0, 0.38, 0.8);
  headGroup.add(browTrim);
  disposables.push(browTrimGeo);

  // Cute Expressive Twin Eyes (Left & Right Groups for blinking!)
  const makeEye = (xOffset: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(xOffset, 0.06, 0.8);

    const eyeGeo = new THREE.CapsuleGeometry(0.125, 0.14, 12, 20);
    const eyeMesh = new THREE.Mesh(eyeGeo, eyeGlow);
    g.add(eyeMesh);
    disposables.push(eyeGeo);

    // Subtle crimson outer iris ring halo around eye base
    const ringGeo = new THREE.TorusGeometry(0.175, 0.018, 10, 28);
    const ringMesh = new THREE.Mesh(ringGeo, crimsonRingMat);
    ringMesh.scale.set(1, 1.32, 0.4);
    ringMesh.position.z = -0.015;
    g.add(ringMesh);
    disposables.push(ringGeo);

    return g;
  };

  const leftEye = makeEye(-0.34);
  const rightEye = makeEye(0.34);
  headGroup.add(leftEye, rightEye);

  // Cute little rosy crimson cheek blushes
  const cheekGeo = new THREE.SphereGeometry(0.065, 16, 12);
  const leftCheek = new THREE.Mesh(cheekGeo, cheekGlow);
  leftCheek.scale.set(1.4, 0.65, 0.25);
  leftCheek.position.set(-0.5, -0.19, 0.8);
  const rightCheek = new THREE.Mesh(cheekGeo, cheekGlow);
  rightCheek.scale.set(1.4, 0.65, 0.25);
  rightCheek.position.set(0.5, -0.19, 0.8);
  headGroup.add(leftCheek, rightCheek);
  disposables.push(cheekGeo);

  // Cute happy tiny smile curve
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, -0.22, 0.81),
    new THREE.Vector3(0, -0.275, 0.82),
    new THREE.Vector3(0.14, -0.22, 0.81),
  ]);
  const smileGeo = new THREE.TubeGeometry(smileCurve, 18, 0.02, 10, false);
  const smileMesh = new THREE.Mesh(smileGeo, eyeGlow);
  headGroup.add(smileMesh);
  disposables.push(smileGeo);

  // Glossy Crimson Headphones / Ear-Pods on both sides
  const earCupGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.22, 32);
  earCupGeo.rotateZ(Math.PI / 2);
  const earRingGeo = new THREE.TorusGeometry(0.24, 0.036, 14, 32);
  earRingGeo.rotateY(Math.PI / 2);
  const earHubGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.28, 24);
  earHubGeo.rotateZ(Math.PI / 2);
  disposables.push(earCupGeo, earRingGeo, earHubGeo);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();
    ear.position.set(side * 1.06, 0.02, 0);
    ear.add(new THREE.Mesh(earCupGeo, matteDarkJoint));
    const ring = new THREE.Mesh(earRingGeo, crimsonLacquer);
    ring.position.x = side * 0.09;
    ear.add(ring);
    const hub = new THREE.Mesh(earHubGeo, ceramicWhite);
    hub.position.x = side * 0.03;
    ear.add(hub);
    headGroup.add(ear);
  });

  // Curved Top Headband linking ear-pods
  const bandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.02, 0.22, 0),
    new THREE.Vector3(-0.78, 0.86, 0),
    new THREE.Vector3(0, 0.94, 0),
    new THREE.Vector3(0.78, 0.86, 0),
    new THREE.Vector3(1.02, 0.22, 0),
  ]);
  const bandGeo = new THREE.TubeGeometry(bandCurve, 28, 0.055, 12, false);
  const bandMesh = new THREE.Mesh(bandGeo, matteDarkJoint);
  headGroup.add(bandMesh);
  disposables.push(bandGeo);

  // Cute Playful Antenna with glossy red beacon bulb
  const antennaGroup = new THREE.Group();
  antennaGroup.position.set(0, 0.86, -0.05);
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, 0.24, -0.02),
    new THREE.Vector3(0.18, 0.44, 0),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 16, 0.032, 10, false);
  const tipGeo = new THREE.SphereGeometry(0.115, 24, 24);
  const stemMesh = new THREE.Mesh(stemGeo, matteDarkJoint);
  const tipMesh = new THREE.Mesh(tipGeo, crimsonLacquer);
  tipMesh.position.set(0.18, 0.46, 0);
  antennaGroup.add(stemMesh, tipMesh);
  headGroup.add(antennaGroup);
  disposables.push(stemGeo, tipGeo);

  registerPart(
    headGroup,
    root,
    new THREE.Vector3(0, 1.05, 0),
    new THREE.Vector3(0, 0.95, 0),
    new THREE.Vector3(0, 1.55, 0),
    new THREE.Vector3(0, 1.25, 0.3),
  );

  // =========================================================================
  // 2. NECK COLLAR
  // =========================================================================
  const neckGroup = new THREE.Group();
  const neckGeo = new THREE.CylinderGeometry(0.36, 0.44, 0.24, 28);
  const neckCollarGeo = new THREE.TorusGeometry(0.46, 0.055, 14, 36);
  neckCollarGeo.rotateX(Math.PI / 2);
  neckGroup.add(new THREE.Mesh(neckGeo, matteDarkJoint));
  const collar = new THREE.Mesh(neckCollarGeo, crimsonLacquer);
  collar.position.y = -0.06;
  neckGroup.add(collar);
  disposables.push(neckGeo, neckCollarGeo);

  registerPart(
    neckGroup,
    root,
    new THREE.Vector3(0, 0.24, 0),
    new THREE.Vector3(0, 0.38, 0),
    new THREE.Vector3(0, 0.42, 0),
    new THREE.Vector3(0, 0.3, 0),
  );

  // =========================================================================
  // 3. TORSO GROUP (Smooth pear/egg ceramic body + red core chest badge + backpack)
  // =========================================================================
  const torsoGroup = new THREE.Group();
  const torsoPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.48, -0.76),
    new THREE.Vector2(0.68, -0.58),
    new THREE.Vector2(0.76, -0.18),
    new THREE.Vector2(0.73, 0.28),
    new THREE.Vector2(0.62, 0.56),
    new THREE.Vector2(0.42, 0.68),
    new THREE.Vector2(0.0, 0.7),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 40);
  torsoGeo.scale(1.06, 1.0, 0.88);
  const torsoMesh = new THREE.Mesh(torsoGeo, ceramicWhite);
  torsoGroup.add(torsoMesh);
  disposables.push(torsoGeo);

  // Sleek obsidian chest panel bezel
  const chestBezelGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.14, 32);
  chestBezelGeo.rotateX(Math.PI / 2);
  const chestBezel = new THREE.Mesh(chestBezelGeo, matteDarkJoint);
  chestBezel.position.set(0, 0.08, 0.62);
  torsoGroup.add(chestBezel);
  disposables.push(chestBezelGeo);

  // Glossy crimson core emblem ring
  const coreRingGeo = new THREE.TorusGeometry(0.21, 0.045, 16, 36);
  const coreRing = new THREE.Mesh(coreRingGeo, crimsonLacquer);
  coreRing.position.set(0, 0.08, 0.695);
  torsoGroup.add(coreRing);
  disposables.push(coreRingGeo);

  // Tiny white center heart/power dot inside chest ring
  const dotGeo = new THREE.SphereGeometry(0.07, 16, 16);
  const dotMesh = new THREE.Mesh(dotGeo, eyeGlow);
  dotMesh.position.set(0, 0.08, 0.695);
  torsoGroup.add(dotMesh);
  disposables.push(dotGeo);

  // Hip waist trim band in matte black
  const beltGeo = new THREE.TorusGeometry(0.61, 0.055, 12, 36);
  beltGeo.rotateX(Math.PI / 2);
  const belt = new THREE.Mesh(beltGeo, matteDarkJoint);
  belt.scale.set(1.06, 0.88, 1);
  belt.position.y = -0.58;
  torsoGroup.add(belt);
  disposables.push(beltGeo);

  registerPart(
    torsoGroup,
    root,
    new THREE.Vector3(0, -0.46, 0),
    new THREE.Vector3(0, -0.05, 0),
    new THREE.Vector3(0, -0.46, 0),
    new THREE.Vector3(0, -0.35, -0.15),
  );

  // =========================================================================
  // 4. BACKPACK POWER CORE (Detailed rear view for 360° Explore 3D mode!)
  // =========================================================================
  const packGroup = new THREE.Group();
  const packGeo = createRoundedBoxGeometry(0.92, 0.82, 0.42, 0.16, 0.08);
  const packMesh = new THREE.Mesh(packGeo, matteDarkJoint);
  packGroup.add(packMesh);

  const packCellGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.56, 20);
  const cellLeft = new THREE.Mesh(packCellGeo, crimsonLacquer);
  cellLeft.position.set(-0.22, 0, -0.16);
  const cellRight = new THREE.Mesh(packCellGeo, crimsonLacquer);
  cellRight.position.set(0.22, 0, -0.16);
  packGroup.add(cellLeft, cellRight);
  disposables.push(packGeo, packCellGeo);

  registerPart(
    packGroup,
    root,
    new THREE.Vector3(0, -0.42, -0.68),
    new THREE.Vector3(0, -0.1, -1.15),
    new THREE.Vector3(0, -0.42, -1.45),
    new THREE.Vector3(0, -0.35, -1.55),
  );

  // =========================================================================
  // 5. CUTE ARTICULATED ARMS (Right arm waves hello playfully!)
  // =========================================================================
  const shoulderGeo = new THREE.SphereGeometry(0.22, 20, 20);
  const armGeo = new THREE.CapsuleGeometry(0.18, 0.44, 12, 24);
  const cuffGeo = new THREE.TorusGeometry(0.185, 0.036, 12, 28);
  cuffGeo.rotateX(Math.PI / 2);
  const handGeo = new THREE.SphereGeometry(0.19, 20, 20);
  disposables.push(shoulderGeo, armGeo, cuffGeo, handGeo);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    const shoulder = new THREE.Mesh(shoulderGeo, matteDarkJoint);
    pivot.add(shoulder);

    const upper = new THREE.Mesh(armGeo, ceramicWhite);
    upper.position.set(side * 0.1, -0.4, 0);
    upper.rotation.z = side * 0.18;
    pivot.add(upper);

    const cuff = new THREE.Mesh(cuffGeo, crimsonLacquer);
    cuff.position.set(side * 0.15, -0.66, 0);
    cuff.rotation.z = side * 0.18;
    pivot.add(cuff);

    const hand = new THREE.Mesh(handGeo, matteDarkJoint);
    hand.position.set(side * 0.18, -0.82, 0);
    hand.scale.set(0.95, 1.05, 0.9);
    pivot.add(hand);

    return pivot;
  };

  const leftArmGroup = buildArm(-1);
  const rightArmGroup = buildArm(1);

  registerPart(
    leftArmGroup,
    root,
    new THREE.Vector3(-0.92, -0.1, 0),
    new THREE.Vector3(-1.2, 0.05, 0),
    new THREE.Vector3(-1.65, -0.1, 0),
    new THREE.Vector3(-1.55, 0.25, 0.35),
    new THREE.Euler(0, 0, -0.15),
    new THREE.Euler(0, 0, -0.35),
    new THREE.Euler(0.25, 0, -0.6),
  );

  registerPart(
    rightArmGroup,
    root,
    new THREE.Vector3(0.92, -0.1, 0),
    new THREE.Vector3(1.2, 0.05, 0),
    new THREE.Vector3(1.65, -0.1, 0),
    new THREE.Vector3(1.55, 0.25, 0.35),
    new THREE.Euler(0, 0, 2.35), // Raised playfully waving hello!
    new THREE.Euler(0, 0, 0.35),
    new THREE.Euler(-0.2, 0, 2.1),
  );

  // =========================================================================
  // 6. CUTE STUBBY LEGS & ROUNDED BOOTS
  // =========================================================================
  const legGeo = new THREE.CapsuleGeometry(0.18, 0.28, 12, 20);
  const bootGeo = createRoundedBoxGeometry(0.46, 0.26, 0.68, 0.12, 0.06);
  const soleGeo = new THREE.BoxGeometry(0.48, 0.05, 0.68);
  disposables.push(legGeo, bootGeo, soleGeo);

  const buildLeg = (): THREE.Group => {
    const legGroup = new THREE.Group();
    const upper = new THREE.Mesh(legGeo, ceramicWhite);
    upper.position.set(0, -0.16, 0);
    legGroup.add(upper);

    const boot = new THREE.Mesh(bootGeo, matteDarkJoint);
    boot.position.set(0, -0.42, 0.1);
    legGroup.add(boot);

    const sole = new THREE.Mesh(soleGeo, crimsonLacquer);
    sole.position.set(0, -0.56, 0.1);
    legGroup.add(sole);

    return legGroup;
  };

  const leftLeg = buildLeg();
  const rightLeg = buildLeg();

  registerPart(
    leftLeg,
    root,
    new THREE.Vector3(-0.34, -1.24, 0),
    new THREE.Vector3(-0.35, -0.95, 0),
    new THREE.Vector3(-0.48, -1.65, 0),
    new THREE.Vector3(-0.62, -1.35, 0.2),
  );
  registerPart(
    rightLeg,
    root,
    new THREE.Vector3(0.34, -1.24, 0),
    new THREE.Vector3(0.35, -0.95, 0),
    new THREE.Vector3(0.48, -1.65, 0),
    new THREE.Vector3(0.62, -1.35, -0.2),
  );

  // =========================================================================
  // 7. SUBTLE PRECISION ORBITAL RINGS ( framing the assistant bot )
  // =========================================================================
  const outerGimbalGeo = new THREE.TorusGeometry(2.38, 0.018, 12, 120);
  const innerGimbalGeo = new THREE.TorusGeometry(1.92, 0.014, 12, 100);
  const outerGimbal = new THREE.Mesh(outerGimbalGeo, matteDarkJoint);
  const innerGimbal = new THREE.Mesh(innerGimbalGeo, crimsonLacquer);
  outerGimbal.rotation.set(Math.PI * 0.44, 0.25, 0.12);
  innerGimbal.rotation.set(-Math.PI * 0.36, 0.5, -0.18);
  root.add(outerGimbal, innerGimbal);
  disposables.push(outerGimbalGeo, innerGimbalGeo);

  // =========================================================================
  // 8. INSTANCED ORBITAL MICRO-CUBES (Software & IT Support Nodes)
  // =========================================================================
  const nodeCount = 64;
  const nodeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.5,
  });
  const nodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  nodesMesh.frustumCulled = false;
  wireframeMaterials.push(nodeMat);
  disposables.push(nodeGeo, nodeMat);

  const nodeData: OrbitalNodeData[] = [];
  const dummy = new THREE.Object3D();
  const cBlack = new THREE.Color(0x111114);
  const cWhite = new THREE.Color(0xd4d4d8);
  const cRed = new THREE.Color(0xdc2626);

  for (let i = 0; i < nodeCount; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const rad = 2.6 + (i % 4) * 0.22;

    const basePos = new THREE.Vector3(
      rad * Math.sin(phi) * Math.cos(theta),
      rad * Math.cos(phi) * 0.72 + 0.1,
      rad * Math.sin(phi) * Math.sin(theta),
    );

    const gx = (i % 8) - 3.5;
    const gz = Math.floor(i / 8) - 3.5;
    const layerPos = new THREE.Vector3(gx * 0.72, -1.9 + (i % 2) * 0.35, gz * 0.72);

    const netPos = basePos.clone().multiplyScalar(1.26);

    const scale = 0.7 + ((i * 19) % 9) * 0.09;
    nodeData.push({ basePos, layerPos, netPos, phase: i * 0.45, scale });

    dummy.position.copy(basePos);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    nodesMesh.setMatrixAt(i, dummy.matrix);

    if (i % 6 === 0) {
      nodesMesh.setColorAt(i, cRed);
    } else if (i % 2 === 0) {
      nodesMesh.setColorAt(i, cBlack);
    } else {
      nodesMesh.setColorAt(i, cWhite);
    }
  }
  nodesMesh.instanceMatrix.needsUpdate = true;
  if (nodesMesh.instanceColor) nodesMesh.instanceColor.needsUpdate = true;
  nodesMesh.computeBoundingSphere();
  root.add(nodesMesh);

  // =========================================================================
  // 9. GROUNDED PURE WHITE STUDIO FLOOR & CONTACT SHADOW
  // =========================================================================
  const floorGroup = new THREE.Group();

  const shadowPlaneGeo = new THREE.PlaneGeometry(5.6, 5.6);
  const shadowPlaneMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.4;
  floorGroup.add(shadowPlane);

  const gridGeo = new THREE.PlaneGeometry(28, 28);
  const gridMat = new THREE.MeshBasicMaterial({
    map: gridTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const gridPlane = new THREE.Mesh(gridGeo, gridMat);
  gridPlane.rotation.x = -Math.PI / 2;
  gridPlane.position.y = -1.42;
  floorGroup.add(gridPlane);

  const catchGeo = new THREE.PlaneGeometry(36, 36);
  const catchMat = new THREE.ShadowMaterial({ opacity: 0.08 });
  const catchPlane = new THREE.Mesh(catchGeo, catchMat);
  catchPlane.rotation.x = -Math.PI / 2;
  catchPlane.position.y = -1.43;
  catchPlane.receiveShadow = true;
  floorGroup.add(catchPlane);

  disposables.push(shadowPlaneGeo, shadowPlaneMat, gridGeo, gridMat, catchGeo, catchMat);

  return {
    root,
    headGroup,
    leftEye,
    rightEye,
    rightArmGroup,
    leftArmGroup,
    antennaGroup,
    outerGimbal,
    innerGimbal,
    parts,
    nodesMesh,
    nodeData,
    wireframeMaterials,
    floorGroup,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
