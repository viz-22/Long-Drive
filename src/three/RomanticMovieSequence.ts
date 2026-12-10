import * as THREE from 'three';

export interface RomanticMovieController {
  texture: THREE.CanvasTexture;
  durationSec: number;
  renderFrame: (elapsedSec: number) => void;
  dispose: () => void;
}

const STORY_CHAPTERS = [
  { start: 0, end: 7, caption: '01 · Meeting for the very first time' },
  { start: 7, end: 14, caption: '02 · Walking side by side down quiet lanes' },
  { start: 14, end: 21, caption: '03 · Sharing one umbrella in twilight rain' },
  { start: 21, end: 27, caption: '04 · Laughing at the smallest jokes' },
  { start: 27, end: 34, caption: '05 · Sharing chai, donuts & warm pasta' },
  { start: 34, end: 41, caption: '06 · Holding hands under city lamps' },
  { start: 41, end: 48, caption: '07 · Watching the golden sunset fade' },
  { start: 48, end: 54, caption: '08 · Counting shooting stars together' },
  { start: 54, end: 60, caption: '09 · A sweet embrace — our favourite memory' },
];

/**
 * Generates an ORIGINAL 60-second animated romantic short film
 * on a 960x540 CanvasTexture for the Open-Air Amphitheatre screen.
 */
export function createRomanticMovieSequence(): RomanticMovieController {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const durationSec = 60;

  function drawCoupleFigure(
    x: number,
    y: number,
    scale: number,
    walkCycle: number,
    holdingHands: boolean,
    embraceAmount: number,
    umbrella: boolean
  ) {
    const gap = THREE.MathUtils.lerp(56, 18, embraceAmount);
    const vx = x - gap * 0.5 * scale;
    const rx = x + gap * 0.5 * scale;

    ctx.save();
    // Vizzy (midnight-blue suit)
    ctx.save();
    ctx.translate(vx, y);
    ctx.scale(scale, scale);
    // Legs
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -42);
    ctx.lineTo(-8 + Math.sin(walkCycle) * 10, 0);
    ctx.moveTo(6, -42);
    ctx.lineTo(8 - Math.sin(walkCycle) * 10, 0);
    ctx.stroke();
    // Suit torso
    ctx.fillStyle = '#10224d';
    ctx.beginPath();
    ctx.roundRect(-16, -96, 32, 56, 8);
    ctx.fill();
    // Head
    ctx.fillStyle = '#c88c66';
    ctx.beginPath();
    ctx.arc(0, -116, 17, 0, Math.PI * 2);
    ctx.fill();
    // Hair
    ctx.fillStyle = '#11131a';
    ctx.beginPath();
    ctx.arc(0, -121, 17, Math.PI, Math.PI * 2);
    ctx.fill();
    // Arm toward Raya
    if (holdingHands || embraceAmount > 0.2) {
      ctx.strokeStyle = '#10224d';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(14, -84);
      ctx.lineTo(gap * 0.5, -56 - embraceAmount * 22);
      ctx.stroke();
    }
    ctx.restore();

    // Raya (royal-blue & lavender frock, pink blush, 4 gold ear dots)
    ctx.save();
    ctx.translate(rx, y);
    ctx.scale(scale, scale);
    // Legs
    ctx.strokeStyle = '#d89b78';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, -36);
    ctx.lineTo(-6 - Math.sin(walkCycle) * 9, 0);
    ctx.moveTo(5, -36);
    ctx.lineTo(6 + Math.sin(walkCycle) * 9, 0);
    ctx.stroke();
    // Flowing frock
    const frockGrad = ctx.createLinearGradient(0, -90, 0, -20);
    frockGrad.addColorStop(0, '#1d4ed8');
    frockGrad.addColorStop(1, '#a78bfa');
    ctx.fillStyle = frockGrad;
    ctx.beginPath();
    ctx.moveTo(-12, -90);
    ctx.lineTo(12, -90);
    ctx.lineTo(28, -22);
    ctx.lineTo(-28, -22);
    ctx.closePath();
    ctx.fill();
    // Head
    ctx.fillStyle = '#d89b78';
    ctx.beginPath();
    ctx.arc(0, -110, 16, 0, Math.PI * 2);
    ctx.fill();
    // Hair
    ctx.fillStyle = '#15121a';
    ctx.beginPath();
    ctx.arc(0, -114, 17, Math.PI * 0.88, Math.PI * 2.12);
    ctx.fill();
    // Cheek blush
    ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
    ctx.beginPath();
    ctx.arc(-7, -106, 4.5, 0, Math.PI * 2);
    ctx.arc(7, -106, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // 4 tiny ear piercing highlights
    ctx.fillStyle = '#fde047';
    for (let e = 0; e < 4; e++) {
      ctx.beginPath();
      ctx.arc(15, -115 + e * 4, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Arm toward Vizzy
    if (holdingHands || embraceAmount > 0.2) {
      ctx.strokeStyle = '#d89b78';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-12, -80);
      ctx.lineTo(-gap * 0.5, -56 - embraceAmount * 22);
      ctx.stroke();
    }
    ctx.restore();

    if (umbrella) {
      ctx.save();
      ctx.translate(x, y - 145 * scale);
      ctx.scale(scale, scale);
      ctx.strokeStyle = '#e5c158';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 62);
      ctx.lineTo(0, -30);
      ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.arc(0, -18, 74, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function renderFrame(rawElapsed: number) {
    const t = Math.max(0, Math.min(durationSec, rawElapsed));
    const chapter =
      STORY_CHAPTERS.find((c) => t >= c.start && t < c.end) ??
      STORY_CHAPTERS[STORY_CHAPTERS.length - 1];
    const chapterIdx = STORY_CHAPTERS.indexOf(chapter);

    // Sky palette evolves from warm cafe evening -> sunset -> aurora night
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 540);
    if (chapterIdx < 3) {
      skyGrad.addColorStop(0, '#0f172a');
      skyGrad.addColorStop(1, '#1e3a8a');
    } else if (chapterIdx < 6) {
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(0.6, '#7c3aed');
      skyGrad.addColorStop(1, '#f59e0b');
    } else if (chapterIdx === 6) {
      skyGrad.addColorStop(0, '#312e81');
      skyGrad.addColorStop(0.55, '#db2777');
      skyGrad.addColorStop(1, '#fbbf24');
    } else {
      skyGrad.addColorStop(0, '#050814');
      skyGrad.addColorStop(0.5, '#0f2942');
      skyGrad.addColorStop(1, '#1e1b4b');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 960, 540);

    // Sun or Moon + Aurora
    if (chapterIdx === 6) {
      const sunY = 235 + ((t - 41) / 7) * 90;
      const sunGlow = ctx.createRadialGradient(480, sunY, 10, 480, sunY, 150);
      sunGlow.addColorStop(0, '#fef08a');
      sunGlow.addColorStop(0.4, 'rgba(251, 146, 60, 0.55)');
      sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(480, sunY, 150, 0, Math.PI * 2);
      ctx.fill();
    } else if (chapterIdx >= 7) {
      // Twinkling stars & aurora ribbons
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 65; i++) {
        const sx = (i * 149 + 37) % 960;
        const sy = (i * 83 + 21) % 300;
        const r = 1 + Math.sin(t * 2.5 + i) * 0.7;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.4, r), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, 140);
      for (let x = 0; x <= 960; x += 60) {
        ctx.lineTo(x, 120 + Math.sin(x * 0.01 + t) * 34);
      }
      ctx.lineTo(960, 220);
      ctx.lineTo(0, 220);
      ctx.closePath();
      ctx.fill();
    }

    // Horizon silhouettes & ground
    ctx.fillStyle = '#090e21';
    ctx.beginPath();
    ctx.moveTo(0, 395);
    ctx.quadraticCurveTo(240, 345, 480, 385);
    ctx.quadraticCurveTo(720, 415, 960, 370);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#111936';
    ctx.fillRect(0, 415, 960, 125);

    // Chapter-specific animated props
    if (chapterIdx === 2) {
      // Raindrops
      ctx.strokeStyle = 'rgba(191, 219, 254, 0.45)';
      ctx.lineWidth = 2;
      for (let r = 0; r < 55; r++) {
        const rx = (r * 97 + t * 140) % 960;
        const ry = (r * 53 + t * 420) % 460;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 18);
        ctx.stroke();
      }
    } else if (chapterIdx === 4) {
      // Table with chai & donuts
      ctx.fillStyle = '#78350f';
      ctx.fillRect(425, 368, 110, 12);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(445, 348, 18, 20);
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(500, 360, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Couple motion
    let cx = 480;
    if (chapterIdx === 0) {
      const p = Math.min(1, t / 6);
      cx = 360 + p * 120;
    } else if (chapterIdx === 1) {
      cx = 260 + ((t - 7) / 7) * 440;
    }
    const walking = chapterIdx === 1 || chapterIdx === 2 || chapterIdx === 5;
    const walkPhase = walking ? t * 4.5 : 0;
    const embrace = chapterIdx === 8 ? Math.min(1, (t - 54) / 3) : 0;
    const holdingHands = chapterIdx >= 1 && chapterIdx !== 4;

    drawCoupleFigure(cx, 425, 1.32, walkPhase, holdingHands, embrace, chapterIdx === 2);

    // Floating warm hearts
    if (chapterIdx === 3 || chapterIdx >= 7) {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.72)';
      for (let h = 0; h < 6; h++) {
        const hx = 430 + h * 22 + Math.sin(t * 2 + h) * 14;
        const hy = 250 - ((t * 36 + h * 45) % 140);
        ctx.font = '20px sans-serif';
        ctx.fillText('❤', hx, hy);
      }
    }

    // Cinema letterbox bars + caption
    ctx.fillStyle = '#040712';
    ctx.fillRect(0, 0, 960, 42);
    ctx.fillRect(0, 466, 960, 74);

    ctx.fillStyle = '#f8f5ee';
    ctx.font = '600 24px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(chapter.caption, 480, 502);

    // Progress bar at very bottom
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(140, 522, 680, 4);
    ctx.fillStyle = '#e5c158';
    ctx.fillRect(140, 522, (t / durationSec) * 680, 4);

    texture.needsUpdate = true;
  }

  renderFrame(0);

  return {
    texture,
    durationSec,
    renderFrame,
    dispose: () => texture.dispose(),
  };
}
