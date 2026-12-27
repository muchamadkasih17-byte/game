import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface LeoRig {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  compassRingMat: THREE.MeshBasicMaterial;
  compassGlow: THREE.Mesh;
  torchGroup: THREE.Group;
  torchLight: THREE.PointLight;
  torchFlame: THREE.Mesh;
  shovelGroup: THREE.Group;
  diegeticRing: THREE.Mesh;
  diegeticRingMat: THREE.MeshBasicMaterial;
}

export interface KragthorMiniRig {
  group: THREE.Group;
  body: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  crystalMat: THREE.MeshStandardMaterial;
  shieldDome: THREE.Mesh;
  shieldMat: THREE.MeshStandardMaterial;
  slamRing: THREE.Mesh;
  slamRingMat: THREE.MeshBasicMaterial;
}

export interface MirrorRig {
  group: THREE.Group;
  pivot: THREE.Group;
  plateMat: THREE.MeshStandardMaterial;
  runeMat: THREE.MeshStandardMaterial;
}

export interface BatRig {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  home: THREE.Vector3;
  phase: number;
  fleeOffset: THREE.Vector3;
}

export interface ChestRig {
  group: THREE.Group;
  lidPivot: THREE.Group;
  glow: THREE.Mesh;
}

export function createLeoModel(tex: ProceduralTextureSet): LeoRig {
  const group = new THREE.Group();

  const jacketMat = new THREE.MeshToonMaterial({ color: 0xb08968, gradientMap: tex.toonGradient });
  const pantsMat = new THREE.MeshToonMaterial({ color: 0x588157, gradientMap: tex.toonGradient });
  const skinMat = new THREE.MeshToonMaterial({ color: 0xf1c27d, gradientMap: tex.toonGradient });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.8 });
  const hairMat = new THREE.MeshToonMaterial({ color: 0x2f251f, gradientMap: tex.toonGradient });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.75, roughness: 0.28 });

  // Ground contact shadow
  const shMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, depthWrite: false })
  );
  shMesh.rotation.x = -Math.PI / 2;
  shMesh.position.y = 0.03;
  group.add(shMesh);

  // Diegetic pulsing relic compass ring around Leo's feet
  const diegeticRingMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const diegeticRing = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.86, 28), diegeticRingMat);
  diegeticRing.rotation.x = -Math.PI / 2;
  diegeticRing.position.y = 0.05;
  group.add(diegeticRing);

  // Legs (pivot at hip height)
  const legGeo = new THREE.BoxGeometry(0.24, 0.62, 0.24);
  legGeo.translate(0, -0.31, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.16, 0.62, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.16, 0.62, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  // Boots
  const bootGeo = new THREE.BoxGeometry(0.26, 0.16, 0.34);
  const lBoot = new THREE.Mesh(bootGeo, leatherMat);
  lBoot.position.set(0, -0.56, 0.04);
  leftLeg.add(lBoot);
  const rBoot = new THREE.Mesh(bootGeo, leatherMat);
  rBoot.position.set(0, -0.56, 0.04);
  rightLeg.add(rBoot);

  // Torso (Safari jacket #B08968)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.72, 0.38), jacketMat);
  torso.position.y = 0.98;
  torso.castShadow = true;
  group.add(torso);

  // Leather belt & buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.42), leatherMat);
  belt.position.y = 0.67;
  group.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.06), goldMat);
  buckle.position.set(0, 0.67, 0.22);
  group.add(buckle);

  // Backpack & rolled bedroll
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.28), leatherMat);
  pack.position.set(0, 1.0, -0.3);
  pack.castShadow = true;
  group.add(pack);
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.54, 8), pantsMat);
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 1.33, -0.3);
  group.add(bedroll);

  // Head & hair
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), skinMat);
  head.position.y = 1.62;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), hairMat);
  hair.position.set(0, 1.85, -0.02);
  group.add(hair);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.16), hairMat);
  hairBack.position.set(0, 1.72, -0.21);
  group.add(hairBack);

  // Eyes
  const eyeGeo = new THREE.BoxGeometry(0.07, 0.08, 0.04);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1b1a17 });
  const lEye = new THREE.Mesh(eyeGeo, eyeMat);
  lEye.position.set(-0.1, 1.62, 0.23);
  const rEye = new THREE.Mesh(eyeGeo, eyeMat);
  rEye.position.set(0.1, 1.62, 0.23);
  group.add(lEye, rEye);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.19, 0.56, 0.19);
  armGeo.translate(0, -0.26, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 1.28, 0);
  const lArmMesh = new THREE.Mesh(armGeo, jacketMat);
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);
  group.add(leftArm);

  // Torch attached to left hand (hidden when off)
  const torchGroup = new THREE.Group();
  torchGroup.position.set(0, -0.5, 0.12);
  torchGroup.rotation.x = Math.PI / 3;
  const torchStick = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.65, 6), leatherMat);
  torchStick.position.y = 0.25;
  torchGroup.add(torchStick);
  const torchFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.34, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  torchFlame.position.y = 0.68;
  torchGroup.add(torchFlame);
  const torchLight = new THREE.PointLight(0xf4a261, 0, 12, 1.6);
  torchLight.position.y = 0.8;
  torchGroup.add(torchLight);
  torchGroup.visible = false;
  leftArm.add(torchGroup);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 1.28, 0);
  const rArmMesh = new THREE.Mesh(armGeo, jacketMat);
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);
  group.add(rightArm);

  // Compass Pusaka in right hand
  const compassRingMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
  const compassBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), goldMat);
  compassBody.position.set(0, -0.52, 0.14);
  compassBody.rotation.x = Math.PI / 2;
  rightArm.add(compassBody);
  const compassGlow = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), compassRingMat);
  compassGlow.position.set(0, -0.52, 0.17);
  rightArm.add(compassGlow);

  // Folding shovel group (swings on E press)
  const shovelGroup = new THREE.Group();
  shovelGroup.position.set(0, -0.5, 0.08);
  const shHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), leatherMat);
  shHandle.position.y = 0.25;
  const shBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.24, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xadb5bd, metalness: 0.8, roughness: 0.3 })
  );
  shBlade.position.y = 0.65;
  shovelGroup.add(shHandle, shBlade);
  shovelGroup.visible = false;
  rightArm.add(shovelGroup);

  return {
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    compassRingMat,
    compassGlow,
    torchGroup,
    torchLight,
    torchFlame,
    shovelGroup,
    diegeticRing,
    diegeticRingMat,
  };
}

export function createKragthorMiniModel(tex: ProceduralTextureSet): KragthorMiniRig {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshToonMaterial({ color: 0x3b4240, gradientMap: tex.toonGradient });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc29b48, metalness: 0.72, roughness: 0.35 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x2ec4b6,
    emissive: 0x2ec4b6,
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.2,
  });

  // Ground slam telegraph ring (hurtbox is 18% smaller than visual!)
  const slamRingMat = new THREE.MeshBasicMaterial({
    color: 0x2ec4b6,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slamRing = new THREE.Mesh(new THREE.RingGeometry(0.4, 4.3, 32), slamRingMat);
  slamRing.rotation.x = -Math.PI / 2;
  slamRing.position.y = 0.08;
  group.add(slamRing);

  const body = new THREE.Group();
  group.add(body);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.65, 1.0, 0.72);
  const lLeg = new THREE.Mesh(legGeo, stoneMat);
  lLeg.position.set(-0.62, 0.5, 0);
  lLeg.castShadow = true;
  const rLeg = new THREE.Mesh(legGeo, stoneMat);
  rLeg.position.set(0.62, 0.5, 0);
  rLeg.castShadow = true;
  body.add(lLeg, rLeg);

  // Broad torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.7, 1.35), stoneMat);
  torso.position.y = 1.75;
  torso.castShadow = true;
  body.add(torso);

  // Gold belt & waist cloth
  const belt = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 1.44), goldMat);
  belt.position.y = 1.02;
  body.add(belt);

  // Glowing chest crystal core (#2EC4B6)
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), crystalMat);
  core.position.set(0, 1.8, 0.68);
  body.add(core);

  // Back crystal spikes
  const spikeGeo = new THREE.ConeGeometry(0.24, 0.85, 5);
  [-0.55, 0, 0.55].forEach((ox, i) => {
    const spike = new THREE.Mesh(spikeGeo, crystalMat);
    spike.position.set(ox, 2.65 + (i === 1 ? 0.2 : 0), -0.42);
    spike.rotation.x = -0.35;
    body.add(spike);
  });

  // Gold shoulder pauldrons
  const pauldronGeo = new THREE.BoxGeometry(0.85, 0.65, 1.05);
  const lPauldron = new THREE.Mesh(pauldronGeo, goldMat);
  lPauldron.position.set(-1.35, 2.35, 0);
  lPauldron.castShadow = true;
  const rPauldron = new THREE.Mesh(pauldronGeo, goldMat);
  rPauldron.position.set(1.35, 2.35, 0);
  rPauldron.castShadow = true;
  body.add(lPauldron, rPauldron);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.62, 1.45, 0.62);
  armGeo.translate(0, -0.55, 0);
  const leftArm = new THREE.Mesh(armGeo, stoneMat);
  leftArm.position.set(-1.42, 2.1, 0.05);
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, stoneMat);
  rightArm.position.set(1.42, 2.1, 0.05);
  rightArm.castShadow = true;
  body.add(leftArm, rightArm);

  // Head & curved horns
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.88, 0.96), stoneMat);
  head.position.set(0, 2.88, 0.22);
  head.castShadow = true;
  body.add(head);

  const hornGeo = new THREE.ConeGeometry(0.18, 0.8, 5);
  const lHorn = new THREE.Mesh(hornGeo, goldMat);
  lHorn.position.set(-0.56, 3.4, 0.22);
  lHorn.rotation.z = 0.55;
  const rHorn = new THREE.Mesh(hornGeo, goldMat);
  rHorn.position.set(0.56, 3.4, 0.22);
  rHorn.rotation.z = -0.55;
  body.add(lHorn, rHorn);

  // Glowing teal eyes
  const eyeGeo = new THREE.BoxGeometry(0.18, 0.12, 0.08);
  const lEye = new THREE.Mesh(eyeGeo, crystalMat);
  lEye.position.set(-0.24, 2.94, 0.7);
  const rEye = new THREE.Mesh(eyeGeo, crystalMat);
  rEye.position.set(0.24, 2.94, 0.7);
  body.add(lEye, rEye);

  // Tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.8, 5), stoneMat);
  tail.rotation.x = -1.25;
  tail.position.set(0, 0.7, -1.15);
  body.add(tail);

  // Protective crystal shield dome (#2EC4B6) — drops when sunlight beam hits!
  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0x2ec4b6,
    emissive: 0x2ec4b6,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.32,
    roughness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(2.85, 1), shieldMat);
  shieldDome.position.y = 1.9;
  group.add(shieldDome);

  return {
    group,
    body,
    leftArm,
    rightArm,
    crystalMat,
    shieldDome,
    shieldMat,
    slamRing,
    slamRingMat,
  };
}

export function createMirrorModel(tex: ProceduralTextureSet): MirrorRig {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshToonMaterial({ map: tex.mossStone, gradientMap: tex.toonGradient });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a24e, metalness: 0.78, roughness: 0.25 });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xdaf6ff,
    metalness: 0.92,
    roughness: 0.08,
    emissive: 0x000000,
    emissiveIntensity: 0.4,
  });
  const runeMat = new THREE.MeshStandardMaterial({
    color: 0x4a7c59,
    emissive: 0x2ec4b6,
    emissiveIntensity: 0.2,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.42, 8), baseMat);
  plinth.position.y = 0.21;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.06, 6, 16), runeMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.43;
  group.add(ring);

  const pivot = new THREE.Group();
  pivot.position.y = 0.44;
  group.add(pivot);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.2, 6), baseMat);
  post.position.y = 0.6;
  post.castShadow = true;
  pivot.add(post);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.38, 0.16), goldMat);
  frame.position.y = 1.4;
  frame.castShadow = true;
  pivot.add(frame);

  // Mirror reflective glass face pointing +Z by default
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.12, 0.08), plateMat);
  plate.position.set(0, 1.4, 0.07);
  pivot.add(plate);

  // Direction indicator arrow pointing +Z on plinth rim
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.44, 4), goldMat);
  arrow.rotation.x = Math.PI / 2;
  arrow.position.set(0, 0.24, 1.02);
  pivot.add(arrow);

  return { group, pivot, plateMat, runeMat };
}

export function createPalmTreeModel(tex: ProceduralTextureSet, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshToonMaterial({ color: 0x8b6239, gradientMap: tex.toonGradient });
  const leafMat = new THREE.MeshToonMaterial({ color: 0x4a7c59, gradientMap: tex.toonGradient });
  const nutMat = new THREE.MeshToonMaterial({ color: 0x5c3d2e, gradientMap: tex.toonGradient });

  let y = 0;
  let ox = 0;
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 - i * 0.02, 0.28 - i * 0.02, 0.9, 6),
      trunkMat
    );
    seg.position.set(ox, y + 0.42, 0);
    seg.rotation.z = -0.06 * i;
    seg.castShadow = true;
    group.add(seg);
    y += 0.8;
    ox += 0.1 * i;
  }

  const crown = new THREE.Group();
  crown.position.set(ox, y + 0.15, 0);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.5, 4), leafMat);
    frond.position.set(Math.cos(angle) * 0.95, -0.15, Math.sin(angle) * 0.95);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = -angle + Math.PI / 2;
    frond.rotation.x = 1.25;
    frond.castShadow = true;
    crown.add(frond);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), nutMat);
    nut.position.set(Math.cos(a) * 0.26, -0.25, Math.sin(a) * 0.26);
    crown.add(nut);
  }
  group.add(crown);
  group.scale.setScalar(scale);
  return group;
}

export function createShipwreckModel(tex: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshToonMaterial({ map: tex.wood, gradientMap: tex.toonGradient });
  const sailMat = new THREE.MeshToonMaterial({
    color: 0xf4ebd0,
    gradientMap: tex.toonGradient,
    side: THREE.DoubleSide,
  });

  // Tilted broken hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 2.4), woodMat);
  hull.position.y = 0.55;
  hull.rotation.z = -0.14;
  hull.rotation.x = 0.12;
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  // Bow nose
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.2, 4), woodMat);
  bow.rotation.z = Math.PI / 2 - 0.14;
  bow.rotation.x = Math.PI / 4;
  bow.position.set(-3.3, 0.95, 0);
  bow.castShadow = true;
  group.add(bow);

  // Mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.6, 6), woodMat);
  mast.position.set(-0.3, 2.5, 0);
  mast.rotation.z = -0.22;
  mast.castShadow = true;
  group.add(mast);

  // Crossyard + ragged sail
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 6), woodMat);
  yard.rotation.x = Math.PI / 2;
  yard.position.set(0.1, 3.6, 0);
  group.add(yard);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), sailMat);
  sail.position.set(0.28, 2.75, 0);
  sail.rotation.y = Math.PI / 2 - 0.25;
  sail.rotation.x = 0.14;
  group.add(sail);

  // Scattered barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.8, 8), woodMat);
  barrel.position.set(2.1, 0.36, 1.65);
  barrel.rotation.z = Math.PI / 2;
  barrel.castShadow = true;
  group.add(barrel);

  return group;
}

export function createBatModel(home: THREE.Vector3, phase: number): BatRig {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshBasicMaterial({ color: 0x26232f });
  const wingMat = new THREE.MeshBasicMaterial({ color: 0x3b354d, side: THREE.DoubleSide });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), bodyMat);
  group.add(body);

  const lWingGeo = new THREE.PlaneGeometry(0.75, 0.4);
  lWingGeo.translate(-0.37, 0, 0);
  const leftWing = new THREE.Mesh(lWingGeo, wingMat);
  leftWing.position.set(-0.1, 0.05, 0);
  group.add(leftWing);

  const rWingGeo = new THREE.PlaneGeometry(0.75, 0.4);
  rWingGeo.translate(0.37, 0, 0);
  const rightWing = new THREE.Mesh(rWingGeo, wingMat);
  rightWing.position.set(0.1, 0.05, 0);
  group.add(rightWing);

  const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 4, 4), eyeMat);
  lEye.position.set(-0.08, 0.06, 0.22);
  const rEye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 4, 4), eyeMat);
  rEye.position.set(0.08, 0.06, 0.22);
  group.add(lEye, rEye);

  group.position.copy(home);
  return {
    group,
    leftWing,
    rightWing,
    home: home.clone(),
    phase,
    fleeOffset: new THREE.Vector3(),
  };
}

export function createChestModel(tex: ProceduralTextureSet): ChestRig {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshToonMaterial({ map: tex.wood, gradientMap: tex.toonGradient });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.78, roughness: 0.22 });
  const jadeMat = new THREE.MeshStandardMaterial({
    color: 0x2ec4b6,
    emissive: 0x2ec4b6,
    emissiveIntensity: 0.4,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 0.78), woodMat);
  base.position.y = 0.31;
  base.castShadow = true;
  group.add(base);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 0.84), goldMat);
  trim.position.y = 0.58;
  group.add(trim);

  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.12), jadeMat);
  lock.position.set(0, 0.52, 0.42);
  group.add(lock);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.62, -0.39);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.32, 0.78), goldMat);
  lid.position.set(0, 0.16, 0.39);
  lid.castShadow = true;
  lidPivot.add(lid);
  group.add(lidPivot);

  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.85 })
  );
  glow.position.y = 0.6;
  glow.visible = false;
  group.add(glow);

  return { group, lidPivot, glow };
}

export function createAnchorPostModel(tex: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshToonMaterial({ map: tex.mossStone, gradientMap: tex.toonGradient });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.8, roughness: 0.22 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.45, 7), stoneMat);
  post.position.y = 0.72;
  post.castShadow = true;
  group.add(post);

  const cap = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 6, 14), goldMat);
  cap.rotation.x = Math.PI / 2;
  cap.position.y = 1.48;
  group.add(cap);

  return group;
}
