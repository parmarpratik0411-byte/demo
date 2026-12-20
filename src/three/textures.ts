import * as THREE from 'three';

export interface ProceduralTextureSet {
  oakColor: THREE.CanvasTexture;
  oakBump: THREE.CanvasTexture;
  marbleColor: THREE.CanvasTexture;
  marbleRoughness: THREE.CanvasTexture;
  rugColor: THREE.CanvasTexture;
  rugBump: THREE.CanvasTexture;
  travertineColor: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  facadeGlassColor: THREE.CanvasTexture;
  facadeGlassEmissive: THREE.CanvasTexture;
  skylineWindowColor: THREE.CanvasTexture;
  teakDeckColor: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));
  const disposables: THREE.CanvasTexture[] = [];

  const track = (tex: THREE.CanvasTexture) => {
    disposables.push(tex);
    return tex;
  };

  // 1. Warm Oak Wood Planks (Color + Bump)
  const oakSize = 512;
  const [oakC, oakCtx] = createCanvas(oakSize);
  const [oakBC, oakBCtx] = createCanvas(oakSize);
  const randOak = seededRandom(101);
  const plankRows = 8;
  const plankH = oakSize / plankRows;

  oakCtx.fillStyle = '#9c7750';
  oakCtx.fillRect(0, 0, oakSize, oakSize);
  oakBCtx.fillStyle = '#b0b0b0';
  oakBCtx.fillRect(0, 0, oakSize, oakSize);

  for (let r = 0; r < plankRows; r++) {
    const y = r * plankH;
    const offset = (r % 2) * (oakSize * 0.37) + randOak() * 40;
    const splitX = offset % oakSize;
    const segments = [
      [0, splitX],
      [splitX, oakSize],
    ];
    for (const [sx, ex] of segments) {
      const shade = 0.88 + randOak() * 0.24;
      const red = Math.round(166 * shade);
      const green = Math.round(128 * shade);
      const blue = Math.round(88 * shade);
      oakCtx.fillStyle = `rgb(${red},${green},${blue})`;
      oakCtx.fillRect(sx, y + 1, ex - sx - 1, plankH - 2);

      // Grain streaks
      for (let g = 0; g < 18; g++) {
        const gy = y + 3 + randOak() * (plankH - 6);
        const alpha = 0.08 + randOak() * 0.1;
        oakCtx.strokeStyle = randOak() > 0.45 ? `rgba(74,48,26,${alpha})` : `rgba(218,184,142,${alpha * 0.8})`;
        oakCtx.lineWidth = 1 + randOak() * 1.4;
        oakCtx.beginPath();
        oakCtx.moveTo(sx, gy);
        oakCtx.bezierCurveTo(
          sx + (ex - sx) * 0.33,
          gy + (randOak() - 0.5) * 4,
          sx + (ex - sx) * 0.66,
          gy + (randOak() - 0.5) * 4,
          ex,
          gy + (randOak() - 0.5) * 2,
        );
        oakCtx.stroke();

        oakBCtx.strokeStyle = `rgba(80,80,80,${alpha})`;
        oakBCtx.lineWidth = 1;
        oakBCtx.beginPath();
        oakBCtx.moveTo(sx, gy);
        oakBCtx.lineTo(ex, gy);
        oakBCtx.stroke();
      }

      // Plank seams
      oakCtx.fillStyle = 'rgba(55, 36, 20, 0.65)';
      oakCtx.fillRect(sx, y, ex - sx, 1.5);
      oakCtx.fillRect(ex - 1.5, y, 1.5, plankH);

      oakBCtx.fillStyle = '#252525';
      oakBCtx.fillRect(sx, y, ex - sx, 2);
      oakBCtx.fillRect(ex - 2, y, 2, plankH);
    }
  }

  const oakColor = track(configureTexture(oakC, true, 3, 2.5, aniso));
  const oakBump = track(configureTexture(oakBC, false, 3, 2.5, aniso));

  // 2. Veined Calacatta Marble (Color + Roughness)
  const mSize = 512;
  const [mC, mCtx] = createCanvas(mSize);
  const [mRC, mRCtx] = createCanvas(mSize);
  const randM = seededRandom(202);
  const mGrad = mCtx.createLinearGradient(0, 0, mSize, mSize);
  mGrad.addColorStop(0, '#f3efe8');
  mGrad.addColorStop(0.5, '#eae5dc');
  mGrad.addColorStop(1, '#f6f3ee');
  mCtx.fillStyle = mGrad;
  mCtx.fillRect(0, 0, mSize, mSize);

  mRCtx.fillStyle = '#2c2c2c'; // Polished marble base roughness
  mRCtx.fillRect(0, 0, mSize, mSize);

  // Broad warm-gold & slate diagonal veins
  for (let v = 0; v < 14; v++) {
    let x = randM() * mSize;
    let y = (v / 14) * mSize;
    const isGold = v % 3 === 0;
    mCtx.strokeStyle = isGold
      ? `rgba(178, 152, 108, ${0.18 + randM() * 0.22})`
      : `rgba(116, 118, 126, ${0.16 + randM() * 0.24})`;
    mCtx.lineWidth = isGold ? 1.5 + randM() * 2.5 : 2 + randM() * 6;
    mCtx.lineCap = 'round';
    mCtx.beginPath();
    mCtx.moveTo(0, y);
    for (let step = 1; step <= 8; step++) {
      x = (step / 8) * mSize;
      y += (randM() - 0.35) * 65;
      mCtx.lineTo(x, y);
    }
    mCtx.stroke();

    // Fine fracture lines
    mCtx.strokeStyle = `rgba(92, 92, 100, ${0.12 + randM() * 0.14})`;
    mCtx.lineWidth = 0.8 + randM() * 0.9;
    mCtx.stroke();

    mRCtx.strokeStyle = 'rgba(120,120,120,0.35)';
    mRCtx.lineWidth = 3;
    mRCtx.stroke();
  }

  // Subtle tile grid lines
  mCtx.strokeStyle = 'rgba(155, 148, 138, 0.25)';
  mCtx.lineWidth = 1.5;
  mCtx.strokeRect(0, 0, mSize / 2, mSize / 2);
  mCtx.strokeRect(mSize / 2, 0, mSize / 2, mSize / 2);
  mCtx.strokeRect(0, mSize / 2, mSize / 2, mSize / 2);
  mCtx.strokeRect(mSize / 2, mSize / 2, mSize / 2, mSize / 2);

  const marbleColor = track(configureTexture(mC, true, 2, 2, aniso));
  const marbleRoughness = track(configureTexture(mRC, false, 2, 2, aniso));

  // 3. Woven Bouclé Rug Fabric (Color + Bump)
  const rSize = 256;
  const [rC, rCtx] = createCanvas(rSize);
  const [rBC, rBCtx] = createCanvas(rSize);
  const randR = seededRandom(303);
  rCtx.fillStyle = '#ddd4c4';
  rCtx.fillRect(0, 0, rSize, rSize);
  rBCtx.fillStyle = '#787878';
  rBCtx.fillRect(0, 0, rSize, rSize);

  for (let y = 0; y < rSize; y += 4) {
    for (let x = 0; x < rSize; x += 4) {
      const warp = ((x / 4 + y / 4) % 2 === 0);
      const jitter = Math.round((randR() - 0.5) * 18);
      const base = warp ? 222 : 204;
      rCtx.fillStyle = `rgb(${base + jitter}, ${base - 8 + jitter}, ${base - 22 + jitter})`;
      rCtx.fillRect(x, y, 3, 3);
      const b = warp ? 190 : 115;
      rBCtx.fillStyle = `rgb(${b},${b},${b})`;
      rBCtx.fillRect(x, y, 3, 3);
    }
  }
  // Subtle geometric border accent inside rug weave
  rCtx.strokeStyle = 'rgba(130, 114, 92, 0.35)';
  rCtx.lineWidth = 6;
  rCtx.strokeRect(12, 12, rSize - 24, rSize - 24);

  const rugColor = track(configureTexture(rC, true, 1, 1, aniso));
  const rugBump = track(configureTexture(rBC, false, 1, 1, aniso));

  // 4. Architectural Travertine / Concrete Cladding (Color + Bump)
  const tSize = 256;
  const [tC, tCtx] = createCanvas(tSize);
  const [tBC, tBCtx] = createCanvas(tSize);
  const randT = seededRandom(404);
  tCtx.fillStyle = '#cec5b5';
  tCtx.fillRect(0, 0, tSize, tSize);
  tBCtx.fillStyle = '#9a9a9a';
  tBCtx.fillRect(0, 0, tSize, tSize);

  for (let y = 0; y < tSize; y += 2) {
    const tone = 196 + Math.round((randT() - 0.5) * 26);
    tCtx.fillStyle = `rgba(${tone}, ${tone - 9}, ${tone - 24}, 0.55)`;
    tCtx.fillRect(0, y, tSize, 2);
    const pCount = Math.floor(randT() * 8);
    for (let p = 0; p < pCount; p++) {
      const px = randT() * tSize;
      const pw = 6 + randT() * 28;
      tCtx.fillStyle = `rgba(110, 98, 84, ${0.08 + randT() * 0.14})`;
      tCtx.fillRect(px, y, pw, 1.5);
      tBCtx.fillStyle = 'rgba(55,55,55,0.45)';
      tBCtx.fillRect(px, y, pw, 1.5);
    }
  }
  // Panel expansion joints
  tCtx.strokeStyle = 'rgba(72, 65, 56, 0.35)';
  tCtx.lineWidth = 2;
  tCtx.strokeRect(0, 0, tSize, tSize / 2);
  tCtx.strokeRect(0, tSize / 2, tSize, tSize / 2);

  const travertineColor = track(configureTexture(tC, true, 4, 1, aniso));
  const travertineBump = track(configureTexture(tBC, false, 4, 1, aniso));

  // 5. Curtain Wall Glass Facade Grid (Color + Emissive Interior Glow)
  const fSize = 512;
  const [fC, fCtx] = createCanvas(fSize);
  const [fEC, fECtx] = createCanvas(fSize);
  const randF = seededRandom(505);

  fCtx.fillStyle = '#0f2035';
  fCtx.fillRect(0, 0, fSize, fSize);
  fECtx.fillStyle = '#000000';
  fECtx.fillRect(0, 0, fSize, fSize);

  const cols = 8;
  const rows = 1;
  const cw = fSize / cols;
  const ch = fSize / rows;
  for (let c = 0; c < cols; c++) {
    const x = c * cw;
    const g = fCtx.createLinearGradient(x, 0, x, ch);
    g.addColorStop(0, '#1d3654');
    g.addColorStop(0.55, '#102136');
    g.addColorStop(1, '#091423');
    fCtx.fillStyle = g;
    fCtx.fillRect(x + 4, 8, cw - 8, ch - 16);

    // Subtle interior warm window reflection or room illumination
    const lit = randF();
    if (lit > 0.42) {
      const eg = fECtx.createLinearGradient(x, 0, x, ch);
      const strength = lit > 0.72 ? 0.65 : 0.28;
      eg.addColorStop(0, `rgba(245, 199, 122, ${strength * 0.65})`);
      eg.addColorStop(0.6, `rgba(232, 178, 92, ${strength})`);
      eg.addColorStop(1, `rgba(120, 84, 38, ${strength * 0.4})`);
      fECtx.fillStyle = eg;
      fECtx.fillRect(x + 6, 20, cw - 12, ch - 42);
    }

    // Brushed dark bronze mullion frame
    fCtx.fillStyle = '#242936';
    fCtx.fillRect(x, 0, 5, ch);
    fCtx.fillRect(x, 0, cw, 10);
    fCtx.fillRect(x, ch - 10, cw, 10);
  }

  const facadeGlassColor = track(configureTexture(fC, true, 1, 1, aniso));
  const facadeGlassEmissive = track(configureTexture(fEC, true, 1, 1, aniso));

  // 6. Distant City Skyline Windows
  const sSize = 256;
  const [sC, sCtx] = createCanvas(sSize);
  const randS = seededRandom(606);
  sCtx.fillStyle = '#070b16';
  sCtx.fillRect(0, 0, sSize, sSize);
  for (let row = 0; row < 28; row++) {
    for (let col = 0; col < 14; col++) {
      if (randS() > 0.62) {
        const warm = randS() > 0.28;
        const alpha = 0.25 + randS() * 0.55;
        sCtx.fillStyle = warm
          ? `rgba(245, 202, 134, ${alpha})`
          : `rgba(162, 196, 232, ${alpha * 0.7})`;
        sCtx.fillRect(col * 18 + 4, row * 9 + 2, 10, 4);
      }
    }
  }
  const skylineWindowColor = track(configureTexture(sC, true, 1, 1, aniso));

  // 7. Teak Sky Deck Planks
  const tdSize = 256;
  const [tdC, tdCtx] = createCanvas(tdSize);
  const randTd = seededRandom(707);
  tdCtx.fillStyle = '#6c4930';
  tdCtx.fillRect(0, 0, tdSize, tdSize);
  for (let r = 0; r < 10; r++) {
    const y = (r / 10) * tdSize;
    const h = tdSize / 10;
    const tone = 0.85 + randTd() * 0.28;
    tdCtx.fillStyle = `rgb(${Math.round(134 * tone)}, ${Math.round(92 * tone)}, ${Math.round(62 * tone)})`;
    tdCtx.fillRect(0, y + 1, tdSize, h - 2);
    tdCtx.fillStyle = '#241810';
    tdCtx.fillRect(0, y, tdSize, 2);
  }
  const teakDeckColor = track(configureTexture(tdC, true, 2, 1, aniso));

  // 8. Water Ripple Bump Texture
  const wSize = 256;
  const [wC, wCtx] = createCanvas(wSize);
  const randW = seededRandom(808);
  wCtx.fillStyle = '#808080';
  wCtx.fillRect(0, 0, wSize, wSize);
  for (let i = 0; i < 160; i++) {
    const x = randW() * wSize;
    const y = randW() * wSize;
    const rx = 10 + randW() * 34;
    const ry = 2 + randW() * 6;
    const grad = wCtx.createRadialGradient(x, y, 0, x, y, rx);
    const bright = randW() > 0.5;
    grad.addColorStop(0, bright ? 'rgba(220,220,220,0.38)' : 'rgba(35,35,35,0.38)');
    grad.addColorStop(1, 'rgba(128,128,128,0)');
    wCtx.save();
    wCtx.translate(x, y);
    wCtx.scale(1, ry / rx);
    wCtx.fillStyle = grad;
    wCtx.beginPath();
    wCtx.arc(0, 0, rx, 0, Math.PI * 2);
    wCtx.fill();
    wCtx.restore();
  }
  const waterBump = track(configureTexture(wC, false, 8, 8, aniso));

  // 9. Soft Radial Contact Shadow Disc
  const csSize = 128;
  const [csC, csCtx] = createCanvas(csSize);
  const csGrad = csCtx.createRadialGradient(
    csSize / 2,
    csSize / 2,
    4,
    csSize / 2,
    csSize / 2,
    csSize / 2,
  );
  csGrad.addColorStop(0, 'rgba(0,0,0,0.58)');
  csGrad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  csGrad.addColorStop(1, 'rgba(0,0,0,0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, csSize, csSize);
  const contactShadow = new THREE.CanvasTexture(csC);
  contactShadow.needsUpdate = true;
  disposables.push(contactShadow);

  return {
    oakColor,
    oakBump,
    marbleColor,
    marbleRoughness,
    rugColor,
    rugBump,
    travertineColor,
    travertineBump,
    facadeGlassColor,
    facadeGlassEmissive,
    skylineWindowColor,
    teakDeckColor,
    waterBump,
    contactShadow,
    dispose: () => {
      for (const tex of disposables) {
        tex.dispose();
      }
    },
  };
}
