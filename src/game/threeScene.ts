import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BattleSnapshot,
  BattleWeather,
  BowMode,
  ChallengeSpecialType,
  DifficultyMode,
  DuelPlayerInfo,
  FormationStance,
  getChallengeLevelDef,
  getTeamFormationMeta,
  HorseJumpLevel,
  HorsePace,
  TeamFormation,
  TROOP_UNITS,
  TroopUnitType,
} from '../types/game';
import { Language } from '../utils/i18n';
import { sound } from '../utils/audio';
import {
  AnimatedRig,
  buildArrowMesh,
  buildCloudCluster,
  buildDistantMountains,
  buildMeadowTree,
  buildMountedCommander,
  buildSlashArcMesh,
  buildUnitModel,
  buildWarCampPavilion,
  createGrassTuftGeometry,
  createMeadowTexture,
  createRockTexture,
  createSkyDomeTexture,
  createWildflowerGeometry,
} from './models';

export const isSoftwareGl = (() => {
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
})();

const _raycaster = new THREE.Raycaster();
const _mouse = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _hitPoint = new THREE.Vector3();
const _sparkGeo = new THREE.OctahedronGeometry(0.085, 0);
const _dustGeo = new THREE.DodecahedronGeometry(0.16, 0);
const _emberGeo = new THREE.BoxGeometry(0.07, 0.14, 0.07);

interface SoldierUnit {
  id: string;
  team: 'player' | 'enemy';
  unitType: TroopUnitType;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  range: number;
  attackCd: number;
  shieldTimer: number;
  attackAnim: number;
  recoilTimer: number;
  recoilX: number;
  recoilZ: number;
  hitFlashTimer: number;
  dustTimer: number;
  isDying: boolean;
  deathTimer: number;
  fallSide: number;
  rig: AnimatedRig;
}

interface VfxParticle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  drag: number;
  growRate: number;
  age: number;
  maxAge: number;
  baseOpacity: number;
}

interface ArrowProjectile {
  mesh: THREE.Object3D;
  startX: number;
  startZ: number;
  targetX: number;
  targetZ: number;
  targetTeam: 'player' | 'enemy';
  damage: number;
  progress: number;
  speed: number;
  isFire: boolean;
}

interface ShockwaveEffect {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
  maxScale: number;
}

interface SlashArcEffect {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
  startAngle: number;
  spinDir: number;
}

export interface CommanderVisualConfig {
  armorId: string;
  armorColor: string;
  swordColor: string;
  commanderId: string;
}

export interface PvpSyncPacket {
  kind: 'cmd_state' | 'ability' | 'deploy' | 'stance';
  x?: number;
  z?: number;
  facing?: number;
  hp?: number;
  slashAnim?: number;
  isMoving?: boolean;
  ability?: 'slash' | 'dash' | 'bow' | 'storm' | 'shield' | 'arrows' | 'horn' | 'overdrive';
  unitType?: TroopUnitType;
  stance?: FormationStance;
}

export interface MeadowBattleConfig {
  mode: DifficultyMode;
  challengeLevel?: number;
  playerSwordDamage: number;
  playerArmorDefense: number;
  commanderSpeedBonus: number;
  commanderAttackBonus: number;
  armyName: string;
  teamRoster?: TroopUnitType[];
  teamFormation?: TeamFormation;
  visual?: CommanderVisualConfig;
  pvpOpponent?: DuelPlayerInfo | null;
}

export interface ThreeSceneCallbacks {
  onSnapshot?: (snapshot: BattleSnapshot) => void;
  onCommanderKill?: () => void;
  onUnitKill?: () => void;
  onRelicCaptured?: (byPlayer: boolean) => void;
  onBattleEnd?: (victory: boolean, playerKills: number, commanderKills: number) => void;
  onZoomWheel?: (delta: number) => void;
  onPvpEmit?: (pkt: PvpSyncPacket) => void;
}

export class TacticalWarWorld {
  private container: HTMLDivElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private frameId: number = 0;
  private isDestroyed: boolean = false;
  private clock: THREE.Clock = new THREE.Clock();

  private grassInstances: THREE.InstancedMesh | null = null;
  private grassDummy = new THREE.Object3D();
  private grassData: { x: number; z: number; scale: number; phase: number }[] = [];
  private clouds: { group: THREE.Group; speed: number }[] = [];
  private campFlames: THREE.Mesh[] = [];
  private campBanners: THREE.Mesh[] = [];
  private motes: { mesh: THREE.Mesh; phase: number; baseY: number }[] = [];
  private brookMesh: THREE.Mesh | null = null;

  private unitsGroup = new THREE.Group();
  private projectilesGroup = new THREE.Group();
  private effectsGroup = new THREE.Group();

  // Player & Enemy Mounted Commanders
  private playerCommanderRig!: AnimatedRig;
  private playerSelectRing!: THREE.Mesh;
  private enemySelectRing!: THREE.Mesh;
  private clickTargetMarker!: THREE.Mesh;
  private playerCmdX = -13;
  private playerCmdY = 0;
  private playerCmdZ = 0;
  private playerCmdHp = 450;
  private playerCmdMaxHp = 450;
  private playerCmdSlashAnim = 0;
  private playerShieldTimer = 0;
  private playerClickTarget: { x: number; z: number } | null = null;
  private hoofDustTimer = 0;
  private horsePace: HorsePace = 'standard';
  private horseJumpLevel: HorseJumpLevel = 'normal';
  private horseAutoGallop = false;
  private horseJumpTimer = 0;
  private horseJumpDuration = 0.58;
  private horseJumpHeight = 1.65;
  private horseJumpDamaged = false;
  private horseRearTimer = 0;

  private enemyCommanderRig!: AnimatedRig;
  private enemyCmdX = 13;
  private enemyCmdZ = 0;
  private enemyCmdTargetX = 13;
  private enemyCmdTargetZ = 0;
  private enemyCmdTargetFacing = -Math.PI / 2;
  private enemyCmdIsMovingRemote = false;
  private enemyCmdHp = 500;
  private enemyCmdMaxHp = 500;
  private enemyCmdAttackCd = 0;
  private enemyCmdSlashAnim = 0;
  private enemyCmdDeathTimer = 0;
  private enemyEquipVisual: CommanderVisualConfig | null = null;

  // Battle simulation state
  private isBattleActive = false;
  private battleFinished = false;
  private victoryPoseActive = false;
  private isPvpLive = false;
  private pvpEmitTimer = 0;
  private mode: DifficultyMode = 'normal';
  private challengeLevel = 0;
  private challengeSpecial: ChallengeSpecialType = 'none';
  private challengeTimeLeft: number | null = null;
  private challengeEnemyMult = 1.0;
  private swordDamage = 3;
  private armorDefense = 4;
  private cmdSpeedBonus = 20;
  private cmdAtkBonus = 15;
  private teamRoster: TroopUnitType[] = ['pikeman', 'pikeman', 'mace', 'swordsman', 'swordsman'];
  private teamFormation: TeamFormation = 'vanguard';

  private units: SoldierUnit[] = [];
  private obstacles: { x: number; z: number; r: number }[] = [];
  private projectiles: ArrowProjectile[] = [];
  private shockwaves: ShockwaveEffect[] = [];
  private slashArcs: SlashArcEffect[] = [];
  private vfxParticles: VfxParticle[] = [];
  private enemyCmdSkillCd = 5.5;
  private previewResetTimer = 0;

  private playerReserves = 24;
  private enemyReserves = 30;
  private enemyWave = 1;
  private enemyTotalWaves = 3;
  private waveCooldownTimer = 0;
  private enemyWaveGuard70 = false;
  private enemyWaveGuard40 = false;
  private enemySpawnTimer = 1.5;
  private playerAutoSpawnTimer = 2.0;
  private enemyHoofDustTimer = 0;
  private playerKills = 0;
  private commanderKills = 0;
  private comboCount = 0;
  private comboTimer = 0;
  private moraleEnergy = 100;
  private rageEnergy = 0;
  private overdriveTimer = 0;
  private warHornTimer = 0;
  private stance: FormationStance = 'charge';
  private dashTimer = 0;
  private dashDir = { x: 1, z: 0 };
  private playerFacingAngle = Math.PI / 2;
  private snapshotTimer = 0;

  // Weather & Relic Innovations
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private skyDomeMat: THREE.MeshBasicMaterial | null = null;
  private weather: BattleWeather = 'sunny';
  private rainSystem: THREE.Points | null = null;
  private relicGroup: THREE.Group | null = null;
  private relicPos: { x: number; z: number } | null = null;
  private relicSpawnTimer = 9;

  // Keyboard & Virtual D-Pad Input
  private keysPressed = new Set<string>();
  private joystickVec = { x: 0, z: 0 };

  // Camera
  private targetDistance = 24;
  private currentDistance = 24;
  private cameraAngleX = 0.6;
  private targetAngleX = 0.6;
  private cameraAngleY = 0;
  private targetAngleY = 0;
  private shakeIntensity = 0;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private prevMouseX = 0;
  private autoOrbit = true;
  private currentLang: Language = 'uz';
  private playerEquipVisual: CommanderVisualConfig = {
    armorId: 'armor_leather',
    armorColor: '#78350f',
    swordColor: '#a16207',
    commanderId: 'hero_temur',
  };
  private callbacks: ThreeSceneCallbacks;

  constructor(container: HTMLDivElement, callbacks: ThreeSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9bcbe8);
    this.scene.fog = new THREE.FogExp2(0xabd1e4, 0.0085);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 240);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Rich Daylight Sun + Cool Sky/Meadow Fill + Crisp Rim Backlight
    this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x2c4e24, 1.45);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4d6, 3.15);
    this.sunLight.position.set(20, 34, 16);
    if (!isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.width = 2048;
      this.sunLight.shadow.mapSize.height = 2048;
      this.sunLight.shadow.camera.near = 2;
      this.sunLight.shadow.camera.far = 100;
      const d = 28;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.00035;
      this.sunLight.shadow.normalBias = 0.018;
    }
    this.scene.add(this.sunLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.05);
    rimLight.position.set(-18, 16, -18);
    this.scene.add(rimLight);

    this.buildMeadowEnvironment();
    this.scene.add(this.unitsGroup);
    this.scene.add(this.projectilesGroup);
    this.scene.add(this.effectsGroup);

    this.setupInitialPreviewSkirmish();
    this.bindEvents();
    this.startLoop();
  }

  private buildMeadowEnvironment() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const meadowTex = createMeadowTexture(maxAniso);
    const rockTex = createRockTexture(maxAniso);

    // 1. Atmospheric Sky Dome
    const skyTex = createSkyDomeTexture();
    this.skyDomeMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(125, 24, 16), this.skyDomeMat);
    this.scene.add(skyDome);

    // 2. Distant Snow-Capped Mountains Ring
    const mountains = buildDistantMountains();
    this.scene.add(mountains);

    // 3. Drifting Clouds Overhead
    const cloudCoords: [number, number, number, number, number][] = [
      [-28, 22, -28, 2.1, 0.45],
      [8, 25, -34, 2.5, 0.35],
      [34, 21, -24, 1.9, 0.5],
      [-12, 23, 28, 2.2, 0.4],
    ];
    cloudCoords.forEach(([cx, cy, cz, sc, spd]) => {
      const c = buildCloudCluster(sc);
      c.position.set(cx, cy, cz);
      this.scene.add(c);
      this.clouds.push({ group: c, speed: spd });
    });

    // 4. Rolling Meadow Ground Plane
    const groundGeo = new THREE.PlaneGeometry(110, 80, 56, 38);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const distEdge = Math.max(0, Math.abs(x) - 18.5) + Math.max(0, Math.abs(y) - 10.5);
      const hill = distEdge > 0 ? Math.sin(x * 0.2) * Math.cos(y * 0.22) * 1.45 + distEdge * 0.24 : 0;
      posAttr.setZ(i, hill);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map: meadowTex,
      roughness: 0.9,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = !isSoftwareGl;
    this.scene.add(ground);

    // 5. Sparkling Meadow Brook along North Flank + Wooden Crossing Footbridge
    const brookGeo = new THREE.PlaneGeometry(66, 2.8, 24, 2);
    const brookMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.86,
    });
    this.brookMesh = new THREE.Mesh(brookGeo, brookMat);
    this.brookMesh.rotation.x = -Math.PI / 2;
    this.brookMesh.position.set(0, 0.04, -14.8);
    this.scene.add(this.brookMesh);

    const bridgeWood = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.86 });
    for (let p = -3; p <= 3; p++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 0.42), bridgeWood);
      plank.position.set(0, 0.16, -14.8 + p * 0.48);
      plank.castShadow = !isSoftwareGl;
      this.scene.add(plank);
    }

    // 6. Lush Multi-Blade 3D Meadow Grass Tufts & Sculpted Wildflower Clusters
    const grassCount = isSoftwareGl ? 420 : 1650;
    const bladeGeo = createGrassTuftGeometry();
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    this.grassInstances = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
    const tint = new THREE.Color();
    const grassPalette = [0x9be15d, 0xa8e063, 0xc3ef78, 0x86c949, 0xd9f99d];
    let placedGrass = 0;
    let attempts = 0;
    while (placedGrass < grassCount && attempts < grassCount * 4) {
      attempts++;
      const gx = (Math.random() - 0.5) * 44;
      const gz = (Math.random() - 0.5) * 25;
      // Keep central battle track natural while feathering grass right along its borders
      if (Math.abs(gz) < 1.15 && Math.random() > 0.08) continue;
      if (Math.abs(gz + 14.8) < 1.2) continue;

      const scale = 0.78 + Math.random() * 0.95;
      const yaw = Math.random() * Math.PI * 2;
      this.grassData.push({ x: gx, z: gz, scale, phase: yaw });
      this.grassDummy.position.set(gx, 0, gz);
      this.grassDummy.rotation.set(0, yaw, 0);
      this.grassDummy.scale.set(scale, scale * (0.9 + Math.random() * 0.35), scale);
      this.grassDummy.updateMatrix();
      this.grassInstances.setMatrixAt(placedGrass, this.grassDummy.matrix);
      tint.setHex(grassPalette[placedGrass % grassPalette.length]);
      this.grassInstances.setColorAt(placedGrass, tint);
      placedGrass++;
    }
    this.grassInstances.count = placedGrass;
    if (this.grassInstances.instanceColor) this.grassInstances.instanceColor.needsUpdate = true;
    this.grassInstances.computeBoundingSphere();
    this.scene.add(this.grassInstances);

    // Sculpted 3D Wildflower Blossom Clusters
    const flowerCount = isSoftwareGl ? 90 : 280;
    const flowerGeo = createWildflowerGeometry();
    const flowerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.58,
      side: THREE.DoubleSide,
    });
    const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
    const flowerColors = [0xfacc15, 0xfb7185, 0xfef08a, 0xe0f2fe, 0xf97316, 0xc084fc];
    const dummy = new THREE.Object3D();
    let placedFlowers = 0;
    for (let i = 0; i < flowerCount * 2 && placedFlowers < flowerCount; i++) {
      const fx = (Math.random() - 0.5) * 42;
      const fz = (Math.random() - 0.5) * 23;
      if (Math.abs(fz) < 1.55) continue;
      dummy.position.set(fx, 0, fz);
      dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      dummy.scale.setScalar(0.8 + Math.random() * 0.75);
      dummy.updateMatrix();
      flowers.setMatrixAt(placedFlowers, dummy.matrix);
      tint.setHex(flowerColors[placedFlowers % flowerColors.length]);
      flowers.setColorAt(placedFlowers, tint);
      placedFlowers++;
    }
    flowers.count = placedFlowers;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    flowers.computeBoundingSphere();
    this.scene.add(flowers);

    // 7. Drifting Atmospheric Sunlight Motes
    const moteCount = isSoftwareGl ? 14 : 36;
    const moteMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.65 });
    const moteGeo = new THREE.SphereGeometry(0.055, 5, 5);
    for (let i = 0; i < moteCount; i++) {
      const m = new THREE.Mesh(moteGeo, moteMat);
      const baseY = 0.8 + Math.random() * 3.8;
      m.position.set((Math.random() - 0.5) * 34, baseY, (Math.random() - 0.5) * 18);
      this.scene.add(m);
      this.motes.push({ mesh: m, phase: Math.random() * Math.PI * 2, baseY });
    }

    // 8. Meadow Trees bordering the battlefield
    const treeCoords: [number, number, boolean, number][] = [
      [-20, -10.5, false, 1.15],
      [-15, -12.2, true, 1.3],
      [-9, -11.8, false, 1.0],
      [-2, -12.3, true, 1.25],
      [6, -12.0, false, 1.1],
      [13, -12.2, true, 1.35],
      [20, -10.2, false, 1.2],
      [-21, 9.5, true, 1.2],
      [-14, 12.2, false, 1.05],
      [-5, 12.5, true, 1.15],
      [4, 12.0, false, 1.1],
      [12, 12.4, true, 1.3],
      [20, 10.5, false, 1.15],
      [-22.5, -2.5, true, 1.25],
      [-22.0, 3.5, false, 1.1],
      [22.5, -3.0, false, 1.2],
      [22.0, 4.0, true, 1.25],
    ];
    treeCoords.forEach(([tx, tz, isPine, sc]) => {
      const tree = buildMeadowTree(isPine, sc);
      tree.position.set(tx, 0, tz);
      this.scene.add(tree);
    });

    // Natural Meadow Boulders + Tactical Midfield Outcrops (registered as real physical obstacles)
    this.obstacles = [];
    const rockMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.9, metalness: 0.05 });
    const boulderCoords: [number, number, number][] = [
      [-18, -7, 0.65],
      [-11, 9.5, 0.55],
      [-4.8, -5.6, 0.72],
      [4.8, 5.6, 0.72],
      [0, -9.8, 0.7],
      [10, 9.2, 0.6],
      [18.5, 6.8, 0.75],
    ];
    boulderCoords.forEach(([bx, bz, bs]) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(bs, 0), rockMat);
      rock.position.set(bx, bs * 0.4, bz);
      rock.rotation.set(Math.random(), Math.random(), 0);
      rock.castShadow = !isSoftwareGl;
      rock.receiveShadow = !isSoftwareGl;
      this.scene.add(rock);
      this.obstacles.push({ x: bx, z: bz, r: bs * 1.18 });
    });

    // Riverbank Stones along brook
    for (let sx = -24; sx <= 24; sx += 4.2) {
      if (Math.abs(sx) < 2.2) continue;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (Math.abs(sx) % 3) * 0.08, 0), rockMat);
      stone.position.set(sx, 0.1, -13.3 + Math.sin(sx) * 0.25);
      stone.castShadow = !isSoftwareGl;
      this.scene.add(stone);
    }

    // Battlefield Wooden Perimeter Banner Posts Framing Arena Flanks
    const postWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
    const postGoldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.85 });
    for (const px of [-14, -7, 0, 7, 14]) {
      for (const pz of [-10.5, 10.5]) {
        const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.35, 6), postWoodMat);
        stake.position.set(px, 0.67, pz);
        stake.castShadow = !isSoftwareGl;
        this.scene.add(stake);
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), postGoldMat);
        cap.position.set(px, 1.4, pz);
        this.scene.add(cap);
      }
    }

    // Tactical Wooden Cheval-de-Frise Barricades Framing Camp Flanks (keeps center open)
    for (const side of [-1, 1]) {
      for (const bz of [-7.4, -4.8, 4.8, 7.4]) {
        const bar = new THREE.Group();
        bar.position.set(side * 15.8, 0, bz);
        bar.rotation.y = side * 0.18;
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.55, 6), postWoodMat);
        beam.rotation.x = Math.PI / 2;
        beam.position.y = 0.42;
        beam.castShadow = !isSoftwareGl;
        bar.add(beam);
        for (const sz of [-0.45, 0, 0.45]) {
          const spikeA = new THREE.Mesh(new THREE.ConeGeometry(0.055, 1.15, 5), postWoodMat);
          spikeA.position.set(0, 0.48, sz);
          spikeA.rotation.z = side * 0.62;
          bar.add(spikeA);
          const spikeB = new THREE.Mesh(new THREE.ConeGeometry(0.055, 1.05, 5), postWoodMat);
          spikeB.position.set(0, 0.45, sz);
          spikeB.rotation.z = -side * 0.55;
          bar.add(spikeB);
        }
        this.scene.add(bar);
        this.obstacles.push({ x: side * 15.8, z: bz, r: 0.95 });
      }
    }

    // Camp Supply Props + Flickering Braziers
    this.buildMeadowCamp(-17.5, 0, 0x0284c7);
    this.buildMeadowCamp(17.5, 0, 0xdc2626);
    this.obstacles.push({ x: -17.5, z: 0, r: 1.55 });
    this.obstacles.push({ x: 17.5, z: 0, r: 1.55 });

    // Commander Ground Selection Halos & Click Target Ring
    this.playerSelectRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.18, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    this.playerSelectRing.rotation.x = -Math.PI / 2;
    this.playerSelectRing.position.y = 0.05;
    this.scene.add(this.playerSelectRing);

    this.enemySelectRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.18, 32),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    this.enemySelectRing.rotation.x = -Math.PI / 2;
    this.enemySelectRing.position.y = 0.05;
    this.scene.add(this.enemySelectRing);

    this.clickTargetMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.55, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    this.clickTargetMarker.rotation.x = -Math.PI / 2;
    this.clickTargetMarker.position.y = 0.06;
    this.clickTargetMarker.visible = false;
    this.scene.add(this.clickTargetMarker);

    // 9. Dynamic Battlefield Weather Rain Particle System
    const rainCount = isSoftwareGl ? 75 : 280;
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 46;
      rainPositions[i * 3 + 1] = Math.random() * 16;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xbfe6ff,
      size: 0.16,
      transparent: true,
      opacity: 0.72,
    });
    this.rainSystem = new THREE.Points(rainGeo, rainMat);
    this.rainSystem.visible = false;
    this.scene.add(this.rainSystem);

    // 10. Battlefield Golden Supply Relic Chest + Beacon Light
    const relicGrp = new THREE.Group();
    const chestGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.88 });
    const chestWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const chestBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.52), chestWood);
    chestBase.position.y = 0.65;
    relicGrp.add(chestBase);
    const chestLid = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.76, 10, 1, false, 0, Math.PI), chestGold);
    chestLid.rotation.z = Math.PI / 2;
    chestLid.position.y = 0.88;
    relicGrp.add(chestLid);
    const gemMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    gemMesh.position.y = 1.25;
    relicGrp.add(gemMesh);
    const beamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.52, 8.0, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beamMesh.position.y = 4.0;
    relicGrp.add(beamMesh);
    relicGrp.visible = false;
    this.relicGroup = relicGrp;
    this.scene.add(relicGrp);
  }

  private buildMeadowCamp(x: number, z: number, colorHex: number) {
    const inward = x < 0 ? 1 : -1;
    const { group, banners, flames } = buildWarCampPavilion(colorHex, inward, isSoftwareGl);
    group.position.set(x, 0, z);
    this.campBanners.push(...banners);
    this.campFlames.push(...flames);
    this.scene.add(group);
  }

  private clearBattleEntities() {
    while (this.unitsGroup.children.length > 0) {
      this.unitsGroup.remove(this.unitsGroup.children[0]);
    }
    while (this.projectilesGroup.children.length > 0) {
      this.projectilesGroup.remove(this.projectilesGroup.children[0]);
    }
    while (this.effectsGroup.children.length > 0) {
      this.effectsGroup.remove(this.effectsGroup.children[0]);
    }
    for (const vp of this.vfxParticles) {
      vp.mat.dispose();
    }
    this.units = [];
    this.projectiles = [];
    this.shockwaves = [];
    this.slashArcs = [];
    this.vfxParticles = [];
    this.warHornTimer = 0;
    this.overdriveTimer = 0;
    this.playerShieldTimer = 0;
    this.dashTimer = 0;
    this.horseJumpTimer = 0;
    this.horseRearTimer = 0;
    this.playerCmdY = 0;
    this.comboTimer = 0;
    this.comboCount = 0;
    this.playerClickTarget = null;
    this.clickTargetMarker.visible = false;
  }

  private createPlayerCommanderRig(scale: number): AnimatedRig {
    return buildMountedCommander(0x0284c7, {
      scale,
      horseColor: 0x6b3a1a,
      hasBanner: true,
      isCommander: true,
      useWarlordSkin: true,
      armorId: this.playerEquipVisual.armorId,
      armorColor: this.playerEquipVisual.armorColor,
      swordColor: this.playerEquipVisual.swordColor,
      commanderId: this.playerEquipVisual.commanderId,
    });
  }

  public setPlayerEquipment(visual: CommanderVisualConfig) {
    this.playerEquipVisual = { ...visual };
    if (!this.playerCommanderRig) return;
    const prevX = this.playerCommanderRig.group.position.x;
    const prevY = this.playerCommanderRig.group.position.y;
    const prevZ = this.playerCommanderRig.group.position.z;
    const prevRotY = this.playerCommanderRig.group.rotation.y;
    const scale = this.isBattleActive ? 1.25 : 1.22;

    this.unitsGroup.remove(this.playerCommanderRig.group);
    this.playerCommanderRig = this.createPlayerCommanderRig(scale);
    this.playerCommanderRig.group.position.set(prevX, prevY, prevZ);
    this.playerCommanderRig.group.rotation.y = prevRotY;
    this.unitsGroup.add(this.playerCommanderRig.group);
  }

  private setupInitialPreviewSkirmish() {
    this.clearBattleEntities();
    this.isBattleActive = false;
    this.battleFinished = false;
    this.victoryPoseActive = false;
    this.isPvpLive = false;
    this.enemyCmdDeathTimer = 0;
    this.previewResetTimer = 0;
    this.rageEnergy = 0;
    this.overdriveTimer = 0;
    this.relicPos = null;
    this.relicSpawnTimer = 9;
    if (this.relicGroup) this.relicGroup.visible = false;

    this.playerCommanderRig = this.createPlayerCommanderRig(1.22);
    this.playerCmdX = -7.8;
    this.playerCmdZ = 0;
    this.playerCmdMaxHp = 900;
    this.playerCmdHp = 900;
    this.playerCommanderRig.group.position.set(this.playerCmdX, 0, this.playerCmdZ);
    this.playerCommanderRig.group.rotation.y = Math.PI / 2;
    this.unitsGroup.add(this.playerCommanderRig.group);

    this.enemyCommanderRig = buildMountedCommander(0xdc2626, { scale: 1.22, horseColor: 0x221712, hasBanner: true, isCommander: true });
    this.enemyCmdX = 7.8;
    this.enemyCmdZ = 0;
    this.enemyCmdMaxHp = 900;
    this.enemyCmdHp = 900;
    this.enemyCommanderRig.group.position.set(this.enemyCmdX, 0, this.enemyCmdZ);
    this.enemyCommanderRig.group.rotation.y = -Math.PI / 2;
    this.unitsGroup.add(this.enemyCommanderRig.group);

    [-3.0, -1.0, 1.0, 3.0].forEach((zPos) => {
      this.spawnSoldier('player', 'pikeman', -9.2, zPos);
      this.spawnSoldier('enemy', 'pikeman', 9.2, zPos);
    });

    [-2.4, 2.4].forEach((zPos) => {
      this.spawnSoldier('player', 'archer', -12.2, zPos);
      this.spawnSoldier('enemy', 'archer', 12.2, zPos);
    });

    this.spawnSoldier('player', 'cavalry', -10.5, -4.4);
    this.spawnSoldier('enemy', 'cavalry', 10.5, 4.4);
  }

  public startMeadowBattle(config: MeadowBattleConfig) {
    if (config.visual) {
      this.playerEquipVisual = { ...config.visual };
    }
    this.clearBattleEntities();
    this.mode = config.mode;
    this.challengeLevel = config.mode === 'challenge' && config.challengeLevel ? config.challengeLevel : 0;
    const chalDef = this.challengeLevel > 0 ? getChallengeLevelDef(this.challengeLevel) : null;
    this.challengeSpecial = chalDef ? chalDef.specialCondition : 'none';
    this.challengeTimeLeft = chalDef && chalDef.timeLimitSec > 0 ? chalDef.timeLimitSec : null;
    this.challengeEnemyMult = chalDef ? chalDef.enemyMult : 1.0;

    this.swordDamage = config.playerSwordDamage;
    this.armorDefense = config.playerArmorDefense;
    this.cmdSpeedBonus = config.commanderSpeedBonus;
    this.cmdAtkBonus = config.commanderAttackBonus;
    this.teamRoster =
      config.teamRoster && config.teamRoster.length > 0
        ? config.teamRoster
        : ['pikeman', 'pikeman', 'mace', 'swordsman', 'swordsman'];
    this.teamFormation = config.teamFormation || 'vanguard';
    this.isPvpLive = Boolean(config.pvpOpponent);

    this.isBattleActive = true;
    this.battleFinished = false;
    this.victoryPoseActive = false;
    this.enemyCmdDeathTimer = 0;
    this.playerShieldTimer = 0;
    this.autoOrbit = false;
    this.targetAngleY = 0;

    this.playerCmdMaxHp = 820 + this.armorDefense * 14;
    this.playerCmdHp = this.playerCmdMaxHp;
    this.playerCmdX = -10.5;
    this.playerCmdZ = 0;

    const enemyMult =
      config.mode === 'challenge' && chalDef
        ? chalDef.enemyMult
        : config.mode === 'easy'
        ? 0.92
        : config.mode === 'normal'
        ? 1.28
        : config.mode === 'hard'
        ? 1.72
        : config.mode === 'impossible'
        ? 2.25
        : 1.0;

    if (config.pvpOpponent) {
      this.enemyCmdMaxHp = 820 + config.pvpOpponent.armorDefense * 14;
      this.enemyEquipVisual = {
        armorId: config.pvpOpponent.armorId,
        armorColor: config.pvpOpponent.armorColor,
        swordColor: config.pvpOpponent.swordColor,
        commanderId: config.pvpOpponent.commanderId,
      };
    } else {
      const titanBonus = this.challengeSpecial === 'titan_siege' ? 1.9 : 1.0;
      const blitzFactor = this.challengeSpecial === 'time_blitz' ? 0.56 : 1.0;
      this.enemyCmdMaxHp = Math.round(1350 * enemyMult * titanBonus * blitzFactor);
      this.enemyEquipVisual = null;
    }

    this.enemyCmdHp = this.enemyCmdMaxHp;
    this.enemyCmdX = 11.2;
    this.enemyCmdZ = 0;
    this.enemyCmdTargetX = 11.2;
    this.enemyCmdTargetZ = 0;
    this.enemyCmdTargetFacing = -Math.PI / 2;

    this.enemyTotalWaves = this.isPvpLive
      ? 1
      : this.challengeSpecial === 'time_blitz'
      ? 2
      : config.mode === 'hard' ||
        config.mode === 'impossible' ||
        (config.mode === 'challenge' && (this.challengeLevel >= 15 || Boolean(chalDef?.isMilestone)))
      ? 4
      : 3;
    this.enemyWave = 1;
    this.waveCooldownTimer = 0;
    this.enemyWaveGuard70 = false;
    this.enemyWaveGuard40 = false;

    this.playerReserves = 24;
    this.enemyReserves =
      config.mode === 'challenge' && chalDef ? Math.max(24, chalDef.enemyReserves) : Math.round(28 * enemyMult);
    this.enemySpawnTimer = 1.6;
    this.playerAutoSpawnTimer = 2.0;
    this.enemyHoofDustTimer = 0;
    this.enemyCmdSkillCd = 6.0;
    this.playerKills = 0;
    this.commanderKills = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.dashTimer = 0;
    this.stance = 'charge';
    this.playerFacingAngle = Math.PI / 2;
    this.moraleEnergy = 95;
    this.rageEnergy = 0;
    this.overdriveTimer = 0;
    this.warHornTimer = 0;
    this.relicPos = null;
    this.relicSpawnTimer = 8;
    if (this.relicGroup) this.relicGroup.visible = false;

    this.playerCommanderRig = this.createPlayerCommanderRig(1.25);
    this.playerCommanderRig.group.position.set(this.playerCmdX, 0, this.playerCmdZ);
    this.playerCommanderRig.group.rotation.y = Math.PI / 2;
    this.unitsGroup.add(this.playerCommanderRig.group);

    this.enemyCommanderRig = buildMountedCommander(0xdc2626, {
      scale: this.challengeSpecial === 'titan_siege' ? 1.56 : 1.25,
      horseColor: 0x261812,
      hasBanner: true,
      isCommander: true,
      useWarlordSkin: Boolean(this.enemyEquipVisual),
      armorId: this.enemyEquipVisual?.armorId,
      armorColor: this.enemyEquipVisual?.armorColor,
      swordColor: this.enemyEquipVisual?.swordColor,
      commanderId: this.enemyEquipVisual?.commanderId,
    });
    this.enemyCommanderRig.group.position.set(this.enemyCmdX, 0, this.enemyCmdZ);
    this.enemyCommanderRig.group.rotation.y = -Math.PI / 2;
    this.unitsGroup.add(this.enemyCommanderRig.group);

    // Spawn Player's Custom "Mening Jamoam" Roster + Vanguard Frontline
    this.spawnTeamFormation('player', this.teamRoster, this.teamFormation);
    if (!config.pvpOpponent) {
      [-2.2, 0, 2.2].forEach((zPos) => this.spawnSoldier('player', 'swordsman', -9.2, zPos, this.teamFormation));
    }

    // Spawn Full Opening Enemy Army Formation (Wave 1)
    if (config.pvpOpponent) {
      this.spawnTeamFormation('enemy', config.pvpOpponent.teamRoster, config.pvpOpponent.teamFormation);
    } else {
      [-3.2, -1.6, 0, 1.6, 3.2].forEach((zPos) => this.spawnSoldier('enemy', 'pikeman', 10.6, zPos));
      [-2.4, 0, 2.4].forEach((zPos) => this.spawnSoldier('enemy', 'mace', 12.6, zPos));
      this.spawnSoldier('enemy', 'archer', 14.5, -2.1);
      this.spawnSoldier('enemy', 'archer', 14.5, 2.1);
      if (
        config.mode === 'hard' ||
        config.mode === 'impossible' ||
        (config.mode === 'challenge' && (this.challengeLevel >= 5 || this.challengeSpecial === 'titan_siege'))
      ) {
        this.spawnSoldier('enemy', 'knight', 13.8, 1.3);
        this.spawnSoldier('enemy', 'knight', 13.8, -1.3);
        if (
          config.mode === 'impossible' ||
          this.challengeSpecial === 'titan_siege' ||
          (config.mode === 'challenge' && this.challengeLevel >= 25)
        ) {
          this.spawnSoldier('enemy', 'cavalry', 14.2, 0);
        }
      }
    }

    this.emitSnapshot();
  }

  private spawnTeamFormation(team: 'player' | 'enemy', roster: TroopUnitType[], formation: TeamFormation) {
    const dir = team === 'player' ? 1 : -1;
    const zSlots = [-3.4, -1.7, 0, 1.7, 3.4];
    roster.slice(0, 5).forEach((uType, idx) => {
      let baseX = team === 'player' ? -12.0 : 12.0;
      let baseZ = zSlots[idx];

      if (formation === 'wedge') {
        // Sharp V-tip pointing toward center
        baseX = team === 'player' ? -10.8 - Math.abs(idx - 2) * 1.25 : 10.8 + Math.abs(idx - 2) * 1.25;
      } else if (formation === 'phalanx') {
        // Twin tight horizontal shield ranks
        const frontRow = idx < 3;
        baseX = team === 'player' ? (frontRow ? -11.0 : -12.9) : frontRow ? 11.0 : 12.9;
        baseZ = frontRow ? (idx - 1) * 2.1 : (idx === 3 ? -1.1 : 1.1);
      } else if (formation === 'crescent') {
        // Sweeping outer wings pushed forward, center recessed
        const crescentOffsets = [-1.4, -0.5, 0.7, -0.5, -1.4];
        baseX = (team === 'player' ? -11.5 : 11.5) - dir * crescentOffsets[idx];
        baseZ = (idx - 2) * 2.1;
      } else if (formation === 'testudo') {
        // Compact heavy armor shell right behind commander
        const tx = idx < 2 ? -11.0 : -12.8;
        const tzMap = [-1.1, 1.1, -1.35, 0, 1.35];
        baseX = team === 'player' ? tx : -tx;
        baseZ = tzMap[idx];
      } else if (formation === 'echelon') {
        // Diagonal staggered wave sweeping one flank first
        baseX = (team === 'player' ? -10.4 : 10.4) - dir * idx * 0.95;
        baseZ = -3.4 + idx * 1.7;
      } else {
        // 'vanguard' balanced front
        baseX = team === 'player' ? -11.5 - (idx % 2) * 0.6 : 11.5 + (idx % 2) * 0.6;
      }
      this.spawnSoldier(team, uType, baseX, baseZ, formation);
    });
  }

  /**
   * Handles incoming mirrored real-time PvP actions from remote opponent over WebSocket.
   */
  public applyPvpPacket(pkt: PvpSyncPacket) {
    if (!this.isBattleActive || this.battleFinished || !this.isPvpLive) return;

    if (pkt.kind === 'cmd_state') {
      if (typeof pkt.x === 'number') this.enemyCmdTargetX = -pkt.x;
      if (typeof pkt.z === 'number') this.enemyCmdTargetZ = pkt.z;
      if (typeof pkt.facing === 'number') this.enemyCmdTargetFacing = -pkt.facing;
      if (typeof pkt.isMoving === 'boolean') this.enemyCmdIsMovingRemote = pkt.isMoving;
      if (typeof pkt.slashAnim === 'number' && pkt.slashAnim > 0) {
        this.enemyCmdSlashAnim = Math.max(this.enemyCmdSlashAnim, pkt.slashAnim);
      }
    } else if (pkt.kind === 'deploy' && pkt.unitType) {
      this.spawnSoldier('enemy', pkt.unitType, 15.5, (Math.random() - 0.5) * 4.5);
      this.spawnRingEffect(15.5, 0, 0xef4444, 3.0);
    } else if (pkt.kind === 'stance' && pkt.stance) {
      this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0xf87171, 3.4);
    } else if (pkt.kind === 'ability') {
      if (pkt.ability === 'slash') {
        this.enemyCmdSlashAnim = 0.42;
        this.spawnSlashArc(this.enemyCmdX, this.enemyCmdZ, this.enemyCommanderRig.group.rotation.y, 0xf87171);
        this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0xef4444, 3.6);
        this.applyEnemyCommanderCleave();
      } else if (pkt.ability === 'dash') {
        this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0xf97316, 4.0);
      } else if (pkt.ability === 'horn') {
        this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0xf59e0b, 5.8);
        this.spawnSparks(this.enemyCmdX, 1.3, this.enemyCmdZ, 0xf59e0b, 14);
      } else if (pkt.ability === 'bow') {
        const ang = this.enemyCommanderRig.group.rotation.y;
        for (const off of [-0.18, 0, 0.18]) {
          const tx = THREE.MathUtils.clamp(this.enemyCmdX + Math.sin(ang + off) * 11, -18, 18);
          const tz = THREE.MathUtils.clamp(this.enemyCmdZ + Math.cos(ang + off) * 11, -10, 10);
          this.spawnArrow(this.enemyCmdX, this.enemyCmdZ, tx, tz, 'player', 48, true);
        }
      } else if (pkt.ability === 'shield') {
        this.enemyCmdHp = Math.min(this.enemyCmdMaxHp, this.enemyCmdHp + 110);
        this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0x10b981, 4.8);
      } else if (pkt.ability === 'arrows') {
        for (let i = 0; i < 12; i++) {
          this.spawnArrow(
            15 - Math.random() * 2,
            (Math.random() - 0.5) * 6,
            this.playerCmdX + (Math.random() - 0.5) * 5,
            this.playerCmdZ + (Math.random() - 0.5) * 5,
            'player',
            38,
            true
          );
        }
      } else if (pkt.ability === 'storm') {
        this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0xf43f5e, 4.2);
        this.applyDamageToPlayerCommander(65);
        this.checkBattleOutcome();
      } else if (pkt.ability === 'overdrive') {
        this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0xf59e0b, 6.2);
        this.spawnSparks(this.enemyCmdX, 1.4, this.enemyCmdZ, 0xfde047, 20);
        this.enemyCmdHp = Math.min(this.enemyCmdMaxHp, this.enemyCmdHp + 120);
        if (Math.hypot(this.playerCmdX - this.enemyCmdX, this.playerCmdZ - this.enemyCmdZ) < 5.0) {
          this.applyDamageToPlayerCommander(85);
          this.checkBattleOutcome();
        }
      }
    }
  }

  private applyDamageToPlayerCommander(rawDamage: number) {
    let factor = 1.0;
    if (this.playerShieldTimer > 0) factor *= 0.55;
    if (this.overdriveTimer > 0) factor *= 0.7;
    if (this.stance === 'rally') {
      const hasCloseGuard = this.units.some(
        (u) => u.team === 'player' && !u.isDying && Math.hypot(u.x - this.playerCmdX, u.z - this.playerCmdZ) < 3.6
      );
      if (hasCloseGuard) factor *= 0.78;
    }
    const formDef = getTeamFormationMeta(this.teamFormation).defMult;
    const afterArmor = Math.max(4, rawDamage * factor - Math.floor(this.armorDefense * 0.3 * formDef));
    this.playerCmdHp = Math.max(0, this.playerCmdHp - afterArmor);
  }

  private applyEnemyCommanderCleave() {
    const cleaveRadius = 3.6;
    const dmg = 55;
    for (const u of this.units) {
      if (u.team === 'player' && !u.isDying) {
        const d = Math.hypot(u.x - this.enemyCmdX, u.z - this.enemyCmdZ);
        if (d <= cleaveRadius) {
          u.hp -= dmg;
          if (u.hp <= 0) this.startUnitDeath(u, false);
        }
      }
    }
    if (Math.hypot(this.playerCmdX - this.enemyCmdX, this.playerCmdZ - this.enemyCmdZ) <= cleaveRadius + 0.5) {
      this.applyDamageToPlayerCommander(dmg);
      this.shakeIntensity = Math.min(0.45, this.shakeIntensity + 0.18);
      this.checkBattleOutcome();
    }
  }

  public setPreviewMode() {
    this.setupInitialPreviewSkirmish();
  }

  private spawnSoldier(
    team: 'player' | 'enemy',
    unitType: TroopUnitType,
    x: number,
    z: number,
    formationOverride?: TeamFormation
  ) {
    const def = TROOP_UNITS.find((u) => u.id === unitType) || TROOP_UNITS[0];
    const factionColor = team === 'player' ? 0x0284c7 : 0xdc2626;
    const enemyScale =
      team === 'enemy' && !this.isPvpLive
        ? this.mode === 'challenge'
          ? Math.min(3.2, 0.92 + this.challengeEnemyMult * 0.56)
          : this.mode === 'easy'
          ? 0.9
          : this.mode === 'hard'
          ? 1.45
          : this.mode === 'impossible'
          ? 1.82
          : 1.18
        : 1.0;

    const formMeta = team === 'player' ? getTeamFormationMeta(formationOverride || this.teamFormation) : getTeamFormationMeta(formationOverride);
    const applyForm = team === 'player' || Boolean(formationOverride);
    const hpMult = applyForm ? formMeta.hpMult : 1.0;
    const atkMult = applyForm ? formMeta.atkMult : 1.0;
    const spdMult = applyForm ? formMeta.spdMult : 1.0;

    const bonusHp = team === 'player' ? this.armorDefense * 1.5 : 0;
    const bonusDmg = team === 'player' ? Math.floor(this.swordDamage * 0.45) : 0;

    const rig = buildUnitModel(factionColor, unitType, 1.0);
    rig.group.position.set(x, 0, z);
    rig.group.rotation.y = team === 'player' ? Math.PI / 2 : -Math.PI / 2;
    this.unitsGroup.add(rig.group);

    this.units.push({
      id: `${team}_${unitType}_${Math.random().toString(36).substring(2, 7)}`,
      team,
      unitType,
      x,
      z,
      hp: Math.round((def.hp + bonusHp) * enemyScale * hpMult),
      maxHp: Math.round((def.hp + bonusHp) * enemyScale * hpMult),
      damage: Math.round((def.damage + bonusDmg) * enemyScale * atkMult),
      speed: def.speed * spdMult,
      range: def.range,
      attackCd: Math.random() * 0.4,
      shieldTimer: 0,
      attackAnim: 0,
      recoilTimer: 0,
      recoilX: 0,
      recoilZ: 0,
      hitFlashTimer: 0,
      dustTimer: Math.random() * 0.25,
      isDying: false,
      deathTimer: 0,
      fallSide: Math.random() > 0.5 ? 1 : -1,
      rig,
    });
  }

  public deployPlayerSquad(unitType: TroopUnitType): boolean {
    if (!this.isBattleActive || this.battleFinished) return false;
    const def = TROOP_UNITS.find((u) => u.id === unitType) || TROOP_UNITS[0];
    if (this.moraleEnergy < def.moraleCost) return false;

    this.moraleEnergy -= def.moraleCost;
    for (let i = 0; i < def.squadSize; i++) {
      const offsetZ = (i - (def.squadSize - 1) / 2) * 1.6 + (Math.random() - 0.5) * 0.5;
      this.spawnSoldier('player', unitType, -15.5 + Math.random() * 1.2, offsetZ);
    }
    this.spawnRingEffect(-15.5, 0, 0x38bdf8, 3.2);
    sound.playMarch();
    if (this.isPvpLive) {
      this.callbacks.onPvpEmit?.({ kind: 'deploy', unitType });
    }
    this.emitSnapshot();
    return true;
  }

  private spawnSlashArc(x: number, z: number, facing: number, colorHex: number) {
    const { mesh, mat } = buildSlashArcMesh(colorHex);
    mesh.position.set(x, 1.25, z);
    mesh.rotation.z = -facing + Math.PI / 2;
    this.effectsGroup.add(mesh);
    this.slashArcs.push({
      mesh,
      mat,
      age: 0,
      maxAge: 0.28,
      startAngle: mesh.rotation.z,
      spinDir: 1,
    });
  }

  public setHorseSettings(pace: HorsePace, jump: HorseJumpLevel, autoGallop: boolean) {
    this.horsePace = pace;
    this.horseJumpLevel = jump;
    this.horseAutoGallop = autoGallop;
  }

  public triggerCommanderSlash(withHorseRear = true) {
    if (!this.isBattleActive || this.battleFinished) return;
    this.playerCmdSlashAnim = 0.42;
    if (withHorseRear && this.horseJumpTimer <= 0) {
      this.horseRearTimer = 0.44;
      sound.playHorseNeigh();
    }
    if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'slash' });

    const cleaveRadius = this.overdriveTimer > 0 ? 4.6 : 3.6;
    const dmg = Math.round(
      (48 + this.swordDamage * 3.5) *
        (1 + this.cmdAtkBonus / 100) *
        (this.warHornTimer > 0 ? 1.4 : 1.0) *
        (this.overdriveTimer > 0 ? 1.45 : 1.0)
    );
    this.spawnSlashArc(
      this.playerCmdX,
      this.playerCmdZ,
      this.playerFacingAngle,
      this.overdriveTimer > 0 ? 0x38bdf8 : 0xfde047
    );
    this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, this.overdriveTimer > 0 ? 0xf59e0b : 0xfacc15, cleaveRadius);
    this.spawnSparks(this.playerCmdX, 1.1, this.playerCmdZ, 0xfde047, 18);

    let landedHit = false;
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (u.team !== 'enemy' || u.isDying) continue;
      const dx = u.x - this.playerCmdX;
      const dz = u.z - this.playerCmdZ;
      const dist = Math.hypot(dx, dz);
      if (dist <= cleaveRadius) {
        landedHit = true;
        u.hp -= dmg;
        u.recoilTimer = 0.18;
        u.hitFlashTimer = 0.12;
        if (dist > 0.05) {
          u.recoilX = (dx / dist) * 5.2;
          u.recoilZ = (dz / dist) * 5.2;
        }
        this.spawnSparks(u.x, 0.95, u.z, 0xfde047, 7);
        this.spawnDustCloud(u.x, u.z, 2, 0.85);
        if (u.hp <= 0) {
          this.startUnitDeath(u, true);
        }
      }
    }
    if (landedHit && this.overdriveTimer <= 0) {
      this.rageEnergy = Math.min(100, this.rageEnergy + 9);
    }

    const distBoss = Math.hypot(this.enemyCmdX - this.playerCmdX, this.enemyCmdZ - this.playerCmdZ);
    if (distBoss <= cleaveRadius + 0.6 && this.enemyCmdHp > 0) {
      landedHit = true;
      const bossHit = Math.round(dmg * (this.isPvpLive ? 1.0 : 0.65));
      this.enemyCmdHp = Math.max(0, this.enemyCmdHp - bossHit);
      this.spawnSparks(this.enemyCmdX, 1.3, this.enemyCmdZ, 0xfacc15, 10);
      this.spawnDustCloud(this.enemyCmdX, this.enemyCmdZ, 3, 1.0);
      this.shakeIntensity = Math.min(0.45, this.shakeIntensity + 0.2);
      this.checkBattleOutcome();
    }

    sound.playSwordClash({
      pan: THREE.MathUtils.clamp(this.playerCmdX / 16, -0.78, 0.78),
      intensity: landedHit ? 1.22 : 0.82,
      isCritical: landedHit || this.overdriveTimer > 0,
      weaponMaterial: this.overdriveTimer > 0 ? 'mythic' : this.swordDamage >= 35 ? 'heavy' : 'steel',
    });

    this.emitSnapshot();
  }

  public triggerStormStrike() {
    if (!this.isBattleActive || this.battleFinished || this.challengeSpecial === 'pure_steel') return;
    sound.playCannon();
    if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'storm' });

    const enemies = this.units.filter((u) => u.team === 'enemy' && !u.isDying);
    const targets: [number, number][] = enemies.length > 0
      ? enemies.slice(0, 3).map((e) => [e.x, e.z])
      : [[this.enemyCmdX, this.enemyCmdZ]];

    const dmg = 95 + this.swordDamage * 4;
    targets.forEach(([tx, tz]) => {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.55, 16, 6),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 })
      );
      bolt.position.set(tx, 8, tz);
      this.effectsGroup.add(bolt);
      setTimeout(() => {
        if (!this.isDestroyed) this.effectsGroup.remove(bolt);
      }, 380);

      this.spawnRingEffect(tx, tz, 0x38bdf8, 4.2);
      this.spawnSparks(tx, 1.0, tz, 0x7dd3fc, 22);
      this.spawnDustCloud(tx, tz, 4, 1.25);

      for (let i = 0; i < this.units.length; i++) {
        const u = this.units[i];
        if (u.team === 'enemy' && !u.isDying && Math.hypot(u.x - tx, u.z - tz) < 3.4) {
          u.hp -= dmg;
          u.recoilTimer = 0.2;
          u.hitFlashTimer = 0.14;
          if (u.hp <= 0) this.startUnitDeath(u, false);
        }
      }
      if (Math.hypot(this.enemyCmdX - tx, this.enemyCmdZ - tz) < 3.5) {
        this.enemyCmdHp = Math.max(0, this.enemyCmdHp - Math.round(dmg * (this.isPvpLive ? 0.75 : 0.52)));
      }
    });

    this.shakeIntensity = Math.min(0.55, this.shakeIntensity + 0.32);
    this.checkBattleOutcome();
    this.emitSnapshot();
  }

  public triggerIronShield() {
    if (!this.isBattleActive || this.battleFinished || this.challengeSpecial === 'pure_steel') return;
    sound.playConquest();
    if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'shield' });
    const heal = 130 + this.armorDefense * 3;
    this.playerCmdHp = Math.min(this.playerCmdMaxHp, this.playerCmdHp + heal);
    this.playerShieldTimer = 7.0;
    this.units.forEach((u) => {
      if (u.team === 'player' && !u.isDying) {
        u.hp = Math.min(u.maxHp, u.hp + 60);
        u.shieldTimer = 7.0;
      }
    });
    this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0x10b981, 5.0);
    this.emitSnapshot();
  }

  public triggerArrowVolley() {
    if (!this.isBattleActive || this.battleFinished || this.challengeSpecial === 'pure_steel') return;
    sound.playMarch();
    if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'arrows' });
    const enemies = this.units.filter((u) => u.team === 'enemy' && !u.isDying);
    const centerX = enemies.length > 0 ? enemies[0].x : this.enemyCmdX;
    const centerZ = enemies.length > 0 ? enemies[0].z : this.enemyCmdZ;

    for (let i = 0; i < 16; i++) {
      this.spawnArrow(
        -15 + Math.random() * 2,
        (Math.random() - 0.5) * 6,
        centerX + (Math.random() - 0.5) * 5.5,
        centerZ + (Math.random() - 0.5) * 5.5,
        'enemy',
        42 + this.swordDamage,
        true
      );
    }
  }

  public triggerWarHorn() {
    if (!this.isBattleActive || this.battleFinished) return;
    sound.playWarHorn();
    if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'horn' });
    this.warHornTimer = 6.5;
    this.moraleEnergy = Math.min(100, this.moraleEnergy + 30);
    this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0xf59e0b, 6.0);
    this.emitSnapshot();
  }

  public triggerDash() {
    if (!this.isBattleActive || this.battleFinished) return;
    sound.playMarch();
    sound.playSwordClash({
      pan: THREE.MathUtils.clamp(this.playerCmdX / 16, -0.78, 0.78),
      intensity: 0.98,
      isCritical: true,
      weaponMaterial: this.overdriveTimer > 0 ? 'mythic' : 'steel',
    });
    if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'dash' });

    let dx = Math.sin(this.playerFacingAngle);
    let dz = Math.cos(this.playerFacingAngle);
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;

    this.dashDir = { x: dx, z: dz };
    this.dashTimer = 0.28;
    this.playerCmdSlashAnim = 0.36;
    this.spawnSlashArc(this.playerCmdX + dx, this.playerCmdZ + dz, this.playerFacingAngle, 0x38bdf8);
    this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0x38bdf8, 4.0);
    this.spawnSparks(this.playerCmdX, 0.8, this.playerCmdZ, 0xfacc15, 16);
    this.spawnDustCloud(this.playerCmdX, this.playerCmdZ, 5, 1.15);

    const dmg = Math.round(52 + this.swordDamage * 4 + this.cmdAtkBonus * 0.6);
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (u.team !== 'enemy' || u.isDying) continue;
      const dist = Math.hypot(u.x - (this.playerCmdX + dx * 2.2), u.z - (this.playerCmdZ + dz * 2.2));
      if (dist <= 3.8) {
        u.hp -= dmg;
        u.recoilTimer = 0.24;
        u.hitFlashTimer = 0.12;
        u.recoilX = dx * 6.5;
        u.recoilZ = dz * 6.5;
        this.spawnSparks(u.x, 0.9, u.z, 0xfde047, 6);
        if (u.hp <= 0) this.startUnitDeath(u, true);
      }
    }
    if (Math.hypot(this.enemyCmdX - (this.playerCmdX + dx * 2.2), this.enemyCmdZ - (this.playerCmdZ + dz * 2.2)) <= 3.8) {
      this.enemyCmdHp = Math.max(0, this.enemyCmdHp - Math.round(dmg * (this.isPvpLive ? 0.85 : 0.58)));
      this.spawnSparks(this.enemyCmdX, 1.2, this.enemyCmdZ, 0xfacc15, 10);
      this.shakeIntensity = Math.min(0.45, this.shakeIntensity + 0.2);
      this.checkBattleOutcome();
    }
    this.emitSnapshot();
  }

  public triggerHorseJump() {
    if (!this.isBattleActive || this.battleFinished) return;
    sound.playHorseJump();
    if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'dash' });

    let dx = Math.sin(this.playerFacingAngle);
    let dz = Math.cos(this.playerFacingAngle);
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;

    this.dashDir = { x: dx, z: dz };
    this.dashTimer = 0.24;
    this.horseRearTimer = 0;
    this.horseJumpDuration = 0.56;
    this.horseJumpTimer = this.horseJumpDuration;
    this.horseJumpHeight = this.horseJumpLevel === 'high' ? 2.45 : 1.6;
    this.horseJumpDamaged = false;
    this.playerCmdSlashAnim = 0.4;

    this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0x38bdf8, 3.4);
    this.spawnDustCloud(this.playerCmdX, this.playerCmdZ, 5, 1.15);
    this.emitSnapshot();
  }

  public triggerHorseGallopCharge() {
    if (!this.isBattleActive || this.battleFinished) return;
    sound.playHorseNeigh();
    this.triggerDash();
    this.triggerWarHorn();
  }

  public triggerBowShot(tier: BowMode = 1) {
    if (!this.isBattleActive || this.battleFinished) return;

    let baseAngle = this.playerFacingAngle;
    let closestDist = 15;
    let focusX = this.enemyCmdX;
    let focusZ = this.enemyCmdZ;
    for (const u of this.units) {
      if (u.team === 'enemy' && !u.isDying) {
        const d = Math.hypot(u.x - this.playerCmdX, u.z - this.playerCmdZ);
        if (d < closestDist) {
          closestDist = d;
          focusX = u.x;
          focusZ = u.z;
          baseAngle = Math.atan2(u.x - this.playerCmdX, u.z - this.playerCmdZ);
        }
      }
    }
    const bossD = Math.hypot(this.enemyCmdX - this.playerCmdX, this.enemyCmdZ - this.playerCmdZ);
    if (this.enemyCmdHp > 0 && bossD < closestDist) {
      focusX = this.enemyCmdX;
      focusZ = this.enemyCmdZ;
      baseAngle = Math.atan2(this.enemyCmdX - this.playerCmdX, this.enemyCmdZ - this.playerCmdZ);
    }

    this.playerFacingAngle = baseAngle;
    this.playerCommanderRig.group.rotation.y = baseAngle;

    if (tier === 1) {
      sound.playBowTwang(1);
      if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'bow' });
      const arrowDmg = Math.round(62 + this.swordDamage * 3.5);
      [-0.18, 0, 0.18].forEach((offset) => {
        const ang = baseAngle + offset;
        const tx = THREE.MathUtils.clamp(this.playerCmdX + Math.sin(ang) * 11, -18, 18);
        const tz = THREE.MathUtils.clamp(this.playerCmdZ + Math.cos(ang) * 11, -10, 10);
        this.spawnArrow(this.playerCmdX, this.playerCmdZ, tx, tz, 'enemy', arrowDmg, true);
      });
      this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0xf97316, 2.6);
    } else if (tier === 2) {
      sound.playBowTwang(2);
      const isPureSteel = this.challengeSpecial === 'pure_steel';
      if (isPureSteel) {
        // Pure Steel challenge fires heavy steel arrows instead of magical flame rain
        if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'bow' });
        const arrowDmg = Math.round(54 + this.swordDamage * 3.2);
        for (let i = -2; i <= 2; i++) {
          const ang = baseAngle + i * 0.14;
          const tx = THREE.MathUtils.clamp(this.playerCmdX + Math.sin(ang) * 12, -18, 18);
          const tz = THREE.MathUtils.clamp(this.playerCmdZ + Math.cos(ang) * 12, -10, 10);
          this.spawnArrow(this.playerCmdX, this.playerCmdZ, tx, tz, 'enemy', arrowDmg, false);
        }
        this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0xe2e8f0, 3.0);
      } else {
        if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'arrows' });
        for (let i = 0; i < 14; i++) {
          this.spawnArrow(
            this.playerCmdX - 1.5 + (Math.random() - 0.5) * 2.5,
            this.playerCmdZ + (Math.random() - 0.5) * 4.5,
            THREE.MathUtils.clamp(focusX + (Math.random() - 0.5) * 5.2, -17.5, 17.5),
            THREE.MathUtils.clamp(focusZ + (Math.random() - 0.5) * 5.2, -9.5, 9.5),
            'enemy',
            44 + this.swordDamage * 1.3,
            true
          );
        }
        this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0xf97316, 3.6);
      }
    } else {
      sound.playBowTwang(3);
      if (this.challengeSpecial === 'pure_steel') {
        if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'bow' });
        const heavyDmg = Math.round(78 + this.swordDamage * 4.2);
        [-0.22, -0.1, 0, 0.1, 0.22].forEach((offset) => {
          const ang = baseAngle + offset;
          const tx = THREE.MathUtils.clamp(this.playerCmdX + Math.sin(ang) * 13, -18, 18);
          const tz = THREE.MathUtils.clamp(this.playerCmdZ + Math.cos(ang) * 13, -10, 10);
          this.spawnArrow(this.playerCmdX, this.playerCmdZ, tx, tz, 'enemy', heavyDmg, false);
        });
        this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0x94a3b8, 3.5);
      } else {
        [-0.2, -0.07, 0.07, 0.2].forEach((offset) => {
          const ang = baseAngle + offset;
          const tx = THREE.MathUtils.clamp(this.playerCmdX + Math.sin(ang) * 12, -18, 18);
          const tz = THREE.MathUtils.clamp(this.playerCmdZ + Math.cos(ang) * 12, -10, 10);
          this.spawnArrow(this.playerCmdX, this.playerCmdZ, tx, tz, 'enemy', 55 + this.swordDamage * 2, true);
        });
        this.triggerStormStrike();
      }
    }

    this.emitSnapshot();
  }

  public triggerOverdrive(): boolean {
    if (!this.isBattleActive || this.battleFinished || this.rageEnergy < 100) return false;
    this.rageEnergy = 0;
    this.overdriveTimer = 7.5;
    this.moraleEnergy = Math.min(100, this.moraleEnergy + 40);
    this.playerCmdHp = Math.min(this.playerCmdMaxHp, this.playerCmdHp + 180);
    this.playerCmdSlashAnim = 0.55;
    sound.playOverdriveRoar();
    if (this.isPvpLive) this.callbacks.onPvpEmit?.({ kind: 'ability', ability: 'overdrive' });

    this.spawnSlashArc(this.playerCmdX, this.playerCmdZ, this.playerFacingAngle, 0x38bdf8);
    this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0xf59e0b, 6.4);
    this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0x38bdf8, 4.8);
    this.spawnSparks(this.playerCmdX, 1.4, this.playerCmdZ, 0xfde047, 26);
    this.spawnDustCloud(this.playerCmdX, this.playerCmdZ, 7, 1.4);

    const dmg = Math.round(135 + this.swordDamage * 5 + this.cmdAtkBonus);
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (u.team !== 'enemy' || u.isDying) continue;
      const dx = u.x - this.playerCmdX;
      const dz = u.z - this.playerCmdZ;
      const dist = Math.hypot(dx, dz);
      if (dist <= 5.4) {
        u.hp -= dmg;
        u.recoilTimer = 0.3;
        u.hitFlashTimer = 0.15;
        if (dist > 0.05) {
          u.recoilX = (dx / dist) * 7.5;
          u.recoilZ = (dz / dist) * 7.5;
        }
        if (u.hp <= 0) this.startUnitDeath(u, true);
      }
    }
    if (Math.hypot(this.enemyCmdX - this.playerCmdX, this.enemyCmdZ - this.playerCmdZ) <= 5.6 && this.enemyCmdHp > 0) {
      this.enemyCmdHp = Math.max(0, this.enemyCmdHp - Math.round(dmg * (this.isPvpLive ? 0.85 : 0.6)));
    }

    // Summon 2 free Royal Cavalry flanking the Commander
    this.spawnSoldier('player', 'cavalry', THREE.MathUtils.clamp(this.playerCmdX - 1.5, -17, 17), THREE.MathUtils.clamp(this.playerCmdZ - 1.8, -9, 9));
    this.spawnSoldier('player', 'cavalry', THREE.MathUtils.clamp(this.playerCmdX - 1.5, -17, 17), THREE.MathUtils.clamp(this.playerCmdZ + 1.8, -9, 9));

    this.shakeIntensity = 0.55;
    this.checkBattleOutcome();
    this.emitSnapshot();
    return true;
  }

  public setWeather(weather: BattleWeather) {
    this.weather = weather;
    if (weather === 'rain') {
      this.scene.background = new THREE.Color(0x475569);
      this.scene.fog = new THREE.FogExp2(0x475569, 0.013);
      this.sunLight.color.setHex(0xcbd5e1);
      this.sunLight.intensity = 1.65;
      this.hemiLight.intensity = 1.05;
      if (this.skyDomeMat) this.skyDomeMat.color.setHex(0x64748b);
      if (this.rainSystem) this.rainSystem.visible = true;
    } else if (weather === 'sunset') {
      this.scene.background = new THREE.Color(0xf97316);
      this.scene.fog = new THREE.FogExp2(0xfb923c, 0.0105);
      this.sunLight.color.setHex(0xffb366);
      this.sunLight.intensity = 2.65;
      this.hemiLight.intensity = 1.15;
      if (this.skyDomeMat) this.skyDomeMat.color.setHex(0xfb923c);
      if (this.rainSystem) this.rainSystem.visible = false;
    } else {
      this.scene.background = new THREE.Color(0x9bcbe8);
      this.scene.fog = new THREE.FogExp2(0xabd1e4, 0.0085);
      this.sunLight.color.setHex(0xfff4d6);
      this.sunLight.intensity = 2.85;
      this.hemiLight.intensity = 1.35;
      if (this.skyDomeMat) this.skyDomeMat.color.setHex(0xffffff);
      if (this.rainSystem) this.rainSystem.visible = false;
    }
    this.emitSnapshot();
  }

  public cycleWeather(): BattleWeather {
    const next: BattleWeather = this.weather === 'sunny' ? 'rain' : this.weather === 'rain' ? 'sunset' : 'sunny';
    this.setWeather(next);
    return next;
  }

  public toggleCameraPreset(): boolean {
    this.targetAngleX = this.targetAngleX > 0.48 ? 0.34 : 0.6;
    return this.targetAngleX < 0.48;
  }

  public setFormationStance(stance: FormationStance) {
    this.stance = stance;
    const stanceColor =
      stance === 'charge'
        ? 0xf59e0b
        : stance === 'follow'
        ? 0x38bdf8
        : stance === 'hold'
        ? 0x10b981
        : stance === 'flank'
        ? 0xa855f7
        : stance === 'skirmish'
        ? 0x06b6d4
        : 0xec4899;
    sound.playStanceOrder();
    this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, stanceColor, 4.0);
    if (this.isPvpLive) {
      this.callbacks.onPvpEmit?.({ kind: 'stance', stance });
    }
    this.emitSnapshot();
  }

  private spawnArrow(
    sx: number,
    sz: number,
    tx: number,
    tz: number,
    targetTeam: 'player' | 'enemy',
    damage: number,
    isFire: boolean
  ) {
    const arrowMesh = buildArrowMesh(isFire);
    arrowMesh.position.set(sx, 1.4, sz);
    arrowMesh.lookAt(tx, 1.4, tz);
    this.projectilesGroup.add(arrowMesh);

    this.projectiles.push({
      mesh: arrowMesh,
      startX: sx,
      startZ: sz,
      targetX: tx,
      targetZ: tz,
      targetTeam,
      damage,
      progress: 0,
      speed: 1.38 + Math.random() * 0.25,
      isFire,
    });
  }

  private startUnitDeath(u: SoldierUnit, byCommander: boolean) {
    if (u.isDying) return;
    u.isDying = true;
    u.deathTimer = 0;
    u.hp = 0;
    if (u.rig.hpBarGroup) u.rig.hpBarGroup.visible = false;

    this.spawnDeathBurst(u.x, u.z, u.team === 'enemy');
    sound.playUnitFall(THREE.MathUtils.clamp(u.x / 16, -0.8, 0.8), byCommander);

    if (u.team === 'enemy') {
      this.playerKills++;
      this.comboCount++;
      this.comboTimer = 5.0;
      this.moraleEnergy = Math.min(100, this.moraleEnergy + 5);
      if (this.overdriveTimer <= 0) {
        this.rageEnergy = Math.min(100, this.rageEnergy + (byCommander ? 18 : 10));
      }
      this.callbacks.onUnitKill?.();
      if (byCommander) {
        this.commanderKills++;
        this.callbacks.onCommanderKill?.();
      }
    }
  }

  private spawnRingEffect(x: number, z: number, colorHex: number, maxScale: number) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.7, 32), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.08, z);
    this.effectsGroup.add(mesh);
    this.shockwaves.push({ mesh, mat, age: 0, maxAge: 0.55, maxScale });
  }

  private pushParticle(
    geo: THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
    colorHex: number,
    vx: number,
    vy: number,
    vz: number,
    gravity: number,
    drag: number,
    scale: number,
    growRate: number,
    maxAge: number,
    baseOpacity: number
  ) {
    const maxParticles = isSoftwareGl ? 45 : 160;
    if (this.vfxParticles.length >= maxParticles) {
      const oldest = this.vfxParticles.shift();
      if (oldest) {
        this.effectsGroup.remove(oldest.mesh);
        oldest.mat.dispose();
      }
    }
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: baseOpacity,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(scale);
    mesh.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    this.effectsGroup.add(mesh);
    this.vfxParticles.push({
      mesh,
      mat,
      vx,
      vy,
      vz,
      gravity,
      drag,
      growRate,
      age: 0,
      maxAge,
      baseOpacity,
    });
  }

  private spawnSparks(x: number, y: number, z: number, colorHex: number, count: number) {
    const actual = isSoftwareGl ? Math.min(count, 6) : count;
    for (let i = 0; i < actual; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 4.2;
      this.pushParticle(
        _sparkGeo,
        x + (Math.random() - 0.5) * 0.25,
        y,
        z + (Math.random() - 0.5) * 0.25,
        colorHex,
        Math.cos(ang) * spd,
        1.8 + Math.random() * 3.2,
        Math.sin(ang) * spd,
        11.0,
        0.92,
        0.75 + Math.random() * 0.6,
        -0.55,
        0.34 + Math.random() * 0.24,
        0.95
      );
    }
  }

  private spawnDustCloud(x: number, z: number, count: number = 3, scaleMult: number = 1.0) {
    const actual = isSoftwareGl ? Math.min(count, 2) : count;
    for (let i = 0; i < actual; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.5 + Math.random() * 1.4;
      this.pushParticle(
        _dustGeo,
        x + (Math.random() - 0.5) * 0.45 * scaleMult,
        0.16 + Math.random() * 0.14,
        z + (Math.random() - 0.5) * 0.45 * scaleMult,
        i % 2 === 0 ? 0xd6c7b2 : 0xc2b29b,
        Math.cos(ang) * spd,
        0.65 + Math.random() * 0.9,
        Math.sin(ang) * spd,
        -0.35,
        0.9,
        (0.55 + Math.random() * 0.35) * scaleMult,
        1.45,
        0.48 + Math.random() * 0.25,
        0.48
      );
    }
  }

  private spawnDeathBurst(x: number, z: number, isEnemy: boolean) {
    this.spawnRingEffect(x, z, isEnemy ? 0xf43f5e : 0x38bdf8, 1.85);
    this.spawnDustCloud(x, z, 5, 1.15);
    this.spawnSparks(x, 0.85, z, isEnemy ? 0xf87171 : 0x60a5fa, 10);
    const emberCount = isSoftwareGl ? 3 : 6;
    for (let i = 0; i < emberCount; i++) {
      this.pushParticle(
        _emberGeo,
        x + (Math.random() - 0.5) * 0.4,
        0.6 + Math.random() * 0.4,
        z + (Math.random() - 0.5) * 0.4,
        isEnemy ? 0xfb923c : 0x7dd3fc,
        (Math.random() - 0.5) * 1.6,
        2.6 + Math.random() * 2.2,
        (Math.random() - 0.5) * 1.6,
        -1.2,
        0.96,
        0.85,
        -0.4,
        0.65 + Math.random() * 0.25,
        0.9
      );
    }
  }

  private spawnHoofDust(x: number, z: number) {
    this.spawnDustCloud(x, z, 3, 0.85);
  }

  private updateCompactHpBar(rig: AnimatedRig | undefined, hp: number, maxHp: number, visible: boolean) {
    if (!rig || !rig.hpBarGroup || !rig.hpBarFill || !rig.hpBarWidth) return;
    rig.hpBarGroup.visible = visible;
    if (!visible) return;
    rig.hpBarGroup.lookAt(this.camera.position);
    const ratio = Math.max(0.001, Math.min(1, hp / Math.max(1, maxHp)));
    rig.hpBarFill.scale.x = ratio;
    rig.hpBarFill.position.x = -(rig.hpBarWidth * (1 - ratio)) * 0.5;
  }

  private spawnEnemyWave(nextWave: number) {
    this.enemyWave = nextWave;
    this.waveCooldownTimer = 0;
    const isFinalWave = nextWave >= this.enemyTotalWaves;
    const count = Math.min(
      Math.max(4, isFinalWave ? 7 : 5),
      Math.max(4, Math.ceil(this.enemyReserves / Math.max(1, this.enemyTotalWaves - nextWave + 1)))
    );
    this.enemyReserves = Math.max(0, this.enemyReserves - count);

    const wavePool: TroopUnitType[] = isFinalWave
      ? ['knight', 'cavalry', 'mace', 'archer', 'pikeman']
      : nextWave >= 2
      ? ['pikeman', 'mace', 'archer', 'knight', 'swordsman']
      : ['swordsman', 'pikeman', 'mace', 'archer'];

    for (let i = 0; i < count; i++) {
      const unitType = wavePool[i % wavePool.length];
      const zPos = ((i / Math.max(1, count - 1)) - 0.5) * 9.5 + (Math.random() - 0.5) * 0.8;
      this.spawnSoldier('enemy', unitType, 15.6 + (i % 2) * 1.1, THREE.MathUtils.clamp(zPos, -8.5, 8.5));
    }

    // Brief tactical command rally & dust storm on wave entry
    if (this.enemyCmdHp > 0 && !this.isPvpLive) {
      this.enemyCmdHp = Math.min(this.enemyCmdMaxHp, this.enemyCmdHp + Math.round(this.enemyCmdMaxHp * (isFinalWave ? 0.14 : 0.08)));
      this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0xf43f5e, 5.2);
      this.spawnDustCloud(15.6, 0, 6, 1.5);
    }
    this.spawnRingEffect(15.6, 0, 0xef4444, 4.4);
    sound.playMarch();
    this.emitSnapshot();
  }

  public setJoystickInput(dx: number, dz: number) {
    this.joystickVec.x = dx;
    this.joystickVec.z = dz;
    if (Math.abs(dx) > 0.05 || Math.abs(dz) > 0.05) {
      this.playerClickTarget = null;
      this.clickTargetMarker.visible = false;
    }
  }

  public setAutoOrbit(enabled: boolean) {
    this.autoOrbit = enabled;
  }

  public setLanguage(lang: Language) {
    this.currentLang = lang;
  }

  public setZoom(zoomLevel: number) {
    this.targetDistance = 24 / THREE.MathUtils.clamp(zoomLevel, 0.5, 2.2);
  }

  private emitSnapshot() {
    if (!this.callbacks.onSnapshot) return;
    const activePlayer = this.units.filter((u) => u.team === 'player' && !u.isDying);
    const activeEnemy = this.units.filter((u) => u.team === 'enemy' && !u.isDying);
    this.callbacks.onSnapshot({
      playerCommanderHp: Math.max(0, Math.round(this.playerCmdHp)),
      playerCommanderMaxHp: this.playerCmdMaxHp,
      enemyCommanderHp: Math.max(0, Math.round(this.enemyCmdHp)),
      enemyCommanderMaxHp: this.enemyCmdMaxHp,
      playerActiveUnits: activePlayer.length,
      enemyActiveUnits: activeEnemy.length,
      playerReserves: this.playerReserves,
      enemyReserves: this.enemyReserves,
      playerKills: this.playerKills,
      commanderKills: this.commanderKills,
      enemyWave: this.enemyWave,
      enemyTotalWaves: this.enemyTotalWaves,
      moraleEnergy: Math.round(this.moraleEnergy),
      rageEnergy: Math.round(this.rageEnergy),
      overdriveActive: this.overdriveTimer > 0,
      weather: this.weather,
      relicPos: this.relicPos ? [this.relicPos.x, this.relicPos.z] : null,
      challengeLevel: this.mode === 'challenge' ? this.challengeLevel : undefined,
      challengeTimeLeft: this.challengeTimeLeft !== null ? Math.max(0, Math.ceil(this.challengeTimeLeft)) : null,
      challengeSpecial: this.mode === 'challenge' ? this.challengeSpecial : 'none',
      warHornActive: this.warHornTimer > 0,
      stance: this.stance,
      comboCount: this.comboCount,
      minimapData: {
        playerCmd: [this.playerCmdX, this.playerCmdZ],
        enemyCmd: [this.enemyCmdX, this.enemyCmdZ],
        playerUnits: activePlayer.map((u) => [u.x, u.z]),
        enemyUnits: activeEnemy.map((u) => [u.x, u.z]),
      },
    });
  }

  private checkBattleOutcome() {
    if (!this.isBattleActive || this.battleFinished) return;
    const enemyUnitsLeft = this.units.filter((u) => u.team === 'enemy' && !u.isDying).length;

    if (this.enemyCmdHp <= 0) {
      // If Enemy Commander fell before remaining waves spawned, trigger final remnant wave or clear reserves cleanly once units are defeated
      if (!this.isPvpLive && this.enemyWave < this.enemyTotalWaves && this.enemyReserves > 0) {
        this.spawnEnemyWave(this.enemyTotalWaves);
        this.enemyReserves = 0;
        return;
      }
      this.enemyReserves = 0;
      if (enemyUnitsLeft === 0) {
        this.battleFinished = true;
        this.isBattleActive = false;
        this.victoryPoseActive = true;
        this.emitSnapshot();
        this.callbacks.onBattleEnd?.(true, this.playerKills, this.commanderKills);
      }
    } else if (this.playerCmdHp <= 0) {
      this.battleFinished = true;
      this.isBattleActive = false;
      this.victoryPoseActive = false;
      this.emitSnapshot();
      this.callbacks.onBattleEnd?.(false, this.playerKills, this.commanderKills);
    }
  }

  /**
   * Procedural grounded biped walk cycle: bends knee during swing and pins
   * lowest boot sole exactly at ground plane y = 0 via hip/knee forward kinematics.
   */
  private animateGroundedBipedWalk(rig: AnimatedRig, stridePhase: number, amplitude = 0.56) {
    const pL = stridePhase;
    const pR = stridePhase + Math.PI;

    const hipL = Math.sin(pL) * amplitude;
    const swingL = Math.max(0, Math.cos(pL));
    const kneeL = 0.06 + swingL * 0.68;

    const hipR = Math.sin(pR) * amplitude;
    const swingR = Math.max(0, Math.cos(pR));
    const kneeR = 0.06 + swingR * 0.68;

    if (rig.leftLeg) rig.leftLeg.rotation.x = hipL;
    if (rig.rightLeg) rig.rightLeg.rotation.x = hipR;
    if (rig.leftKnee) rig.leftKnee.rotation.x = kneeL;
    if (rig.rightKnee) rig.rightKnee.rotation.x = kneeR;

    // Keep planted boot sole level against the ground during stance, subtle toe tilt on swing
    if (rig.leftFoot) {
      rig.leftFoot.rotation.x = swingL > 0.15 ? 0.18 * swingL : -(hipL + kneeL) * 0.78;
    }
    if (rig.rightFoot) {
      rig.rightFoot.rotation.x = swingR > 0.15 ? 0.18 * swingR : -(hipR + kneeR) * 0.78;
    }

    const reachL = 0.27 * Math.cos(hipL) + 0.27 * Math.cos(hipL + kneeL);
    const reachR = 0.27 * Math.cos(hipR) + 0.27 * Math.cos(hipR + kneeR);
    rig.bodyPivot.position.y = Math.max(reachL, reachR) - 0.54;
  }

  /**
   * Smoothly grounds standing or fighting soldiers with braced knees/ankles on y = 0.
   */
  private animateGroundedBipedIdle(rig: AnimatedRig, dt: number, stanceSplit = 0) {
    const targetHipL = -stanceSplit;
    const targetHipR = stanceSplit;
    const targetKneeL = stanceSplit * 0.75;
    const targetKneeR = stanceSplit > 0.01 ? 0.08 : 0;

    if (rig.leftLeg) rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, targetHipL, 12, dt);
    if (rig.rightLeg) rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, targetHipR, 12, dt);
    if (rig.leftKnee) rig.leftKnee.rotation.x = THREE.MathUtils.damp(rig.leftKnee.rotation.x, targetKneeL, 12, dt);
    if (rig.rightKnee) rig.rightKnee.rotation.x = THREE.MathUtils.damp(rig.rightKnee.rotation.x, targetKneeR, 12, dt);
    if (rig.leftFoot) rig.leftFoot.rotation.x = THREE.MathUtils.damp(rig.leftFoot.rotation.x, -(targetHipL + targetKneeL) * 0.7, 12, dt);
    if (rig.rightFoot) rig.rightFoot.rotation.x = THREE.MathUtils.damp(rig.rightFoot.rotation.x, -(targetHipR + targetKneeR) * 0.7, 12, dt);

    const reachL = 0.27 * Math.cos(targetHipL) + 0.27 * Math.cos(targetHipL + targetKneeL);
    const reachR = 0.27 * Math.cos(targetHipR) + 0.27 * Math.cos(targetHipR + targetKneeR);
    rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, Math.max(reachL, reachR) - 0.54, 14, dt);
  }

  /**
   * Articulated quadruped horse gait (diagonal trot or 4-beat gallop) with carpal/hock
   * joint flexion and exact hoof-to-ground height compensation.
   */
  private animateGroundedHorseWalk(
    rig: AnimatedRig,
    g: number,
    mode: 'trot' | 'gallop',
    dt: number,
    elapsed: number
  ) {
    if (!rig.horseLegs) return;
    const phaseOffsets = mode === 'gallop' ? [0, 0.72, 2.72, 3.48] : [0, Math.PI, Math.PI * 0.92, -0.08];
    const swingAmp = mode === 'gallop' ? 0.56 : 0.44;
    const kneeBendAmp = mode === 'gallop' ? 0.88 : 0.62;

    let maxReach = 0;
    let frontReach = 0;
    let hindReach = 0;

    for (let idx = 0; idx < 4; idx++) {
      const leg = rig.horseLegs[idx];
      if (!leg) continue;
      const phase = g + phaseOffsets[idx];
      const hipX = Math.sin(phase) * swingAmp;
      const swing = Math.max(0, Math.cos(phase));
      const kneeX = 0.04 + swing * kneeBendAmp;

      leg.rotation.x = hipX;
      if (rig.horseKnees?.[idx]) {
        rig.horseKnees[idx].rotation.x = kneeX;
      }

      const reach = 0.38 * Math.cos(hipX) + 0.40 * Math.cos(hipX + kneeX);
      if (reach > maxReach) maxReach = reach;
      if (idx < 2) frontReach += reach * 0.5;
      else hindReach += reach * 0.5;
    }

    rig.bodyPivot.position.y = maxReach - 0.78;
    const pitchTarget = (frontReach - hindReach) * 0.16 + (mode === 'gallop' ? 0.04 : 0.01);
    rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, pitchTarget, 12, dt);

    if (rig.horseNeck) {
      rig.horseNeck.rotation.x = Math.sin(g) * (mode === 'gallop' ? 0.16 : 0.1);
    }
    if (rig.horseTail) {
      rig.horseTail.rotation.x = (mode === 'gallop' ? 0.32 : 0.18) + Math.sin(elapsed * 7.5) * 0.16;
    }
  }

  private animateGroundedHorseIdle(rig: AnimatedRig, elapsed: number, dt: number) {
    if (rig.horseLegs) {
      for (let idx = 0; idx < 4; idx++) {
        rig.horseLegs[idx].rotation.x = THREE.MathUtils.damp(rig.horseLegs[idx].rotation.x, 0, 10, dt);
        if (rig.horseKnees?.[idx]) {
          rig.horseKnees[idx].rotation.x = THREE.MathUtils.damp(rig.horseKnees[idx].rotation.x, 0, 10, dt);
        }
      }
    }
    rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0, 12, dt);
    rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, 0, 10, dt);
    if (rig.horseNeck) {
      rig.horseNeck.rotation.x = Math.sin(elapsed * 2.1) * 0.05;
    }
    if (rig.horseTail) {
      rig.horseTail.rotation.x = Math.sin(elapsed * 2.6) * 0.08;
    }
  }

  private steerAroundObstacles(x: number, z: number, dirX: number, dirZ: number, bodyR: number): { x: number; z: number } {
    let sx = dirX;
    let sz = dirZ;
    const lookAhead = bodyR + 1.45;
    for (let oIdx = 0; oIdx < this.obstacles.length; oIdx++) {
      const ob = this.obstacles[oIdx];
      const dx = ob.x - x;
      const dz = ob.z - z;
      const dist = Math.hypot(dx, dz);
      const minClear = ob.r + lookAhead;
      if (dist < minClear && dist > 0.01) {
        // Project onto forward heading to push cleanly left/right around obstacle tangent
        const dot = dx * dirX + dz * dirZ;
        if (dot > -0.2) {
          const cross = dirX * dz - dirZ * dx;
          const sideSign = cross >= 0 ? -1 : 1;
          const weight = (minClear - dist) / minClear;
          sx += (-dirZ * sideSign * 1.4 - (dx / dist) * 0.5) * weight;
          sz += (dirX * sideSign * 1.4 - (dz / dist) * 0.5) * weight;
        }
      }
    }
    const len = Math.hypot(sx, sz) || 1;
    return { x: sx / len, z: sz / len };
  }

  private resolveObstaclePosition(x: number, z: number, bodyR: number): { x: number; z: number } {
    let nx = THREE.MathUtils.clamp(x, -17.5, 17.5);
    let nz = THREE.MathUtils.clamp(z, -9.5, 9.5);
    for (let oIdx = 0; oIdx < this.obstacles.length; oIdx++) {
      const ob = this.obstacles[oIdx];
      const dx = nx - ob.x;
      const dz = nz - ob.z;
      const dist = Math.hypot(dx, dz);
      const minD = ob.r + bodyR;
      if (dist < minD) {
        if (dist > 0.001) {
          nx = ob.x + (dx / dist) * minD;
          nz = ob.z + (dz / dist) * minD;
        } else {
          nx = ob.x + minD;
        }
      }
    }
    return {
      x: THREE.MathUtils.clamp(nx, -17.5, 17.5),
      z: THREE.MathUtils.clamp(nz, -9.5, 9.5),
    };
  }

  private updatePreviewSkirmishSimulation(dt: number, elapsed: number) {
    this.updateCompactHpBar(this.playerCommanderRig, this.playerCmdHp, this.playerCmdMaxHp, false);
    this.updateCompactHpBar(this.enemyCommanderRig, this.enemyCmdHp, this.enemyCmdMaxHp, false);

    // Subtle commanding patrol ride behind frontlines with grounded horse legs
    if (this.playerCommanderRig) {
      const px = -8.4 + Math.sin(elapsed * 0.55) * 1.2;
      const pz = Math.sin(elapsed * 0.85) * 3.4;
      const prevZ = this.playerCommanderRig.group.position.z;
      this.playerCommanderRig.group.position.set(px, 0, pz);
      this.playerCommanderRig.group.rotation.y = Math.atan2(1.4, pz - prevZ);
      this.animateGroundedHorseWalk(this.playerCommanderRig, elapsed * 10.5, 'trot', dt, elapsed);
      if (this.playerCommanderRig.banner) this.playerCommanderRig.banner.rotation.z = Math.sin(elapsed * 4.8) * 0.22;
      if (this.playerCommanderRig.cape) this.playerCommanderRig.cape.rotation.x = 0.42 + Math.sin(elapsed * 5.2) * 0.12;
    }
    if (this.enemyCommanderRig) {
      const ex = 8.4 - Math.sin(elapsed * 0.55 + 0.7) * 1.2;
      const ez = Math.cos(elapsed * 0.85) * 3.4;
      const prevZ = this.enemyCommanderRig.group.position.z;
      this.enemyCommanderRig.group.position.set(ex, 0, ez);
      this.enemyCommanderRig.group.rotation.y = Math.atan2(-1.4, ez - prevZ);
      this.animateGroundedHorseWalk(this.enemyCommanderRig, elapsed * 10.5 + 1.4, 'trot', dt, elapsed);
      if (this.enemyCommanderRig.banner) this.enemyCommanderRig.banner.rotation.z = Math.sin(elapsed * 4.8 + 1.2) * 0.22;
    }

    // Autonomous live tactical skirmish between blue & red preview squads
    let aliveP = 0;
    let aliveE = 0;
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      this.updateCompactHpBar(u.rig, u.hp, u.maxHp, false);
      if (u.isDying) {
        u.deathTimer += dt;
        const p = Math.min(1, u.deathTimer / 0.52);
        const ease = p * p;
        u.rig.bodyPivot.rotation.z = u.fallSide * ease * (Math.PI / 2);
        u.rig.bodyPivot.position.y = -ease * 0.12;
        if (u.deathTimer > 0.55) {
          u.rig.bodyPivot.scale.setScalar(Math.max(0.01, 1 - (u.deathTimer - 0.55) / 0.3));
        }
        continue;
      }
      if (u.team === 'player') aliveP++;
      else aliveE++;

      u.attackCd = Math.max(0, u.attackCd - dt);
      if (u.attackAnim > 0) u.attackAnim = Math.max(0, u.attackAnim - dt);

      let best: SoldierUnit | null = null;
      let bestDist = Infinity;
      for (let j = 0; j < this.units.length; j++) {
        const o = this.units[j];
        if (o.team === u.team || o.isDying) continue;
        const d = Math.hypot(o.x - u.x, o.z - u.z);
        if (d < bestDist) {
          bestDist = d;
          best = o;
        }
      }

      if (best) {
        const dx = best.x - u.x;
        const dz = best.z - u.z;
        u.rig.group.rotation.y = Math.atan2(dx, dz);

        if (bestDist > u.range) {
          const steered = this.steerAroundObstacles(u.x, u.z, dx / bestDist, dz / bestDist, 0.55);
          u.x += steered.x * u.speed * 0.85 * dt;
          u.z += steered.z * u.speed * 0.85 * dt;
          const stride = elapsed * (u.unitType === 'cavalry' ? 13 : 10.5) + i * 0.7;
          if (u.rig.horseLegs) {
            this.animateGroundedHorseWalk(u.rig, stride, 'gallop', dt, elapsed);
          } else {
            this.animateGroundedBipedWalk(u.rig, stride, 0.54);
          }
          if (u.rig.rightArm && u.attackAnim <= 0) {
            u.rig.rightArm.rotation.x = Math.sin(stride) * 0.4;
          }
        } else {
          if (u.rig.horseLegs) {
            this.animateGroundedHorseIdle(u.rig, elapsed, dt);
          } else {
            this.animateGroundedBipedIdle(u.rig, dt, 0.14);
          }
          if (u.attackCd <= 0) {
            u.attackCd = u.unitType === 'archer' ? 1.5 : 1.05;
            u.attackAnim = 0.42;
            if (u.unitType === 'archer') {
              this.spawnArrow(u.x, u.z, best.x, best.z, u.team === 'player' ? 'enemy' : 'player', u.damage * 0.7, false);
            } else {
              best.hp -= u.damage * 0.65;
              this.spawnSparks(best.x, 0.9, best.z, 0xfde047, 5);
              if (best.hp <= 0) {
                best.isDying = true;
                best.deathTimer = 0;
                this.spawnDeathBurst(best.x, best.z, best.team === 'enemy');
              }
            }
          }
        }
        if (u.attackAnim > 0 && u.rig.rightArm) {
          const tNorm = 1 - u.attackAnim / 0.42;
          u.rig.rightArm.rotation.x = -0.3 + Math.sin(tNorm * Math.PI * 1.4) * 1.1;
        }
      }

      // Pairwise anti-stacking separation + obstacle collision resolution
      for (let k = 0; k < this.units.length; k++) {
        if (k === i) continue;
        const o = this.units[k];
        if (o.isDying) continue;
        const sx = u.x - o.x;
        const sz = u.z - o.z;
        const sd = Math.hypot(sx, sz);
        if (sd > 0.01 && sd < 0.92) {
          u.x += (sx / sd) * dt * 1.8;
          u.z += (sz / sd) * dt * 1.8;
        }
      }
      const clamped = this.resolveObstaclePosition(u.x, u.z, 0.55);
      u.x = clamped.x;
      u.z = clamped.z;
      u.rig.group.position.set(u.x, 0, u.z);
    }

    // Advance preview arrows & cleanup dead preview soldiers
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.progress += pr.speed * dt;
      if (pr.progress >= 1.0) {
        this.projectilesGroup.remove(pr.mesh);
        this.spawnSparks(pr.targetX, 0.55, pr.targetZ, 0xfef08a, 3);
        this.projectiles.splice(i, 1);
      } else {
        const px = THREE.MathUtils.lerp(pr.startX, pr.targetX, pr.progress);
        const pz = THREE.MathUtils.lerp(pr.startZ, pr.targetZ, pr.progress);
        const py = 1.2 + Math.sin(pr.progress * Math.PI) * 3.5;
        pr.mesh.position.set(px, py, pz);
      }
    }
    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      if (u.isDying && u.deathTimer >= 0.85) {
        this.unitsGroup.remove(u.rig.group);
        this.units.splice(i, 1);
      }
    }

    // Replenish preview skirmish automatically so the 3D field stays alive continuously
    this.previewResetTimer += dt;
    if (aliveP < 3 || aliveE < 3 || this.previewResetTimer > 16) {
      this.previewResetTimer = 0;
      const types: TroopUnitType[] = ['pikeman', 'mace', 'archer', 'cavalry'];
      if (aliveP < 6) {
        for (let s = 0; s < 3; s++) {
          this.spawnSoldier('player', types[s % types.length], -13.5, (s - 1) * 2.6);
        }
      }
      if (aliveE < 6) {
        for (let s = 0; s < 3; s++) {
          this.spawnSoldier('enemy', types[s % types.length], 13.5, (s - 1) * 2.6);
        }
      }
    }
  }

  private updateBattleSimulation(dt: number, elapsed: number) {
    if (!this.isBattleActive || this.battleFinished) {
      if (!this.battleFinished) {
        this.updatePreviewSkirmishSimulation(dt, elapsed);
        return;
      }
      // Post-Battle Victory Cheer Animations!
      this.updateCompactHpBar(this.playerCommanderRig, this.playerCmdHp, this.playerCmdMaxHp, false);
      this.updateCompactHpBar(this.enemyCommanderRig, this.enemyCmdHp, this.enemyCmdMaxHp, false);
      this.units.forEach((u, idx) => {
        this.updateCompactHpBar(u.rig, u.hp, u.maxHp, false);
        if (u.isDying) return;
        const phase = elapsed * (this.victoryPoseActive ? 5.2 : 2.8) + idx * 0.9;
        if (u.rig.horseLegs) {
          this.animateGroundedHorseIdle(u.rig, elapsed, dt);
        } else {
          this.animateGroundedBipedIdle(u.rig, dt, this.victoryPoseActive ? 0.14 : 0.08);
        }
        if (u.rig.cape) u.rig.cape.rotation.x = 0.28 + Math.sin(elapsed * 4.2 + idx) * 0.14;

        if (this.victoryPoseActive && u.team === 'player' && u.rig.rightArm) {
          u.rig.rightArm.rotation.x = -2.25 + Math.sin(phase) * 0.35;
        } else if (u.unitType === 'archer' && u.rig.leftArm && u.rig.rightArm) {
          u.rig.leftArm.rotation.x = -1.25 + Math.sin(phase * 0.5) * 0.12;
          u.rig.rightArm.rotation.x = -0.95 + Math.cos(phase * 0.5) * 0.25;
        } else if (u.unitType === 'mace' && u.rig.rightArm) {
          u.rig.rightArm.rotation.x = -0.55 + Math.sin(phase) * 0.35;
        } else if (u.rig.rightArm) {
          u.rig.rightArm.rotation.x = -0.25 + Math.sin(phase) * 0.22;
        }
      });
      if (this.playerCommanderRig?.banner) {
        this.playerCommanderRig.banner.rotation.z = Math.sin(elapsed * 4.5) * 0.22;
      }
      if (this.playerCommanderRig?.cape) {
        this.playerCommanderRig.cape.rotation.x = 0.35 + Math.sin(elapsed * 3.8) * 0.12;
      }
      if (this.playerCommanderRig?.horseNeck) {
        this.playerCommanderRig.horseNeck.rotation.x = Math.sin(elapsed * 2.2) * 0.08;
      }
      if (this.enemyCommanderRig?.banner) {
        this.enemyCommanderRig.banner.rotation.z = Math.sin(elapsed * 4.5 + 1.2) * 0.22;
      }
      return;
    }

    // 1. Passive Morale, Overdrive, Challenge Blitz Timer & Timers
    if (this.mode === 'challenge' && this.challengeTimeLeft !== null) {
      this.challengeTimeLeft = Math.max(0, this.challengeTimeLeft - dt);
      if (this.challengeTimeLeft <= 0) {
        this.battleFinished = true;
        this.isBattleActive = false;
        this.victoryPoseActive = false;
        this.emitSnapshot();
        this.callbacks.onBattleEnd?.(false, this.playerKills, this.commanderKills);
        return;
      }
    }
    const moraleBonus = getTeamFormationMeta(this.teamFormation).moraleBonus;
    this.moraleEnergy = Math.min(100, this.moraleEnergy + dt * (4.2 + moraleBonus));
    if (this.warHornTimer > 0) this.warHornTimer = Math.max(0, this.warHornTimer - dt);
    if (this.overdriveTimer > 0) this.overdriveTimer = Math.max(0, this.overdriveTimer - dt);
    if (this.playerShieldTimer > 0) this.playerShieldTimer = Math.max(0, this.playerShieldTimer - dt);
    if (this.playerCommanderRig.shieldAura) {
      this.playerCommanderRig.shieldAura.visible = this.playerShieldTimer > 0 || this.overdriveTimer > 0;
      this.playerCommanderRig.shieldAura.rotation.y += dt * (this.overdriveTimer > 0 ? 4.2 : 1.8);
    }
    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) this.comboCount = 0;
    }

    // 1b. Battlefield Golden Supply Relic Chest Spawn & Capture
    if (!this.relicPos) {
      this.relicSpawnTimer -= dt;
      if (this.relicSpawnTimer <= 0 && this.relicGroup) {
        const rx = (Math.random() - 0.5) * 14;
        const rz = (Math.random() - 0.5) * 10;
        this.relicPos = { x: rx, z: rz };
        this.relicGroup.position.set(rx, 0, rz);
        this.relicGroup.visible = true;
        this.spawnRingEffect(rx, rz, 0xfacc15, 3.5);
      }
    } else if (this.relicGroup) {
      this.relicGroup.rotation.y += dt * 1.4;
      this.relicGroup.position.y = Math.sin(elapsed * 3.0) * 0.14;
      if (Math.hypot(this.playerCmdX - this.relicPos.x, this.playerCmdZ - this.relicPos.z) < 2.1) {
        this.playerCmdHp = Math.min(this.playerCmdMaxHp, this.playerCmdHp + 100);
        this.moraleEnergy = Math.min(100, this.moraleEnergy + 35);
        if (this.overdriveTimer <= 0) this.rageEnergy = Math.min(100, this.rageEnergy + 35);
        sound.playRelicCapture();
        this.spawnRingEffect(this.relicPos.x, this.relicPos.z, 0xfde047, 4.6);
        this.spawnSparks(this.relicPos.x, 1.0, this.relicPos.z, 0x38bdf8, 18);
        this.relicPos = null;
        this.relicGroup.visible = false;
        this.relicSpawnTimer = 15;
        this.callbacks.onRelicCaptured?.(true);
      } else if (!this.isPvpLive && this.enemyCmdHp > 0 && Math.hypot(this.enemyCmdX - this.relicPos.x, this.enemyCmdZ - this.relicPos.z) < 2.0) {
        this.enemyCmdHp = Math.min(this.enemyCmdMaxHp, this.enemyCmdHp + 70);
        this.spawnRingEffect(this.relicPos.x, this.relicPos.z, 0xf43f5e, 3.8);
        this.relicPos = null;
        this.relicGroup.visible = false;
        this.relicSpawnTimer = 15;
        this.callbacks.onRelicCaptured?.(false);
      }
    }

    // 2. Player Mounted Commander Steering
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      const dashSpd = 21.0;
      this.playerCmdX = THREE.MathUtils.clamp(this.playerCmdX + this.dashDir.x * dashSpd * dt, -17.5, 17.5);
      this.playerCmdZ = THREE.MathUtils.clamp(this.playerCmdZ + this.dashDir.z * dashSpd * dt, -9.5, 9.5);
    } else {
      let inputRight = this.joystickVec.x;
      let inputDown = this.joystickVec.z;
      if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft') || this.keysPressed.has('a')) inputRight -= 1;
      if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight') || this.keysPressed.has('d')) inputRight += 1;
      if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp') || this.keysPressed.has('w')) inputDown -= 1;
      if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown') || this.keysPressed.has('s')) inputDown += 1;

      const cosY = Math.cos(this.cameraAngleY);
      const sinY = Math.sin(this.cameraAngleY);
      let moveX = inputRight * cosY + inputDown * sinY;
      let moveZ = -inputRight * sinY + inputDown * cosY;

      if (Math.hypot(inputRight, inputDown) > 0.05) {
        this.playerClickTarget = null;
        this.clickTargetMarker.visible = false;
      } else if (this.playerClickTarget) {
        const dx = this.playerClickTarget.x - this.playerCmdX;
        const dz = this.playerClickTarget.z - this.playerCmdZ;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.45) {
          moveX = dx / dist;
          moveZ = dz / dist;
        } else {
          this.playerClickTarget = null;
          this.clickTargetMarker.visible = false;
        }
      }

      const paceMult = this.horsePace === 'gallop' ? 1.24 : this.horsePace === 'steady' ? 0.84 : 1.0;
      const autoMult = this.horseAutoGallop ? 1.12 : 1.0;
      const cmdMoveLen = Math.hypot(moveX, moveZ);
      const cmdSpeed =
        (6.6 + this.cmdSpeedBonus * 0.08) *
        paceMult *
        autoMult *
        (this.warHornTimer > 0 ? 1.35 : 1.0) *
        (this.overdriveTimer > 0 ? 1.25 : 1.0);
      if (cmdMoveLen > 0.01) {
        const nx = moveX / Math.max(1, cmdMoveLen);
        const nz = moveZ / Math.max(1, cmdMoveLen);
        const steeredCmd = this.steerAroundObstacles(this.playerCmdX, this.playerCmdZ, nx, nz, 0.85);
        const nextCmdPos = this.resolveObstaclePosition(
          this.playerCmdX + steeredCmd.x * cmdSpeed * dt,
          this.playerCmdZ + steeredCmd.z * cmdSpeed * dt,
          this.horseJumpTimer > 0 ? 0.3 : 0.85
        );
        this.playerCmdX = nextCmdPos.x;
        this.playerCmdZ = nextCmdPos.z;
        this.playerFacingAngle = Math.atan2(nx, nz);
        this.playerCommanderRig.group.rotation.y = this.playerFacingAngle;
      }
    }

    const isMoving =
      this.dashTimer > 0 ||
      Math.hypot(this.joystickVec.x, this.joystickVec.z) > 0.05 ||
      this.keysPressed.has('KeyW') ||
      this.keysPressed.has('KeyA') ||
      this.keysPressed.has('KeyS') ||
      this.keysPressed.has('KeyD') ||
      this.keysPressed.has('ArrowUp') ||
      this.keysPressed.has('ArrowDown') ||
      this.keysPressed.has('ArrowLeft') ||
      this.keysPressed.has('ArrowRight') ||
      this.playerClickTarget !== null;

    // Emit live PvP Commander state ~20Hz
    if (this.isPvpLive) {
      this.pvpEmitTimer += dt;
      if (this.pvpEmitTimer >= 0.05) {
        this.pvpEmitTimer = 0;
        this.callbacks.onPvpEmit?.({
          kind: 'cmd_state',
          x: this.playerCmdX,
          z: this.playerCmdZ,
          facing: this.playerFacingAngle,
          slashAnim: this.playerCmdSlashAnim,
          isMoving,
        });
      }
    }

    // Horse Jump Arc, Rear-Up Neigh & Touchdown Shockwave Slam
    if (this.horseJumpTimer > 0) {
      const prevJump = this.horseJumpTimer;
      this.horseJumpTimer = Math.max(0, this.horseJumpTimer - dt);
      const jumpProgress = 1 - this.horseJumpTimer / Math.max(0.01, this.horseJumpDuration);
      this.playerCmdY = Math.sin(jumpProgress * Math.PI) * this.horseJumpHeight;

      if (prevJump > 0 && this.horseJumpTimer === 0 && !this.horseJumpDamaged) {
        this.horseJumpDamaged = true;
        this.playerCmdY = 0;
        const slamDmg = Math.round(64 + this.swordDamage * 4.2 + this.cmdAtkBonus * 0.7);
        const slamRad = this.horseJumpLevel === 'high' ? 4.8 : 3.9;
        this.spawnRingEffect(this.playerCmdX, this.playerCmdZ, 0x38bdf8, slamRad);
        this.spawnDustCloud(this.playerCmdX, this.playerCmdZ, 7, 1.35);
        this.spawnSparks(this.playerCmdX, 0.75, this.playerCmdZ, 0x7dd3fc, 16);
        this.shakeIntensity = Math.min(0.48, this.shakeIntensity + 0.24);
        sound.playMarch();

        for (let i = 0; i < this.units.length; i++) {
          const u = this.units[i];
          if (u.team !== 'enemy' || u.isDying) continue;
          const dx = u.x - this.playerCmdX;
          const dz = u.z - this.playerCmdZ;
          const d = Math.hypot(dx, dz);
          if (d <= slamRad) {
            u.hp -= slamDmg;
            u.recoilTimer = 0.28;
            u.hitFlashTimer = 0.14;
            if (d > 0.05) {
              u.recoilX = (dx / d) * 6.5;
              u.recoilZ = (dz / d) * 6.5;
            }
            if (u.hp <= 0) this.startUnitDeath(u, true);
          }
        }
        if (this.enemyCmdHp > 0 && Math.hypot(this.enemyCmdX - this.playerCmdX, this.enemyCmdZ - this.playerCmdZ) <= slamRad) {
          this.enemyCmdHp = Math.max(0, this.enemyCmdHp - Math.round(slamDmg * (this.isPvpLive ? 0.85 : 0.62)));
          this.checkBattleOutcome();
        }
      }
    } else if (this.horseRearTimer > 0) {
      this.horseRearTimer = Math.max(0, this.horseRearTimer - dt);
      const rearProgress = 1 - this.horseRearTimer / 0.44;
      this.playerCmdY = Math.sin(rearProgress * Math.PI) * 0.28;
    } else {
      this.playerCmdY = 0;
    }

    // Animate Player Horse Gallop + Jump/Rear Kinematics + Neck Bob + Tail Whip + Hoof Dust
    this.playerCommanderRig.group.position.set(this.playerCmdX, this.playerCmdY, this.playerCmdZ);
    this.playerSelectRing.position.set(this.playerCmdX, 0.05, this.playerCmdZ);

    if (isMoving && this.horseJumpTimer <= 0) {
      this.hoofDustTimer -= dt;
      if (this.hoofDustTimer <= 0) {
        this.hoofDustTimer = this.dashTimer > 0 ? 0.07 : this.horsePace === 'gallop' ? 0.12 : 0.16;
        this.spawnHoofDust(this.playerCmdX, this.playerCmdZ);
      }
    }

    if (this.playerCommanderRig.horseLegs) {
      const legs = this.playerCommanderRig.horseLegs;
      const knees = this.playerCommanderRig.horseKnees;
      if (this.horseJumpTimer > 0) {
        const jp = 1 - this.horseJumpTimer / Math.max(0.01, this.horseJumpDuration);
        const pitch = Math.cos(jp * Math.PI) * -0.34;
        this.playerCommanderRig.bodyPivot.rotation.x = pitch;
        this.playerCommanderRig.bodyPivot.position.y = 0.08;
        legs[0].rotation.x = -0.82;
        legs[1].rotation.x = -0.74;
        legs[2].rotation.x = 0.72;
        legs[3].rotation.x = 0.66;
        if (knees) {
          knees[0].rotation.x = 0.92;
          knees[1].rotation.x = 0.85;
          knees[2].rotation.x = 0.55;
          knees[3].rotation.x = 0.5;
        }
        if (this.playerCommanderRig.horseNeck) {
          this.playerCommanderRig.horseNeck.rotation.x = -0.24 + jp * 0.32;
        }
        if (this.playerCommanderRig.horseTail) {
          this.playerCommanderRig.horseTail.rotation.x = 0.55;
        }
      } else if (this.horseRearTimer > 0) {
        const rp = Math.sin((1 - this.horseRearTimer / 0.44) * Math.PI);
        this.playerCommanderRig.bodyPivot.rotation.x = -rp * 0.42;
        this.playerCommanderRig.bodyPivot.position.y = rp * 0.08;
        legs[0].rotation.x = -rp * 1.05;
        legs[1].rotation.x = -rp * 0.92;
        legs[2].rotation.x = rp * 0.34;
        legs[3].rotation.x = rp * 0.32;
        if (knees) {
          knees[0].rotation.x = rp * 0.88;
          knees[1].rotation.x = rp * 0.82;
          knees[2].rotation.x = rp * 0.08;
          knees[3].rotation.x = rp * 0.08;
        }
        if (this.playerCommanderRig.horseNeck) {
          this.playerCommanderRig.horseNeck.rotation.x = -rp * 0.35;
        }
      } else if (isMoving) {
        const gSpeed = this.dashTimer > 0 ? 18.5 : this.horsePace === 'gallop' ? 15.5 : 12.5;
        const gaitMode = this.dashTimer > 0 || this.horsePace === 'gallop' ? 'gallop' : 'trot';
        this.animateGroundedHorseWalk(this.playerCommanderRig, elapsed * gSpeed, gaitMode, dt, elapsed);
      } else {
        this.animateGroundedHorseIdle(this.playerCommanderRig, elapsed, dt);
      }
    }
    if (this.playerCommanderRig.cape) {
      this.playerCommanderRig.cape.rotation.x =
        (isMoving ? 0.68 : 0.35) + Math.sin(elapsed * (isMoving ? 10 : 3.5)) * 0.15;
    }
    if (this.playerCmdSlashAnim > 0) {
      this.playerCmdSlashAnim = Math.max(0, this.playerCmdSlashAnim - dt);
      if (this.playerCommanderRig.rightArm) {
        this.playerCommanderRig.rightArm.rotation.x = -0.3 + Math.sin(this.playerCmdSlashAnim * 18) * 1.15;
      }
    } else if (this.playerCommanderRig.rightArm) {
      this.playerCommanderRig.rightArm.rotation.x = Math.sin(elapsed * 2.5) * 0.08;
    }
    if (this.playerCommanderRig.banner) {
      this.playerCommanderRig.banner.rotation.z = Math.sin(elapsed * 6) * 0.22;
    }

    // 3. Auto Reserve & Escalating Multi-Wave Spawns
    if (!this.isPvpLive) {
      const activePlayerCount = this.units.filter((u) => u.team === 'player' && !u.isDying).length;
      this.playerAutoSpawnTimer -= dt;
      if (this.playerAutoSpawnTimer <= 0 && this.playerReserves > 0 && activePlayerCount < 14) {
        this.playerAutoSpawnTimer = 3.8;
        const batch = Math.min(2, this.playerReserves);
        for (let b = 0; b < batch; b++) {
          this.playerReserves--;
          const chosenPlayer = this.teamRoster[Math.floor(Math.random() * this.teamRoster.length)] || 'swordsman';
          this.spawnSoldier('player', chosenPlayer, -15.8, (Math.random() - 0.5) * 7.5);
        }
      }

      const activeEnemyCount = this.units.filter((u) => u.team === 'enemy' && !u.isDying).length;
      this.waveCooldownTimer += dt;
      const cmdRatio = this.enemyCmdHp / Math.max(1, this.enemyCmdMaxHp);

      if (this.enemyWave < this.enemyTotalWaves && this.enemyCmdHp > 0) {
        const shouldTriggerHp70 = !this.enemyWaveGuard70 && cmdRatio <= 0.68;
        const shouldTriggerHp40 = !this.enemyWaveGuard40 && cmdRatio <= 0.36;
        const shouldTriggerWave =
          shouldTriggerHp70 ||
          shouldTriggerHp40 ||
          (activeEnemyCount <= 3 && this.waveCooldownTimer >= 5.5) ||
          this.waveCooldownTimer >= 15.5;

        if (shouldTriggerHp70) this.enemyWaveGuard70 = true;
        if (shouldTriggerHp40) this.enemyWaveGuard40 = true;
        if (shouldTriggerWave) {
          this.spawnEnemyWave(this.enemyWave + 1);
        }
      }

      this.enemySpawnTimer -= dt;
      if (this.enemySpawnTimer <= 0 && this.enemyReserves > 0 && activeEnemyCount < 14) {
        this.enemySpawnTimer =
          this.mode === 'challenge'
            ? Math.max(1.3, 3.0 - this.challengeLevel * 0.014)
            : this.mode === 'easy'
            ? 3.8
            : this.mode === 'hard'
            ? 2.2
            : this.mode === 'impossible'
            ? 1.7
            : 2.85;
        this.enemyReserves--;
        const pool: TroopUnitType[] =
          this.enemyWave >= 3 ||
          this.mode === 'impossible' ||
          (this.mode === 'challenge' && (this.challengeLevel >= 25 || this.challengeSpecial === 'titan_siege'))
            ? ['knight', 'cavalry', 'mace', 'archer', 'pikeman']
            : this.mode === 'hard' || this.mode === 'normal' || (this.mode === 'challenge' && this.challengeLevel >= 5)
            ? ['swordsman', 'mace', 'pikeman', 'archer', 'knight']
            : ['swordsman', 'mace', 'pikeman', 'archer'];
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        this.spawnSoldier('enemy', chosen, 15.8, (Math.random() - 0.5) * 8);
      }
    }

    // 4. Enemy Mounted Commander (Real Remote Player in PvP OR Tactical Phased AI in PvE)
    this.updateCompactHpBar(
      this.playerCommanderRig,
      this.playerCmdHp,
      this.playerCmdMaxHp,
      this.playerCmdHp > 0
    );

    if (this.enemyCmdHp > 0) {
      if (this.isPvpLive) {
        this.enemyCmdX = THREE.MathUtils.damp(this.enemyCmdX, this.enemyCmdTargetX, 14, dt);
        this.enemyCmdZ = THREE.MathUtils.damp(this.enemyCmdZ, this.enemyCmdTargetZ, 14, dt);
        this.enemyCommanderRig.group.rotation.y = this.enemyCmdTargetFacing;
        if (this.enemyCommanderRig.horseLegs) {
          if (this.enemyCmdIsMovingRemote) {
            this.animateGroundedHorseWalk(this.enemyCommanderRig, elapsed * 14, 'gallop', dt, elapsed);
          } else {
            this.animateGroundedHorseIdle(this.enemyCommanderRig, elapsed, dt);
          }
        }
      } else {
        let targetX = this.playerCmdX;
        let targetZ = this.playerCmdZ;
        let nearestPlayerDist = Math.hypot(this.playerCmdX - this.enemyCmdX, this.playerCmdZ - this.enemyCmdZ);

        let nearestSoldier: SoldierUnit | null = null;
        for (const u of this.units) {
          if (u.team === 'player' && !u.isDying) {
            const d = Math.hypot(u.x - this.enemyCmdX, u.z - this.enemyCmdZ);
            if (d < nearestPlayerDist) {
              nearestPlayerDist = d;
              targetX = u.x;
              targetZ = u.z;
              nearestSoldier = u;
            }
          }
        }

        // Smart AI Target Selection: contest nearby golden Supply Relic, protect flank, or engage nearest threat
        const activeEnemyCount = this.units.filter((u) => u.team === 'enemy' && !u.isDying).length;
        if (
          this.relicPos &&
          Math.hypot(this.relicPos.x - this.enemyCmdX, this.relicPos.z - this.enemyCmdZ) < 8.5
        ) {
          targetX = this.relicPos.x;
          targetZ = this.relicPos.z;
        } else if (this.enemyWave === 1 && activeEnemyCount >= 5 && nearestPlayerDist > 5.0) {
          targetX = 4.6;
          targetZ = Math.sin(elapsed * 0.9) * 3.8;
        }

        // Periodic Tactical Enemy Commander Bow / Rally Skill (Normal, Hard, Impossible, Challenge)
        this.enemyCmdSkillCd = Math.max(0, this.enemyCmdSkillCd - dt);
        if (this.enemyCmdSkillCd <= 0 && this.mode !== 'easy') {
          this.enemyCmdSkillCd = this.mode === 'impossible' ? 7.5 : this.mode === 'hard' ? 9.5 : 11.5;
          const distToPlayerCmd = Math.hypot(this.playerCmdX - this.enemyCmdX, this.playerCmdZ - this.enemyCmdZ);
          if (distToPlayerCmd > 5.2 && distToPlayerCmd < 15.5) {
            const aim = Math.atan2(this.playerCmdX - this.enemyCmdX, this.playerCmdZ - this.enemyCmdZ);
            for (const spread of [-0.15, 0, 0.15]) {
              const tx = THREE.MathUtils.clamp(this.enemyCmdX + Math.sin(aim + spread) * 11, -18, 18);
              const tz = THREE.MathUtils.clamp(this.enemyCmdZ + Math.cos(aim + spread) * 11, -10, 10);
              this.spawnArrow(this.enemyCmdX, this.enemyCmdZ, tx, tz, 'player', 34, true);
            }
            this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0xf97316, 3.0);
          } else {
            this.spawnRingEffect(this.enemyCmdX, this.enemyCmdZ, 0xf59e0b, 4.8);
            for (const eu of this.units) {
              if (eu.team === 'enemy' && !eu.isDying && Math.hypot(eu.x - this.enemyCmdX, eu.z - this.enemyCmdZ) < 6.0) {
                eu.hp = Math.min(eu.maxHp, eu.hp + 25);
              }
            }
          }
        }

        const dx = targetX - this.enemyCmdX;
        const dz = targetZ - this.enemyCmdZ;
        const dist = Math.hypot(dx, dz);
        this.enemyCmdAttackCd = Math.max(0, this.enemyCmdAttackCd - dt);

        if (dist > 2.15) {
          const eSpd =
            this.mode === 'impossible'
              ? 4.8
              : this.mode === 'hard'
              ? 4.2
              : this.mode === 'challenge'
              ? Math.min(5.0, 3.5 + this.challengeLevel * 0.01)
              : 3.65;
          const steeredEnemy = this.steerAroundObstacles(this.enemyCmdX, this.enemyCmdZ, dx / dist, dz / dist, 0.85);
          const nextEnemyPos = this.resolveObstaclePosition(
            this.enemyCmdX + steeredEnemy.x * eSpd * dt,
            this.enemyCmdZ + steeredEnemy.z * eSpd * dt,
            0.85
          );
          this.enemyCmdX = nextEnemyPos.x;
          this.enemyCmdZ = nextEnemyPos.z;
          this.enemyCommanderRig.group.rotation.y = Math.atan2(dx, dz);
          this.enemyHoofDustTimer -= dt;
          if (this.enemyHoofDustTimer <= 0) {
            this.enemyHoofDustTimer = 0.22;
            this.spawnHoofDust(this.enemyCmdX, this.enemyCmdZ);
          }
          if (this.enemyCommanderRig.horseLegs) {
            this.animateGroundedHorseWalk(this.enemyCommanderRig, elapsed * 12, 'trot', dt, elapsed);
          }
        } else {
          this.animateGroundedHorseIdle(this.enemyCommanderRig, elapsed, dt);
          if (this.enemyCmdAttackCd <= 0 && nearestPlayerDist <= 2.75) {
            this.enemyCmdAttackCd = this.mode === 'impossible' ? 0.95 : 1.12;
            this.enemyCmdSlashAnim = 0.35;
            sound.playSwordClash({
              pan: THREE.MathUtils.clamp(this.enemyCmdX / 16, -0.78, 0.78),
              intensity: 0.8,
              weaponMaterial: 'heavy',
            });
            this.spawnSlashArc(this.enemyCmdX, this.enemyCmdZ, this.enemyCommanderRig.group.rotation.y, 0xf87171);
            const bossDmg =
              this.mode === 'impossible'
                ? 54
                : this.mode === 'hard'
                ? 40
                : this.mode === 'challenge'
                ? Math.round(34 * Math.min(3.0, this.challengeEnemyMult))
                : this.mode === 'normal'
                ? 30
                : 24;
            for (const u of this.units) {
              if (u.team === 'player' && !u.isDying && Math.hypot(u.x - this.enemyCmdX, u.z - this.enemyCmdZ) <= 2.45) {
                u.hp -= bossDmg;
                u.recoilTimer = 0.16;
                u.hitFlashTimer = 0.12;
                this.spawnSparks(u.x, 1.0, u.z, 0xf87171, 6);
                this.spawnDustCloud(u.x, u.z, 2, 0.85);
                if (u.hp <= 0) this.startUnitDeath(u, false);
              }
            }
            if (!nearestSoldier || Math.hypot(this.playerCmdX - this.enemyCmdX, this.playerCmdZ - this.enemyCmdZ) <= 2.65) {
              this.applyDamageToPlayerCommander(bossDmg);
              this.spawnSparks(this.playerCmdX, 1.2, this.playerCmdZ, 0xef4444, 8);
              this.spawnDustCloud(this.playerCmdX, this.playerCmdZ, 2, 0.9);
            }
          }
        }
      }

      this.enemyCommanderRig.group.position.set(this.enemyCmdX, 0, this.enemyCmdZ);
      this.enemySelectRing.visible = true;
      this.enemySelectRing.position.set(this.enemyCmdX, 0.05, this.enemyCmdZ);
      this.updateCompactHpBar(this.enemyCommanderRig, this.enemyCmdHp, this.enemyCmdMaxHp, true);
      if (this.enemyCmdSlashAnim > 0) {
        this.enemyCmdSlashAnim = Math.max(0, this.enemyCmdSlashAnim - dt);
        if (this.enemyCommanderRig.rightArm) {
          this.enemyCommanderRig.rightArm.rotation.x = -0.3 + Math.sin(this.enemyCmdSlashAnim * 18) * 1.0;
        }
      }
      if (this.enemyCommanderRig.banner) {
        this.enemyCommanderRig.banner.rotation.z = Math.sin(elapsed * 5.5 + 1) * 0.22;
      }
    } else if (this.enemyCommanderRig && this.enemyCommanderRig.group.visible) {
      this.enemySelectRing.visible = false;
      this.updateCompactHpBar(this.enemyCommanderRig, 0, this.enemyCmdMaxHp, false);
      if (this.enemyCmdDeathTimer === 0) {
        this.spawnDeathBurst(this.enemyCmdX, this.enemyCmdZ, true);
      }
      this.enemyCmdDeathTimer += dt;
      const p = Math.min(1, this.enemyCmdDeathTimer / 0.65);
      const ease = p * p;
      this.enemyCommanderRig.bodyPivot.rotation.z = ease * (Math.PI / 2);
      this.enemyCommanderRig.bodyPivot.position.y = -ease * 0.22;
      if (this.enemyCmdDeathTimer >= 0.95) {
        this.enemyCommanderRig.group.visible = false;
      }
    }

    // 5. Realistic Soldier AI & Full 3D Walk / Recoil / Attack / Collapse Animations
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (u.isDying) {
        u.deathTimer += dt;
        const p = Math.min(1, u.deathTimer / 0.52);
        const ease = p * p;
        u.rig.bodyPivot.rotation.z = u.fallSide * ease * (Math.PI / 2);
        u.rig.bodyPivot.rotation.x = -ease * 0.35;
        u.rig.bodyPivot.position.y = -ease * 0.12;
        if (u.rig.leftArm) u.rig.leftArm.rotation.z = -ease * 0.55;
        if (u.rig.rightArm) u.rig.rightArm.rotation.z = ease * 0.65;
        if (u.rig.leftLeg) u.rig.leftLeg.rotation.x = ease * 0.3;
        if (u.rig.rightLeg) u.rig.rightLeg.rotation.x = -ease * 0.25;
        if (u.deathTimer > 0.55) {
          const fade = Math.max(0.01, 1 - (u.deathTimer - 0.55) / 0.3);
          u.rig.bodyPivot.scale.setScalar(fade);
          if (u.rig.shadowDisc) u.rig.shadowDisc.scale.setScalar(fade);
        }
        continue;
      }

      if (u.shieldTimer > 0) u.shieldTimer -= dt;
      if (u.rig.shieldAura) {
        u.rig.shieldAura.visible = u.shieldTimer > 0;
        if (u.shieldTimer > 0) u.rig.shieldAura.rotation.y += dt * 2.2;
      }

      if (u.hitFlashTimer > 0) {
        u.hitFlashTimer = Math.max(0, u.hitFlashTimer - dt);
        u.rig.bodyPivot.scale.setScalar(1.0 + Math.sin((u.hitFlashTimer / 0.12) * Math.PI) * 0.11);
      } else {
        u.rig.bodyPivot.scale.setScalar(1.0);
      }

      if (u.recoilTimer > 0) {
        u.recoilTimer = Math.max(0, u.recoilTimer - dt);
        u.x = THREE.MathUtils.clamp(u.x + u.recoilX * dt, -17.5, 17.5);
        u.z = THREE.MathUtils.clamp(u.z + u.recoilZ * dt, -9.5, 9.5);
        u.rig.bodyPivot.rotation.x = -0.22;
      } else {
        u.rig.bodyPivot.rotation.x = THREE.MathUtils.damp(u.rig.bodyPivot.rotation.x, 0, 12, dt);
      }

      u.attackCd = Math.max(0, u.attackCd - dt);
      if (u.attackAnim > 0) u.attackAnim = Math.max(0, u.attackAnim - dt);

      let bestTarget: SoldierUnit | null = null;
      let bestDist = Infinity;
      let bestScore = Infinity;
      for (let j = 0; j < this.units.length; j++) {
        const other = this.units[j];
        if (other.team === u.team || other.isDying || other.hp <= 0) continue;
        const d = Math.hypot(other.x - u.x, other.z - u.z);
        // Role-aware tactical priority: Cavalry hunt archers; Pikemen screen cavalry
        let priorityWeight = 1.0;
        if (u.unitType === 'cavalry' && other.unitType === 'archer' && d < 12) priorityWeight = 0.68;
        else if (u.unitType === 'pikeman' && other.unitType === 'cavalry' && d < 9) priorityWeight = 0.72;
        const score = d * priorityWeight;
        if (score < bestScore) {
          bestScore = score;
          bestDist = d;
          bestTarget = other;
        }
      }

      const rivalCmdX = u.team === 'player' ? this.enemyCmdX : this.playerCmdX;
      const rivalCmdZ = u.team === 'player' ? this.enemyCmdZ : this.playerCmdZ;
      const rivalCmdAlive = u.team === 'player' ? this.enemyCmdHp > 0 : this.playerCmdHp > 0;
      const cmdDist = rivalCmdAlive ? Math.hypot(rivalCmdX - u.x, rivalCmdZ - u.z) : Infinity;

      const targetBossInstead = cmdDist < bestDist;
      let tx = targetBossInstead ? rivalCmdX : bestTarget ? bestTarget.x : rivalCmdX;
      let tz = targetBossInstead ? rivalCmdZ : bestTarget ? bestTarget.z : rivalCmdZ;
      let dist = targetBossInstead ? cmdDist : bestTarget ? bestDist : cmdDist;

      // Archer tactical kiting: back away smoothly when melee threat rushes too close
      let isKiting = false;
      if (u.unitType === 'archer' && dist < 4.2 && dist > 0.1 && (u.team === 'enemy' || this.stance === 'charge')) {
        const awayX = (u.x - tx) / dist;
        const awayZ = (u.z - tz) / dist;
        const kiteX = u.x + awayX * 2.4;
        const kiteZ = u.z + awayZ * 2.4 + (i % 2 === 0 ? 0.9 : -0.9);
        if (Math.abs(kiteX) < 16.5 && Math.abs(kiteZ) < 8.8) {
          const steeredKite = this.steerAroundObstacles(u.x, u.z, awayX, awayZ, 0.55);
          u.x += steeredKite.x * u.speed * 0.75 * dt;
          u.z += steeredKite.z * u.speed * 0.75 * dt;
          isKiting = true;
        }
      }

      let holdStation = false;
      if (u.team === 'player' && !isKiting) {
        if (this.stance === 'follow' && dist > Math.max(u.range + 0.5, 4.5)) {
          const backRowDist = u.unitType === 'pikeman' ? 2.3 : u.unitType === 'mace' ? 3.8 : 4.6;
          const slotOffset = ((i % 5) - 2) * 1.45;
          const backX = -Math.sin(this.playerFacingAngle) * backRowDist;
          const backZ = -Math.cos(this.playerFacingAngle) * backRowDist;
          const sideX = Math.cos(this.playerFacingAngle) * slotOffset;
          const sideZ = -Math.sin(this.playerFacingAngle) * slotOffset;
          tx = THREE.MathUtils.clamp(this.playerCmdX + backX + sideX, -17, 17);
          tz = THREE.MathUtils.clamp(this.playerCmdZ + backZ + sideZ, -9, 9);
          dist = Math.hypot(tx - u.x, tz - u.z);
          if (dist < 1.1) holdStation = true;
        } else if (this.stance === 'hold' && dist > Math.max(u.range + 0.5, 4.5)) {
          tx = -5.5;
          tz = ((i % 7) - 3) * 1.9;
          dist = Math.hypot(tx - u.x, tz - u.z);
          if (dist < 1.0) holdStation = true;
        } else if (this.stance === 'flank' && dist > Math.max(u.range + 0.8, 4.4)) {
          const laneSide = i % 2 === 0 ? -1 : 1;
          if (u.x < Math.max(-2, this.enemyCmdX - 3.5)) {
            tx = THREE.MathUtils.clamp(u.x + 5.0, -17, 17);
            tz = laneSide * 7.2;
            dist = Math.hypot(tx - u.x, tz - u.z);
          }
        } else if (this.stance === 'skirmish') {
          const desiredGap = u.unitType === 'archer' ? 7.8 : 3.2;
          if (dist < desiredGap - 0.6) {
            const awayX = u.x - tx;
            const awayZ = u.z - tz;
            const dLen = Math.max(0.1, Math.hypot(awayX, awayZ));
            const strafeSign = i % 2 === 0 ? 1 : -1;
            tx = THREE.MathUtils.clamp(u.x + (awayX / dLen) * 3.5 + (-awayZ / dLen) * strafeSign * 2.2, -17.2, 17.2);
            tz = THREE.MathUtils.clamp(u.z + (awayZ / dLen) * 3.5 + (awayX / dLen) * strafeSign * 2.2, -9.2, 9.2);
            dist = Math.hypot(tx - u.x, tz - u.z);
          }
        } else if (this.stance === 'rally' && dist > Math.max(u.range + 0.6, 4.2)) {
          const guardAngle = ((i % 6) / 6) * Math.PI * 2 + elapsed * 0.25;
          const guardRad = 2.35;
          tx = THREE.MathUtils.clamp(this.playerCmdX + Math.cos(guardAngle) * guardRad, -17, 17);
          tz = THREE.MathUtils.clamp(this.playerCmdZ + Math.sin(guardAngle) * guardRad, -9, 9);
          dist = Math.hypot(tx - u.x, tz - u.z);
          if (dist < 0.75) holdStation = true;
        }
      }

      const dx = tx - u.x;
      const dz = tz - u.z;
      if (dist > 0.01 && !holdStation) {
        u.rig.group.rotation.y = Math.atan2(dx, dz);
      } else if (holdStation) {
        u.rig.group.rotation.y = Math.PI / 2;
      }

      if (holdStation) {
        if (u.rig.horseLegs) {
          this.animateGroundedHorseIdle(u.rig, elapsed, dt);
        } else {
          this.animateGroundedBipedIdle(u.rig, dt, 0);
        }
        if (u.rig.torso) {
          u.rig.torso.rotation.x = THREE.MathUtils.damp(u.rig.torso.rotation.x, 0, 10, dt);
          u.rig.torso.rotation.y = THREE.MathUtils.damp(u.rig.torso.rotation.y, 0, 10, dt);
        }
        if (u.rig.leftArm && u.rig.rightArm && u.attackAnim <= 0) {
          u.rig.leftArm.rotation.x = THREE.MathUtils.damp(u.rig.leftArm.rotation.x, 0, 10, dt);
          u.rig.rightArm.rotation.x = THREE.MathUtils.damp(u.rig.rightArm.rotation.x, 0, 10, dt);
        }
      } else if (dist > u.range || isKiting) {
        const stanceSpeedMult =
          u.team === 'player'
            ? this.stance === 'flank' || this.stance === 'skirmish'
              ? 1.15
              : this.stance === 'charge'
              ? 1.08
              : 1.0
            : 1.0;
        if (dist > u.range && !isKiting) {
          const spd = u.speed * stanceSpeedMult * (u.team === 'player' && this.warHornTimer > 0 ? 1.35 : 1.0);
          const dirLen = Math.max(0.01, dist);
          const steered = this.steerAroundObstacles(u.x, u.z, dx / dirLen, dz / dirLen, 0.55);
          u.x += steered.x * spd * dt;
          u.z += steered.z * spd * dt;
        }

        u.dustTimer -= dt;
        if (u.dustTimer <= 0) {
          if (u.unitType === 'cavalry') {
            u.dustTimer = 0.22;
            this.spawnDustCloud(u.x, u.z, 2, 0.72);
          } else {
            u.dustTimer = 0.55;
            if (Math.random() < 0.45) {
              this.spawnDustCloud(u.x, u.z, 1, 0.52);
            }
          }
        }

        const stride = elapsed * (u.unitType === 'cavalry' ? 14 : isKiting ? -9.5 : 11) + i * 0.7;
        if (u.rig.horseLegs) {
          this.animateGroundedHorseWalk(u.rig, stride, 'gallop', dt, elapsed);
        } else {
          this.animateGroundedBipedWalk(u.rig, stride, isKiting ? 0.42 : 0.58);
          if (u.rig.torso) {
            u.rig.torso.rotation.x = isKiting ? -0.05 : 0.14;
            u.rig.torso.rotation.y = THREE.MathUtils.damp(u.rig.torso.rotation.y, 0, 10, dt);
          }
          if (u.rig.leftArm && u.rig.rightArm && u.attackAnim <= 0) {
            u.rig.leftArm.rotation.x = -Math.sin(stride) * 0.44;
            u.rig.rightArm.rotation.x = Math.sin(stride) * 0.46;
          }
        }
        if (u.rig.cape) {
          u.rig.cape.rotation.x = 0.42 + Math.sin(stride * 1.3) * 0.16;
        }
      } else {
        if (u.rig.horseLegs) {
          if (u.attackAnim <= 0) {
            this.animateGroundedHorseIdle(u.rig, elapsed, dt);
          }
        } else {
          this.animateGroundedBipedIdle(u.rig, dt, 0.15);
        }

        if (u.attackCd <= 0) {
          u.attackCd = u.unitType === 'archer' ? 1.45 : u.unitType === 'mace' ? 1.15 : 0.95;
          u.attackAnim = 0.45;
          const counterBonus =
            u.unitType === 'pikeman' && bestTarget?.unitType === 'cavalry'
              ? 1.35
              : u.unitType === 'cavalry' && bestTarget?.unitType === 'archer'
              ? 1.25
              : 1.0;
          const atkDmg = u.damage * counterBonus * (u.team === 'player' && this.warHornTimer > 0 ? 1.35 : 1.0);

          if (u.unitType === 'archer') {
            this.spawnArrow(u.x, u.z, tx, tz, u.team === 'player' ? 'enemy' : 'player', atkDmg, false);
            sound.playUnitBowRelease(THREE.MathUtils.clamp(u.x / 16, -0.8, 0.8));
          } else if (targetBossInstead && rivalCmdAlive) {
            if (u.team === 'player') {
              this.enemyCmdHp = Math.max(0, this.enemyCmdHp - Math.round(atkDmg * (this.isPvpLive ? 1.0 : 0.72)));
            } else {
              this.applyDamageToPlayerCommander(atkDmg);
            }
            sound.playUnitClash(u.unitType, {
              pan: THREE.MathUtils.clamp(tx / 16, -0.8, 0.8),
              intensity: 0.86,
              shielded: u.team === 'enemy' && this.playerShieldTimer > 0,
            });
            this.spawnSparks(tx, 1.0, tz, 0xfacc15, 6);
            this.spawnDustCloud(tx, tz, 1, 0.7);
          } else if (bestTarget) {
            const shieldMit = bestTarget.shieldTimer > 0 ? 0.55 : 1.0;
            bestTarget.hp -= atkDmg * shieldMit;
            bestTarget.recoilTimer = 0.14;
            bestTarget.hitFlashTimer = 0.11;
            const rd = Math.max(0.05, Math.hypot(bestTarget.x - u.x, bestTarget.z - u.z));
            bestTarget.recoilX = ((bestTarget.x - u.x) / rd) * 2.4;
            bestTarget.recoilZ = ((bestTarget.z - u.z) / rd) * 2.4;
            sound.playUnitClash(u.unitType, {
              pan: THREE.MathUtils.clamp(bestTarget.x / 16, -0.8, 0.8),
              intensity: 0.68,
              shielded: bestTarget.shieldTimer > 0,
            });
            this.spawnSparks(bestTarget.x, 0.95, bestTarget.z, u.unitType === 'mace' ? 0xf97316 : 0xfde047, 6);
            this.spawnDustCloud(bestTarget.x, bestTarget.z, 1, 0.65);
            if (bestTarget.hp <= 0) {
              this.startUnitDeath(bestTarget, false);
            }
          }
        }

        if (u.attackAnim > 0) {
          const t = 1 - u.attackAnim / 0.45;
          if (u.unitType === 'mace') {
            const swing = t < 0.38 ? THREE.MathUtils.lerp(0, -2.25, t / 0.38) : THREE.MathUtils.lerp(-2.25, 0.85, (t - 0.38) / 0.62);
            if (u.rig.rightArm) u.rig.rightArm.rotation.x = swing;
            if (u.rig.torso) u.rig.torso.rotation.x = Math.sin(t * Math.PI) * 0.28;
          } else if (u.unitType === 'archer') {
            if (u.rig.leftArm) u.rig.leftArm.rotation.x = -1.45;
            if (u.rig.rightArm) {
              u.rig.rightArm.rotation.x = t < 0.65 ? -1.15 - (t / 0.65) * 0.45 : -0.65;
            }
          } else if (u.unitType === 'cavalry') {
            if (u.rig.rightArm) u.rig.rightArm.rotation.x = -0.35 + Math.sin(t * Math.PI * 1.4) * 1.15;
            if (u.rig.horseLegs) {
              const strikeLift = Math.sin(t * Math.PI);
              u.rig.horseLegs[0].rotation.x = -strikeLift * 0.44;
              u.rig.horseLegs[1].rotation.x = -strikeLift * 0.38;
              u.rig.horseLegs[2].rotation.x = strikeLift * 0.14;
              u.rig.horseLegs[3].rotation.x = strikeLift * 0.14;
              if (u.rig.horseKnees) {
                u.rig.horseKnees[0].rotation.x = strikeLift * 0.68;
                u.rig.horseKnees[1].rotation.x = strikeLift * 0.62;
                u.rig.horseKnees[2].rotation.x = 0.04;
                u.rig.horseKnees[3].rotation.x = 0.04;
              }
              u.rig.bodyPivot.position.y = strikeLift * 0.03;
              u.rig.bodyPivot.rotation.x = -strikeLift * 0.14;
            }
          } else {
            if (u.rig.rightArm) u.rig.rightArm.rotation.x = -0.25 + Math.sin(t * Math.PI * 1.5) * 1.25;
            if (u.rig.leftArm) u.rig.leftArm.rotation.x = -0.45 - Math.sin(t * Math.PI) * 0.25;
            if (u.rig.torso) u.rig.torso.rotation.y = Math.sin(t * Math.PI) * 0.22;
          }
        } else {
          if (u.unitType === 'archer' && u.rig.leftArm) u.rig.leftArm.rotation.x = -1.15;
          if (u.rig.rightArm) u.rig.rightArm.rotation.x = THREE.MathUtils.damp(u.rig.rightArm.rotation.x, -0.35, 10, dt);
          if (u.rig.torso) {
            u.rig.torso.rotation.x = THREE.MathUtils.damp(u.rig.torso.rotation.x, 0.08, 10, dt);
            u.rig.torso.rotation.y = THREE.MathUtils.damp(u.rig.torso.rotation.y, 0, 10, dt);
          }
        }
      }

      // Continuous unit separation + obstacle collision enforcement for ALL alive soldiers
      for (let k = 0; k < this.units.length; k++) {
        if (k === i) continue;
        const o = this.units[k];
        if (o.isDying) continue;
        const sx = u.x - o.x;
        const sz = u.z - o.z;
        const sd = Math.hypot(sx, sz);
        if (sd > 0.01 && sd < 0.92) {
          u.x += (sx / sd) * dt * 2.1;
          u.z += (sz / sd) * dt * 2.1;
        }
      }
      const resolvedPos = this.resolveObstaclePosition(u.x, u.z, 0.52);
      u.x = resolvedPos.x;
      u.z = resolvedPos.z;

      u.rig.group.position.set(u.x, 0, u.z);
      this.updateCompactHpBar(u.rig, u.hp, u.maxHp, true);
    }

    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      if (!u.isDying && u.hp <= 0) {
        this.startUnitDeath(u, false);
      } else if (u.isDying && u.deathTimer >= 0.85) {
        this.unitsGroup.remove(u.rig.group);
        this.units.splice(i, 1);
      }
    }

    // 6. Flying 3D Arrows
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.progress += pr.speed * dt;
      if (pr.progress >= 1.0) {
        this.projectilesGroup.remove(pr.mesh);
        sound.playArrowImpact(pr.isFire, THREE.MathUtils.clamp(pr.targetX / 16, -0.8, 0.8));
        if (pr.isFire) {
          this.spawnSparks(pr.targetX, 0.65, pr.targetZ, 0xf97316, 7);
          this.spawnDustCloud(pr.targetX, pr.targetZ, 2, 0.85);
        } else {
          this.spawnSparks(pr.targetX, 0.55, pr.targetZ, 0xfef08a, 3);
          this.spawnDustCloud(pr.targetX, pr.targetZ, 1, 0.55);
        }
        for (let uIdx = 0; uIdx < this.units.length; uIdx++) {
          const u = this.units[uIdx];
          if (
            !u.isDying &&
            u.team === pr.targetTeam &&
            Math.hypot(u.x - pr.targetX, u.z - pr.targetZ) < (pr.isFire ? 2.4 : 1.25)
          ) {
            u.hp -= pr.damage;
            u.hitFlashTimer = 0.1;
            if (u.hp <= 0) this.startUnitDeath(u, false);
          }
        }
        if (pr.targetTeam === 'enemy' && Math.hypot(this.enemyCmdX - pr.targetX, this.enemyCmdZ - pr.targetZ) < 1.8) {
          this.enemyCmdHp = Math.max(0, this.enemyCmdHp - pr.damage * (this.isPvpLive ? 0.6 : 0.45));
        } else if (
          pr.targetTeam === 'player' &&
          this.playerCmdHp > 0 &&
          Math.hypot(this.playerCmdX - pr.targetX, this.playerCmdZ - pr.targetZ) < 1.8
        ) {
          this.applyDamageToPlayerCommander(pr.damage * 0.55);
        }
        this.projectiles.splice(i, 1);
      } else {
        const px = THREE.MathUtils.lerp(pr.startX, pr.targetX, pr.progress);
        const pz = THREE.MathUtils.lerp(pr.startZ, pr.targetZ, pr.progress);
        const py = 1.2 + Math.sin(pr.progress * Math.PI) * 3.8;
        pr.mesh.position.set(px, py, pz);

        const nextP = Math.min(1, pr.progress + 0.03);
        const nx = THREE.MathUtils.lerp(pr.startX, pr.targetX, nextP);
        const nz = THREE.MathUtils.lerp(pr.startZ, pr.targetZ, nextP);
        const ny = 1.2 + Math.sin(nextP * Math.PI) * 3.8;
        pr.mesh.lookAt(nx, ny, nz);
      }
    }

    this.checkBattleOutcome();

    this.snapshotTimer += dt;
    if (this.snapshotTimer >= 0.12) {
      this.snapshotTimer = 0;
      this.emitSnapshot();
    }
  }

  private updateCameraPosition(dt: number) {
    const followX = this.isBattleActive ? this.playerCmdX * 0.35 : 0;
    const x = followX + Math.sin(this.cameraAngleY) * Math.cos(this.cameraAngleX) * this.currentDistance;
    const y = Math.sin(this.cameraAngleX) * this.currentDistance;
    const z = Math.cos(this.cameraAngleY) * Math.cos(this.cameraAngleX) * this.currentDistance;

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeIntensity > 0.005) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 10.0, dt || 0.016);
    }

    this.camera.position.set(x + shakeX, y + shakeY, z);
    this.camera.lookAt(followX, 0.8, 0);
  }

  private bindEvents() {
    const dom = this.renderer.domElement;

    const isTextInputFocused = () => {
      const tag = document.activeElement?.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTextInputFocused()) return;
      this.keysPressed.add(e.code);
      if (e.key) this.keysPressed.add(e.key.toLowerCase());
      if (
        this.isBattleActive &&
        !this.battleFinished &&
        (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight')
      ) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      this.keysPressed.delete(e.code);
      if (e.key) this.keysPressed.delete(e.key.toLowerCase());
    };
    const onWindowBlur = () => {
      this.keysPressed.clear();
      this.joystickVec = { x: 0, z: 0 };
    };

    const onPointerDown = (e: PointerEvent) => {
      this.isDragging = true;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.prevMouseX = e.clientX;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (this.isDragging) {
        const deltaX = e.clientX - this.prevMouseX;
        this.targetAngleY -= deltaX * 0.006;
        this.prevMouseX = e.clientX;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (
        this.isDragging &&
        Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) < 7 &&
        this.isBattleActive
      ) {
        const rect = dom.getBoundingClientRect();
        _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_mouse, this.camera);
        if (_raycaster.ray.intersectPlane(_groundPlane, _hitPoint)) {
          const cx = THREE.MathUtils.clamp(_hitPoint.x, -17.5, 17.5);
          const cz = THREE.MathUtils.clamp(_hitPoint.z, -9.5, 9.5);
          this.playerClickTarget = { x: cx, z: cz };
          this.clickTargetMarker.position.set(cx, 0.06, cz);
          this.clickTargetMarker.visible = true;
        }
      }
      this.isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (this.callbacks.onZoomWheel) {
        e.preventDefault();
        this.callbacks.onZoomWheel(e.deltaY > 0 ? -0.1 : 0.1);
      }
    };

    const onResize = () => {
      if (!this.container || this.isDestroyed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('resize', onResize);

    this.cleanupListeners = () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);
    };
  }

  private cleanupListeners: (() => void) | null = null;

  private startLoop() {
    const tick = () => {
      if (this.isDestroyed) return;
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.getElapsedTime();

      if (this.autoOrbit && !this.isDragging) {
        this.targetAngleY += dt * 0.12;
      }

      this.currentDistance = THREE.MathUtils.damp(this.currentDistance, this.targetDistance, 6.5, dt);
      this.cameraAngleX = THREE.MathUtils.damp(this.cameraAngleX, this.targetAngleX, 6.0, dt);
      this.cameraAngleY = THREE.MathUtils.damp(this.cameraAngleY, this.targetAngleY, 8.0, dt);
      this.updateCameraPosition(dt);

      // Animate falling rain drops during Storm Weather
      if (this.rainSystem && this.rainSystem.visible) {
        const posAttr = this.rainSystem.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          let ry = posAttr.getY(i) - dt * 16.5;
          if (ry < 0) ry = 16;
          posAttr.setY(i, ry);
        }
        posAttr.needsUpdate = true;
      }

      // Gentle drifting clouds, flickering braziers, brook shimmer, & pollen motes
      for (const c of this.clouds) {
        c.group.position.x += c.speed * dt;
        if (c.group.position.x > 46) c.group.position.x = -46;
      }
      for (let i = 0; i < this.campFlames.length; i++) {
        const fl = this.campFlames[i];
        fl.scale.y = 0.85 + Math.sin(elapsed * 14 + i * 2) * 0.25;
        fl.scale.x = 0.9 + Math.cos(elapsed * 11 + i) * 0.12;
      }
      for (let i = 0; i < this.campBanners.length; i++) {
        const bn = this.campBanners[i];
        bn.rotation.y = Math.sin(elapsed * 3.8 + i * 1.4) * 0.22;
        bn.rotation.z = Math.cos(elapsed * 4.4 + i) * 0.08;
      }
      if (this.brookMesh) {
        const mat = this.brookMesh.material as THREE.MeshPhysicalMaterial;
        mat.opacity = 0.82 + Math.sin(elapsed * 2.5) * 0.06;
      }
      for (const m of this.motes) {
        m.mesh.position.y = m.baseY + Math.sin(elapsed * 1.4 + m.phase) * 0.45;
        m.mesh.position.x += Math.cos(elapsed * 0.7 + m.phase) * dt * 0.35;
      }

      // Multi-harmonic rolling breeze across meadow grass tufts
      if (this.grassInstances && !isSoftwareGl) {
        for (let i = 0; i < this.grassData.length; i++) {
          const gd = this.grassData[i];
          this.grassDummy.position.set(gd.x, 0, gd.z);
          this.grassDummy.rotation.set(
            Math.cos(elapsed * 1.9 + gd.phase + gd.z * 0.3) * 0.1,
            gd.phase,
            Math.sin(elapsed * 2.5 + gd.phase + gd.x * 0.28) * 0.2
          );
          this.grassDummy.scale.setScalar(gd.scale);
          this.grassDummy.updateMatrix();
          this.grassInstances.setMatrixAt(i, this.grassDummy.matrix);
        }
        this.grassInstances.instanceMatrix.needsUpdate = true;
      }

      this.updateBattleSimulation(dt, elapsed);

      // Update Glowing Sword Slash Arcs
      for (let i = this.slashArcs.length - 1; i >= 0; i--) {
        const arc = this.slashArcs[i];
        arc.age += dt;
        const t = arc.age / arc.maxAge;
        if (t >= 1) {
          this.effectsGroup.remove(arc.mesh);
          this.slashArcs.splice(i, 1);
        } else {
          arc.mesh.rotation.z = arc.startAngle - t * Math.PI * 0.85 * arc.spinDir;
          arc.mesh.scale.setScalar(0.95 + t * 0.45);
          arc.mat.opacity = 0.9 * (1 - t);
        }
      }

      // Update Shockwaves & Sparks
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.age += dt;
        const t = sw.age / sw.maxAge;
        if (t >= 1) {
          this.effectsGroup.remove(sw.mesh);
          this.shockwaves.splice(i, 1);
        } else {
          const s = 1 + t * sw.maxScale;
          sw.mesh.scale.set(s, s, 1);
          sw.mat.opacity = 0.85 * (1 - t);
        }
      }

      // Update Pooled Sparks, Dust Clouds & Death Embers
      for (let i = this.vfxParticles.length - 1; i >= 0; i--) {
        const vp = this.vfxParticles[i];
        vp.age += dt;
        const t = vp.age / vp.maxAge;
        if (t >= 1) {
          this.effectsGroup.remove(vp.mesh);
          vp.mat.dispose();
          this.vfxParticles.splice(i, 1);
        } else {
          vp.mesh.position.x += vp.vx * dt;
          vp.mesh.position.y += vp.vy * dt;
          vp.mesh.position.z += vp.vz * dt;
          if (vp.mesh.position.y < 0.06) {
            vp.mesh.position.y = 0.06;
            vp.vy = Math.abs(vp.vy) * 0.25;
          }
          vp.vy -= vp.gravity * dt;
          vp.vx *= vp.drag;
          vp.vz *= vp.drag;
          const nextScale = Math.max(0.05, vp.mesh.scale.x + vp.growRate * dt);
          vp.mesh.scale.setScalar(nextScale);
          vp.mat.opacity = vp.baseOpacity * (1 - t);
        }
      }

      this.renderer.render(this.scene, this.camera);

      if (isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.isDestroyed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 60);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public destroy() {
    this.isDestroyed = true;
    this.cleanupListeners?.();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.renderer.dispose();
    if (this.renderer.domElement && this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}
