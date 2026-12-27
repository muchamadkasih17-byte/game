import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ProceduralAudioEngine } from './audioEngine';
import {
  createAnchorPostModel,
  createBatModel,
  createChestModel,
  createKragthorMiniModel,
  createLeoModel,
  createMirrorModel,
  createPalmTreeModel,
  createShipwreckModel,
  type BatRig,
  type ChestRig,
  type KragthorMiniRig,
  type LeoRig,
  type MirrorRig,
} from './models';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

export type GamePhase = 'MENU' | 'PLAYING' | 'VICTORY' | 'GAME_OVER';
export type ActiveTool = 'sekop' | 'obor' | 'kait' | 'cermin';
export type WeatherMode = 'CERAH' | 'HUJAN';

export interface HudSnapshot {
  phase: GamePhase;
  coins: number;
  relics: number;
  totalRelics: number;
  journals: number;
  totalJournals: number;
  hp: number;
  maxHp: number;
  bossHp: number;
  bossMaxHp: number;
  bossShieldBroken: boolean;
  bossPhaseName: string;
  mirrorsAligned: number;
  torchOn: boolean;
  weather: WeatherMode;
  compassProximity: number; // 0..1 near buried X
  compassAngleDeg: number; // relative pointing hint
  activeTool: ActiveTool;
  contextPrompt: string;
  contextKey: string;
  muted: boolean;
  elapsedSec: number;
  dugTreasure: boolean;
  toastText: string;
  endingTitle: string;
  endingDesc: string;
  shovelLv: number;
  torchLv: number;
  compassLv: number;
}

interface MirrorNode {
  pos: THREE.Vector3;
  rig: MirrorRig;
  dirIdx: number; // 0:+Z, 1:+X, 2:-Z, 3:-X
  targetDirIdx: number;
  initialDirIdx: number;
  currentYaw: number;
  beamMesh: THREE.Mesh;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
}

interface CoinPickup {
  mesh: THREE.Mesh;
  collected: boolean;
  baseY: number;
  phase: number;
}

interface PotProp {
  mesh: THREE.Mesh;
  broken: boolean;
  reward: number;
}

interface JournalPickup {
  mesh: THREE.Mesh;
  collected: boolean;
  title: string;
  clue: string;
  phase: number;
}

const MIRROR_DIRS: [number, number][] = [
  [0, 1], // 0: +Z (South)
  [1, 0], // 1: +X (East)
  [0, -1], // 2: -Z (North)
  [-1, 0], // 3: -X (West)
];

const DIR_YAWS = [0, Math.PI / 2, Math.PI, -Math.PI / 2];

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _colorSkySunny = new THREE.Color(0x90e0ef);
const _colorSkyRain = new THREE.Color(0x5b7888);
const _colorSunSunny = new THREE.Color(0xffe1a8);
const _colorSunRain = new THREE.Color(0x9fb8c4);

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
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

export class Jejak3DGame {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private tex: ProceduralTextureSet;
  private audio: ProceduralAudioEngine;
  private isSoftwareGl: boolean;

  // Lighting & Weather
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private waterMesh: THREE.Mesh;
  private rainPoints: THREE.Points;
  private rainPositions: Float32Array;
  private rainFactor = 0; // 0 = sunny, 1 = raining
  private targetWeather: WeatherMode = 'CERAH';
  private weatherTimer = 0;

  // Actors & World Props
  private leo: LeoRig;
  private kragthor: KragthorMiniRig;
  private gateLeft: THREE.Mesh;
  private gateRight: THREE.Mesh;
  private gateOpenAmount = 0;
  private mirrors: MirrorNode[] = [];
  private emitterBeam: THREE.Mesh;
  private bossBeam: THREE.Mesh;
  private bats: BatRig[] = [];
  private coins: CoinPickup[] = [];
  private pots: PotProp[] = [];
  private journals: JournalPickup[] = [];
  private particles: Particle[] = [];
  private digXMesh: THREE.Mesh;
  private digChest: ChestRig;
  private caveChest: ChestRig;
  private islandChest: ChestRig;
  private grappleLine: THREE.Line;
  private grappleArcHint: THREE.Line;
  private grappleBeaconA: THREE.Mesh;
  private grappleBeaconB: THREE.Mesh;
  private grappleAnchorA = new THREE.Vector3(-10.1, 0, -7.2);
  private grappleAnchorB = new THREE.Vector3(-11.0, 0, -11.5);

  // State Machine & Gameplay Variables
  private phase: GamePhase = 'MENU';
  private playerPos = new THREE.Vector3(0, 0, 5.2);
  private playerVel = new THREE.Vector3();
  private playerYaw = Math.PI;
  private walkCycle = 0;
  private hp = 5;
  private maxHp = 5;
  private invulnTimer = 0;
  private coinsCount = 0;
  private relicsCount = 0;
  private readonly totalRelics = 3;
  private journalsCount = 0;
  private readonly totalJournals = 3;
  private torchOn = false;
  private activeTool: ActiveTool = 'sekop';
  private shovelSwingTimer = 0;
  private dugTreasure = false;
  private caveChestOpened = false;
  private islandChestOpened = false;
  private grappleActive = false;
  private grappleFrom = new THREE.Vector3();
  private grappleTo = new THREE.Vector3();
  private grappleT = 0;
  private bossHp = 3;
  private readonly bossMaxHp = 3;
  private bossShieldBroken = false;
  private bossAttackTimer = 2.6;
  private bossSlamProgress = 0; // 0 idle, >0 telegraph/slam
  private bossAttackMode: 'slam' | 'leap' = 'slam';
  private bossTickCount = 0;
  private bossHitFlash = 0;
  private bossDefeated = false;
  private hitStopTimer = 0;
  private shakeIntensity = 0;
  private elapsedSec = 0;
  private contextPrompt = '';
  private contextKey = '';
  private toastText = '';
  private toastTimer = 0;
  private endingTitle = '';
  private endingDesc = '';
  private shovelLv = 1;
  private torchLv = 1;
  private compassLv = 1;
  private hudEmitAccum = 0;
  private disposed = false;

  // Input
  private keys = new Set<string>();
  private touchMove = { x: 0, z: 0 };

  // Loop management
  private frameId = 0;
  private lastTime = 0;
  private resizeHandler: () => void;
  private keyDownHandler: (e: KeyboardEvent) => void;
  private keyUpHandler: (e: KeyboardEvent) => void;
  private contextLostHandler: (e: Event) => void;
  private contextRestoredHandler: () => void;

  // Particle reusable geo
  private particleGeo = new THREE.OctahedronGeometry(0.16, 0);

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.isSoftwareGl = detectSoftwareGl();
    this.audio = new ProceduralAudioEngine();

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // Scene + Fog
    this.scene = new THREE.Scene();
    this.scene.background = _colorSkySunny.clone();
    this.scene.fog = new THREE.FogExp2(0x90e0ef, 0.0155);

    // Procedural Studio Environment Map (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Camera (tilted isometric third-person)
    const aspect = (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.5, 160);
    this.camera.position.set(0, 15, 22);
    this.camera.lookAt(0, 0, 2);

    // Textures
    this.tex = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());

    // Lighting rig (Warm Sun Key + Cool Sky/Moss Hemisphere + Subtle Rim)
    this.hemiLight = new THREE.HemisphereLight(0x90e0ef, 0x588157, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe1a8, 1.85);
    this.sunLight.position.set(-18, 28, 16);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 75;
    this.sunLight.shadow.camera.left = -26;
    this.sunLight.shadow.camera.right = 26;
    this.sunLight.shadow.camera.top = 26;
    this.sunLight.shadow.camera.bottom = -26;
    this.sunLight.shadow.bias = -0.0006;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);

    const rimLight = new THREE.DirectionalLight(0x90e0ef, 0.45);
    rimLight.position.set(16, 12, -20);
    this.scene.add(rimLight);

    // Build World Diorama
    this.waterMesh = this.buildOcean();
    this.buildIslandsAndTemple();
    this.buildShipwreckAndProps();
    this.buildCaveAndBats();

    // Temple Gate Doors (at x:4, z:-12.4)
    const doorMat = new THREE.MeshToonMaterial({ map: this.tex.mossStone, gradientMap: this.tex.toonGradient });
    const doorGeo = new THREE.BoxGeometry(1.75, 3.6, 0.7);
    this.gateLeft = new THREE.Mesh(doorGeo, doorMat);
    this.gateLeft.position.set(3.1, 1.8, -12.4);
    this.gateLeft.castShadow = true;
    this.gateRight = new THREE.Mesh(doorGeo, doorMat);
    this.gateRight.position.set(4.9, 1.8, -12.4);
    this.gateRight.castShadow = true;
    this.scene.add(this.gateLeft, this.gateRight);

    // Mirrors + Sun Emitter Beams
    this.emitterBeam = this.createBeamMesh(0xffd166);
    this.bossBeam = this.createBeamMesh(0xffe166);
    this.scene.add(this.emitterBeam, this.bossBeam);
    this.buildMirrorPuzzle();

    // Buried X Dig Site
    this.digXMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({
        map: this.tex.digX,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    this.digXMesh.rotation.x = -Math.PI / 2;
    this.digXMesh.position.set(-7, 0.04, 1.5);
    this.scene.add(this.digXMesh);

    this.digChest = createChestModel(this.tex);
    this.digChest.group.position.set(-7, -0.75, 1.5);
    this.digChest.group.visible = false;
    this.scene.add(this.digChest.group);

    // Cave Relic Chest
    this.caveChest = createChestModel(this.tex);
    this.caveChest.group.position.set(13.0, 0, 0.6);
    this.caveChest.group.rotation.y = -Math.PI / 2;
    this.scene.add(this.caveChest.group);

    // NW Relic Island Chest
    this.islandChest = createChestModel(this.tex);
    this.islandChest.group.position.set(-11.0, 0, -15.4);
    this.scene.add(this.islandChest.group);

    // Grapple Anchor Posts, Signifier Beacons & Rope Line
    const postA = createAnchorPostModel(this.tex);
    postA.position.copy(this.grappleAnchorA);
    const postB = createAnchorPostModel(this.tex);
    postB.position.copy(this.grappleAnchorB);
    this.scene.add(postA, postB);

    const beaconGeo = new THREE.RingGeometry(0.42, 0.56, 18);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.grappleBeaconA = new THREE.Mesh(beaconGeo, beaconMat);
    this.grappleBeaconA.rotation.x = -Math.PI / 2;
    this.grappleBeaconA.position.set(this.grappleAnchorA.x, 1.56, this.grappleAnchorA.z);
    this.grappleBeaconB = new THREE.Mesh(beaconGeo, beaconMat.clone());
    this.grappleBeaconB.rotation.x = -Math.PI / 2;
    this.grappleBeaconB.position.set(this.grappleAnchorB.x, 1.56, this.grappleAnchorB.z);
    this.scene.add(this.grappleBeaconA, this.grappleBeaconB);

    // Subtle dashed arc hint connecting chasm anchor A -> B
    const arcPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const k = i / 14;
      const p = new THREE.Vector3().lerpVectors(this.grappleAnchorA, this.grappleAnchorB, k);
      p.y = 1.48 + Math.sin(k * Math.PI) * 1.45;
      arcPts.push(p);
    }
    this.grappleArcHint = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(arcPts),
      new THREE.LineDashedMaterial({
        color: 0xffd166,
        dashSize: 0.35,
        gapSize: 0.28,
        transparent: true,
        opacity: 0.55,
      })
    );
    this.grappleArcHint.computeLineDistances();
    this.scene.add(this.grappleArcHint);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    this.grappleLine = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0xffd166, linewidth: 2 })
    );
    this.grappleLine.visible = false;
    this.scene.add(this.grappleLine);

    // Coins, Breakable Ceramic Pots & Floating Grandfather's Journal Pages
    this.buildCoins();
    this.buildPotsAndJournals();

    // Leo Aris
    this.leo = createLeoModel(this.tex);
    this.leo.group.position.copy(this.playerPos);
    this.scene.add(this.leo.group);

    // Krag'thor Mini Boss (at x:4, z:-17.5)
    this.kragthor = createKragthorMiniModel(this.tex);
    this.kragthor.group.position.set(4, 0, -17.5);
    this.scene.add(this.kragthor.group);

    // Rain particle system
    const rainCount = 460;
    this.rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      this.rainPositions[i * 3] = (Math.random() - 0.5) * 44;
      this.rainPositions[i * 3 + 1] = Math.random() * 20;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainPoints = new THREE.Points(
      rainGeo,
      new THREE.PointsMaterial({
        color: 0xd9f2ff,
        size: 0.22,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    this.scene.add(this.rainPoints);

    // Event listeners
    this.resizeHandler = () => this.onResize();
    this.keyDownHandler = (e) => this.onKeyDown(e);
    this.keyUpHandler = (e) => this.onKeyUp(e);
    this.contextLostHandler = (e) => {
      e.preventDefault();
      this.stopLoop();
    };
    this.contextRestoredHandler = () => {
      this.lastTime = performance.now();
      this.startLoop();
    };

    window.addEventListener('resize', this.resizeHandler);
    window.addEventListener('keydown', this.keyDownHandler);
    window.addEventListener('keyup', this.keyUpHandler);
    this.renderer.domElement.addEventListener('webglcontextlost', this.contextLostHandler);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.contextRestoredHandler);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.updateSunBeams();
    this.emitHud();
    this.lastTime = performance.now();
    this.startLoop();
  }

  private buildOcean(): THREE.Mesh {
    const seaGeo = new THREE.PlaneGeometry(180, 180, 24, 24);
    const seaMat = new THREE.MeshStandardMaterial({
      map: this.tex.water,
      color: 0x2a9d8f,
      roughness: 0.25,
      metalness: 0.12,
      transparent: true,
      opacity: 0.94,
    });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.58;
    sea.receiveShadow = true;
    this.scene.add(sea);
    return sea;
  }

  private buildIslandsAndTemple(): void {
    const sandMat = new THREE.MeshToonMaterial({ map: this.tex.sand, gradientMap: this.tex.toonGradient });
    const stoneMat = new THREE.MeshToonMaterial({ map: this.tex.mossStone, gradientMap: this.tex.toonGradient });
    const grassMat = new THREE.MeshToonMaterial({ color: 0x4a7c59, gradientMap: this.tex.toonGradient });
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xe6f8fc,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // Main sandy island mound
    const mainIsland = new THREE.Mesh(new THREE.CylinderGeometry(14.6, 16.5, 2.2, 24), sandMat);
    mainIsland.position.set(0, -1.1, 0);
    mainIsland.receiveShadow = true;
    this.scene.add(mainIsland);

    // Foam ring around main island
    const foam = new THREE.Mesh(new THREE.RingGeometry(15.2, 16.4, 32), foamMat);
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(0, -0.54, 0);
    this.scene.add(foam);

    // Inner mossy temple plaza slab
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 11.5), stoneMat);
    plaza.position.set(-1.5, -0.08, -3.5);
    plaza.receiveShadow = true;
    this.scene.add(plaza);

    // Subtle glowing sun-channel inlays on the floor guiding the 3-mirror puzzle!
    const channelMat = new THREE.MeshBasicMaterial({
      color: 0xf4a261,
      transparent: true,
      opacity: 0.42,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const addChannel = (x1: number, z1: number, x2: number, z2: number) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.28), channelMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.z = -Math.atan2(z2 - z1, x2 - x1);
      mesh.position.set((x1 + x2) / 2, 0.05, (z1 + z2) / 2);
      this.scene.add(mesh);
    };
    addChannel(-9, 0, -4, 0);
    addChannel(-4, 0, -4, -6);
    addChannel(-4, -6, 4, -6);
    addChannel(4, -6, 4, -13);

    // NW Relic Island across chasm
    const nwIsland = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.2, 2.2, 12), grassMat);
    nwIsland.position.set(-11, -1.1, -14.5);
    nwIsland.receiveShadow = true;
    this.scene.add(nwIsland);

    const nwStone = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.24, 8), stoneMat);
    nwStone.position.set(-11, -0.05, -14.5);
    nwStone.receiveShadow = true;
    this.scene.add(nwStone);

    // North Boss Arena Island (Krag'thor mini)
    const bossArena = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.8, 2.2, 10), stoneMat);
    bossArena.position.set(4, -1.1, -17.5);
    bossArena.receiveShadow = true;
    this.scene.add(bossArena);

    // Stone bridge behind Temple Gate connecting plaza to Boss Arena
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.4, 5.2), stoneMat);
    bridge.position.set(4, -0.18, -11.8);
    bridge.receiveShadow = true;
    this.scene.add(bridge);

    // Ancient Temple Gate Arch (x:4, z:-12.4)
    const pillarGeo = new THREE.BoxGeometry(1.3, 4.8, 1.3);
    const leftP = new THREE.Mesh(pillarGeo, stoneMat);
    leftP.position.set(1.5, 2.4, -12.4);
    leftP.castShadow = true;
    const rightP = new THREE.Mesh(pillarGeo, stoneMat);
    rightP.position.set(6.5, 2.4, -12.4);
    rightP.castShadow = true;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.3, 1.8), stoneMat);
    lintel.position.set(4, 4.9, -12.4);
    lintel.castShadow = true;
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.9, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.45, metalness: 0.3 })
    );
    crown.position.set(4, 5.9, -12.4);
    crown.castShadow = true;
    this.scene.add(leftP, rightP, lintel, crown);

    // Distant decorative rocky sea stacks for natural horizon silhouette
    const rockMat = new THREE.MeshToonMaterial({ color: 0x6b705c, gradientMap: this.tex.toonGradient });
    [
      [-26, -18, 4.2, 9],
      [28, -22, 5.4, 11],
      [24, 18, 3.6, 6],
      [-25, 16, 3.2, 5],
      [2, -36, 6.2, 13],
    ].forEach(([x, z, r, h]) => {
      const stack = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rockMat);
      stack.position.set(x, h * 0.32 - 1.2, z);
      stack.rotation.y = x * 0.3;
      this.scene.add(stack);
    });
  }

  private buildShipwreckAndProps(): void {
    const ship = createShipwreckModel(this.tex);
    ship.position.set(-8.6, 0, 8.8);
    ship.rotation.y = 0.55;
    this.scene.add(ship);

    // Palm trees scattered naturally around island perimeter
    [
      [-11.8, -1.2, 0.95],
      [6.4, 9.2, 1.05],
      [-2.5, 11.4, 0.85],
      [-12.2, -16.2, 0.88],
      [10.2, -9.2, 0.92],
      [-8.5, -13.0, 0.72],
    ].forEach(([x, z, s]) => {
      const palm = createPalmTreeModel(this.tex, s);
      palm.position.set(x, 0, z);
      palm.rotation.y = x * 1.1 + z * 0.7;
      this.scene.add(palm);
    });

    // Small mossy boulders
    const rockMat = new THREE.MeshToonMaterial({ color: 0x6b705c, gradientMap: this.tex.toonGradient });
    [
      [3.5, 8.2, 0.85],
      [-4.2, 7.6, 0.65],
      [7.8, -6.5, 1.05],
      [-10.5, 4.5, 0.78],
      [8.4, -15.5, 0.9],
      [-0.8, -16.0, 0.75],
    ].forEach(([x, z, s]) => {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
      b.position.set(x, s * 0.45, z);
      b.castShadow = true;
      b.receiveShadow = true;
      this.scene.add(b);
    });
  }

  private buildCaveAndBats(): void {
    const caveMat = new THREE.MeshToonMaterial({ color: 0x454944, gradientMap: this.tex.toonGradient });
    const innerMat = new THREE.MeshBasicMaterial({ color: 0x1c1e24 });

    // Cave rocky outer shell (east side of island)
    const archLeft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.2, 2.2), caveMat);
    archLeft.position.set(10.8, 2.0, -2.1);
    archLeft.castShadow = true;
    const archRight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.2, 2.2), caveMat);
    archRight.position.set(10.8, 2.0, 3.1);
    archRight.castShadow = true;
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.8, 7.2), caveMat);
    archTop.position.set(12.6, 4.3, 0.5);
    archTop.castShadow = true;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.5, 7.2), caveMat);
    backWall.position.set(14.8, 2.1, 0.5);
    const darkFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.8), innerMat);
    darkFloor.rotation.x = -Math.PI / 2;
    darkFloor.position.set(12.2, 0.03, 0.5);
    this.scene.add(archLeft, archRight, archTop, backWall, darkFloor);

    // 4 fluttering cave bats
    this.bats = [
      createBatModel(new THREE.Vector3(10.2, 1.75, -0.5), 0),
      createBatModel(new THREE.Vector3(11.6, 1.95, 1.4), 1.8),
      createBatModel(new THREE.Vector3(9.6, 1.65, 1.8), 3.2),
      createBatModel(new THREE.Vector3(12.4, 2.05, 0.2), 4.7),
    ];
    this.bats.forEach((b) => this.scene.add(b.group));
  }

  private createBeamMesh(colorHex: number): THREE.Mesh {
    const geo = new THREE.CylinderGeometry(0.18, 0.18, 1, 8);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.78,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    return mesh;
  }

  private positionBeam(mesh: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3): void {
    const dist = from.distanceTo(to);
    if (dist < 0.05) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    mesh.position.lerpVectors(from, to, 0.5);
    mesh.scale.set(1, 1, dist);
    mesh.lookAt(to);
  }

  private buildMirrorPuzzle(): void {
    // Sun Emitter Pillar at (-9, 0, 0)
    const emitterPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.75, 2.1, 8),
      new THREE.MeshToonMaterial({ map: this.tex.mossStone, gradientMap: this.tex.toonGradient })
    );
    emitterPillar.position.set(-9, 1.05, 0);
    emitterPillar.castShadow = true;
    this.scene.add(emitterPillar);

    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    sunOrb.position.set(-9, 2.05, 0);
    this.scene.add(sunOrb);

    const specs = [
      { pos: new THREE.Vector3(-4, 0, 0), init: 0, target: 2 }, // points North (-Z)
      { pos: new THREE.Vector3(-4, 0, -6), init: 3, target: 1 }, // points East (+X)
      { pos: new THREE.Vector3(4, 0, -6), init: 1, target: 2 }, // points North (-Z) to gate!
    ];

    this.mirrors = specs.map((sp) => {
      const rig = createMirrorModel(this.tex);
      rig.group.position.copy(sp.pos);
      rig.pivot.rotation.y = DIR_YAWS[sp.init];
      this.scene.add(rig.group);
      const beamMesh = this.createBeamMesh(0xffd166);
      this.scene.add(beamMesh);
      return {
        pos: sp.pos.clone(),
        rig,
        dirIdx: sp.init,
        targetDirIdx: sp.target,
        initialDirIdx: sp.init,
        currentYaw: DIR_YAWS[sp.init],
        beamMesh,
      };
    });
  }

  private buildCoins(): void {
    const coinGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 12);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xf4a261,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.2,
    });

    const positions: [number, number][] = [
      [-3.5, 5.2],
      [-5.5, 7.2],
      [-6.8, 8.6],
      [-1.5, 2.2],
      [2.8, 2.4],
      [5.5, 1.5],
      [7.4, 0.8],
      [-6.5, -5.2],
      [-8.5, -6.4],
      [-9.8, -13.2],
      [-12.2, -13.8],
      [0.5, -8.5],
    ];

    this.coins = positions.map(([x, z], i) => {
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.position.set(x, 0.65, z);
      mesh.castShadow = true;
      this.scene.add(mesh);
      return { mesh, collected: false, baseY: 0.65, phase: i * 0.7 };
    });
  }

  private buildPotsAndJournals(): void {
    const potGeo = new THREE.CylinderGeometry(0.28, 0.36, 0.68, 8);
    const potMat = new THREE.MeshToonMaterial({ color: 0xb56547, gradientMap: this.tex.toonGradient });
    const potSpecs: [number, number, number][] = [
      [-1.8, 6.4, 10],
      [-0.8, 6.8, 10],
      [6.2, 4.2, 15],
      [7.2, -3.5, 15],
      [-6.8, -2.6, 15],
      [-10.2, -13.9, 20],
      [1.8, -15.6, 20],
    ];
    this.pots = potSpecs.map(([x, z, reward]) => {
      const mesh = new THREE.Mesh(potGeo, potMat);
      mesh.position.set(x, 0.34, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      return { mesh, broken: false, reward };
    });

    const pageGeo = new THREE.BoxGeometry(0.56, 0.06, 0.74);
    const pageMat = new THREE.MeshStandardMaterial({
      color: 0xf4e4c1,
      emissive: 0xffd166,
      emissiveIntensity: 0.42,
      roughness: 0.6,
    });
    const jSpecs: [number, number, string, string][] = [
      [-7.2, 5.8, 'Jurnal #01', 'Jarum kompas menggetar cepat di dekat tanda X barat kapal.'],
      [8.4, 0.9, 'Jurnal #02', 'Nyalakan Obor (F) di mulut gua untuk mengusir kelelawar.'],
      [-10.8, -13.0, 'Jurnal #03', 'Pecahkan 3 cermin (G) lalu serang atau tekan F saat HP bos kritis!'],
    ];
    this.journals = jSpecs.map(([x, z, title, clue], idx) => {
      const mesh = new THREE.Mesh(pageGeo, pageMat);
      mesh.position.set(x, 0.9, z);
      mesh.rotation.x = 0.25;
      mesh.castShadow = true;
      this.scene.add(mesh);
      return { mesh, collected: false, title, clue, phase: idx * 1.4 };
    });
  }

  private showToast(msg: string, duration = 2.8): void {
    this.toastText = msg;
    this.toastTimer = duration;
    this.emitHud();
  }

  public upgradeTool(tool: 'sekop' | 'obor' | 'kompas'): void {
    this.audio.unlock();
    if (this.phase !== 'PLAYING') return;
    if (tool === 'sekop' && this.shovelLv === 1 && this.coinsCount >= 60) {
      this.coinsCount -= 60;
      this.shovelLv = 2;
      this.audio.playFanfare(false);
      this.showToast('Sekop Lipat Lv 2! Tebasan bos lebih kuat (+1 Bonus Damage).');
    } else if (tool === 'obor' && this.torchLv === 1 && this.coinsCount >= 50) {
      this.coinsCount -= 50;
      this.torchLv = 2;
      this.audio.playFanfare(false);
      this.showToast('Obor Anti-Hujan Lv 2! Radius usir kelelawar meluas ke 8,5m.');
    } else if (tool === 'kompas' && this.compassLv === 1 && this.coinsCount >= 70) {
      this.coinsCount -= 70;
      this.compassLv = 2;
      this.hp = Math.min(this.maxHp, this.hp + 2);
      this.audio.playFanfare(false);
      this.showToast('Kompas Pusaka Lv 2! +2 Nyawa pulih & sinyal relik lebih tajam.');
    } else {
      this.audio.playMirrorClick(false);
    }
    this.emitHud();
  }

  private updateSunBeams(): number {
    const beamY = 1.84;
    const emitterPos = new THREE.Vector3(-9, beamY, 0);
    const m0Pos = new THREE.Vector3(this.mirrors[0].pos.x, beamY, this.mirrors[0].pos.z);
    this.positionBeam(this.emitterBeam, emitterPos, m0Pos);

    let chainLit = true;
    let alignedCount = 0;

    for (let i = 0; i < this.mirrors.length; i++) {
      const m = this.mirrors[i];
      const [dx, dz] = MIRROR_DIRS[m.dirIdx];
      const from = new THREE.Vector3(m.pos.x, beamY, m.pos.z);

      if (!chainLit) {
        m.beamMesh.visible = false;
        m.rig.plateMat.emissive.setHex(0x000000);
        m.rig.runeMat.emissiveIntensity = 0.15;
        continue;
      }

      m.rig.plateMat.emissive.setHex(0xffd166);
      m.rig.runeMat.emissiveIntensity = 1.0;

      const isAligned = m.dirIdx === m.targetDirIdx;
      if (isAligned) {
        alignedCount++;
        const to =
          i < this.mirrors.length - 1
            ? new THREE.Vector3(this.mirrors[i + 1].pos.x, beamY, this.mirrors[i + 1].pos.z)
            : new THREE.Vector3(4, beamY, -12.4);
        this.positionBeam(m.beamMesh, from, to);
      } else {
        // Short stray beam showing players which direction the mirror currently aims!
        const to = new THREE.Vector3(m.pos.x + dx * 3.8, beamY, m.pos.z + dz * 3.8);
        this.positionBeam(m.beamMesh, from, to);
        chainLit = false;
      }
    }

    const allAligned = alignedCount === 3;
    if (allAligned && !this.bossDefeated) {
      this.positionBeam(
        this.bossBeam,
        new THREE.Vector3(4, beamY, -12.4),
        new THREE.Vector3(4, 1.85, -17.5)
      );
      if (!this.bossShieldBroken) {
        this.bossShieldBroken = true;
        this.spawnBurst(new THREE.Vector3(4, 1.9, -17.5), 0x2ec4b6, 22);
        this.audio.playMirrorClick(true);
        this.shakeIntensity = 0.35;
        this.hitStopTimer = 0.04;
        this.showToast('Perisai kristal Krag’thor pecah! Gerbang kuil terbuka.');
      }
    } else {
      this.bossBeam.visible = false;
    }

    return alignedCount;
  }

  private spawnBurst(origin: THREE.Vector3, colorHex: number, count: number): void {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.copy(origin);
      const scale = 0.55 + Math.random() * 0.9;
      mesh.scale.setScalar(scale);
      const angle = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 4.5;
      const vel = new THREE.Vector3(Math.cos(angle) * spd, 2.5 + Math.random() * 4.5, Math.sin(angle) * spd);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        gravity: 11,
      });
    }
  }

  public startGame(): void {
    this.audio.unlock();
    this.resetGame('PLAYING');
  }

  public resetGame(targetPhase: GamePhase = 'PLAYING'): void {
    this.phase = targetPhase;
    this.playerPos.set(0, 0, 5.2);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.hp = this.maxHp;
    this.invulnTimer = 0;
    this.coinsCount = 0;
    this.relicsCount = 0;
    this.journalsCount = 0;
    this.shovelLv = 1;
    this.torchLv = 1;
    this.compassLv = 1;
    this.toastText = '';
    this.toastTimer = 0;
    this.endingTitle = '';
    this.endingDesc = '';
    this.torchOn = false;
    this.leo.torchGroup.visible = false;
    this.leo.torchLight.intensity = 0;
    this.activeTool = 'sekop';
    this.shovelSwingTimer = 0;
    this.dugTreasure = false;
    this.caveChestOpened = false;
    this.islandChestOpened = false;
    this.digXMesh.visible = true;
    this.digChest.group.visible = false;
    this.digChest.group.position.set(-7, -0.75, 1.5);
    this.digChest.lidPivot.rotation.x = 0;
    this.digChest.glow.visible = false;
    this.caveChest.lidPivot.rotation.x = 0;
    this.caveChest.glow.visible = false;
    this.islandChest.lidPivot.rotation.x = 0;
    this.islandChest.glow.visible = false;
    this.grappleActive = false;
    this.grappleLine.visible = false;

    this.bossHp = this.bossMaxHp;
    this.bossShieldBroken = false;
    this.bossDefeated = false;
    this.bossAttackTimer = 2.6;
    this.bossSlamProgress = 0;
    this.bossAttackMode = 'slam';
    this.bossTickCount = 0;
    this.bossHitFlash = 0;
    this.kragthor.group.visible = true;
    this.kragthor.group.position.set(4, 0, -17.5);
    this.kragthor.shieldDome.visible = true;
    this.kragthor.slamRingMat.opacity = 0;

    this.gateOpenAmount = 0;
    this.gateLeft.position.x = 3.1;
    this.gateRight.position.x = 4.9;

    this.mirrors.forEach((m) => {
      m.dirIdx = m.initialDirIdx;
      m.currentYaw = DIR_YAWS[m.initialDirIdx];
      m.rig.pivot.rotation.y = m.currentYaw;
    });

    this.coins.forEach((c) => {
      c.collected = false;
      c.mesh.visible = true;
    });

    this.pots.forEach((p) => {
      p.broken = false;
      p.mesh.visible = true;
    });

    this.journals.forEach((j) => {
      j.collected = false;
      j.mesh.visible = true;
    });

    // Clear active particles
    for (const pt of this.particles) {
      this.scene.remove(pt.mesh);
    }
    this.particles = [];

    this.targetWeather = 'CERAH';
    this.weatherTimer = 0;
    this.rainFactor = 0;
    this.audio.setRainIntensity(0);

    this.hitStopTimer = 0;
    this.shakeIntensity = 0;
    this.elapsedSec = 0;
    this.updateSunBeams();
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.unlock();
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  public toggleWeather(): void {
    this.audio.unlock();
    this.targetWeather = this.targetWeather === 'CERAH' ? 'HUJAN' : 'CERAH';
    this.weatherTimer = 0;
    this.emitHud();
  }

  public setTouchMove(x: number, z: number): void {
    this.touchMove.x = x;
    this.touchMove.z = z;
  }

  public triggerAction(tool: 'E' | 'F' | 'G' | 'SPACE'): void {
    this.audio.unlock();
    if (this.phase !== 'PLAYING') return;

    if (tool === 'F') {
      // Ending A trigger when boss is critically weak and all 3 relics are collected!
      if (
        this.bossShieldBroken &&
        !this.bossDefeated &&
        this.bossHp === 1 &&
        this.relicsCount >= this.totalRelics &&
        Math.hypot(this.playerPos.x - 4, this.playerPos.z + 17.5) < 5.2
      ) {
        this.bossDefeated = true;
        this.coinsCount += 140;
        this.kragthor.shieldDome.visible = false;
        this.bossBeam.visible = false;
        this.spawnBurst(new THREE.Vector3(4, 2.2, -17.5), 0xffd166, 38);
        this.audio.playFanfare(true);
        this.endingTitle = 'Akhir A: Pemulihan Segel Surya';
        this.endingDesc =
          'Dengan 3 Relik lengkap, Leo menyelaraskan ulang inti giok Krag’thor. Kutukan padam dan sang penjaga kembali tertidur damai.';
        this.phase = 'VICTORY';
        this.emitHud();
        return;
      }
      this.torchOn = !this.torchOn;
      this.activeTool = 'obor';
      this.leo.torchGroup.visible = this.torchOn;
      this.leo.torchLight.intensity = this.torchOn ? 3.8 : 0;
      this.audio.playTorchToggle(this.torchOn);
      this.emitHud();
      return;
    }

    if (tool === 'G') {
      // Rotate closest mirror
      let closest: MirrorNode | null = null;
      let minDist = 3.2;
      for (const m of this.mirrors) {
        const d = Math.hypot(this.playerPos.x - m.pos.x, this.playerPos.z - m.pos.z);
        if (d < minDist) {
          minDist = d;
          closest = m;
        }
      }
      if (closest) {
        this.activeTool = 'cermin';
        closest.dirIdx = (closest.dirIdx + 1) % 4;
        const hitAligned = closest.dirIdx === closest.targetDirIdx;
        this.updateSunBeams();
        this.audio.playMirrorClick(hitAligned);
        if (hitAligned) {
          this.hitStopTimer = 0.04;
          this.shakeIntensity = 0.14;
          this.spawnBurst(
            new THREE.Vector3(closest.pos.x, 1.85, closest.pos.z),
            0xffd166,
            12
          );
        }
        this.emitHud();
      }
      return;
    }

    if (tool === 'SPACE') {
      // Grappling hook across chasm between Anchor A and Anchor B
      const dA = this.playerPos.distanceTo(this.grappleAnchorA);
      const dB = this.playerPos.distanceTo(this.grappleAnchorB);
      if (!this.grappleActive && (dA < 3.4 || dB < 3.4)) {
        this.activeTool = 'kait';
        this.grappleActive = true;
        this.grappleT = 0;
        this.grappleFrom.copy(this.playerPos);
        this.grappleTo.copy(dA < dB ? this.grappleAnchorB : this.grappleAnchorA);
        this.audio.playGrapple();
        this.hitStopTimer = 0.04;
        this.emitHud();
      }
      return;
    }

    if (tool === 'E') {
      this.activeTool = 'sekop';
      this.shovelSwingTimer = 0.28;
      this.leo.shovelGroup.visible = true;

      // 1. Dig X spot
      if (!this.dugTreasure && Math.hypot(this.playerPos.x + 7, this.playerPos.z - 1.5) < 2.6) {
        this.dugTreasure = true;
        this.digXMesh.visible = false;
        this.digChest.group.visible = true;
        this.digChest.group.position.y = 0;
        this.digChest.lidPivot.rotation.x = -1.65;
        this.digChest.glow.visible = true;
        this.coinsCount += 50;
        this.relicsCount++;
        this.audio.playDig();
        this.audio.playFanfare(false);
        this.spawnBurst(new THREE.Vector3(-7, 0.7, 1.5), 0x8b5e3c, 12);
        this.spawnBurst(new THREE.Vector3(-7, 0.9, 1.5), 0xffd166, 20);
        this.hitStopTimer = 0.04;
        this.shakeIntensity = 0.22;
        this.showToast('Relik #1 ditemukan: Botol Pesan Ekspedisi (+50 Koin)!');
        return;
      }

      // 2. Open Cave Chest
      if (!this.caveChestOpened && Math.hypot(this.playerPos.x - 13.0, this.playerPos.z - 0.6) < 2.6) {
        this.caveChestOpened = true;
        this.caveChest.lidPivot.rotation.x = -1.65;
        this.caveChest.glow.visible = true;
        this.coinsCount += 40;
        this.relicsCount++;
        this.audio.playFanfare(false);
        this.spawnBurst(new THREE.Vector3(13.0, 0.9, 0.6), 0xffd166, 18);
        this.hitStopTimer = 0.04;
        this.showToast('Relik #2 ditemukan: Liontin Giok Purba (+40 Koin)!');
        return;
      }

      // 3. Open NW Island Chest
      if (!this.islandChestOpened && Math.hypot(this.playerPos.x + 11.0, this.playerPos.z + 15.4) < 2.6) {
        this.islandChestOpened = true;
        this.islandChest.lidPivot.rotation.x = -1.65;
        this.islandChest.glow.visible = true;
        this.coinsCount += 60;
        this.relicsCount++;
        this.audio.playFanfare(false);
        this.spawnBurst(new THREE.Vector3(-11.0, 0.9, -15.4), 0xffd166, 22);
        this.hitStopTimer = 0.04;
        this.showToast('Relik #3 ditemukan: Kunci Kuil Emas (+60 Koin)!');
        return;
      }

      // 4. Break nearby ceramic coin pot
      for (const pot of this.pots) {
        if (pot.broken) continue;
        if (Math.hypot(this.playerPos.x - pot.mesh.position.x, this.playerPos.z - pot.mesh.position.z) < 2.0) {
          pot.broken = true;
          pot.mesh.visible = false;
          this.coinsCount += pot.reward;
          this.audio.playCoin();
          this.spawnBurst(pot.mesh.position, 0xb56547, 8);
          this.spawnBurst(pot.mesh.position, 0xffd166, 6);
          this.hitStopTimer = 0.03;
          this.showToast(`Guci kuno pecah! +${pot.reward} Koin`);
          return;
        }
      }

      // 5. Strike Krag'thor Mini Boss if shield is broken!
      if (!this.bossDefeated && Math.hypot(this.playerPos.x - 4, this.playerPos.z + 17.5) < 4.5) {
        if (this.bossShieldBroken) {
          const dmg = this.shovelLv >= 2 ? 2 : 1;
          this.bossHp = Math.max(0, this.bossHp - dmg);
          this.bossHitFlash = 0.25;
          this.hitStopTimer = 0.04;
          this.shakeIntensity = 0.38;
          this.spawnBurst(new THREE.Vector3(4, 1.8, -17.0), 0x2ec4b6, 18);
          if (this.bossHp <= 0) {
            this.bossDefeated = true;
            this.coinsCount += 100;
            this.kragthor.group.visible = false;
            this.bossBeam.visible = false;
            this.spawnBurst(new THREE.Vector3(4, 2.0, -17.5), 0xffd166, 36);
            this.audio.playBossHit(true);
            this.audio.playFanfare(true);
            this.endingTitle =
              this.relicsCount >= this.totalRelics
                ? 'Akhir C: Mahkota Jurang'
                : 'Akhir B: Jejak yang Tertinggal';
            this.endingDesc =
              this.relicsCount >= this.totalRelics
                ? 'Krag’thor tumbang dan seluruh harta diraih, namun retakan giok berpindah menyala pada Kompas Pusaka.'
                : 'Krag’thor runtuh di amfiteater obsidian. Leo berhasil menyelamatkan artefak sebelum kawah menutup kembali.';
            this.phase = 'VICTORY';
          } else {
            this.audio.playBossHit(false);
            if (this.bossHp === 1 && this.relicsCount >= this.totalRelics) {
              this.showToast('Kristal retak parah! Tekan [F] untuk Akhir A (Pemulihan) atau [E] serang!', 4.0);
            }
          }
          this.emitHud();
        } else {
          this.audio.playMirrorClick(false);
          this.spawnBurst(new THREE.Vector3(4, 1.6, -15.8), 0x2ec4b6, 6);
          this.showToast('Perisai kebal! Putar ketiga cermin kuno [G] dulu.');
        }
        return;
      }

      this.audio.playDig();
    }
  }

  private onKeyDown(e: KeyboardEvent): void {
    const code = e.code;
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code) &&
      this.phase === 'PLAYING'
    ) {
      e.preventDefault();
    }
    this.keys.add(code);
    this.audio.unlock();

    if (this.phase === 'MENU' && (code === 'Enter' || code === 'Space')) {
      this.startGame();
      return;
    }

    if (this.phase !== 'PLAYING') return;
    if (e.repeat) return;
    if (code === 'KeyE') this.triggerAction('E');
    if (code === 'KeyF') this.triggerAction('F');
    if (code === 'KeyG') this.triggerAction('G');
    if (code === 'Space') this.triggerAction('SPACE');
    if (code === 'KeyR') this.toggleWeather();
  }

  private onKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
  }

  private onResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private isWalkable(x: number, z: number): boolean {
    // 1. Main island circle (radius 13.7)
    if (Math.hypot(x, z) <= 13.7) {
      // Block cave back wall
      if (x > 13.5 && z > -2.4 && z < 3.4) return false;
      return true;
    }
    // 2. NW Relic Island
    if (Math.hypot(x + 11, z + 14.5) <= 3.7) return true;
    // 3. Bridge behind Temple Gate (only walkable when gate is open!)
    if (this.gateOpenAmount > 0.65 && x >= 2.2 && x <= 5.8 && z <= -11.5 && z >= -14.8) return true;
    // 4. Boss Arena platform (only reachable once gate opens)
    if (this.gateOpenAmount > 0.65 && Math.hypot(x - 4, z + 17.5) <= 5.3) return true;
    return false;
  }

  private damagePlayer(amount: number, fromPos: THREE.Vector3): void {
    if (this.invulnTimer > 0 || this.phase !== 'PLAYING') return;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 1.2;
    this.shakeIntensity = 0.35;
    this.audio.playHurt();

    // Gentle knockback
    _vecA.subVectors(this.playerPos, fromPos).setY(0);
    if (_vecA.lengthSq() > 0.01) {
      _vecA.normalize().multiplyScalar(6.5);
      this.playerVel.add(_vecA);
    }

    if (this.hp <= 0) {
      this.phase = 'GAME_OVER';
    }
    this.emitHud();
  }

  private startLoop(): void {
    const tick = (now: number) => {
      if (this.disposed) return;
      // Mandatory Clamped Delta-Time Loop (<= 0.05s)
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;

      this.update(dt, now * 0.001);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(() => {
          if (!this.disposed) this.frameId = requestAnimationFrame(tick);
        });
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        window.setTimeout(cb, 80);
      }
    };
    window.setTimeout(poll, 5);
  }

  private stopLoop(): void {
    cancelAnimationFrame(this.frameId);
  }

  private update(dt: number, t: number): void {
    // Hit-stop (40ms juicy freeze on impacts)
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      return;
    }

    // Water subtle UV scroll & rain water level rise
    this.tex.water.offset.x = (t * 0.04) % 1;
    this.tex.water.offset.y = (t * 0.025) % 1;
    const targetRain = this.targetWeather === 'HUJAN' ? 1 : 0;
    this.rainFactor = THREE.MathUtils.damp(this.rainFactor, targetRain, 1.4, dt);
    this.waterMesh.position.y = -0.58 + this.rainFactor * 0.28 + Math.sin(t * 1.8) * 0.035;

    // Sky, Fog & Sun light transition for dynamic weather
    const skyColor = _vecA.set(0, 0, 0); // unused helper
    void skyColor;
    const bg = this.scene.background as THREE.Color;
    bg.lerpColors(_colorSkySunny, _colorSkyRain, this.rainFactor);
    (this.scene.fog as THREE.FogExp2).color.copy(bg);
    (this.scene.fog as THREE.FogExp2).density = THREE.MathUtils.lerp(0.0155, 0.029, this.rainFactor);
    this.sunLight.color.lerpColors(_colorSunSunny, _colorSunRain, this.rainFactor);
    this.sunLight.intensity = THREE.MathUtils.lerp(1.85, 0.72, this.rainFactor);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.85, 0.55, this.rainFactor);
    this.audio.setRainIntensity(this.rainFactor);

    // Rain streak particles
    const rainMat = this.rainPoints.material as THREE.PointsMaterial;
    rainMat.opacity = this.rainFactor * 0.7;
    if (this.rainFactor > 0.05) {
      const posArr = this.rainPositions;
      for (let i = 0; i < posArr.length; i += 3) {
        posArr[i] -= dt * 3.5;
        posArr[i + 1] -= dt * 22;
        if (posArr[i + 1] < -0.5) {
          posArr[i] = this.playerPos.x + (Math.random() - 0.5) * 34;
          posArr[i + 1] = 15 + Math.random() * 6;
          posArr[i + 2] = this.playerPos.z + (Math.random() - 0.5) * 34;
        }
      }
      this.rainPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Mirrors smooth rotation
    for (const m of this.mirrors) {
      const targetYaw = DIR_YAWS[m.dirIdx];
      let diff = targetYaw - m.currentYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      m.currentYaw += diff * Math.min(1, dt * 11);
      m.rig.pivot.rotation.y = m.currentYaw;
    }

    // Gate doors smooth slide open when boss shield drops
    const targetGate = this.bossShieldBroken ? 1 : 0;
    this.gateOpenAmount = THREE.MathUtils.damp(this.gateOpenAmount, targetGate, 3.2, dt);
    this.gateLeft.position.x = 3.1 - this.gateOpenAmount * 1.9;
    this.gateRight.position.x = 4.9 + this.gateOpenAmount * 1.9;

    // Gentle orbit camera in MENU mode
    if (this.phase === 'MENU') {
      const ang = t * 0.16;
      this.camera.position.set(Math.sin(ang) * 23, 14, Math.cos(ang) * 22 - 2);
      this.camera.lookAt(0, 1.2, -3.5);
      this.updateAmbientAnimations(dt, t);
      return;
    }

    if (this.phase === 'PLAYING') {
      this.elapsedSec += dt;
      if (this.toastTimer > 0) {
        this.toastTimer = Math.max(0, this.toastTimer - dt);
        if (this.toastTimer === 0) this.toastText = '';
      }
      this.weatherTimer += dt;
      const limit = this.targetWeather === 'CERAH' ? 35 : 18;
      if (this.weatherTimer > limit) {
        this.weatherTimer = 0;
        this.targetWeather = this.targetWeather === 'CERAH' ? 'HUJAN' : 'CERAH';
      }

      this.updatePlayer(dt, t);
      this.updateBats(dt, t);
      this.updateBoss(dt, t);
      this.updateContextPrompt();
    }

    this.updateAmbientAnimations(dt, t);
    this.updateParticles(dt);

    // Smooth tilted isometric camera following Leo + subtle screen shake
    const camTargetX = this.playerPos.x * 0.85;
    const camTargetZ = this.playerPos.z + 13.5;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, camTargetX, 5.2, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 13.2, 4.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, camTargetZ, 5.2, dt);

    if (this.shakeIntensity > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity * 0.7;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 12, dt);
    }

    this.camera.lookAt(
      this.playerPos.x * 0.88,
      0.8,
      this.playerPos.z - 0.8
    );

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private updatePlayer(dt: number, t: number): void {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.leo.group.visible = Math.floor(t * 16) % 2 === 0;
    } else {
      this.leo.group.visible = true;
    }

    // Grapple flight across chasm
    if (this.grappleActive) {
      this.grappleT += dt * 1.9;
      const clamped = Math.min(1, this.grappleT);
      this.playerPos.lerpVectors(this.grappleFrom, this.grappleTo, clamped);
      this.playerPos.y = Math.sin(clamped * Math.PI) * 1.8;
      this.leo.group.position.copy(this.playerPos);

      const ropeAttr = this.grappleLine.geometry.attributes.position as THREE.BufferAttribute;
      ropeAttr.setXYZ(0, this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z);
      ropeAttr.setXYZ(1, this.grappleTo.x, 1.48, this.grappleTo.z);
      ropeAttr.needsUpdate = true;
      this.grappleLine.visible = true;

      if (clamped >= 1) {
        this.grappleActive = false;
        this.playerPos.y = 0;
        this.grappleLine.visible = false;
      }
      return;
    }

    // Movement input
    let ix = this.touchMove.x;
    let iz = this.touchMove.z;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;

    const len = Math.hypot(ix, iz);
    if (len > 1) {
      ix /= len;
      iz /= len;
    }

    // Slippery mud physics during rain!
    const moveSpeed = 7.4;
    const accel = this.rainFactor > 0.35 ? 6.2 : 16.0;
    const friction = this.rainFactor > 0.35 ? 4.4 : 13.0;

    if (len > 0.05) {
      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, ix * moveSpeed, accel, dt);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, iz * moveSpeed, accel, dt);
      const targetYaw = Math.atan2(ix, iz);
      let dYaw = targetYaw - this.playerYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      this.playerYaw += dYaw * Math.min(1, dt * 14);
      this.audio.playFootstep(this.rainFactor > 0.35);
    } else {
      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, 0, friction, dt);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, 0, friction, dt);
    }

    const nextX = this.playerPos.x + this.playerVel.x * dt;
    const nextZ = this.playerPos.z + this.playerVel.z * dt;
    if (this.isWalkable(nextX, this.playerPos.z)) {
      this.playerPos.x = nextX;
    } else {
      this.playerVel.x = 0;
    }
    if (this.isWalkable(this.playerPos.x, nextZ)) {
      this.playerPos.z = nextZ;
    } else {
      this.playerVel.z = 0;
    }

    this.leo.group.position.copy(this.playerPos);
    this.leo.group.rotation.y = this.playerYaw;

    // Walk limb swing
    const spd = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (spd > 0.4) {
      this.walkCycle += dt * spd * 1.9;
      this.leo.leftLeg.rotation.x = Math.sin(this.walkCycle) * 0.6;
      this.leo.rightLeg.rotation.x = -Math.sin(this.walkCycle) * 0.6;
      this.leo.leftArm.rotation.x = this.torchOn ? -0.85 : -Math.sin(this.walkCycle) * 0.45;
      this.leo.rightArm.rotation.x = Math.sin(this.walkCycle) * 0.35;
    } else {
      this.leo.leftLeg.rotation.x *= 0.8;
      this.leo.rightLeg.rotation.x *= 0.8;
      this.leo.leftArm.rotation.x = this.torchOn ? -0.85 : 0;
      this.leo.rightArm.rotation.x = 0;
    }

    // Shovel swing feedback
    if (this.shovelSwingTimer > 0) {
      this.shovelSwingTimer = Math.max(0, this.shovelSwingTimer - dt);
      this.leo.rightArm.rotation.x = -1.6 + Math.sin(this.shovelSwingTimer * 18) * 1.1;
      if (this.shovelSwingTimer <= 0) this.leo.shovelGroup.visible = false;
    }

    // Torch flicker
    if (this.torchOn) {
      const f = 0.85 + Math.sin(t * 19) * 0.16;
      this.leo.torchFlame.scale.set(f, 0.9 + Math.cos(t * 23) * 0.2, f);
      this.leo.torchLight.intensity = 3.4 + Math.sin(t * 17) * 0.6;
    }

    // Diegetic Compass Relic pulse toward buried X
    const distToX = Math.hypot(this.playerPos.x + 7, this.playerPos.z - 1.5);
    const compassRange = this.compassLv >= 2 ? 20 : 12;
    const prox = this.dugTreasure ? 0 : Math.max(0, 1 - distToX / compassRange);
    const pulseSpeed = 2.5 + prox * 12;
    const pulse = 0.5 + 0.5 * Math.sin(t * pulseSpeed);
    this.leo.diegeticRingMat.opacity = this.dugTreasure ? 0.08 : 0.16 + prox * (0.35 + pulse * 0.35);
    this.leo.diegeticRing.scale.setScalar(1 + prox * pulse * 0.28);
    this.leo.compassRingMat.color.setHex(prox > 0.55 ? 0xffd166 : 0xf4a261);
    if (!this.dugTreasure && prox > 0.22) {
      this.audio.playCompassPing(prox);
    }

    // Coin pickup
    for (const c of this.coins) {
      if (c.collected) continue;
      if (Math.hypot(this.playerPos.x - c.mesh.position.x, this.playerPos.z - c.mesh.position.z) < 1.15) {
        c.collected = true;
        c.mesh.visible = false;
        this.coinsCount += 10;
        this.audio.playCoin();
        this.spawnBurst(c.mesh.position, 0xffd166, 8);
        this.emitHud();
      }
    }

    // Grandfather's Journal page pickup
    for (const j of this.journals) {
      if (j.collected) continue;
      if (Math.hypot(this.playerPos.x - j.mesh.position.x, this.playerPos.z - j.mesh.position.z) < 1.35) {
        j.collected = true;
        j.mesh.visible = false;
        this.journalsCount++;
        this.audio.playFanfare(false);
        this.spawnBurst(j.mesh.position, 0xf4e4c1, 14);
        this.showToast(`${j.title}: ${j.clue}`, 4.2);
      }
    }
  }

  private updateBats(dt: number, t: number): void {
    for (const bat of this.bats) {
      // Flap wings
      const flap = Math.sin(t * 18 + bat.phase) * 0.72;
      bat.leftWing.rotation.z = flap;
      bat.rightWing.rotation.z = -flap;

      // Orbit cave home
      _vecB.set(
        bat.home.x + Math.cos(t * 1.6 + bat.phase) * 1.35,
        bat.home.y + Math.sin(t * 2.8 + bat.phase) * 0.25,
        bat.home.z + Math.sin(t * 1.9 + bat.phase) * 1.25
      );

      const distToLeo = Math.hypot(
        bat.group.position.x - this.playerPos.x,
        bat.group.position.z - this.playerPos.z
      );

      const safeRadius = this.torchLv >= 2 ? 8.5 : 6.0;
      if (this.torchOn && distToLeo < safeRadius) {
        // Flee away from warm torch light!
        _vecA.subVectors(bat.group.position, this.playerPos).setY(0).normalize();
        bat.fleeOffset.addScaledVector(_vecA, dt * 8);
        bat.fleeOffset.clampLength(0, 4.2);
      } else {
        bat.fleeOffset.multiplyScalar(Math.max(0, 1 - dt * 2.5));
        // Swoop gently at Leo if unlit inside cave
        if (this.playerPos.x > 8.6 && this.playerPos.z > -2.5 && this.playerPos.z < 3.4) {
          _vecB.lerp(this.playerPos, 0.22);
          _vecB.y = 1.15;
        }
      }

      bat.group.position.lerp(_vecB.add(bat.fleeOffset), Math.min(1, dt * 5));
      bat.group.lookAt(this.playerPos.x, bat.group.position.y, this.playerPos.z);

      // Forgiving hurtbox (18% smaller than visual radius)
      if (!this.torchOn && distToLeo < 0.72 && Math.abs(bat.group.position.y - 1.1) < 1.1) {
        this.damagePlayer(1, bat.group.position);
      }
    }
  }

  private updateBoss(dt: number, t: number): void {
    if (this.bossDefeated) return;

    this.kragthor.shieldDome.visible = !this.bossShieldBroken;
    this.kragthor.shieldDome.rotation.y = t * 0.45;
    this.kragthor.body.position.y = Math.sin(t * 2.1) * 0.08;
    this.kragthor.leftArm.rotation.x = Math.sin(t * 2.1) * 0.22;
    this.kragthor.rightArm.rotation.x = -Math.sin(t * 2.1) * 0.22;

    if (this.bossHitFlash > 0) {
      this.bossHitFlash = Math.max(0, this.bossHitFlash - dt);
      this.kragthor.crystalMat.emissive.setHex(0xffffff);
      this.kragthor.crystalMat.emissiveIntensity = 1.8;
    } else {
      this.kragthor.crystalMat.emissive.setHex(this.bossShieldBroken ? 0xffd166 : 0x2ec4b6);
      this.kragthor.crystalMat.emissiveIntensity = this.bossShieldBroken ? 0.85 : 0.45;
    }

    // Periodic attack telegraph (Slam 1.05s w/ 3 ticks, or Meteor Leap w/ hang-time at low HP!)
    const distBoss = Math.hypot(this.playerPos.x - 4, this.playerPos.z + 17.5);
    if (this.bossShieldBroken && distBoss < 6.4) {
      this.bossAttackTimer -= dt;
      if (this.bossAttackTimer <= 0 && this.bossSlamProgress === 0) {
        this.bossSlamProgress = 0.01;
        this.bossAttackMode = this.bossHp === 1 ? 'leap' : 'slam';
        this.bossTickCount = 0;
        this.bossAttackTimer = this.bossHp === 1 ? 3.2 : 3.8;
      }
    }

    if (this.bossSlamProgress > 0) {
      const dur = this.bossAttackMode === 'leap' ? 1.35 : 1.05;
      this.bossSlamProgress += dt / dur;
      const p = Math.min(1, this.bossSlamProgress);

      // 3 audio pulse ticks during telegraph for fair rhythm
      const tickTarget = Math.floor(p * 3);
      if (tickTarget > this.bossTickCount && p < 0.85) {
        this.bossTickCount = tickTarget;
        this.audio.playMirrorClick(false);
      }

      if (this.bossAttackMode === 'leap') {
        // Hang-time jump curve showcasing bottom core crystal!
        const jumpHeight = p < 0.5 ? Math.sin(p * Math.PI) * 3.8 : p < 0.72 ? 3.8 : (1 - (p - 0.72) / 0.28) * 3.8;
        this.kragthor.group.position.y = Math.max(0, jumpHeight);
      } else {
        this.kragthor.group.position.y = 0;
      }

      this.kragthor.slamRing.scale.setScalar(0.35 + p * 0.85);
      this.kragthor.slamRingMat.opacity = p < 0.85 ? p * 0.72 : (1 - p) * 3.5;

      if (p >= 0.84 && p < 0.96) {
        // Forgiving slam hurtbox (18% smaller than 4.3 visual ring radius => ~3.5)
        if (distBoss < 3.5) {
          this.damagePlayer(1, this.kragthor.group.position);
        }
      }
      if (p >= 1) {
        this.bossSlamProgress = 0;
        this.kragthor.group.position.y = 0;
        this.kragthor.slamRingMat.opacity = 0;
        this.shakeIntensity = this.bossAttackMode === 'leap' ? 0.42 : 0.28;
        this.audio.playBossHit(false);
      }
    } else {
      this.kragthor.group.position.y = 0;
    }
  }

  private updateAmbientAnimations(_dt: number, t: number): void {
    for (const c of this.coins) {
      if (c.collected) continue;
      c.mesh.rotation.y = t * 2.4 + c.phase;
      c.mesh.position.y = c.baseY + Math.sin(t * 3.2 + c.phase) * 0.14;
    }
    for (const j of this.journals) {
      if (j.collected) continue;
      j.mesh.rotation.y = t * 1.4 + j.phase;
      j.mesh.position.y = 0.85 + Math.sin(t * 2.6 + j.phase) * 0.18;
    }
    const beaconScale = 1 + Math.sin(t * 3.8) * 0.16;
    this.grappleBeaconA.scale.setScalar(beaconScale);
    this.grappleBeaconB.scale.setScalar(beaconScale);
    const nearChasm =
      this.playerPos.distanceTo(this.grappleAnchorA) < 5.2 ||
      this.playerPos.distanceTo(this.grappleAnchorB) < 5.2;
    this.grappleArcHint.visible = nearChasm;
    this.digXMesh.scale.setScalar(1 + Math.sin(t * 3.4) * 0.06);
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.scale.setScalar(Math.max(0.01, p.life / p.maxLife));
    }
  }

  private updateContextPrompt(): void {
    this.contextPrompt = '';
    this.contextKey = '';

    if (!this.dugTreasure && Math.hypot(this.playerPos.x + 7, this.playerPos.z - 1.5) < 2.8) {
      this.contextPrompt = 'Gali Tanda X';
      this.contextKey = 'E';
      return;
    }
    if (!this.caveChestOpened && Math.hypot(this.playerPos.x - 13.0, this.playerPos.z - 0.6) < 2.8) {
      this.contextPrompt = 'Buka Peti Gua';
      this.contextKey = 'E';
      return;
    }
    if (!this.islandChestOpened && Math.hypot(this.playerPos.x + 11.0, this.playerPos.z + 15.4) < 2.8) {
      this.contextPrompt = 'Buka Peti Relik';
      this.contextKey = 'E';
      return;
    }
    for (const m of this.mirrors) {
      if (Math.hypot(this.playerPos.x - m.pos.x, this.playerPos.z - m.pos.z) < 3.2) {
        this.contextPrompt = 'Putar Cermin Kuno';
        this.contextKey = 'G';
        return;
      }
    }
    if (
      this.playerPos.distanceTo(this.grappleAnchorA) < 3.4 ||
      this.playerPos.distanceTo(this.grappleAnchorB) < 3.4
    ) {
      this.contextPrompt = 'Tembak Tali Kait';
      this.contextKey = 'SPACE';
      return;
    }
    if (!this.bossDefeated && Math.hypot(this.playerPos.x - 4, this.playerPos.z + 17.5) < 4.5) {
      if (!this.bossShieldBroken) {
        this.contextPrompt = 'Pantulkan 3 Cermin Dahulu';
        this.contextKey = 'G';
      } else if (this.bossHp === 1 && this.relicsCount >= this.totalRelics) {
        this.contextPrompt = '[F] Pulihkan Segel (Akhir A) / [E] Serang';
        this.contextKey = 'F/E';
      } else {
        this.contextPrompt = "Serang Krag'thor!";
        this.contextKey = 'E';
      }
      return;
    }
    for (const pot of this.pots) {
      if (!pot.broken && Math.hypot(this.playerPos.x - pot.mesh.position.x, this.playerPos.z - pot.mesh.position.z) < 2.0) {
        this.contextPrompt = 'Pecahkan Guci Koin';
        this.contextKey = 'E';
        return;
      }
    }
    if (this.playerPos.x > 7.8 && this.playerPos.z > -2.8 && this.playerPos.z < 3.8 && !this.torchOn) {
      this.contextPrompt = 'Nyalakan Obor';
      this.contextKey = 'F';
    }
  }

  private emitHud(): void {
    const compassRange = this.compassLv >= 2 ? 20 : 12;
    const distToX = Math.hypot(this.playerPos.x + 7, this.playerPos.z - 1.5);
    const compassProximity = this.dugTreasure ? 0 : Math.max(0, 1 - distToX / compassRange);
    const compassAngleDeg = (Math.atan2(-7 - this.playerPos.x, 1.5 - this.playerPos.z) * 180) / Math.PI;
    const mirrorsAligned = this.mirrors.filter((m) => m.dirIdx === m.targetDirIdx).length;
    const bossPhaseName = !this.bossShieldBroken
      ? 'Perisai Kristal'
      : this.bossHp === 1
        ? 'Murka Jurang'
        : 'Resonansi Aktif';

    this.onHudUpdate({
      phase: this.phase,
      coins: this.coinsCount,
      relics: this.relicsCount,
      totalRelics: this.totalRelics,
      journals: this.journalsCount,
      totalJournals: this.totalJournals,
      hp: this.hp,
      maxHp: this.maxHp,
      bossHp: this.bossHp,
      bossMaxHp: this.bossMaxHp,
      bossShieldBroken: this.bossShieldBroken,
      bossPhaseName,
      mirrorsAligned,
      torchOn: this.torchOn,
      weather: this.targetWeather,
      compassProximity,
      compassAngleDeg,
      activeTool: this.activeTool,
      contextPrompt: this.contextPrompt,
      contextKey: this.contextKey,
      muted: this.audio.isMuted(),
      elapsedSec: Math.floor(this.elapsedSec),
      dugTreasure: this.dugTreasure,
      toastText: this.toastText,
      endingTitle: this.endingTitle,
      endingDesc: this.endingDesc,
      shovelLv: this.shovelLv,
      torchLv: this.torchLv,
      compassLv: this.compassLv,
    });
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();
    window.removeEventListener('resize', this.resizeHandler);
    window.removeEventListener('keydown', this.keyDownHandler);
    window.removeEventListener('keyup', this.keyUpHandler);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.contextLostHandler);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.contextRestoredHandler);
    this.audio.dispose();
    this.tex.disposeAll();
    this.particleGeo.dispose();
    this.renderer.dispose();
  }
}
