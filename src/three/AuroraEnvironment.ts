import * as THREE from 'three';

export interface ShootingStarActor {
  mesh: THREE.Group;
  hitProxy: THREE.Mesh;
  active: boolean;
  progress: number;
  speed: number;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  cooldown: number;
}

export interface AuroraSystem {
  group: THREE.Group;
  auroraMaterial: THREE.ShaderMaterial;
  starsPoints: THREE.Points;
  fireflies: THREE.Points;
  moonGroup: THREE.Group;
  shootingStars: ShootingStarActor[];
  hitProxies: THREE.Mesh[];
  update: (time: number, dt: number, intensity: number) => void;
  dispose: () => void;
}

export function createAuroraEnvironment(): AuroraSystem {
  const group = new THREE.Group();
  group.name = 'AuroraEnvironment';

  // 1. Living GLSL Aurora Borealis Ribbons
  const auroraMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.y += sin(p.x * 0.08 + uTime * 0.45) * 2.2;
        p.z += cos(p.x * 0.06 - uTime * 0.35) * 2.6;
        vPos = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      uniform float uTime;
      uniform float uIntensity;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        float curtain = noise(vec2(vUv.x * 6.5 + uTime * 0.08, vUv.y * 1.6 - uTime * 0.04));
        float streak = noise(vec2(vUv.x * 22.0 - uTime * 0.14, vUv.y * 3.0));
        float band = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
        float alpha = band * (0.45 + 0.55 * curtain) * (0.55 + 0.45 * streak) * uIntensity;

        vec3 emerald = vec3(0.16, 0.92, 0.56);
        vec3 royalBlue = vec3(0.24, 0.54, 0.98);
        vec3 violet = vec3(0.68, 0.34, 0.96);

        vec3 col = mix(emerald, royalBlue, smoothstep(0.18, 0.62, vUv.y));
        col = mix(col, violet, smoothstep(0.55, 0.92, vUv.y + curtain * 0.2));

        // Edge fade along horizontal ends
        float edgeFade = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
        gl_FragColor = vec4(col, alpha * edgeFade * 1.15);
      }
    `,
  });

  for (let i = 0; i < 3; i++) {
    const ribbonGeo = new THREE.PlaneGeometry(130, 24, 48, 8);
    const ribbon = new THREE.Mesh(ribbonGeo, auroraMaterial);
    ribbon.position.set((i - 1) * 14, 14 + i * 3.2, -46 - i * 8);
    ribbon.rotation.x = 0.18;
    ribbon.rotation.y = (i - 1) * 0.18;
    group.add(ribbon);
  }

  // 2. Thousands of Stars
  const starCount = 2400;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xbfdbfe),
    new THREE.Color(0xfde68a),
    new THREE.Color(0xddd6fe),
  ];
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.92 + 0.08);
    const r = 115 + Math.random() * 30;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const c = palette[i % palette.length];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.95,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    fog: false,
  });
  const starsPoints = new THREE.Points(starGeo, starMat);
  group.add(starsPoints);

  // 3. Moonlight
  const moonGroup = new THREE.Group();
  moonGroup.position.set(22, 22, -62);
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xfef9e7, fog: false })
  );
  moonGroup.add(moonDisc);
  const moonHalo = new THREE.Mesh(
    new THREE.RingGeometry(2.9, 6.2, 28),
    new THREE.MeshBasicMaterial({
      color: 0xc4b5fd,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    })
  );
  moonHalo.lookAt(0, 0, 0);
  moonGroup.add(moonHalo);
  group.add(moonGroup);

  // 4. Fireflies
  const fireflyCount = 85;
  const ffPos = new Float32Array(fireflyCount * 3);
  const ffSeeds = new Float32Array(fireflyCount);
  for (let i = 0; i < fireflyCount; i++) {
    ffPos[i * 3] = (Math.random() - 0.5) * 32;
    ffPos[i * 3 + 1] = 0.7 + Math.random() * 4.5;
    ffPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    ffSeeds[i] = Math.random() * Math.PI * 2;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({
    color: 0xd9f99d,
    size: 0.24,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(ffGeo, ffMat);
  group.add(fireflies);

  // 5. Clickable Shooting Stars
  const shootingStars: ShootingStarActor[] = [];
  const hitProxies: THREE.Mesh[] = [];

  for (let i = 0; i < 4; i++) {
    const starGroup = new THREE.Group();
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false })
    );
    starGroup.add(head);

    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 6.0, 8),
      new THREE.MeshBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.85,
        fog: false,
      })
    );
    tail.rotation.z = Math.PI / 2;
    tail.position.x = -2.75;
    starGroup.add(tail);

    const hitProxy = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitProxy.userData.isShootingStar = true;
    starGroup.add(hitProxy);
    hitProxies.push(hitProxy);

    starGroup.visible = false;
    group.add(starGroup);

    shootingStars.push({
      mesh: starGroup,
      hitProxy,
      active: i === 0,
      progress: i === 0 ? 0.15 : 0,
      speed: 0.28 + i * 0.05,
      startPos: new THREE.Vector3(-28 + i * 8, 26 + i * 2, -55),
      endPos: new THREE.Vector3(24 + i * 6, 11 + i * 1.5, -48),
      cooldown: i * 2.1,
    });
  }

  function update(time: number, dt: number, intensity: number) {
    auroraMaterial.uniforms.uTime.value = time;
    auroraMaterial.uniforms.uIntensity.value = intensity;

    starMat.opacity = Math.min(0.95, 0.12 + intensity * 0.88);
    ffMat.opacity = intensity * (0.6 + 0.35 * Math.sin(time * 2.4));
    moonGroup.visible = intensity > 0.15;

    // Gentle firefly drift
    const posAttr = ffGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fireflyCount; i++) {
      const seed = ffSeeds[i];
      const y = posAttr.getY(i) + Math.sin(time * 1.5 + seed) * dt * 0.35;
      const x = posAttr.getX(i) + Math.cos(time * 0.9 + seed) * dt * 0.28;
      posAttr.setXY(i, x, Math.max(0.5, Math.min(5.2, y)));
    }
    posAttr.needsUpdate = true;

    // Shooting stars
    for (const s of shootingStars) {
      if (intensity < 0.35) {
        s.mesh.visible = false;
        continue;
      }
      if (!s.active) {
        s.cooldown -= dt;
        if (s.cooldown <= 0) {
          s.active = true;
          s.progress = 0;
          s.startPos.set(-34 + Math.random() * 20, 22 + Math.random() * 12, -58 + Math.random() * 12);
          s.endPos.set(s.startPos.x + 48, s.startPos.y - 13, s.startPos.z + 6);
        }
        s.mesh.visible = false;
        continue;
      }

      s.progress += dt * s.speed;
      if (s.progress >= 1) {
        s.active = false;
        s.cooldown = 1.6 + Math.random() * 2.5;
        s.mesh.visible = false;
      } else {
        s.mesh.visible = true;
        s.mesh.position.lerpVectors(s.startPos, s.endPos, s.progress);
        const dir = new THREE.Vector3().subVectors(s.endPos, s.startPos).normalize();
        s.mesh.rotation.z = Math.atan2(dir.y, dir.x);
      }
    }
  }

  function dispose() {
    auroraMaterial.dispose();
    starGeo.dispose();
    starMat.dispose();
    ffGeo.dispose();
    ffMat.dispose();
  }

  return {
    group,
    auroraMaterial,
    starsPoints,
    fireflies,
    moonGroup,
    shootingStars,
    hitProxies,
    update,
    dispose,
  };
}
