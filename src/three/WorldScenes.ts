import * as THREE from 'three';
import {
  createAsphaltTexture,
  createBillboardTexture,
  createGrassGroundTexture,
  createSignTexture,
} from './proceduralTextures';
import { createNammaMetroTrain, createRangeRover } from './VehicleSystem';

export function buildApartmentWorld(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ApartmentDSAndJacks';

  // Ground, driveway & parking bay
  const asphaltTex = createAsphaltTexture(maxAnisotropy);
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 14),
    new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.82 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, 5.5);
  road.receiveShadow = true;
  group.add(road);

  const plaza = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 48),
    new THREE.MeshStandardMaterial({ color: 0x1b2336, roughness: 0.88 })
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.receiveShadow = true;
  group.add(plaza);

  // DS & Jacks Apartment Building (premium Bengaluru residential architecture)
  const buildingGroup = new THREE.Group();
  buildingGroup.position.set(0, 0, -9.5);
  group.add(buildingGroup);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x2a334d, roughness: 0.72 });
  const warmAccentMat = new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.45 });
  const lobbyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.25,
    roughness: 0.15,
    transparent: true,
    opacity: 0.72,
  });

  const mainTower = new THREE.Mesh(new THREE.BoxGeometry(20, 15, 9), stoneMat);
  mainTower.position.y = 7.5;
  mainTower.castShadow = true;
  mainTower.receiveShadow = true;
  buildingGroup.add(mainTower);

  // Balconies & warm lit windows across 4 floors
  const windowLitMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  const windowDimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
  for (let floor = 1; floor <= 4; floor++) {
    for (let col = -3; col <= 3; col++) {
      if (col === 0 && floor === 1) continue;
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(1.7, 1.5),
        (floor + col) % 2 === 0 ? windowLitMat : windowDimMat
      );
      win.position.set(col * 2.5, floor * 3.1 + 0.5, 4.52);
      buildingGroup.add(win);

      const balcony = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 0.75), warmAccentMat);
      balcony.position.set(col * 2.5, floor * 3.1 - 0.3, 4.82);
      buildingGroup.add(balcony);
    }
  }

  // Grand entrance portico + security/reception glass
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 4.2), warmAccentMat);
  canopy.position.set(0, 3.8, 6.2);
  canopy.castShadow = true;
  buildingGroup.add(canopy);

  for (const sx of [-3.1, 3.1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.8, 12), stoneMat);
    pillar.position.set(sx, 1.9, 7.8);
    buildingGroup.add(pillar);
  }

  const lobbyDoor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 0.15), lobbyGlassMat);
  lobbyDoor.position.set(0, 1.6, 4.55);
  buildingGroup.add(lobbyDoor);

  // EXACT APARTMENT NAME SIGN: DS & Jacks
  const signTex = createSignTexture('DS & Jacks', 'BENGALURU RESIDENCES', {
    bg: '#091128',
    border: '#e5c158',
  });
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.35, 0.22),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signBoard.position.set(0, 4.95, 7.95);
  buildingGroup.add(signBoard);

  // Security / Reception Desk
  const securityBooth = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.5, 2.2), stoneMat);
  securityBooth.position.set(-8.5, 1.25, -1.5);
  group.add(securityBooth);

  // Landscaping, trees & warm entrance planters
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1e5631, roughness: 0.78 });
  const planterMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });

  for (const tx of [-12, -6.5, 6.5, 12, -16, 16]) {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, -2.5);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.4, 8), trunkMat);
    trunk.position.y = 1.2;
    tree.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 1), leafMat);
    crown.position.y = 3.1;
    crown.castShadow = true;
    tree.add(crown);
    group.add(tree);
  }

  // Warm entrance bollard lights
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  for (const lx of [-4.2, 4.2, -9.5, 9.5]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8), planterMat);
    post.position.set(lx, 0.6, -0.5);
    group.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), bulbMat);
    bulb.position.set(lx, 1.25, -0.5);
    group.add(bulb);
  }

  return group;
}

export interface BengaluruRoadController {
  group: THREE.Group;
  metroTrain: THREE.Group;
  asphaltTex: THREE.CanvasTexture;
  update: (time: number, dt: number, driveSpeed: number) => void;
}

export function buildBengaluruRoadWorld(maxAnisotropy: number): BengaluruRoadController {
  const group = new THREE.Group();
  group.name = 'BengaluruRoadWorld';

  const asphaltTex = createAsphaltTexture(maxAnisotropy);
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 360),
    new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.8 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, -80);
  road.receiveShadow = true;
  group.add(road);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 360),
    new THREE.MeshStandardMaterial({ color: 0x101727, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -80);
  group.add(ground);

  // NAMMA METRO FLYOVER (Concrete pillars, elevated tracks, Bengaluru Metro signage, moving train)
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
  const trackMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });

  const viaduct = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.95, 340), concreteMat);
  viaduct.position.set(-10.5, 7.6, -80);
  group.add(viaduct);

  const railBed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.25, 340), trackMat);
  railBed.position.set(-10.5, 8.2, -80);
  group.add(railBed);

  for (let z = 30; z >= -220; z -= 18) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.95, 7.6, 12), concreteMat);
    pillar.position.set(-10.5, 3.8, z);
    group.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.65, 1.8), concreteMat);
    cap.position.set(-10.5, 7.2, z);
    group.add(cap);
  }

  // Namma Metro Station & Signage
  const station = new THREE.Group();
  station.position.set(-10.5, 8.3, -45);
  const stationCanopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.5, 28), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
  stationCanopy.position.y = 3.8;
  station.add(stationCanopy);
  const metroSign = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 2.1),
    new THREE.MeshBasicMaterial({
      map: createSignTexture('NAMMA METRO', 'ನಮ್ಮ ಮೆಟ್ರೋ · BENGALURU ELEVATED LINE', {
        bg: '#1e1b4b',
        border: '#10b981',
      }),
    })
  );
  metroSign.position.set(3.7, 2.2, 0);
  metroSign.rotation.y = Math.PI / 2;
  station.add(metroSign);
  group.add(station);

  const metroTrain = createNammaMetroTrain();
  metroTrain.position.set(-10.5, 8.35, -70);
  group.add(metroTrain);

  // Roadside Shops + ACTUAL LAND ROVER SHOWROOMS
  const showroomNames = [
    { name: 'Land Rover Marqland – Cunningham Road', z: -22, variant: 'Range Rover' as const, color: 0xe2e8f0 },
    { name: 'Land Rover Shakti Auto Cars – Kundalahalli', z: -78, variant: 'Range Rover Velar' as const, color: 0x1e3a8a },
    { name: 'Land Rover Marqland – Yelahanka', z: -135, variant: 'Defender' as const, color: 0x14532d },
  ];

  const showroomGlass = new THREE.MeshPhysicalMaterial({
    color: 0xbfdbfe,
    transparent: true,
    opacity: 0.28,
    roughness: 0.1,
    depthWrite: false,
  });

  for (const sr of showroomNames) {
    const pavilion = new THREE.Group();
    pavilion.position.set(14.5, 0, sr.z);

    const floorPad = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.2, 16),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25 })
    );
    floorPad.position.y = 0.1;
    pavilion.add(floorPad);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(10.4, 0.4, 16.4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    roof.position.y = 4.6;
    pavilion.add(roof);

    const glassWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.2, 15.6), showroomGlass);
    glassWall.position.set(-4.8, 2.3, 0);
    pavilion.add(glassWall);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 1.8),
      new THREE.MeshBasicMaterial({
        map: createSignTexture(sr.name, 'OFFICIAL RANGE ROVER · DEFENDER GALLERY', {
          bg: '#09111f',
          border: '#94a3b8',
          subtitleColor: '#38bdf8',
        }),
      })
    );
    sign.position.set(-5.05, 5.4, 0);
    sign.rotation.y = -Math.PI / 2;
    pavilion.add(sign);

    const heroSuv = createRangeRover(sr.variant, sr.color);
    heroSuv.position.set(-0.8, 0.2, -3.2);
    heroSuv.rotation.y = -0.65;
    pavilion.add(heroSuv);

    const sportSuv = createRangeRover('Range Rover Sport', 0x0f172a);
    sportSuv.position.set(-0.8, 0.2, 3.4);
    sportSuv.rotation.y = -0.95;
    pavilion.add(sportSuv);

    group.add(pavilion);
  }

  // Elachi Chai Corner, Donut Boutique & Pasta Stop
  const cafes = [
    { title: 'Elachi Chai Corner', sub: 'Fresh Cardamom Tea & Warm Conversations', z: -48, bg: '#3b1d0a', border: '#fbbf24' },
    { title: 'Donut Boutique', sub: 'Glazed & Chocolate — Better Than Bagels!', z: -106, bg: '#4a1242', border: '#f472b6' },
    { title: 'Trattoria · Pasta & Candlelight', sub: 'Creamy Alfredo & Evening Warmth', z: -162, bg: '#1e1b4b', border: '#e5c158' },
  ];

  for (const cafe of cafes) {
    const shop = new THREE.Group();
    shop.position.set(13, 0, cafe.z);
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 4.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.7 })
    );
    box.position.y = 2.1;
    shop.add(box);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 1.7),
      new THREE.MeshBasicMaterial({
        map: createSignTexture(cafe.title, cafe.sub, { bg: cafe.bg, border: cafe.border }),
      })
    );
    sign.position.set(-3.82, 3.4, 0);
    sign.rotation.y = -Math.PI / 2;
    shop.add(sign);
    group.add(shop);
  }

  // Streetlights along both sides
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 });
  const lampGlow = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (let z = 20; z >= -210; z -= 16) {
    for (const sx of [-8.6, 8.6]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.2, 8), poleMat);
      pole.position.set(sx, 3.1, z);
      group.add(pole);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), lampGlow);
      bulb.position.set(sx + (sx > 0 ? -0.6 : 0.6), 6.1, z);
      group.add(bulb);
    }
  }

  return {
    group,
    metroTrain,
    asphaltTex,
    update: (time, dt, driveSpeed) => {
      asphaltTex.offset.y -= dt * driveSpeed * 0.12;
      // Namma Metro glides overhead smoothly
      const metroZ = -180 + ((time * 16) % 240);
      metroTrain.position.z = metroZ;
    },
  };
}

export function buildHighwayBillboardWorld(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HighwayBillboardWorld';

  const asphaltTex = createAsphaltTexture(maxAnisotropy);
  const highway = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 220),
    new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.78 })
  );
  highway.rotation.x = -Math.PI / 2;
  highway.position.set(0, 0.02, -40);
  highway.receiveShadow = true;
  group.add(highway);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 220),
    new THREE.MeshStandardMaterial({ color: 0x0b1021, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -40);
  group.add(ground);

  // Massive Realistic Highway Hoarding Structure
  const hoarding = new THREE.Group();
  hoarding.position.set(11.8, 0, -28);
  hoarding.rotation.y = -0.36;
  group.add(hoarding);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.35 });
  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 7.2, 12), steelMat);
  pillarL.position.set(-4.2, 3.6, 0);
  hoarding.add(pillarL);
  const pillarR = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 7.2, 12), steelMat);
  pillarR.position.set(4.2, 3.6, 0);
  hoarding.add(pillarR);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(15.2, 6.4, 0.45), steelMat);
  frame.position.set(0, 8.6, 0);
  hoarding.add(frame);

  // EXACT TEXT BILLBOARD: "Rajani, You are my favourite road ❤️❤️"
  const billboardTex = createBillboardTexture(maxAnisotropy);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(14.5, 5.8),
    new THREE.MeshBasicMaterial({ map: billboardTex })
  );
  face.position.set(0, 8.6, 0.25);
  hoarding.add(face);

  // Overhead illumination fixtures
  for (let i = -2; i <= 2; i++) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.3), steelMat);
    arm.position.set(i * 3, 11.9, 0.65);
    hoarding.add(arm);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    bulb.position.set(i * 3, 11.8, 1.25);
    hoarding.add(bulb);
  }

  return group;
}

export function buildSunflowerRoadWorld(maxAnisotropy: number): {
  group: THREE.Group;
  asphaltTex: THREE.CanvasTexture;
  petals: THREE.InstancedMesh;
  update: (time: number, dt: number) => void;
} {
  const group = new THREE.Group();
  group.name = 'SunflowerAndLavenderRoad';

  const asphaltTex = createAsphaltTexture(maxAnisotropy);
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 240),
    new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.78 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, -40);
  group.add(road);

  const grassTex = createGrassGroundTexture(maxAnisotropy);
  const meadow = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 240),
    new THREE.MeshStandardMaterial({ map: grassTex, color: 0xffffff, roughness: 0.9 })
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.set(0, 0, -40);
  group.add(meadow);

  // Rolling green hills on horizon
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x264e36, roughness: 0.92 });
  for (const [hx, hz, hr] of [
    [-46, -80, 28],
    [52, -90, 32],
    [-42, -10, 24],
    [48, -20, 26],
  ]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), hillMat);
    hill.scale.set(1.4, 0.45, 1.4);
    hill.position.set(hx, 0, hz);
    group.add(hill);
  }

  // Instanced Sunflowers (stem + golden head)
  const sfCount = 320;
  const sfHeads = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.1, 10),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.22, roughness: 0.45 }),
    sfCount
  );
  const sfStems = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.05, 0.06, 1.35, 6),
    new THREE.MeshStandardMaterial({ color: 0x2d6a33, roughness: 0.8 }),
    sfCount
  );

  // Instanced Lavender clusters
  const lavCount = 320;
  const lavMesh = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.24, 0.95, 7),
    new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x5b21b6, emissiveIntensity: 0.18, roughness: 0.55 }),
    lavCount
  );

  const dummy = new THREE.Object3D();
  for (let i = 0; i < sfCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (9.5 + ((i * 7) % 34));
    const z = 40 - ((i * 3.1) % 150);
    const s = 0.8 + (i % 5) * 0.1;

    dummy.position.set(x, 0.65 * s, z);
    dummy.rotation.set(0, 0, Math.sin(i) * 0.08);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    sfStems.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 1.35 * s, z);
    dummy.rotation.set(Math.PI / 2.3, 0, (i % 7) * 0.2);
    dummy.updateMatrix();
    sfHeads.setMatrixAt(i, dummy.matrix);
  }
  sfStems.computeBoundingSphere();
  sfHeads.computeBoundingSphere();
  group.add(sfStems, sfHeads);

  for (let i = 0; i < lavCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (7.8 + ((i * 11) % 28));
    const z = 42 - ((i * 2.9) % 150);
    const s = 0.75 + (i % 4) * 0.15;
    dummy.position.set(x, 0.45 * s, z);
    dummy.rotation.set(0, i * 0.4, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    lavMesh.setMatrixAt(i, dummy.matrix);
  }
  lavMesh.computeBoundingSphere();
  group.add(lavMesh);

  // Floating Sunflower Petals
  const petalCount = 120;
  const petals = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.18, 0.09),
    new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide }),
    petalCount
  );
  petals.frustumCulled = false;
  group.add(petals);

  const petalState = Array.from({ length: petalCount }, (_, i) => ({
    x: ((i * 17) % 28) - 14,
    y: 0.6 + ((i * 3) % 6),
    z: ((i * 13) % 30) - 15,
    speed: 0.6 + (i % 5) * 0.25,
  }));

  return {
    group,
    asphaltTex,
    petals,
    update: (time, dt) => {
      asphaltTex.offset.y -= dt * 1.35;
      for (let i = 0; i < petalCount; i++) {
        const p = petalState[i];
        p.y -= dt * p.speed * 0.4;
        p.x += Math.sin(time * 1.4 + i) * dt * 0.9;
        if (p.y < 0.2) p.y = 5.5;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(time + i, time * 0.7 + i, i);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    },
  };
}

export function buildViewpointWorld(maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'RajanisViewpoint';

  const grassTex = createGrassGroundTexture(maxAnisotropy);
  const hilltop = new THREE.Mesh(
    new THREE.CylinderGeometry(28, 36, 4, 32),
    new THREE.MeshStandardMaterial({ map: grassTex, color: 0xffffff, roughness: 0.9 })
  );
  hilltop.position.y = -2;
  hilltop.receiveShadow = true;
  group.add(hilltop);

  // Wooden Viewing Deck
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.78 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 11), woodMat);
  deck.position.set(0, 0.18, -11);
  deck.receiveShadow = true;
  group.add(deck);

  // Viewing Deck Railing
  for (let rx = -7.5; rx <= 7.5; rx += 1.5) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), woodMat);
    post.position.set(rx, 0.85, -16.2);
    group.add(post);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.12, 0.18), woodMat);
  topRail.position.set(0, 1.42, -16.2);
  group.add(topRail);

  // Scenic wooden bench
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.75), woodMat);
  benchSeat.position.set(4.4, 0.75, -12.5);
  group.add(benchSeat);
  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 0.12), woodMat);
  benchBack.position.set(4.4, 1.08, -12.15);
  group.add(benchBack);

  // EXACT TRAILHEAD SIGN: RAJANI'S VIEWPOINT
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.4, 8), woodMat);
  signPost.position.set(-5.6, 1.2, -14.2);
  group.add(signPost);

  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.15, 0.15),
    new THREE.MeshBasicMaterial({
      map: createSignTexture("RAJANI'S VIEWPOINT", 'SUNSET DECK · ELEVATION 1,420M', {
        bg: '#1c1917',
        border: '#e5c158',
      }),
    })
  );
  plaque.position.set(-5.6, 2.35, -14.15);
  plaque.rotation.y = 0.25;
  group.add(plaque);

  // Distant Mountain Range & Deep Valley
  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x16213e, roughness: 0.95 });
  for (let m = -3; m <= 3; m++) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(24 + Math.abs(m) * 4, 26 + (m % 2) * 8, 7), mountainMat);
    peak.position.set(m * 28, -4, -68 - Math.abs(m) * 8);
    group.add(peak);
  }

  // Trees around the parking / meadow edge
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1b4d3e, roughness: 0.8 });
  for (const [tx, tz] of [
    [-14, 4],
    [-12, -4],
    [13, 3],
    [14, -5],
    [-16, -12],
    [16, -12],
  ]) {
    const t = new THREE.Group();
    t.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.6, 8), trunkMat);
    trunk.position.y = 1.3;
    t.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), leafMat);
    crown.position.y = 3.3;
    t.add(crown);
    group.add(t);
  }

  return group;
}

export function buildAmphitheatreWorld(
  movieTexture: THREE.Texture,
  maxAnisotropy: number
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'OpenAirAmphitheatre';

  const grassTex = createGrassGroundTexture(maxAnisotropy);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ map: grassTex, color: 0xffffff, roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Stone Amphitheatre Steps & Semi-Circular Seating
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x293245, roughness: 0.82 });
  for (let tier = 0; tier < 4; tier++) {
    const rInner = 6.5 + tier * 2.1;
    const rOuter = rInner + 1.85;
    const step = new THREE.Mesh(
      new THREE.RingGeometry(rInner, rOuter, 28, 1, Math.PI * 0.12, Math.PI * 0.76),
      stoneMat
    );
    step.rotation.x = -Math.PI / 2;
    step.position.set(0, 0.25 + tier * 0.42, -5);
    group.add(step);

    const riser = new THREE.Mesh(
      new THREE.CylinderGeometry(rInner, rInner, 0.42, 28, 1, true, Math.PI * 0.12, Math.PI * 0.76),
      stoneMat
    );
    riser.position.set(0, 0.04 + tier * 0.42, -5);
    riser.rotation.y = Math.PI / 2;
    group.add(riser);
  }

  // Hero seating bench for Vizzy & Raya
  const cushion = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.22, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.6 })
  );
  cushion.position.set(0, 0.75, 2.2);
  group.add(cushion);

  // Large Outdoor Movie Screen
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.35 });
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(14.8, 8.6, 0.45), frameMat);
  screenFrame.position.set(0, 5.4, -12.5);
  group.add(screenFrame);

  for (const sx of [-6.4, 6.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 2.4, 10), frameMat);
    post.position.set(sx, 1.2, -12.5);
    group.add(post);
  }

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(13.8, 7.76),
    new THREE.MeshBasicMaterial({ map: movieTexture })
  );
  screenMesh.position.set(0, 5.4, -12.24);
  group.add(screenMesh);

  // Warm Lanterns along the steps
  const lanternGlow = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const lanternCap = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  for (const [lx, lz] of [
    [-5.5, -1.5],
    [5.5, -1.5],
    [-7.5, 2.5],
    [7.5, 2.5],
    [-4.5, 6],
    [4.5, 6],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.9, 8), lanternCap);
    post.position.set(lx, 0.45, lz);
    group.add(post);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), lanternGlow);
    globe.position.set(lx, 1.0, lz);
    group.add(globe);
  }

  return group;
}
