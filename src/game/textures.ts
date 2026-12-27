import * as THREE from 'three';

export interface ProceduralTextureSet {
  toonGradient: THREE.DataTexture;
  sand: THREE.CanvasTexture;
  mossStone: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  digX: THREE.CanvasTexture;
  shadow: THREE.CanvasTexture;
  disposeAll: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Stepped cel-shading gradient map (Wind Waker crisp bands)
  const gradColors = new Uint8Array([105, 175, 255]);
  const toonGradient = new THREE.DataTexture(gradColors, 3, 1, THREE.RedFormat);
  toonGradient.minFilter = THREE.NearestFilter;
  toonGradient.magFilter = THREE.NearestFilter;
  toonGradient.needsUpdate = true;

  // 2. Warm sandy beach texture (#E9C46A)
  const sandCanvas = document.createElement('canvas');
  sandCanvas.width = 256;
  sandCanvas.height = 256;
  const sCtx = sandCanvas.getContext('2d')!;
  sCtx.fillStyle = '#E9C46A';
  sCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 2.5;
    sCtx.fillStyle = i % 3 === 0 ? 'rgba(212, 163, 73, 0.35)' : 'rgba(255, 232, 163, 0.35)';
    sCtx.beginPath();
    sCtx.arc(x, y, r, 0, Math.PI * 2);
    sCtx.fill();
  }
  sCtx.strokeStyle = 'rgba(205, 160, 72, 0.22)';
  sCtx.lineWidth = 3;
  for (let y = 18; y < 256; y += 36) {
    sCtx.beginPath();
    sCtx.moveTo(0, y);
    sCtx.bezierCurveTo(64, y - 10, 192, y + 10, 256, y);
    sCtx.stroke();
  }
  const sand = new THREE.CanvasTexture(sandCanvas);
  sand.wrapS = THREE.RepeatWrapping;
  sand.wrapT = THREE.RepeatWrapping;
  sand.repeat.set(6, 6);
  sand.colorSpace = THREE.SRGBColorSpace;
  sand.anisotropy = maxAnisotropy;

  // 3. Mossy temple stone (#6B705C & #4A7C59)
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 256;
  stoneCanvas.height = 256;
  const stCtx = stoneCanvas.getContext('2d')!;
  stCtx.fillStyle = '#6B705C';
  stCtx.fillRect(0, 0, 256, 256);
  // carved block grid
  for (let row = 0; row < 4; row++) {
    const offset = row % 2 === 0 ? 0 : 32;
    for (let col = -1; col < 5; col++) {
      const bx = col * 64 + offset;
      const by = row * 64;
      stCtx.fillStyle = (row + col) % 2 === 0 ? '#757B65' : '#616653';
      stCtx.fillRect(bx + 2, by + 2, 60, 60);
      stCtx.strokeStyle = 'rgba(42, 46, 38, 0.4)';
      stCtx.lineWidth = 2;
      stCtx.strokeRect(bx + 2, by + 2, 60, 60);
    }
  }
  // moss clusters
  for (let i = 0; i < 120; i++) {
    stCtx.fillStyle = i % 2 === 0 ? 'rgba(74, 124, 89, 0.55)' : 'rgba(98, 152, 108, 0.35)';
    stCtx.beginPath();
    stCtx.arc(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 11, 0, Math.PI * 2);
    stCtx.fill();
  }
  const mossStone = new THREE.CanvasTexture(stoneCanvas);
  mossStone.wrapS = THREE.RepeatWrapping;
  mossStone.wrapT = THREE.RepeatWrapping;
  mossStone.repeat.set(2, 2);
  mossStone.colorSpace = THREE.SRGBColorSpace;
  mossStone.anisotropy = maxAnisotropy;

  // 4. Aged shipwreck wood texture
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 256;
  woodCanvas.height = 256;
  const wCtx = woodCanvas.getContext('2d')!;
  wCtx.fillStyle = '#8B5E3C';
  wCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    wCtx.fillStyle = y % 64 === 0 ? '#7F5539' : '#9C6644';
    wCtx.fillRect(0, y, 256, 30);
    wCtx.strokeStyle = 'rgba(56, 36, 22, 0.45)';
    wCtx.lineWidth = 2;
    wCtx.beginPath();
    wCtx.moveTo(0, y + 31);
    wCtx.lineTo(256, y + 31);
    wCtx.stroke();
  }
  const wood = new THREE.CanvasTexture(woodCanvas);
  wood.wrapS = THREE.RepeatWrapping;
  wood.wrapT = THREE.RepeatWrapping;
  wood.colorSpace = THREE.SRGBColorSpace;
  wood.anisotropy = maxAnisotropy;

  // 5. Stylized turquoise water foam ripples (#2A9D8F)
  const waterCanvas = document.createElement('canvas');
  waterCanvas.width = 256;
  waterCanvas.height = 256;
  const waCtx = waterCanvas.getContext('2d')!;
  waCtx.fillStyle = '#2A9D8F';
  waCtx.fillRect(0, 0, 256, 256);
  waCtx.strokeStyle = 'rgba(202, 240, 248, 0.35)';
  waCtx.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const cx = Math.random() * 256;
    const cy = Math.random() * 256;
    const rx = 12 + Math.random() * 22;
    waCtx.beginPath();
    waCtx.ellipse(cx, cy, rx, rx * 0.45, 0, 0, Math.PI * 2);
    waCtx.stroke();
  }
  const water = new THREE.CanvasTexture(waterCanvas);
  water.wrapS = THREE.RepeatWrapping;
  water.wrapT = THREE.RepeatWrapping;
  water.repeat.set(16, 16);
  water.colorSpace = THREE.SRGBColorSpace;
  water.anisotropy = maxAnisotropy;

  // 6. Buried X dig marker decal
  const xCanvas = document.createElement('canvas');
  xCanvas.width = 256;
  xCanvas.height = 256;
  const xCtx = xCanvas.getContext('2d')!;
  xCtx.clearRect(0, 0, 256, 256);
  // soft glowing sand ring
  const grad = xCtx.createRadialGradient(128, 128, 16, 128, 128, 118);
  grad.addColorStop(0, 'rgba(255, 209, 102, 0.42)');
  grad.addColorStop(1, 'rgba(255, 209, 102, 0)');
  xCtx.fillStyle = grad;
  xCtx.fillRect(0, 0, 256, 256);
  xCtx.lineCap = 'round';
  xCtx.lineWidth = 28;
  xCtx.strokeStyle = '#B23A2B';
  xCtx.beginPath();
  xCtx.moveTo(58, 58);
  xCtx.lineTo(198, 198);
  xCtx.moveTo(198, 58);
  xCtx.lineTo(58, 198);
  xCtx.stroke();
  xCtx.lineWidth = 10;
  xCtx.strokeStyle = '#FFD166';
  xCtx.beginPath();
  xCtx.moveTo(58, 58);
  xCtx.lineTo(198, 198);
  xCtx.moveTo(198, 58);
  xCtx.lineTo(58, 198);
  xCtx.stroke();
  const digX = new THREE.CanvasTexture(xCanvas);
  digX.colorSpace = THREE.SRGBColorSpace;
  digX.anisotropy = maxAnisotropy;

  // 7. Contact shadow radial blob
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const shCtx = shCanvas.getContext('2d')!;
  const shGrad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(24, 32, 28, 0.42)');
  shGrad.addColorStop(1, 'rgba(24, 32, 28, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.CanvasTexture(shCanvas);

  return {
    toonGradient,
    sand,
    mossStone,
    wood,
    water,
    digX,
    shadow,
    disposeAll: () => {
      toonGradient.dispose();
      sand.dispose();
      mossStone.dispose();
      wood.dispose();
      water.dispose();
      digX.dispose();
      shadow.dispose();
    },
  };
}
