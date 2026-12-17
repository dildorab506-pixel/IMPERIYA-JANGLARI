import * as THREE from 'three';
import { TroopUnitType } from '../types/game';

export interface AnimatedRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  torso?: THREE.Object3D;
  head?: THREE.Object3D;
  leftLeg?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  leftKnee?: THREE.Object3D;
  rightKnee?: THREE.Object3D;
  leftFoot?: THREE.Object3D;
  rightFoot?: THREE.Object3D;
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  horseLegs?: THREE.Object3D[];
  horseKnees?: THREE.Object3D[];
  horseNeck?: THREE.Object3D;
  horseTail?: THREE.Object3D;
  cape?: THREE.Object3D;
  banner?: THREE.Object3D;
  shadowDisc?: THREE.Mesh;
  shieldAura?: THREE.Mesh;
  hpBarGroup?: THREE.Group;
  hpBarFill?: THREE.Mesh;
  hpBarWidth?: number;
}

let cachedShadowTex: THREE.CanvasTexture | null = null;
let cachedLamellarTex: THREE.CanvasTexture | null = null;
let cachedChainmailTex: THREE.CanvasTexture | null = null;
const cachedPavilionTex = new Map<number, THREE.CanvasTexture>();
let cachedSpearheadGeo: THREE.ExtrudeGeometry | null = null;
let cachedScimitarGeo: THREE.ExtrudeGeometry | null = null;

function getShadowTexture(): THREE.CanvasTexture {
  if (cachedShadowTex) return cachedShadowTex;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  cachedShadowTex = new THREE.CanvasTexture(canvas);
  return cachedShadowTex;
}

/**
 * Procedural riveted lamellar armor scale texture matching the Timurid/Eurasian cuirass & tassets.
 */
function getLamellarTexture(): THREE.CanvasTexture {
  if (cachedLamellarTex) return cachedLamellarTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 10;
  const rows = 10;
  const cw = 256 / cols;
  const ch = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw + 1.5;
      const y = r * ch + 1.5;
      const w = cw - 3;
      const h = ch - 3;

      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, '#cbd5e1');
      grad.addColorStop(0.45, '#64748b');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Twin brass/gold rivets at top of each scale
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(x + w * 0.3, y + 4.5, 1.6, 0, Math.PI * 2);
      ctx.arc(x + w * 0.7, y + 4.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  cachedLamellarTex = new THREE.CanvasTexture(canvas);
  cachedLamellarTex.colorSpace = THREE.SRGBColorSpace;
  cachedLamellarTex.wrapS = THREE.RepeatWrapping;
  cachedLamellarTex.wrapT = THREE.RepeatWrapping;
  return cachedLamellarTex;
}

/**
 * Procedural interlocking chainmail texture for helmet aventails and sleeves.
 */
function getChainmailTexture(): THREE.CanvasTexture {
  if (cachedChainmailTex) return cachedChainmailTex;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.4;
  for (let y = 4; y < 128; y += 8) {
    const offset = (y / 8) % 2 === 0 ? 0 : 4;
    for (let x = 4; x < 128; x += 8) {
      ctx.beginPath();
      ctx.arc(x + offset, y, 3.2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  cachedChainmailTex = new THREE.CanvasTexture(canvas);
  cachedChainmailTex.colorSpace = THREE.SRGBColorSpace;
  cachedChainmailTex.wrapS = THREE.RepeatWrapping;
  cachedChainmailTex.wrapT = THREE.RepeatWrapping;
  cachedChainmailTex.repeat.set(3, 2);
  return cachedChainmailTex;
}

/**
 * Procedural striped woven pavilion canvas texture with stitched seams & gold embroidery border.
 */
function getPavilionCanvasTexture(factionColorHex: number): THREE.CanvasTexture {
  const existing = cachedPavilionTex.get(factionColorHex);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const accentHex = '#' + factionColorHex.toString(16).padStart(6, '0');

  ctx.fillStyle = '#ede2c8';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven linen grain
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120, 90, 50, 0.06)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }

  // Alternating vertical royal heraldic stripes
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 1) {
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.86;
      ctx.fillRect(i * 32, 0, 32, 256);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = 'rgba(72, 48, 24, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(i * 32, 0);
    ctx.lineTo(i * 32, 256);
    ctx.stroke();
  }

  // Gold filigree border band along lower hem
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 224, 256, 10);
  ctx.fillStyle = '#fde047';
  for (let x = 8; x < 256; x += 16) {
    ctx.beginPath();
    ctx.arc(x, 229, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cachedPavilionTex.set(factionColorHex, tex);
  return tex;
}

/**
 * Beveled 3D double-barbed eastern spearhead geometry.
 */
function getSpearheadGeometry(): THREE.ExtrudeGeometry {
  if (cachedSpearheadGeo) return cachedSpearheadGeo;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.055, 0.06);
  s.lineTo(0.075, 0.03);
  s.lineTo(0.042, 0.14);
  s.lineTo(0.06, 0.22);
  s.lineTo(0, 0.42);
  s.lineTo(-0.06, 0.22);
  s.lineTo(-0.042, 0.14);
  s.lineTo(-0.075, 0.03);
  s.lineTo(-0.055, 0.06);
  s.closePath();

  cachedSpearheadGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  cachedSpearheadGeo.center();
  return cachedSpearheadGeo;
}

/**
 * Beveled 3D curved shamshir / scimitar blade geometry.
 */
function getScimitarGeometry(): THREE.ExtrudeGeometry {
  if (cachedScimitarGeo) return cachedScimitarGeo;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.04, 0.28, 0.14, 0.62);
  s.quadraticCurveTo(0.17, 0.72, 0.21, 0.76);
  s.quadraticCurveTo(0.11, 0.71, 0.08, 0.6);
  s.quadraticCurveTo(-0.01, 0.28, -0.035, 0);
  s.closePath();

  cachedScimitarGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  cachedScimitarGeo.translate(0, 0, -0.006);
  return cachedScimitarGeo;
}

/**
 * Curved multi-blade 3D grass tuft BufferGeometry with root-to-tip vertex shading.
 * Replaces stiff single-cone pins with lush natural meadow grass clumps.
 */
export function createGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const rootColor = new THREE.Color(0x1f5318);
  const midColor = new THREE.Color(0x479e2d);
  const tipColor = new THREE.Color(0x9be54b);

  const bladeCount = 6;
  let vertOffset = 0;

  for (let b = 0; b < bladeCount; b++) {
    const yaw = (b / bladeCount) * Math.PI * 2 + (b % 2) * 0.25;
    const baseDist = 0.035 + (b % 3) * 0.025;
    const height = 0.34 + (b % 3) * 0.095;
    const lean = 0.14 + (b % 2) * 0.08;
    const halfW = 0.034;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const perpX = -sinY;
    const perpZ = cosY;

    const ox = cosY * baseDist;
    const oz = sinY * baseDist;

    // Row 0: Root (2 verts)
    const rLx = ox - perpX * halfW;
    const rLz = oz - perpZ * halfW;
    const rRx = ox + perpX * halfW;
    const rRz = oz + perpZ * halfW;

    // Row 1: Mid curve (2 verts)
    const midX = ox + cosY * lean * 0.38;
    const midZ = oz + sinY * lean * 0.38;
    const midY = height * 0.54;
    const mLx = midX - perpX * halfW * 0.58;
    const mLz = midZ - perpZ * halfW * 0.58;
    const mRx = midX + perpX * halfW * 0.58;
    const mRz = midZ + perpZ * halfW * 0.58;

    // Row 2: Tapered arching tip (1 vert)
    const tipX = ox + cosY * lean;
    const tipZ = oz + sinY * lean;
    const tipY = height;

    const nX = cosY * 0.35;
    const nY = 0.85;
    const nZ = sinY * 0.35;

    positions.push(
      rLx, 0, rLz,
      rRx, 0, rRz,
      mLx, midY, mLz,
      mRx, midY, mRz,
      tipX, tipY, tipZ
    );

    for (let k = 0; k < 5; k++) normals.push(nX, nY, nZ);

    colors.push(
      rootColor.r, rootColor.g, rootColor.b,
      rootColor.r, rootColor.g, rootColor.b,
      midColor.r, midColor.g, midColor.b,
      midColor.r, midColor.g, midColor.b,
      tipColor.r, tipColor.g, tipColor.b
    );

    indices.push(
      vertOffset + 0, vertOffset + 1, vertOffset + 2,
      vertOffset + 1, vertOffset + 3, vertOffset + 2,
      vertOffset + 2, vertOffset + 3, vertOffset + 4
    );

    vertOffset += 5;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a contoured 3D wildflower blossom + stem cluster BufferGeometry.
 */
export function createWildflowerGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const stemCol = new THREE.Color(0x2f6b22);
  const petalCol = new THREE.Color(0xffffff);
  let offset = 0;

  // Stem prism
  const sW = 0.015;
  const sH = 0.28;
  positions.push(-sW, 0, 0, sW, 0, 0, 0, sH, sW * 0.4);
  colors.push(
    stemCol.r, stemCol.g, stemCol.b,
    stemCol.r, stemCol.g, stemCol.b,
    stemCol.r, stemCol.g, stemCol.b
  );
  indices.push(offset, offset + 1, offset + 2);
  offset += 3;

  // 5 angled flower petals around center at y = sH
  const petals = 5;
  for (let p = 0; p < petals; p++) {
    const a0 = (p / petals) * Math.PI * 2;
    const a1 = a0 + 0.55;
    const rOut = 0.11;
    positions.push(
      0, sH, 0,
      Math.cos(a0) * rOut, sH + 0.045, Math.sin(a0) * rOut,
      Math.cos(a1) * rOut, sH + 0.045, Math.sin(a1) * rOut
    );
    for (let k = 0; k < 3; k++) colors.push(petalCol.r, petalCol.g, petalCol.b);
    indices.push(offset, offset + 1, offset + 2);
    offset += 3;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createContactShadow(radius: number): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: getShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  return mesh;
}

let cachedHpBgMat: THREE.MeshBasicMaterial | null = null;
let cachedHpBorderMat: THREE.MeshBasicMaterial | null = null;

function createCompactHealthBar(
  isAlly: boolean,
  isCommander: boolean,
  yOffset: number
): { hpBarGroup: THREE.Group; hpBarFill: THREE.Mesh; hpBarWidth: number } {
  const width = isCommander ? 0.92 : 0.56;
  const height = isCommander ? 0.088 : 0.062;
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, yOffset, 0);

  if (!cachedHpBgMat) {
    cachedHpBgMat = new THREE.MeshBasicMaterial({
      color: 0x090d16,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
  }
  if (!cachedHpBorderMat) {
    cachedHpBorderMat = new THREE.MeshBasicMaterial({
      color: 0x334155,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
  }

  const border = new THREE.Mesh(new THREE.PlaneGeometry(width + 0.05, height + 0.045), cachedHpBorderMat);
  border.position.z = -0.002;
  hpBarGroup.add(border);

  const bg = new THREE.Mesh(new THREE.PlaneGeometry(width, height), cachedHpBgMat);
  bg.position.z = 0;
  hpBarGroup.add(bg);

  const fillColor = isCommander ? (isAlly ? 0x22d3ee : 0xfb7185) : isAlly ? 0x38bdf8 : 0xef4444;
  const fillMat = new THREE.MeshBasicMaterial({
    color: fillColor,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  const hpBarFill = new THREE.Mesh(new THREE.PlaneGeometry(width, height * 0.78), fillMat);
  hpBarFill.position.z = 0.004;
  hpBarGroup.add(hpBarFill);

  return { hpBarGroup, hpBarFill, hpBarWidth: width };
}

/**
 * Creates a sculpted 3D curved cloth cloak (not a flat 2D plane) using a segmented curved shell.
 */
function buildSculptedCloak(width: number, height: number, colorHex: number): THREE.Mesh {
  const segW = 6;
  const segH = 8;
  const geo = new THREE.PlaneGeometry(width, height, segW, segH);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const normY = 0.5 - y / height; // 0 at shoulders, 1 at bottom hem
    // Arch backward & flare outward near bottom hem + vertical fabric pleats
    const flareX = x * (1 + normY * 0.34);
    const pleatZ = Math.cos((x / (width * 0.5)) * Math.PI * 2.2) * (0.018 + normY * 0.032);
    const drapeZ = -normY * normY * 0.14 + pleatZ;
    pos.setXYZ(i, flareX, y, drapeZ);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    roughness: 0.72,
    metalness: 0.08,
  });
  return new THREE.Mesh(geo, mat);
}

/**
 * Adds a heroic sculpted warrior helmet with royal turban wrap, gold nasal crest,
 * spire finial, curved flowing horsehair plume, and 3D chainmail aventail.
 */
function buildHeroicHelmet(
  parent: THREE.Object3D,
  options: {
    yOffset: number;
    domeMat: THREE.Material;
    goldMat: THREE.Material;
    turbanMat: THREE.Material;
    chainMat: THREE.Material;
    plumeMat: THREE.Material;
    gemMat: THREE.Material;
    isRoyal?: boolean;
  }
) {
  const { yOffset, domeMat, goldMat, turbanMat, chainMat, plumeMat, gemMat, isRoyal } = options;
  const helmGroup = new THREE.Group();
  helmGroup.position.y = yOffset;

  // Pointed fluted steel skullcap
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.155, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65),
    domeMat
  );
  dome.scale.set(1, 1.15, 1.04);
  dome.castShadow = true;
  helmGroup.add(dome);

  // Sculpted radial steel helmet ribs (4 crossed arches)
  for (let r = 0; r < 4; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.011, 5, 14, Math.PI), goldMat);
    rib.rotation.y = (r * Math.PI) / 4;
    rib.scale.set(1, 1.15, 1);
    helmGroup.add(rib);
  }

  // Wrapped silk turban / padded brow band around helmet rim
  const turbanWrap = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.032, 8, 18), turbanMat);
  turbanWrap.rotation.x = Math.PI / 2;
  turbanWrap.position.y = 0.01;
  helmGroup.add(turbanWrap);

  // Diagonal fold across the turban wrap
  const turbanFold = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.022, 6, 16), turbanMat);
  turbanFold.rotation.x = Math.PI / 2 + 0.16;
  turbanFold.rotation.y = 0.25;
  turbanFold.position.y = 0.022;
  helmGroup.add(turbanFold);

  // Golden forehead diadem crest + nasal guard
  const browCrest = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.12, 4), goldMat);
  browCrest.position.set(0, 0.075, 0.158);
  browCrest.rotation.x = 0.15;
  helmGroup.add(browCrest);

  const nasalBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.085, 0.02), goldMat);
  nasalBar.position.set(0, -0.025, 0.162);
  helmGroup.add(nasalBar);

  if (isRoyal) {
    const browGem = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), gemMat);
    browGem.position.set(0, 0.055, 0.175);
    helmGroup.add(browGem);
  }

  // Golden spire finial + orb collar
  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.045, 8), goldMat);
  finialBase.position.y = 0.175;
  helmGroup.add(finialBase);

  const finialSpire = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 8), goldMat);
  finialSpire.position.y = 0.245;
  helmGroup.add(finialSpire);

  // Sculpted flowing arched horsehair plume via TubeGeometry
  const plumeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.27, 0),
    new THREE.Vector3(0, 0.34, -0.08),
    new THREE.Vector3(0, 0.28, -0.2),
    new THREE.Vector3(0, 0.14, -0.27),
  ]);
  const plumeBody = new THREE.Mesh(new THREE.TubeGeometry(plumeCurve, 10, 0.036, 7, false), plumeMat);
  plumeBody.castShadow = true;
  helmGroup.add(plumeBody);

  const plumeTip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 7), plumeMat);
  plumeTip.position.set(0, 0.07, -0.29);
  plumeTip.rotation.x = Math.PI * 0.88;
  helmGroup.add(plumeTip);

  // 3D Chainmail Aventail draped around cheeks, neck & upper back
  const aventail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.154, 0.185, 0.21, 14, 1, true, Math.PI * 0.24, Math.PI * 1.52),
    chainMat
  );
  aventail.position.set(0, -0.095, -0.01);
  helmGroup.add(aventail);

  parent.add(helmGroup);
}

/**
 * Adds a sculpted 3-plate winged eagle pauldron shoulder guard.
 */
function buildEaglePauldron(
  parent: THREE.Object3D,
  side: -1 | 1,
  pos: [number, number, number],
  plateMat: THREE.Material,
  goldMat: THREE.Material,
  scaleFactor = 1.0
) {
  const p = new THREE.Group();
  p.position.set(pos[0], pos[1], pos[2]);
  p.scale.setScalar(scaleFactor);

  // Upper eagle head crest cap
  const upperCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    goldMat
  );
  upperCap.rotation.z = -side * 0.55;
  upperCap.castShadow = true;
  p.add(upperCap);

  // Sculpted eagle brow/beak ridge facing outward
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 5), goldMat);
  beak.position.set(side * 0.09, 0.015, 0.05);
  beak.rotation.z = -side * 1.3;
  beak.rotation.y = side * 0.35;
  p.add(beak);

  // Two overlapping steel/gold shoulder lames beneath the eagle cap
  for (let l = 1; l <= 2; l++) {
    const lame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095 + l * 0.014, 0.11 + l * 0.015, 0.055, 10, 1, false, -0.8, Math.PI * 1.25),
      plateMat
    );
    lame.position.set(side * l * 0.025, -l * 0.055, 0);
    lame.rotation.z = -side * 0.42;
    lame.rotation.y = side > 0 ? Math.PI * 0.35 : -Math.PI * 0.65;
    p.add(lame);
  }

  parent.add(p);
}

/**
 * Adds a 3D round bossed & riveted battle shield to an arm or back.
 */
function buildOrnateShield(
  radius: number,
  bodyMat: THREE.Material,
  rimMat: THREE.Material,
  goldMat: THREE.Material,
  gemMat?: THREE.Material
): THREE.Group {
  const s = new THREE.Group();

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.96, 0.045, 16), bodyMat);
  disc.rotation.z = Math.PI / 2;
  disc.castShadow = true;
  s.add(disc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.01, 0.024, 8, 20), rimMat);
  rim.rotation.y = Math.PI / 2;
  s.add(rim);

  const umbo = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), goldMat);
  umbo.rotation.z = -Math.PI / 2;
  umbo.position.x = 0.022;
  s.add(umbo);

  if (gemMat) {
    const centerGem = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.12, 8, 6), gemMat);
    centerGem.position.x = 0.075;
    s.add(centerGem);
  }

  // 4 perimeter studs
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), goldMat);
    stud.position.set(0.026, Math.cos(ang) * radius * 0.72, Math.sin(ang) * radius * 0.72);
    s.add(stud);
  }

  return s;
}

/**
 * Procedural atmospheric daylight sky dome texture with sunlit horizon haze and wispy cirrus clouds.
 */
export function createSkyDomeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0f3668');
  grad.addColorStop(0.24, '#2563a8');
  grad.addColorStop(0.46, '#5ca8dc');
  grad.addColorStop(0.61, '#bde0f2');
  grad.addColorStop(0.71, '#fef0c7');
  grad.addColorStop(0.82, '#e2e8d5');
  grad.addColorStop(1, '#7ea87b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 24; i++) {
    const cx = Math.random() * 1024;
    const cy = 90 + Math.random() * 170;
    const rw = 90 + Math.random() * 180;
    const rh = 10 + Math.random() * 18;
    const cloudGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rw * 0.5);
    cloudGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    cloudGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw * 0.5, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const sunGlow = ctx.createRadialGradient(700, 290, 14, 700, 290, 220);
  sunGlow.addColorStop(0, 'rgba(255, 252, 224, 0.92)');
  sunGlow.addColorStop(0.25, 'rgba(254, 240, 138, 0.45)');
  sunGlow.addColorStop(0.6, 'rgba(253, 186, 116, 0.16)');
  sunGlow.addColorStop(1, 'rgba(253, 224, 150, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 1024, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural CanvasTexture for lush sunlit green meadow grass with clover patches, wildflowers & war road.
 */
export function createMeadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(512, 512, 60, 512, 512, 700);
  grad.addColorStop(0, '#448f35');
  grad.addColorStop(0.55, '#2e6e26');
  grad.addColorStop(1, '#1c4719');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 220; i++) {
    const cx = Math.random() * 1024;
    const cy = Math.random() * 1024;
    const r = 18 + Math.random() * 58;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(
      0,
      i % 3 === 0
        ? 'rgba(132, 204, 22, 0.19)'
        : i % 3 === 1
        ? 'rgba(20, 60, 20, 0.22)'
        : 'rgba(250, 204, 21, 0.08)'
    );
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  for (let i = 0; i < 20000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const w = 1.4 + Math.random() * 3.0;
    const h = 3 + Math.random() * 8.0;
    const roll = Math.random();
    if (roll < 0.42) {
      ctx.fillStyle = 'rgba(134, 239, 172, 0.17)';
    } else if (roll < 0.78) {
      ctx.fillStyle = 'rgba(14, 40, 14, 0.24)';
    } else if (roll < 0.955) {
      ctx.fillStyle = 'rgba(163, 230, 53, 0.18)';
    } else if (roll < 0.985) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(253, 224, 71, 0.65)' : 'rgba(255, 255, 255, 0.55)';
    } else {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.5)';
    }
    ctx.fillRect(x, y, w, h);
  }

  const pathGrad = ctx.createLinearGradient(0, 444, 0, 580);
  pathGrad.addColorStop(0, 'rgba(92, 68, 42, 0)');
  pathGrad.addColorStop(0.25, 'rgba(104, 78, 48, 0.45)');
  pathGrad.addColorStop(0.5, 'rgba(128, 96, 58, 0.72)');
  pathGrad.addColorStop(0.75, 'rgba(104, 78, 48, 0.45)');
  pathGrad.addColorStop(1, 'rgba(92, 68, 42, 0)');
  ctx.fillStyle = pathGrad;
  ctx.fillRect(0, 444, 1024, 136);

  ctx.fillStyle = 'rgba(72, 50, 28, 0.28)';
  ctx.fillRect(0, 488, 1024, 8);
  ctx.fillRect(0, 528, 1024, 8);

  for (let i = 0; i < 540; i++) {
    const px = Math.random() * 1024;
    const py = 462 + Math.random() * 100;
    ctx.fillStyle = Math.random() > 0.48 ? 'rgba(214, 198, 174, 0.36)' : 'rgba(58, 42, 26, 0.4)';
    ctx.beginPath();
    ctx.arc(px, py, 1 + Math.random() * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Procedural Rock texture for realistic meadow boulders.
 */
export function createRockTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#57534e';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(214, 211, 209, 0.16)' : 'rgba(28, 25, 23, 0.28)';
    ctx.fillRect(x, y, 4 + Math.random() * 12, 3 + Math.random() * 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Layered distant sculpted alpine mountain peaks framing the horizon.
 */
export function buildDistantMountains(): THREE.Group {
  const group = new THREE.Group();
  const nearRockMat = new THREE.MeshStandardMaterial({ color: 0x3b495e, roughness: 0.92, metalness: 0.05 });
  const farHazeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95, metalness: 0.02 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62, metalness: 0.06 });

  const count = 34;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const isFar = i % 2 === 1;
    const dist = isFar ? 66 + (i % 3) * 6 : 51 + (i % 3) * 5;
    const height = (isFar ? 15 : 10) + (i % 4) * 4.5 + Math.random() * 3.5;
    const radius = (isFar ? 10 : 7.5) + (i % 3) * 2.5;

    const peakGroup = new THREE.Group();
    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 7),
      isFar ? farHazeMat : nearRockMat
    );
    mountain.position.y = height * 0.42;
    mountain.rotation.y = Math.random() * Math.PI;
    peakGroup.add(mountain);

    if (height > 12.5) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.36, height * 0.36, 7), snowMat);
      cap.position.y = height * 0.74;
      cap.rotation.y = mountain.rotation.y;
      peakGroup.add(cap);
    }

    peakGroup.position.set(Math.cos(ang) * dist, -0.5, Math.sin(ang) * dist * 0.8);
    group.add(peakGroup);
  }
  return group;
}

/**
 * Soft drifting 3D sky cloud cluster.
 */
export function buildCloudCluster(scale: number): THREE.Group {
  const cloud = new THREE.Group();
  cloud.scale.setScalar(scale);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.88,
  });
  const puffs: [number, number, number, number][] = [
    [0, 0, 0, 1.4],
    [1.1, -0.15, 0.2, 1.05],
    [-1.15, -0.18, -0.1, 1.0],
    [0.45, 0.35, -0.2, 0.95],
    [-0.4, 0.25, 0.25, 0.85],
  ];
  puffs.forEach(([px, py, pz, r]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
    m.position.set(px, py, pz);
    m.scale.set(1.2, 0.72, 1.0);
    cloud.add(m);
  });
  return cloud;
}

/**
 * Builds an upgraded multi-part 3D Imperial War Camp Pavilion & Fortified Outpost.
 */
export function buildWarCampPavilion(
  colorHex: number,
  inward: number,
  isSoftwareGl: boolean
): { group: THREE.Group; banners: THREE.Mesh[]; flames: THREE.Mesh[] } {
  const camp = new THREE.Group();
  const banners: THREE.Mesh[] = [];
  const flames: THREE.Mesh[] = [];

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.84, metalness: 0.05 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2212, roughness: 0.88, metalness: 0.04 });
  const flagMat = new THREE.MeshStandardMaterial({ color: colorHex, side: THREE.DoubleSide, roughness: 0.56 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.26, metalness: 0.88 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.86 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc2a878, roughness: 0.92, metalness: 0.02 });
  const pavilionTex = getPavilionCanvasTexture(colorHex);
  const canvasStripedMat = new THREE.MeshStandardMaterial({
    map: pavilionTex,
    roughness: 0.82,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const creamCanvasMat = new THREE.MeshStandardMaterial({
    color: 0xebe0c7,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const rugMat = new THREE.MeshStandardMaterial({
    color: colorHex === 0x0284c7 ? 0x7f1d1d : 0x1e3a8a,
    roughness: 0.9,
  });

  // 1. GRAND OCTAGONAL IMPERIAL COMMAND PAVILION (centered around x = -0.8 * inward, z = 3.6)
  const tentX = -0.85 * inward;
  const tentZ = 3.6;
  const tent = new THREE.Group();
  tent.position.set(tentX, 0, tentZ);

  // Interior timber platform & embroidered battle carpet
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.62, 0.08, 8), rugMat);
  rug.position.y = 0.04;
  rug.receiveShadow = !isSoftwareGl;
  tent.add(rug);

  // Wooden strategy table & glowing war lantern inside the open tent entrance
  const warTable = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.45, 8), darkWoodMat);
  warTable.position.set(0.25 * inward, 0.26, 0);
  tent.add(warTable);
  const mapRoll = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.32), creamCanvasMat);
  mapRoll.position.set(0.25 * inward, 0.5, 0);
  tent.add(mapRoll);

  // Open octagonal wall panels (leaving front archway facing inward toward the battlefield)
  const wallPanelCount = 7;
  const wallR = 1.48;
  for (let i = 0; i < wallPanelCount; i++) {
    // Skip facing angle toward inward (+x if inward===1, -x if inward===-1)
    const ang = ((i + 0.5) / 8) * Math.PI * 2 + (inward > 0 ? Math.PI * 0.125 : Math.PI * 1.125);
    const px = Math.cos(ang) * wallR;
    const pz = Math.sin(ang) * wallR;

    const wallPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.42, 1.15), creamCanvasMat);
    wallPanel.position.set(px, 0.72, pz);
    wallPanel.rotation.y = -ang;
    wallPanel.castShadow = !isSoftwareGl;
    wallPanel.receiveShadow = !isSoftwareGl;
    tent.add(wallPanel);

    // Timber corner support pole at every vertex
    const postAng = ang + Math.PI / 8;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 1.56, 6), woodMat);
    post.position.set(Math.cos(postAng) * (wallR + 0.04), 0.78, Math.sin(postAng) * (wallR + 0.04));
    post.castShadow = !isSoftwareGl;
    tent.add(post);

    // Taut guy-rope + angled wooden ground stake every other corner
    if (i % 2 === 0) {
      const rx0 = Math.cos(postAng) * (wallR + 0.12);
      const rz0 = Math.sin(postAng) * (wallR + 0.12);
      const rx1 = Math.cos(postAng) * (wallR + 0.78);
      const rz1 = Math.sin(postAng) * (wallR + 0.78);

      const ropeVec = new THREE.Vector3(rx1 - rx0, -1.48, rz1 - rz0);
      const ropeLen = ropeVec.length();
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, ropeLen, 4), ropeMat);
      rope.position.set((rx0 + rx1) * 0.5, 0.76, (rz0 + rz1) * 0.5);
      rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ropeVec.normalize());
      tent.add(rope);

      const stake = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 5), darkWoodMat);
      stake.position.set(rx1, 0.1, rz1);
      stake.rotation.z = Math.cos(postAng) * 0.35;
      stake.rotation.x = -Math.sin(postAng) * 0.35;
      tent.add(stake);
    }
  }

  // Tie-back draped curtain entrance flaps framing the doorway
  for (const side of [-1, 1]) {
    const flap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.4, 8), flagMat);
    flap.position.set(1.42 * inward, 0.74, side * 0.62);
    flap.rotation.z = inward * 0.12;
    flap.castShadow = !isSoftwareGl;
    tent.add(flap);
  }

  // Two-tier scalloped & ribbed steppe-pavilion roof
  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.32, 8), canvasStripedMat);
  lowerRoof.position.y = 2.08;
  lowerRoof.rotation.y = Math.PI / 8;
  lowerRoof.castShadow = !isSoftwareGl;
  tent.add(lowerRoof);

  const upperCanopy = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.85, 8), flagMat);
  upperCanopy.position.y = 2.78;
  upperCanopy.rotation.y = Math.PI / 8;
  upperCanopy.castShadow = !isSoftwareGl;
  tent.add(upperCanopy);

  // Scalloped eaves valance trim & golden roof ribs
  const valance = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.82, 0.24, 8, 1, true), flagMat);
  valance.position.y = 1.44;
  valance.rotation.y = Math.PI / 8;
  tent.add(valance);

  const eaveGoldBand = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.032, 6, 8), goldMat);
  eaveGoldBand.rotation.x = Math.PI / 2;
  eaveGoldBand.rotation.z = Math.PI / 8;
  eaveGoldBand.position.y = 1.54;
  tent.add(eaveGoldBand);

  // King-pole spire + golden finial + waving roof pennant
  const spirePole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.05, 1.2, 8), woodMat);
  spirePole.position.y = 3.55;
  tent.add(spirePole);

  const roofOrb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
  roofOrb.position.y = 3.24;
  tent.add(roofOrb);

  const roofFinial = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), goldMat);
  roofFinial.position.y = 4.24;
  tent.add(roofFinial);

  const roofPennant = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.44, 5, 2), flagMat);
  roofPennant.position.set(0.52 * inward, 3.85, 0);
  tent.add(roofPennant);
  banners.push(roofPennant);

  if (!isSoftwareGl) {
    const lanternLight = new THREE.PointLight(0xfbbf24, 1.35, 5.5, 2.0);
    lanternLight.position.set(0.15 * inward, 1.18, 0);
    tent.add(lanternLight);
  }
  camp.add(tent);

  // 2. SECONDARY GARRISON SCOUT WEDGE TENT
  const scoutTent = new THREE.Group();
  scoutTent.position.set(-1.35 * inward, 0, -4.4);
  scoutTent.rotation.y = inward * 0.42;

  const wedgeRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 1.75, 3), creamCanvasMat);
  wedgeRoof.rotation.z = Math.PI / 2;
  wedgeRoof.rotation.y = Math.PI / 2;
  wedgeRoof.scale.set(1, 0.9, 1.15);
  wedgeRoof.position.y = 0.48;
  wedgeRoof.castShadow = !isSoftwareGl;
  scoutTent.add(wedgeRoof);

  const ridgeBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.05, 6), woodMat);
  ridgeBeam.rotation.x = Math.PI / 2;
  ridgeBeam.position.y = 1.06;
  scoutTent.add(ridgeBeam);

  const scoutTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 1.8), flagMat);
  scoutTrim.position.y = 1.04;
  scoutTent.add(scoutTrim);
  camp.add(scoutTent);

  // 3. ROYAL BATTLE STANDARD POLE
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 3.85, 8), woodMat);
  pole.position.set(0.35 * inward, 1.92, -2.25);
  pole.castShadow = !isSoftwareGl;
  camp.add(pole);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 6), goldMat);
  finial.position.set(0.35 * inward, 3.98, -2.25);
  camp.add(finial);

  const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.96, 5, 2), flagMat);
  banner.position.set(1.16 * inward, 3.25, -2.25);
  camp.add(banner);
  banners.push(banner);

  // 4. STONE-RINGED CAMPFIRE & TRIPOD WAR BRAZIER
  const fireX = 0.72 * inward;
  const fireZ = -1.25;
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.13, 0),
      new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92 })
    );
    stone.position.set(fireX + Math.cos(a) * 0.42, 0.08, fireZ + Math.sin(a) * 0.42);
    camp.add(stone);
  }
  const brazierBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.19, 0.28, 10), ironMat);
  brazierBowl.position.set(fireX, 0.72, fireZ);
  camp.add(brazierBowl);

  for (let leg = 0; leg < 3; leg++) {
    const la = (leg / 3) * Math.PI * 2;
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.84, 5), ironMat);
    legMesh.position.set(fireX + Math.cos(la) * 0.22, 0.38, fireZ + Math.sin(la) * 0.22);
    legMesh.rotation.z = Math.cos(la) * 0.24;
    legMesh.rotation.x = -Math.sin(la) * 0.24;
    camp.add(legMesh);
  }

  const outerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.56, 7),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
  );
  outerFlame.position.set(fireX, 1.04, fireZ);
  camp.add(outerFlame);
  flames.push(outerFlame);

  const innerFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.36, 6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 })
  );
  innerFlame.position.set(fireX, 1.0, fireZ);
  camp.add(innerFlame);
  flames.push(innerFlame);

  if (!isSoftwareGl) {
    const fireLight = new THREE.PointLight(0xfb923c, 2.4, 9.5, 1.7);
    fireLight.position.set(fireX, 1.45, fireZ);
    camp.add(fireLight);
  }

  // 5. HALBERD & SHIELD WEAPON RACK
  for (const rz of [-0.15, 0.75]) {
    const rackPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.25, 6), woodMat);
    rackPost.position.set(0.45 * inward, 0.62, rz);
    camp.add(rackPost);
  }
  const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.15, 6), woodMat);
  rackBar.rotation.x = Math.PI / 2;
  rackBar.position.set(0.45 * inward, 0.92, 0.3);
  camp.add(rackBar);

  for (const sz of [0.05, 0.55]) {
    const rackShield = buildOrnateShield(
      0.27,
      flagMat,
      goldMat,
      goldMat
    );
    rackShield.position.set(0.51 * inward, 0.64, sz);
    if (inward < 0) rackShield.rotation.y = Math.PI;
    camp.add(rackShield);
  }

  // Leaning spears on the rack
  for (let sp = 0; sp < 3; sp++) {
    const spShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.65, 6), woodMat);
    spShaft.position.set(0.38 * inward, 0.82, 0.1 + sp * 0.2);
    spShaft.rotation.z = inward * 0.18;
    camp.add(spShaft);
    const spTip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 5), ironMat);
    spTip.position.set(0.24 * inward, 1.65, 0.1 + sp * 0.2);
    spTip.rotation.z = inward * 0.18;
    camp.add(spTip);
  }

  // 6. HOOPED WOODEN BARRELS & SUPPLY CHESTS
  for (let b = 0; b < 2; b++) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.58, 10), woodMat);
    barrel.position.set(-0.1 * inward + b * 0.52 * inward, 0.29, 1.45 + b * 0.28);
    barrel.castShadow = !isSoftwareGl;
    camp.add(barrel);

    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 12), ironMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(barrel.position.x, 0.44, barrel.position.z);
    camp.add(hoop);
  }

  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.48), darkWoodMat);
  crate.position.set(0.3 * inward, 0.22, 2.05);
  crate.rotation.y = 0.35;
  crate.castShadow = !isSoftwareGl;
  camp.add(crate);

  const crateBand = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.5), goldMat);
  crateBand.position.copy(crate.position);
  crateBand.position.y = 0.34;
  crateBand.rotation.copy(crate.rotation);
  camp.add(crateBand);

  return { group: camp, banners, flames };
}

/**
 * Builds a glowing 3D crescent slash arc mesh for sword strikes.
 */
export function buildSlashArcMesh(colorHex: number): { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial } {
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(1.1, 2.35, 24, 1, -Math.PI * 0.55, Math.PI * 1.1), mat);
  mesh.rotation.x = -Math.PI / 2;
  return { mesh, mat };
}

/**
 * Builds a crisp 3D Arrow oriented along +Z for lookAt flight trajectories.
 */
export function buildArrowMesh(isFire: boolean): THREE.Group {
  const arrow = new THREE.Group();

  const shaftMat = new THREE.MeshBasicMaterial({ color: isFire ? 0xfb923c : 0xd6b47c });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.74, 5), shaftMat);
  shaft.rotation.x = Math.PI / 2;
  arrow.add(shaft);

  const tipMat = new THREE.MeshBasicMaterial({ color: isFire ? 0xfef08a : 0xe2e8f0 });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 5), tipMat);
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 0.43;
  arrow.add(tip);

  if (isFire) {
    const ember = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.8 })
    );
    ember.position.z = 0.36;
    arrow.add(ember);
  }

  const fletchMat = new THREE.MeshBasicMaterial({
    color: isFire ? 0xef4444 : 0xf8fafc,
    side: THREE.DoubleSide,
  });
  const fletch = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.16), fletchMat);
  fletch.rotation.y = Math.PI / 2;
  fletch.position.z = -0.32;
  arrow.add(fletch);

  return arrow;
}

/**
 * Natural meadow oak/pine tree.
 */
export function buildMeadowTree(isPine: boolean, scale: number): THREE.Group {
  const tree = new THREE.Group();
  tree.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.9, metalness: 0.04 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: isPine ? 0x1b4332 : 0x2d6a4f,
    roughness: 0.84,
    metalness: 0.03,
  });
  const leafLightMat = new THREE.MeshStandardMaterial({
    color: isPine ? 0x2d6a4f : 0x40916c,
    roughness: 0.8,
    metalness: 0.03,
  });

  if (isPine) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.5, 7), trunkMat);
    trunk.position.y = 0.75;
    trunk.castShadow = true;
    tree.add(trunk);

    const tier1 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.8, 7), leafMat);
    tier1.position.y = 2.0;
    tier1.castShadow = true;
    tree.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.5, 7), leafLightMat);
    tier2.position.y = 2.95;
    tier2.castShadow = true;
    tree.add(tier2);

    const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 7), leafLightMat);
    tier3.position.y = 3.75;
    tier3.castShadow = true;
    tree.add(tier3);
  } else {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 1.9, 8), trunkMat);
    trunk.position.y = 0.95;
    trunk.castShadow = true;
    tree.add(trunk);

    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), leafMat);
    c1.position.set(0, 2.35, 0);
    c1.castShadow = true;
    tree.add(c1);

    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), leafLightMat);
    c2.position.set(0.55, 2.05, 0.35);
    c2.castShadow = true;
    tree.add(c2);

    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 1), leafLightMat);
    c3.position.set(-0.5, 2.15, -0.3);
    c3.castShadow = true;
    tree.add(c3);
  }

  return tree;
}

/**
 * Builds an articulated 3D Eurasian/Timurid Armored Human Warrior by Unit Type
 * featuring lamellar cuirass, sculpted eagle pauldrons, turbaned fluted helmet with
 * horsehair plume & chainmail aventail, lamellar tassets, engraved vambraces, and rich 3D weapons.
 */
export function buildUnitModel(
  factionColor: number,
  unitType: TroopUnitType,
  scale: number = 1.0
): AnimatedRig {
  if (unitType === 'cavalry') {
    return buildMountedCommander(factionColor, {
      scale: scale * 0.86,
      horseColor: factionColor === 0x0284c7 ? 0x5c3317 : 0x291e1a,
      hasBanner: false,
      isCommander: false,
    });
  }

  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const shadowDisc = createContactShadow(0.54);
  group.add(shadowDisc);

  const shieldAura = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 12, 10),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.24,
      wireframe: true,
      depthWrite: false,
    })
  );
  shieldAura.position.y = 0.72;
  shieldAura.visible = false;
  group.add(shieldAura);

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const isKnight = unitType === 'knight';
  const isHeavy = isKnight || unitType === 'pikeman' || unitType === 'mace';
  const isArcher = unitType === 'archer';
  const isMace = unitType === 'mace';
  const hasSpear = unitType === 'pikeman';
  const isPlayerTeam = factionColor === 0x0284c7;

  const lamellarTex = getLamellarTexture();
  const chainTex = getChainmailTexture();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a079, roughness: 0.68, metalness: 0.04 });
  const armorMat = new THREE.MeshStandardMaterial({
    map: lamellarTex,
    color: isKnight ? 0xe2e8f0 : isMace ? 0xb4a99a : isArcher ? 0x7c8f68 : 0xcbd5e1,
    roughness: isKnight ? 0.24 : 0.36,
    metalness: isArcher ? 0.42 : 0.8,
  });
  const helmetSteelMat = new THREE.MeshStandardMaterial({
    color: isKnight ? 0xe2e8f0 : 0x94a3b8,
    roughness: 0.22,
    metalness: 0.88,
  });
  const chainMat = new THREE.MeshStandardMaterial({
    map: chainTex,
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.85,
    side: THREE.DoubleSide,
  });
  const robeMat = new THREE.MeshStandardMaterial({
    color: isPlayerTeam ? 0x6d1d2d : 0x3b1219,
    roughness: 0.72,
    metalness: 0.08,
  });
  const royalBlueMat = new THREE.MeshStandardMaterial({
    color: isPlayerTeam ? 0x1d4ed8 : 0x991b1b,
    roughness: 0.6,
    metalness: 0.18,
  });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3f200d, roughness: 0.78, metalness: 0.08 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.15, metalness: 0.94 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.88 });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    roughness: 0.16,
    metalness: 0.35,
    emissive: 0x0f766e,
    emissiveIntensity: 0.22,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.82, metalness: 0.05 });

  // Articulated 2-Segment Armored Legs (Hip -> Knee -> Boot & Grounded Sole at y = 0)
  const thighGeo = new THREE.CapsuleGeometry(0.066, 0.16, 4, 8);
  const kneeCapGeo = new THREE.SphereGeometry(0.062, 8, 6);
  const bootGeo = new THREE.CylinderGeometry(0.064, 0.056, 0.21, 8);
  const footGeo = new THREE.BoxGeometry(0.115, 0.08, 0.2);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.115, 0.54, 0);
  const leftThigh = new THREE.Mesh(thighGeo, isKnight ? armorMat : robeMat);
  leftThigh.position.y = -0.14;
  leftThigh.castShadow = true;
  leftLegPivot.add(leftThigh);

  const leftKneePivot = new THREE.Group();
  leftKneePivot.position.set(0, -0.27, 0);
  const leftKneeCap = new THREE.Mesh(kneeCapGeo, armorMat);
  leftKneePivot.add(leftKneeCap);
  const leftBootShaft = new THREE.Mesh(bootGeo, leatherMat);
  leftBootShaft.position.set(0, -0.105, 0);
  leftBootShaft.castShadow = true;
  leftKneePivot.add(leftBootShaft);
  const leftBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.03, 0.04), brassMat);
  leftBuckle.position.set(0, -0.15, 0.042);
  leftKneePivot.add(leftBuckle);
  const leftFootPivot = new THREE.Group();
  leftFootPivot.position.set(0, -0.23, 0);
  const leftFoot = new THREE.Mesh(footGeo, leatherMat);
  leftFoot.position.set(0, 0, 0.035);
  leftFootPivot.add(leftFoot);
  leftKneePivot.add(leftFootPivot);
  leftLegPivot.add(leftKneePivot);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.115, 0.54, 0);
  const rightThigh = new THREE.Mesh(thighGeo, isKnight ? armorMat : robeMat);
  rightThigh.position.y = -0.14;
  rightThigh.castShadow = true;
  rightLegPivot.add(rightThigh);

  const rightKneePivot = new THREE.Group();
  rightKneePivot.position.set(0, -0.27, 0);
  const rightKneeCap = new THREE.Mesh(kneeCapGeo, armorMat);
  rightKneePivot.add(rightKneeCap);
  const rightBootShaft = new THREE.Mesh(bootGeo, leatherMat);
  rightBootShaft.position.set(0, -0.105, 0);
  rightBootShaft.castShadow = true;
  rightKneePivot.add(rightBootShaft);
  const rightBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.03, 0.04), brassMat);
  rightBuckle.position.set(0, -0.15, 0.042);
  rightKneePivot.add(rightBuckle);
  const rightFootPivot = new THREE.Group();
  rightFootPivot.position.set(0, -0.23, 0);
  const rightFoot = new THREE.Mesh(footGeo, leatherMat);
  rightFoot.position.set(0, 0, 0.035);
  rightFootPivot.add(rightFoot);
  rightKneePivot.add(rightFootPivot);
  rightLegPivot.add(rightKneePivot);
  bodyPivot.add(rightLegPivot);

  // Torso Assembly
  const torso = new THREE.Group();
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  // Lamellar armored chest cuirass
  const chestMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(isMace ? 0.225 : 0.2, 0.165, 0.52, 10),
    armorMat
  );
  chestMesh.position.y = 0.26;
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  // Lower royal embroidered battle coat + center panel
  const robeSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.255, 0.34, 10, 1, false),
    robeMat
  );
  robeSkirt.position.y = -0.02;
  torso.add(robeSkirt);

  const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.06), royalBlueMat);
  centerPanel.position.set(0, -0.02, 0.18);
  torso.add(centerPanel);

  // Segmented Lamellar Tassets (left & right armored thigh flaps)
  for (const side of [-1, 1] as const) {
    const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.28, 0.065), armorMat);
    tasset.position.set(side * 0.145, 0.0, 0.13);
    tasset.rotation.z = side * 0.14;
    tasset.rotation.y = side * 0.28;
    tasset.castShadow = true;
    torso.add(tasset);

    const tassetTrim = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.026, 0.07), brassMat);
    tassetTrim.position.set(side * 0.16, -0.13, 0.13);
    tassetTrim.rotation.z = side * 0.14;
    tassetTrim.rotation.y = side * 0.28;
    torso.add(tassetTrim);
  }

  // Ornate Golden Chest Medallions & Turquoise Cabochon Bosses
  const chestBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.068, 0.036, 12), brassMat);
  chestBoss.rotation.x = Math.PI / 2;
  chestBoss.position.set(0, 0.31, 0.185);
  torso.add(chestBoss);

  const chestGem = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), gemMat);
  chestGem.position.set(0, 0.31, 0.206);
  torso.add(chestGem);

  for (const side of [-1, 1]) {
    const subDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.028, 10), brassMat);
    subDisc.rotation.x = Math.PI / 2;
    subDisc.position.set(side * 0.095, 0.39, 0.178);
    torso.add(subDisc);
  }

  // Waist leather war belt + royal sash + gold buckle
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.036, 6, 14), royalBlueMat);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 0.125;
  torso.add(sash);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.055, 10), leatherMat);
  belt.position.y = 0.1;
  torso.add(belt);

  const beltBuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10), brassMat);
  beltBuckle.rotation.x = Math.PI / 2;
  beltBuckle.position.set(0, 0.1, 0.185);
  torso.add(beltBuckle);

  // Sculpted 3-plate Eagle Pauldrons
  buildEaglePauldron(torso, -1, [-0.23, 0.45, 0], armorMat, brassMat, isHeavy ? 1.08 : 0.92);
  buildEaglePauldron(torso, 1, [0.23, 0.45, 0], armorMat, brassMat, isHeavy ? 1.08 : 0.92);

  // Head + Sculpted Beard + Heroic Turbaned Helmet & Aventail
  const head = new THREE.Group();
  head.position.y = 0.67;
  torso.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.132, 12, 10), skinMat);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Dark sculpted warrior beard & moustache
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.135, 7), hairMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, -0.075, 0.072);
  head.add(beard);

  buildHeroicHelmet(head, {
    yOffset: 0.02,
    domeMat: helmetSteelMat,
    goldMat: brassMat,
    turbanMat: royalBlueMat,
    chainMat,
    plumeMat: hairMat,
    gemMat,
    isRoyal: isKnight || hasSpear || isMace,
  });

  // Left Arm (Chainmail upper sleeve + Engraved Steel/Gold Vambrace)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.25, 0.43, 0);
  const armGeo = new THREE.CapsuleGeometry(0.054, 0.28, 4, 8);
  const leftArmMesh = new THREE.Mesh(armGeo, robeMat);
  leftArmMesh.position.set(0, -0.15, 0.05);
  leftArmMesh.rotation.x = -0.5;
  leftArmPivot.add(leftArmMesh);

  const leftVambrace = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.17, 8), helmetSteelMat);
  leftVambrace.position.set(0, -0.22, 0.11);
  leftVambrace.rotation.x = -0.5;
  leftArmPivot.add(leftVambrace);

  const leftTrim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.01, 5, 10), brassMat);
  leftTrim.position.set(0, -0.16, 0.06);
  leftTrim.rotation.x = Math.PI / 2 - 0.5;
  leftArmPivot.add(leftTrim);

  if (isArcher) {
    // Composite recurve bow with horn siyah tips
    const bowArc = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 6, 16, Math.PI), leatherMat);
    bowArc.rotation.y = Math.PI / 2;
    bowArc.rotation.z = -Math.PI / 2;
    bowArc.position.set(-0.04, -0.16, 0.29);
    leftArmPivot.add(bowArc);

    const bowTipTop = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.11, 5), brassMat);
    bowTipTop.position.set(-0.04, 0.2, 0.26);
    bowTipTop.rotation.x = -0.45;
    leftArmPivot.add(bowTipTop);

    const bowTipBot = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.11, 5), brassMat);
    bowTipBot.position.set(-0.04, -0.52, 0.26);
    bowTipBot.rotation.x = Math.PI + 0.45;
    leftArmPivot.add(bowTipBot);

    const bowString = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.72, 4),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    bowString.position.set(-0.04, -0.16, 0.25);
    leftArmPivot.add(bowString);

    const nockedArrow = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 5), leatherMat);
    nockedArrow.rotation.x = Math.PI / 2;
    nockedArrow.position.set(-0.04, -0.16, 0.4);
    leftArmPivot.add(nockedArrow);

    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.042, 0.46, 8), leatherMat);
    quiver.position.set(0.15, 0.18, -0.19);
    quiver.rotation.z = -0.35;
    torso.add(quiver);

    for (let f = -1; f <= 1; f++) {
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.1, 4), steelMat);
      feather.position.set(0.22 + f * 0.025, 0.43, -0.19);
      torso.add(feather);
    }
  } else {
    const shieldRadius = isKnight ? 0.29 : 0.24;
    const shield = buildOrnateShield(shieldRadius, royalBlueMat, brassMat, brassMat, gemMat);
    shield.rotation.y = 0.42;
    shield.position.set(-0.11, -0.22, 0.18);
    leftArmPivot.add(shield);
  }
  torso.add(leftArmPivot);

  // Right Arm + Engraved Vambrace + Rich 3D Weapons
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.25, 0.43, 0);
  const rightArmMesh = new THREE.Mesh(armGeo, robeMat);
  rightArmMesh.position.set(0, -0.15, 0.06);
  rightArmMesh.rotation.x = -0.65;
  rightArmPivot.add(rightArmMesh);

  const rightVambrace = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.17, 8), helmetSteelMat);
  rightVambrace.position.set(0, -0.21, 0.14);
  rightVambrace.rotation.x = -0.65;
  rightArmPivot.add(rightVambrace);

  const rightTrim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.01, 5, 10), brassMat);
  rightTrim.position.set(0, -0.15, 0.08);
  rightTrim.rotation.x = Math.PI / 2 - 0.65;
  rightArmPivot.add(rightTrim);

  if (isMace) {
    const maceHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.7, 7), leatherMat);
    maceHandle.position.set(0, -0.09, 0.36);
    maceHandle.rotation.x = Math.PI / 3.1;
    maceHandle.castShadow = true;
    rightArmPivot.add(maceHandle);

    const maceCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.1, 8), brassMat);
    maceCollar.position.set(0, 0.06, 0.54);
    maceCollar.rotation.x = Math.PI / 3.1;
    rightArmPivot.add(maceCollar);

    const maceHead = new THREE.Group();
    maceHead.position.set(0, 0.15, 0.66);

    const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.138, 0), steelMat);
    ball.castShadow = true;
    maceHead.add(ball);

    const spikeOffsets: [number, number, number, number, number, number][] = [
      [0, 0.16, 0, 0, 0, 0],
      [0, -0.16, 0, Math.PI, 0, 0],
      [0.16, 0, 0, 0, 0, -Math.PI / 2],
      [-0.16, 0, 0, 0, 0, Math.PI / 2],
      [0, 0, 0.16, Math.PI / 2, 0, 0],
      [0, 0, -0.16, -Math.PI / 2, 0, 0],
    ];
    const spikeGeo = new THREE.ConeGeometry(0.042, 0.145, 5);
    spikeOffsets.forEach(([sx, sy, sz, rx, ry, rz]) => {
      const sp = new THREE.Mesh(spikeGeo, brassMat);
      sp.position.set(sx, sy, sz);
      sp.rotation.set(rx, ry, rz);
      maceHead.add(sp);
    });

    rightArmPivot.add(maceHead);
  } else if (hasSpear) {
    // Winged double-barbed war spear with gold collar + flowing 3D war-ribbons & horsehair tassel
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.78, 8), leatherMat);
    shaft.rotation.x = Math.PI / 2.8;
    shaft.position.set(0.02, -0.09, 0.43);
    shaft.castShadow = true;
    rightArmPivot.add(shaft);

    const spearCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.11, 8), brassMat);
    spearCollar.rotation.x = Math.PI / 2.8;
    spearCollar.position.set(0.02, 0.19, 1.0);
    rightArmPivot.add(spearCollar);

    const tip = new THREE.Mesh(getSpearheadGeometry(), steelMat);
    tip.rotation.x = Math.PI / 2.8;
    tip.position.set(0.02, 0.31, 1.24);
    tip.castShadow = true;
    rightArmPivot.add(tip);

    // 3D curved tassel & twin silk ribbons streaming from spear collar
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 6), hairMat);
    tassel.position.set(0.02, 0.1, 0.94);
    tassel.rotation.x = Math.PI * 0.85;
    rightArmPivot.add(tassel);

    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.17, 0.98),
      new THREE.Vector3(0.08, 0.04, 0.86),
      new THREE.Vector3(0.04, -0.09, 0.72),
    ]);
    const ribbon = new THREE.Mesh(new THREE.TubeGeometry(ribbonCurve, 6, 0.015, 5, false), royalBlueMat);
    rightArmPivot.add(ribbon);
  } else if (!isArcher) {
    // Curved Eastern Shamshir Scimitar + Dragon Gold Guard
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 6), leatherMat);
    hilt.position.set(0, -0.25, 0.22);
    hilt.rotation.x = Math.PI / 3;
    rightArmPivot.add(hilt);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.045), brassMat);
    guard.position.set(0, -0.2, 0.28);
    guard.rotation.x = Math.PI / 3;
    rightArmPivot.add(guard);

    const blade = new THREE.Mesh(getScimitarGeometry(), steelMat);
    blade.position.set(0, -0.19, 0.3);
    blade.rotation.x = Math.PI / 3;
    blade.rotation.y = Math.PI / 2;
    blade.scale.setScalar(isKnight ? 1.08 : 0.92);
    blade.castShadow = true;
    rightArmPivot.add(blade);
  }

  // Hip scabbard & curved pommel for melee soldiers
  if (!isArcher) {
    const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.07), leatherMat);
    scabbard.position.set(-0.2, 0.02, -0.06);
    scabbard.rotation.x = 0.85;
    scabbard.rotation.z = 0.22;
    torso.add(scabbard);

    const hiltPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.13, 6), brassMat);
    hiltPommel.position.set(-0.22, 0.16, 0.11);
    hiltPommel.rotation.x = 0.85;
    torso.add(hiltPommel);
  }

  torso.add(rightArmPivot);

  // Sculpted Curved 3D Cloak (no flat 2D planes)
  let cape: THREE.Object3D | undefined;
  if (isKnight || isArcher) {
    cape = buildSculptedCloak(isArcher ? 0.38 : 0.48, isArcher ? 0.56 : 0.68, factionColor);
    cape.position.set(0, 0.2, -0.21);
    cape.rotation.x = 0.25;
    torso.add(cape);
  }

  const { hpBarGroup, hpBarFill, hpBarWidth } = createCompactHealthBar(isPlayerTeam, false, 1.84);
  group.add(hpBarGroup);

  return {
    group,
    bodyPivot,
    torso,
    head,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    leftKnee: leftKneePivot,
    rightKnee: rightKneePivot,
    leftFoot: leftFootPivot,
    rightFoot: rightFootPivot,
    leftArm: leftArmPivot,
    rightArm: rightArmPivot,
    cape,
    shadowDisc,
    shieldAura,
    hpBarGroup,
    hpBarFill,
    hpBarWidth,
  };
}

/**
 * Builds a realistic 3D Warhorse + Mounted Commander or Elite Cavalry Rider on horseback.
 */
export function buildMountedCommander(
  factionColor: number,
  options: {
    scale?: number;
    horseColor?: number;
    hasBanner?: boolean;
    isCommander?: boolean;
    useWarlordSkin?: boolean;
    armorId?: string;
    armorColor?: string;
    swordColor?: string;
    commanderId?: string;
  } = {}
): AnimatedRig {
  const scale = options.scale ?? 1.25;
  const horseColor = options.horseColor ?? 0x5c3317;
  const isCommander = options.isCommander ?? true;
  const useWarlordSkin = options.useWarlordSkin ?? false;
  const armorId = options.armorId ?? 'armor_leather';
  const armorHex = options.armorColor ? new THREE.Color(options.armorColor).getHex() : 0x7b8794;
  const swordHex = options.swordColor ? new THREE.Color(options.swordColor).getHex() : 0xf1f5f9;
  const commanderId = options.commanderId ?? 'hero_temur';

  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const shadowDisc = createContactShadow(0.95);
  group.add(shadowDisc);

  const shieldAura = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.24,
      wireframe: true,
      depthWrite: false,
    })
  );
  shieldAura.position.y = 1.15;
  shieldAura.visible = false;
  group.add(shieldAura);

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const isDragon = armorId === 'armor_dragon';
  const isCelestial = armorId === 'armor_celestial';
  const isKnight = armorId === 'armor_knight';
  const isBronze = armorId === 'armor_bronze';
  const isLeather = armorId === 'armor_leather';

  const lamellarTex = getLamellarTexture();
  const chainTex = getChainmailTexture();

  const plateColor = isCommander && options.armorId ? armorHex : useWarlordSkin ? 0x94a3b8 : 0xcbd5e1;
  const trimColor = isCelestial
    ? 0xfef08a
    : isDragon
    ? 0xf59e0b
    : isKnight
    ? 0xe2e8f0
    : isBronze
    ? 0xfbbf24
    : isCommander
    ? 0xd4af37
    : 0x94a3b8;

  const horseMat = new THREE.MeshStandardMaterial({ color: horseColor, roughness: 0.56, metalness: 0.08 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85, metalness: 0.05 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x3b1808, roughness: 0.75, metalness: 0.1 });
  const clothMat = new THREE.MeshStandardMaterial({
    color: isCelestial
      ? 0x9d174d
      : isDragon
      ? 0x7f1d1d
      : isKnight
      ? 0x1e40af
      : isBronze
      ? 0x7c2d12
      : useWarlordSkin
      ? 0x1e3a8a
      : factionColor,
    roughness: 0.52,
    metalness: 0.22,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: isCelestial ? 0xdb2777 : isDragon ? 0xb91c1c : 0x7f1d1d,
    roughness: 0.58,
    metalness: 0.14,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: trimColor,
    roughness: isCelestial ? 0.15 : 0.24,
    metalness: 0.92,
    emissive: isCelestial ? 0x701a75 : isDragon ? 0x450a0a : 0x000000,
    emissiveIntensity: isCelestial ? 0.35 : isDragon ? 0.22 : 0,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    map: lamellarTex,
    color: plateColor,
    roughness: isLeather ? 0.72 : isCelestial ? 0.16 : isKnight ? 0.22 : 0.32,
    metalness: isLeather ? 0.18 : isCelestial ? 0.92 : 0.84,
    emissive: isCelestial ? 0x831843 : isDragon ? 0x450a0a : 0x000000,
    emissiveIntensity: isCelestial ? 0.25 : isDragon ? 0.16 : 0,
  });
  const chainMat = new THREE.MeshStandardMaterial({
    map: chainTex,
    color: 0xcbd5e1,
    roughness: 0.34,
    metalness: 0.86,
    side: THREE.DoubleSide,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    roughness: 0.18,
    metalness: 0.3,
    emissive: 0x0f766e,
    emissiveIntensity: 0.25,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdda882, roughness: 0.7, metalness: 0.05 });
  const steelMat = new THREE.MeshStandardMaterial({
    color: options.swordColor ? swordHex : 0xf1f5f9,
    roughness: 0.14,
    metalness: 0.92,
    emissive: options.swordColor && swordHex !== 0xa16207 ? swordHex : 0x000000,
    emissiveIntensity: options.swordColor && swordHex !== 0xa16207 ? 0.2 : 0,
  });
  const woodShaftMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.78, metalness: 0.08 });

  // Horse Body
  const horseRoot = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.75, 6, 12), horseMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.92, 0);
  barrel.castShadow = true;
  horseRoot.add(barrel);

  const saddleCloth = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.68), clothMat);
  saddleCloth.position.set(0, 1.08, -0.02);
  horseRoot.add(saddleCloth);

  if (useWarlordSkin || !isLeather) {
    const horseArmorPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, isKnight || isDragon || isCelestial ? 0.14 : 0.06, 0.72),
      isKnight ? armorMat : goldMat
    );
    horseArmorPlate.position.set(0, 0.98, -0.02);
    horseRoot.add(horseArmorPlate);

    if (isKnight || isDragon || isCelestial) {
      const chestBarding = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.36, 10), armorMat);
      chestBarding.rotation.x = Math.PI / 2.3;
      chestBarding.position.set(0, 0.94, 0.44);
      horseRoot.add(chestBarding);
    }
  }

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.48), saddleMat);
  saddle.position.set(0, 1.18, -0.04);
  horseRoot.add(saddle);

  // Articulated Horse Neck + Head
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 1.05, 0.42);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.21, 0.56, 8), horseMat);
  neck.rotation.x = 0.52;
  neck.position.set(0, 0.18, 0.12);
  neck.castShadow = true;
  neckGroup.add(neck);

  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.12), maneMat);
  mane.rotation.x = 0.52;
  mane.position.set(0, 0.24, 0.02);
  neckGroup.add(mane);

  const horseHead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.38), horseMat);
  horseHead.position.set(0, 0.42, 0.34);
  horseHead.rotation.x = 0.38;
  horseHead.castShadow = true;
  neckGroup.add(horseHead);

  const earGeo = new THREE.ConeGeometry(0.035, 0.11, 5);
  const earL = new THREE.Mesh(earGeo, horseMat);
  earL.position.set(-0.06, 0.56, 0.22);
  neckGroup.add(earL);
  const earR = new THREE.Mesh(earGeo, horseMat);
  earR.position.set(0.06, 0.56, 0.22);
  neckGroup.add(earR);

  const chamfron = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.07, 0.3), isKnight ? armorMat : goldMat);
  chamfron.position.set(0, 0.48, 0.38);
  chamfron.rotation.x = 0.38;
  neckGroup.add(chamfron);
  horseRoot.add(neckGroup);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.96, -0.46);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.58, 6), maneMat);
  tail.position.set(0, -0.22, -0.14);
  tail.rotation.x = -0.35;
  tailPivot.add(tail);
  horseRoot.add(tailPivot);

  const horseLegs: THREE.Object3D[] = [];
  const horseKnees: THREE.Object3D[] = [];
  const legPositions: [number, number, number][] = [
    [-0.17, 0.78, 0.36],
    [0.17, 0.78, 0.36],
    [-0.17, 0.78, -0.36],
    [0.17, 0.78, -0.36],
  ];

  const horseUpperLegGeo = new THREE.CylinderGeometry(0.068, 0.048, 0.38, 7);
  const horseKneeJointGeo = new THREE.SphereGeometry(0.05, 8, 6);
  const horseLowerLegGeo = new THREE.CylinderGeometry(0.046, 0.038, 0.32, 7);
  const horseHoofGeo = new THREE.CylinderGeometry(0.043, 0.056, 0.08, 8);

  legPositions.forEach(([lx, ly, lz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, ly, lz);

    const upperLeg = new THREE.Mesh(horseUpperLegGeo, horseMat);
    upperLeg.position.y = -0.19;
    upperLeg.castShadow = true;
    legPivot.add(upperLeg);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.38, 0);
    const kneeJoint = new THREE.Mesh(horseKneeJointGeo, horseMat);
    kneePivot.add(kneeJoint);

    const lowerLeg = new THREE.Mesh(horseLowerLegGeo, horseMat);
    lowerLeg.position.y = -0.16;
    lowerLeg.castShadow = true;
    kneePivot.add(lowerLeg);

    const hoof = new THREE.Mesh(horseHoofGeo, maneMat);
    hoof.position.y = -0.36;
    kneePivot.add(hoof);

    legPivot.add(kneePivot);
    horseRoot.add(legPivot);
    horseLegs.push(legPivot);
    horseKnees.push(kneePivot);
  });

  bodyPivot.add(horseRoot);

  // Rider
  const rider = new THREE.Group();
  rider.position.set(0, 1.22, -0.02);

  const riderLegGeo = new THREE.CapsuleGeometry(0.064, 0.32, 4, 8);
  const riderLegL = new THREE.Mesh(riderLegGeo, armorMat);
  riderLegL.position.set(-0.22, -0.05, 0.08);
  riderLegL.rotation.z = 0.35;
  riderLegL.rotation.x = -0.4;
  rider.add(riderLegL);

  const riderLegR = new THREE.Mesh(riderLegGeo, armorMat);
  riderLegR.position.set(0.22, -0.05, 0.08);
  riderLegR.rotation.z = -0.35;
  riderLegR.rotation.x = -0.4;
  rider.add(riderLegR);

  // Rider Lamellar Tassets hanging over horse flanks
  for (const side of [-1, 1]) {
    const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.16), armorMat);
    tasset.position.set(side * 0.23, 0.02, 0.02);
    tasset.rotation.z = side * 0.22;
    rider.add(tasset);
  }

  const chestTopR = isDragon || isCelestial ? 0.24 : isKnight ? 0.225 : 0.21;
  const riderTorso = new THREE.Mesh(new THREE.CylinderGeometry(chestTopR, 0.175, 0.54, 10), armorMat);
  riderTorso.position.y = 0.28;
  riderTorso.castShadow = true;
  rider.add(riderTorso);

  const warSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.28, 10), crimsonMat);
  warSkirt.position.y = 0.04;
  rider.add(warSkirt);

  const chestMedallion = new THREE.Mesh(
    new THREE.CylinderGeometry(isCelestial || isDragon ? 0.092 : 0.072, 0.072, 0.045, 12),
    goldMat
  );
  chestMedallion.rotation.x = Math.PI / 2;
  chestMedallion.position.set(0, 0.33, chestTopR - 0.01);
  rider.add(chestMedallion);

  const chestGem = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), gemMat);
  chestGem.position.set(0, 0.33, chestTopR + 0.014);
  rider.add(chestGem);

  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.04), saddleMat);
  strap.position.set(0, 0.3, 0.19);
  strap.rotation.z = 0.65;
  rider.add(strap);

  // Sculpted 3-plate Eagle Pauldrons
  const pauldronMat = isLeather ? saddleMat : isKnight ? armorMat : goldMat;
  buildEaglePauldron(rider, -1, [-0.25, 0.46, 0.02], armorMat, pauldronMat, isDragon || isCelestial ? 1.18 : 1.04);
  buildEaglePauldron(rider, 1, [0.25, 0.46, 0.02], armorMat, pauldronMat, isDragon || isCelestial ? 1.18 : 1.04);

  if (isDragon || isCelestial) {
    const shoulderSpikeGeo = new THREE.ConeGeometry(0.045, 0.18, 5);
    const spL = new THREE.Mesh(shoulderSpikeGeo, goldMat);
    spL.position.set(-0.34, 0.6, 0.02);
    spL.rotation.z = 0.5;
    rider.add(spL);
    const spR = new THREE.Mesh(shoulderSpikeGeo, goldMat);
    spR.position.set(0.34, 0.6, 0.02);
    spR.rotation.z = -0.5;
    rider.add(spR);
  }

  const scabbard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.52, 0.08), saddleMat);
  scabbard.position.set(-0.23, 0.08, -0.04);
  scabbard.rotation.x = 0.85;
  scabbard.rotation.z = 0.25;
  rider.add(scabbard);

  const scimitarHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), goldMat);
  scimitarHilt.position.set(-0.25, 0.22, 0.16);
  scimitarHilt.rotation.x = 0.85;
  rider.add(scimitarHilt);

  const backBow = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 6, 16, Math.PI * 1.1), woodShaftMat);
  backBow.position.set(0.04, 0.36, -0.2);
  backBow.rotation.z = -0.65;
  rider.add(backBow);

  const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.44, 6), saddleMat);
  quiver.position.set(-0.14, 0.32, -0.21);
  quiver.rotation.z = 0.45;
  rider.add(quiver);

  const chestSash = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.036, 6, 14), clothMat);
  chestSash.rotation.x = Math.PI / 2;
  chestSash.position.y = 0.135;
  rider.add(chestSash);

  const riderHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), skinMat);
  riderHead.position.y = 0.65;
  rider.add(riderHead);

  if (useWarlordSkin && commanderId === 'hero_napoleon') {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.68, metalness: 0.15 });
    const bicorne = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.22), hatMat);
    bicorne.position.set(0, 0.77, 0);
    bicorne.castShadow = true;
    rider.add(bicorne);

    const bicorneTrim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.23), goldMat);
    bicorneTrim.position.set(0, 0.85, 0);
    rider.add(bicorneTrim);

    const cockade = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), goldMat);
    cockade.rotation.x = Math.PI / 2;
    cockade.position.set(0, 0.78, 0.12);
    rider.add(cockade);
  } else {
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.13, 7), maneMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, 0.58, 0.072);
    rider.add(beard);

    buildHeroicHelmet(rider, {
      yOffset: 0.67,
      domeMat: isLeather ? saddleMat : armorMat,
      goldMat,
      turbanMat: clothMat,
      chainMat,
      plumeMat: isCelestial || isDragon ? goldMat : maneMat,
      gemMat,
      isRoyal: true,
    });

    if (isCelestial) {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 6, 20), goldMat);
      halo.position.set(0, 0.82, -0.08);
      rider.add(halo);
    } else if (isDragon) {
      const hornGeo = new THREE.ConeGeometry(0.032, 0.22, 6);
      const hL = new THREE.Mesh(hornGeo, goldMat);
      hL.position.set(-0.15, 0.8, 0.04);
      hL.rotation.z = 0.65;
      rider.add(hL);
      const hR = new THREE.Mesh(hornGeo, goldMat);
      hR.position.set(0.15, 0.8, 0.04);
      hR.rotation.z = -0.65;
      rider.add(hR);
    }
  }

  // Sculpted Curved 3D Cape
  const cape = buildSculptedCloak(
    0.5,
    0.76,
    isCelestial ? 0xdb2777 : isDragon ? 0xb91c1c : isKnight ? 0x1d4ed8 : useWarlordSkin ? 0x7f1d1d : factionColor
  );
  cape.position.set(0, 0.22, -0.24);
  cape.rotation.x = 0.35;
  rider.add(cape);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 0.44, 0.04);
  const armMeshL = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.28, 4, 6),
    useWarlordSkin ? crimsonMat : armorMat
  );
  armMeshL.position.set(0, -0.12, 0.1);
  armMeshL.rotation.x = -0.8;
  leftArm.add(armMeshL);

  const vambraceL = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.16, 8), goldMat);
  vambraceL.position.set(0, -0.18, 0.16);
  vambraceL.rotation.x = -0.8;
  leftArm.add(vambraceL);

  let banner: THREE.Object3D | undefined;
  if (options.hasBanner) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.85, 6), goldMat);
    pole.position.set(-0.04, 0.45, 0.2);
    leftArm.add(pole);

    banner = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.44, 5, 2),
      new THREE.MeshStandardMaterial({
        color: isCelestial ? 0xec4899 : isDragon ? 0xdc2626 : useWarlordSkin ? 0x0284c7 : factionColor,
        side: THREE.DoubleSide,
        roughness: 0.5,
      })
    );
    banner.position.set(-0.04, 1.15, -0.15);
    banner.rotation.y = Math.PI / 2;
    leftArm.add(banner);
  } else {
    const shield = buildOrnateShield(0.25, clothMat, goldMat, goldMat, gemMat);
    shield.position.set(-0.1, -0.16, 0.2);
    leftArm.add(shield);
  }
  rider.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 0.44, 0.04);
  const armMeshR = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.28, 4, 6),
    useWarlordSkin ? crimsonMat : armorMat
  );
  armMeshR.position.set(0.04, 0.08, 0.14);
  armMeshR.rotation.x = -2.1;
  rightArm.add(armMeshR);

  const vambraceR = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.16, 8), goldMat);
  vambraceR.position.set(0.05, 0.12, 0.18);
  vambraceR.rotation.x = -2.1;
  rightArm.add(vambraceR);

  if (useWarlordSkin) {
    const polearmShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.08, 8), woodShaftMat);
    polearmShaft.position.set(0.08, 0.34, 0.28);
    polearmShaft.rotation.x = 0.22;
    polearmShaft.castShadow = true;
    rightArm.add(polearmShaft);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.14, 8), goldMat);
    collar.position.set(0.08, 0.96, 0.42);
    collar.rotation.x = 0.22;
    rightArm.add(collar);

    const spearTip = new THREE.Mesh(getSpearheadGeometry(), steelMat);
    spearTip.position.set(0.08, 1.38, 0.51);
    spearTip.rotation.x = 0.22;
    spearTip.scale.setScalar(1.05);
    spearTip.castShadow = true;
    rightArm.add(spearTip);

    const axeBlade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.025, 10, 1, false, 0, Math.PI),
      steelMat
    );
    axeBlade.rotation.z = Math.PI / 2;
    axeBlade.rotation.y = Math.PI / 2;
    axeBlade.position.set(0.08, 1.08, 0.58);
    axeBlade.castShadow = true;
    rightArm.add(axeBlade);

    const axeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, 0.14), goldMat);
    axeTrim.position.set(0.08, 1.08, 0.48);
    rightArm.add(axeTrim);

    const warTassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 6), clothMat);
    warTassel.position.set(0.08, 0.85, 0.4);
    warTassel.rotation.x = Math.PI * 0.9;
    rightArm.add(warTassel);
  } else {
    const swordGuard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), goldMat);
    swordGuard.position.set(0.08, 0.26, 0.28);
    rightArm.add(swordGuard);

    const swordBlade = new THREE.Mesh(getScimitarGeometry(), steelMat);
    swordBlade.position.set(0.08, 0.28, 0.3);
    swordBlade.rotation.x = 0.15;
    swordBlade.rotation.y = Math.PI / 2;
    swordBlade.scale.setScalar(1.05);
    swordBlade.castShadow = true;
    rightArm.add(swordBlade);
  }
  rider.add(rightArm);

  bodyPivot.add(rider);

  const { hpBarGroup, hpBarFill, hpBarWidth } = createCompactHealthBar(
    factionColor === 0x0284c7,
    isCommander,
    isCommander ? 2.88 : 2.5
  );
  group.add(hpBarGroup);

  return {
    group,
    bodyPivot,
    torso: rider,
    leftArm,
    rightArm,
    horseLegs,
    horseKnees,
    horseNeck: neckGroup,
    horseTail: tailPivot,
    cape,
    banner,
    shadowDisc,
    shieldAura,
    hpBarGroup,
    hpBarFill,
    hpBarWidth,
  };
}
