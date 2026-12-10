import * as THREE from 'three';

function createSunflower(scale = 1): THREE.Group {
  const flower = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2f6b32, roughness: 0.72 });
  const centerMat = new THREE.MeshStandardMaterial({ color: 0x3f2310, roughness: 0.9 });
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x854d0e,
    emissiveIntensity: 0.12,
    roughness: 0.48,
    side: THREE.DoubleSide,
  });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.34, 8), stemMat);
  stem.position.y = 0.17;
  flower.add(stem);

  const head = new THREE.Group();
  head.position.y = 0.35;
  head.rotation.x = 0.32;
  flower.add(head);

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.024, 14), centerMat);
  disc.rotation.x = Math.PI / 2;
  head.add(disc);

  const petalGeo = new THREE.ConeGeometry(0.022, 0.075, 5);
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.position.set(Math.cos(angle) * 0.09, Math.sin(angle) * 0.09, -0.005);
    petal.rotation.z = angle - Math.PI / 2;
    head.add(petal);
  }

  flower.scale.setScalar(scale);
  return flower;
}

function createLavenderStalk(scale = 1): THREE.Group {
  const stalk = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b6e4c, roughness: 0.7 });
  const floretMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x5b21b6,
    emissiveIntensity: 0.16,
    roughness: 0.55,
  });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.36, 6), stemMat);
  stem.position.y = 0.18;
  stalk.add(stem);

  for (let i = 0; i < 7; i++) {
    const floret = new THREE.Mesh(new THREE.SphereGeometry(0.016, 7, 7), floretMat);
    floret.position.set(
      Math.sin(i * 2.1) * 0.016,
      0.24 + i * 0.024,
      Math.cos(i * 2.1) * 0.016
    );
    stalk.add(floret);
  }
  stalk.scale.setScalar(scale);
  return stalk;
}

function createRoyalBlueRose(scale = 1): THREE.Group {
  const rose = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x265c2b, roughness: 0.7 });
  const bluePetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    emissive: 0x172554,
    emissiveIntensity: 0.18,
    roughness: 0.38,
    sheen: 0.85,
    sheenColor: new THREE.Color(0x60a5fa),
  });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.32, 6), stemMat);
  stem.position.y = 0.16;
  rose.add(stem);

  const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.044, 1), bluePetalMat);
  bud.position.y = 0.33;
  rose.add(bud);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), bluePetalMat);
    petal.scale.set(1.1, 1.3, 0.45);
    petal.position.set(Math.cos(a) * 0.032, 0.33, Math.sin(a) * 0.032);
    petal.rotation.y = -a;
    rose.add(petal);
  }

  rose.scale.setScalar(scale);
  return rose;
}

/**
 * Spectacular 3D Bouquet with:
 * - Bright yellow sunflowers
 * - Lavender flowers
 * - Deep royal-blue flowers
 * - White filler flowers
 * - Green leaves
 * - Premium royal-blue wrapping + satin ribbon
 */
export function createRomanticBouquet(): THREE.Group {
  const bouquet = new THREE.Group();
  bouquet.name = 'RomanticBouquet';

  const wrapMat = new THREE.MeshPhysicalMaterial({
    color: 0x172554,
    roughness: 0.42,
    sheen: 0.9,
    sheenColor: new THREE.Color(0x3b82f6),
    side: THREE.DoubleSide,
  });
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xe5c158,
    roughness: 0.25,
    metalness: 0.35,
    clearcoat: 0.7,
  });
  const whiteFillerMat = new THREE.MeshStandardMaterial({
    color: 0xfefce8,
    roughness: 0.4,
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22543d, roughness: 0.65 });

  // Royal-blue wrapping cone
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.38, 18, 1, true), wrapMat);
  cone.rotation.x = Math.PI;
  cone.position.y = 0.19;
  bouquet.add(cone);

  // Satin ribbon collar & bow
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 18), ribbonMat);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.14;
  bouquet.add(band);

  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), ribbonMat);
    loop.position.set(side * 0.038, 0.14, 0.09);
    loop.rotation.z = side * 0.35;
    bouquet.add(loop);
  }

  // Bright yellow sunflowers (3 hero blooms)
  const sfOffsets: Array<[number, number, number, number]> = [
    [0, 0.26, 0.04, 0.95],
    [-0.1, 0.25, -0.02, 0.82],
    [0.1, 0.25, -0.02, 0.82],
  ];
  for (const [x, y, z, s] of sfOffsets) {
    const sf = createSunflower(s);
    sf.position.set(x, y - 0.16, z);
    sf.rotation.set(0.25, 0, -x * 1.4);
    bouquet.add(sf);
  }

  // Deep royal-blue flowers
  for (const [x, z] of [
    [-0.07, 0.08],
    [0.08, 0.07],
    [0, -0.09],
    [-0.13, 0.03],
  ]) {
    const rb = createRoyalBlueRose(0.9);
    rb.position.set(x, 0.1, z);
    rb.rotation.set(z * 1.5, 0, -x * 1.6);
    bouquet.add(rb);
  }

  // Lavender stalks
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lav = createLavenderStalk(0.95);
    lav.position.set(Math.cos(a) * 0.09, 0.14, Math.sin(a) * 0.09);
    lav.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
    bouquet.add(lav);
  }

  // White filler blossoms & green leaves
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 0.08 + (i % 3) * 0.045;
    const filler = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), whiteFillerMat);
    filler.position.set(Math.cos(a) * r, 0.41 + (i % 2) * 0.04, Math.sin(a) * r);
    bouquet.add(filler);
  }

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), leafMat);
    leaf.scale.set(0.55, 1.4, 0.16);
    leaf.position.set(Math.cos(a) * 0.15, 0.36, Math.sin(a) * 0.15);
    leaf.rotation.set(0.55, -a, 0.2);
    bouquet.add(leaf);
  }

  return bouquet;
}
