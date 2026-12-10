import * as THREE from 'three';

export function applyTextureDefaults(
  tex: THREE.CanvasTexture,
  maxAnisotropy = 4,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(3, 6, 18, 0.72)');
  grad.addColorStop(0.55, 'rgba(3, 6, 18, 0.28)');
  grad.addColorStop(1, 'rgba(3, 6, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createAsphaltTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#171c28';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 4500; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    const v = 22 + (i % 18);
    ctx.fillStyle = `rgb(${v},${v + 4},${v + 12})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer solid lane edges
  ctx.fillStyle = '#d8dee9';
  ctx.fillRect(14, 0, 8, 512);
  ctx.fillRect(490, 0, 8, 512);

  // Three-lane dashed dividers (at 1/3 and 2/3 width)
  ctx.fillStyle = '#f3d27a';
  for (let y = 16; y < 512; y += 64) {
    ctx.fillRect(168, y, 7, 34);
    ctx.fillRect(337, y, 7, 34);
  }

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 1, 10);
}

export function createSignTexture(
  title: string,
  subtitle: string,
  opts?: {
    bg?: string;
    border?: string;
    titleColor?: string;
    subtitleColor?: string;
    width?: number;
    height?: number;
    badge?: string;
  }
): THREE.CanvasTexture {
  const width = opts?.width ?? 1024;
  const height = opts?.height ?? 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = opts?.bg ?? '#0a132c';
  ctx.fillRect(0, 0, width, height);

  // Subtle gold frame
  ctx.strokeStyle = opts?.border ?? '#d4af37';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  if (opts?.badge) {
    ctx.fillStyle = opts.border ?? '#d4af37';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(opts.badge, width / 2, 54);
  }

  ctx.fillStyle = opts?.titleColor ?? '#fdf8ec';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const titleSize = title.length > 34 ? 38 : title.length > 22 ? 48 : 66;
  ctx.font = `700 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(title, width / 2, subtitle ? height * 0.44 : height * 0.5);

  if (subtitle) {
    ctx.fillStyle = opts?.subtitleColor ?? '#e5c158';
    ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.74);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createBillboardTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich midnight-to-royal-blue gradient
  const grad = ctx.createLinearGradient(0, 0, 1280, 512);
  grad.addColorStop(0, '#091230');
  grad.addColorStop(0.5, '#132763');
  grad.addColorStop(1, '#091230');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 512);

  // Warm ambient golden radial glow behind text
  const glow = ctx.createRadialGradient(640, 256, 30, 640, 256, 560);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.25)');
  glow.addColorStop(0.6, 'rgba(167, 139, 250, 0.10)');
  glow.addColorStop(1, 'rgba(9, 18, 48, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 512);

  // Decorative sunflower & lavender corner accents
  const drawPetalCluster = (cx: number, cy: number, color: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    for (let i = 0; i < 10; i++) {
      ctx.rotate((Math.PI * 2) / 10);
      ctx.beginPath();
      ctx.ellipse(22, 0, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5b3a1a';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawPetalCluster(94, 94, '#fbbf24');
  drawPetalCluster(1186, 94, '#fbbf24');
  drawPetalCluster(94, 418, '#a78bfa');
  drawPetalCluster(1186, 418, '#a78bfa');

  // Double gold border
  ctx.strokeStyle = '#e5c158';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 1240, 472);
  ctx.strokeStyle = 'rgba(229, 193, 88, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, 1212, 444);

  // Subtle stars
  ctx.fillStyle = 'rgba(255, 248, 220, 0.6)';
  for (let i = 0; i < 36; i++) {
    const sx = 60 + ((i * 193) % 1160);
    const sy = 52 + ((i * 97) % 408);
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Exact required text with golden glow
  ctx.save();
  ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#fff9eb';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Rajani, You are my favourite road ❤️❤️', 640, 248);
  ctx.restore();

  ctx.fillStyle = '#e5c158';
  ctx.textAlign = 'center';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TONIGHT & EVERY MILE AFTER', 640, 355);

  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

export function createGrassGroundTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1b3526';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#244732' : i % 3 === 1 ? '#152a1e' : '#2d553b';
    ctx.fillRect(x, y, 3, 5);
  }
  return applyTextureDefaults(new THREE.CanvasTexture(canvas), maxAnisotropy, 18, 18);
}

export function createLimousineScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#091434');
  grad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.fillStyle = '#fde68a';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OUR PERSONAL PLAYLIST', 256, 78);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 32px "Cormorant Garamond", serif';
  ctx.fillText("What's our first song tonight, Raya?", 256, 138);
  ctx.fillStyle = '#93c5fd';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Kannada · Hindi · Punjabi · English · Acoustic', 256, 192);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
