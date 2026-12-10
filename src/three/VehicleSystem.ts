import * as THREE from 'three';
import { createLimousineScreenTexture } from './proceduralTextures';

export interface LimousineModel {
  root: THREE.Group;
  wheels: THREE.Group[];
  passengerDoorPivot: THREE.Group;
  cabinInteriorGroup: THREE.Group;
  headlightGlows: THREE.Mesh[];
  basketGroup: THREE.Group;
  exteriorRoof: THREE.Mesh;
  sideWindows: THREE.Mesh[];
}

export function createLimousine(): LimousineModel {
  const root = new THREE.Group();
  root.name = 'LuxuryLimousine';

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: 0x090b12,
    metalness: 0.72,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.12,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x172554,
    metalness: 0.1,
    roughness: 0.08,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const creamLeather = new THREE.MeshStandardMaterial({
    color: 0xf5ebd6,
    roughness: 0.62,
    metalness: 0.02,
  });

  const royalBlueLed = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
  });

  // Lower chassis (stretched luxury wheelbase)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.56, 6.8), bodyPaint);
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  root.add(chassis);

  // Sculpted hood & trunk slopes
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.18, 1.55), bodyPaint);
  hood.position.set(0, 0.86, 2.55);
  hood.rotation.x = 0.06;
  hood.castShadow = true;
  root.add(hood);

  const trunk = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.18, 1.05), bodyPaint);
  trunk.position.set(0, 0.86, -2.75);
  trunk.rotation.x = -0.05;
  trunk.castShadow = true;
  root.add(trunk);

  // Cabin pillars & roof
  const exteriorRoof = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 4.1), bodyPaint);
  exteriorRoof.position.set(0, 1.48, -0.15);
  exteriorRoof.castShadow = true;
  root.add(exteriorRoof);

  const pillarOffsets: Array<[number, number]> = [
    [-0.9, 1.75],
    [0.9, 1.75],
    [-0.9, 0.25],
    [0.9, 0.25],
    [-0.9, -2.08],
    [0.9, -2.08],
  ];
  for (const [px, pz] of pillarOffsets) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.65, 0.16), bodyPaint);
    pillar.position.set(px, 1.15, pz);
    root.add(pillar);
  }

  // Windshield & rear window
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.68), glassMat);
  windshield.position.set(0, 1.18, 1.85);
  windshield.rotation.x = -0.45;
  root.add(windshield);

  const sideWindows: THREE.Mesh[] = [];
  for (const sx of [-0.95, 0.95]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.54), glassMat.clone());
    win.position.set(sx, 1.18, -0.15);
    win.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    win.material.side = THREE.DoubleSide;
    root.add(win);
    sideWindows.push(win);
  }

  // Chrome trim strips & luxury front grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 0.08), chromeMat);
  grille.position.set(0, 0.58, 3.41);
  root.add(grille);

  for (const sx of [-1.09, 1.09]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 6.4), chromeMat);
    trim.position.set(sx, 0.64, 0);
    root.add(trim);
  }

  // Headlights & Taillights
  const headlightGlows: THREE.Mesh[] = [];
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  for (const sx of [-0.78, 0.78]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), headMat);
    hl.position.set(sx, 0.64, 3.41);
    root.add(hl);
    headlightGlows.push(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.06), tailMat);
    tl.position.set(sx, 0.66, -3.41);
    root.add(tl);
  }

  // Opening rear right passenger door
  const passengerDoorPivot = new THREE.Group();
  passengerDoorPivot.position.set(1.06, 0.85, 0.55);
  root.add(passengerDoorPivot);

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 1.35), bodyPaint);
  doorPanel.position.set(0, -0.15, -0.68);
  passengerDoorPivot.add(doorPanel);

  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), chromeMat);
  doorHandle.position.set(0.05, 0.02, -1.1);
  passengerDoorPivot.add(doorHandle);

  // Interior Cabin (Cream leather seats, royal-blue LED lighting, dashboard & snack basket)
  const cabinInteriorGroup = new THREE.Group();
  root.add(cabinInteriorGroup);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.06, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 })
  );
  floor.position.set(0, 0.42, -0.2);
  cabinInteriorGroup.add(floor);

  // Rear Cream Leather Bench
  const rearSeat = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.24, 0.66), creamLeather);
  rearSeat.position.set(0, 0.56, -1.25);
  cabinInteriorGroup.add(rearSeat);

  const rearBack = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.55, 0.2), creamLeather);
  rearBack.position.set(0, 0.88, -1.56);
  cabinInteriorGroup.add(rearBack);

  // Side lounge seat & royal blue ambient LED strips
  for (const sx of [-0.82, 0.82]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 3.1), royalBlueLed);
    strip.position.set(sx, 1.36, -0.2);
    cabinInteriorGroup.add(strip);
  }

  // Dashboard & Infotainment screen
  const dash = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 0.34, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x0b1224, roughness: 0.45 })
  );
  dash.position.set(0, 0.78, 0.85);
  cabinInteriorGroup.add(dash);

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.32),
    new THREE.MeshBasicMaterial({ map: createLimousineScreenTexture() })
  );
  screenMesh.position.set(0, 0.84, 0.62);
  screenMesh.rotation.y = Math.PI;
  cabinInteriorGroup.add(screenMesh);

  // Clickable Snack Basket on centre table
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, 0.58, -0.45);
  cabinInteriorGroup.add(basketGroup);

  const basketBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.16, 14),
    new THREE.MeshStandardMaterial({ color: 0x926239, roughness: 0.78 })
  );
  basketGroup.add(basketBase);

  const chaiCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.035, 0.09, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.25 })
  );
  chaiCup.position.set(-0.07, 0.1, 0.03);
  basketGroup.add(chaiCup);

  const donut1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.017, 10, 16),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })
  );
  donut1.rotation.x = Math.PI / 2;
  donut1.position.set(0.06, 0.09, 0.02);
  basketGroup.add(donut1);

  const noteCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.01, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.6 })
  );
  noteCard.position.set(0.01, 0.11, -0.08);
  noteCard.rotation.y = 0.25;
  basketGroup.add(noteCard);

  // 4 Luxury Alloy Wheels
  const wheels: THREE.Group[] = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x16181f, roughness: 0.82 });
  const rimMat = chromeMat;

  const wheelPositions: Array<[number, number]> = [
    [-1.06, 2.15],
    [1.06, 2.15],
    [-1.06, -2.1],
    [1.06, -2.1],
  ];

  for (const [wx, wz] of wheelPositions) {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx, 0.36, wz);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 20), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.25, 14), rimMat);
    rim.rotation.z = Math.PI / 2;
    wheelGroup.add(rim);

    root.add(wheelGroup);
    wheels.push(wheelGroup);
  }

  return {
    root,
    wheels,
    passengerDoorPivot,
    cabinInteriorGroup,
    headlightGlows,
    basketGroup,
    exteriorRoof,
    sideWindows,
  };
}

export type RangeRoverVariant = 'Range Rover' | 'Range Rover Sport' | 'Range Rover Velar' | 'Defender';

export function createRangeRover(variant: RangeRoverVariant, colorHex: number): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    metalness: 0.62,
    roughness: 0.2,
    clearcoat: 1,
  });
  const blackRoofMat = new THREE.MeshStandardMaterial({ color: 0x11131a, roughness: 0.25 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.9, roughness: 0.15 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x171a21, roughness: 0.78 });

  const length = variant === 'Range Rover' ? 4.4 : variant === 'Defender' ? 4.2 : 4.1;
  const height = variant === 'Range Rover Velar' ? 0.65 : variant === 'Defender' ? 0.85 : 0.74;

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, height, length), bodyMat);
  body.position.y = 0.68;
  body.castShadow = true;
  group.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.56, variant === 'Range Rover Velar' ? length * 0.52 : length * 0.58),
    blackRoofMat
  );
  cabin.position.set(0, 1.25, -0.2);
  group.add(cabin);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.26, 0.08), chromeMat);
  grille.position.set(0, 0.76, length / 2 + 0.02);
  group.add(grille);

  if (variant === 'Defender') {
    const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 16), wheelMat);
    spareTire.rotation.x = Math.PI / 2;
    spareTire.position.set(0, 0.82, -length / 2 - 0.1);
    group.add(spareTire);
  }

  for (const [wx, wz] of [
    [-0.94, length * 0.31],
    [0.94, length * 0.31],
    [-0.94, -length * 0.31],
    [0.94, -length * 0.31],
  ]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 16), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.35, wz);
    group.add(wheel);
  }

  return group;
}

export function createTrafficCar(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.45, roughness: 0.3 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 3.6), paint);
  body.position.y = 0.5;
  g.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.46, 1.85), cabinMat);
  cabin.position.set(0, 0.94, -0.1);
  g.add(cabin);

  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  for (const sx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.05), hlMat);
    hl.position.set(sx, 0.54, 1.81);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.05), tlMat);
    tl.position.set(sx, 0.54, -1.81);
    g.add(tl);
  }

  for (const [wx, wz] of [
    [-0.86, 1.1],
    [0.86, 1.1],
    [-0.86, -1.1],
    [0.86, -1.1],
  ]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 12), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.3, wz);
    g.add(w);
  }
  return g;
}

export function createNammaMetroTrain(): THREE.Group {
  const train = new THREE.Group();
  const silverShell = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.55,
    roughness: 0.25,
  });
  const purpleStripe = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    emissive: 0x5b21b6,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  const greenStripe = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x047857,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  const winGlow = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });

  for (let c = 0; c < 3; c++) {
    const car = new THREE.Group();
    car.position.z = (c - 1) * 11.4;

    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.85, 10.8), silverShell);
    hull.position.y = 1.6;
    car.add(hull);

    const stripeP = new THREE.Mesh(new THREE.BoxGeometry(2.69, 0.34, 10.82), purpleStripe);
    stripeP.position.y = 0.85;
    car.add(stripeP);

    const stripeG = new THREE.Mesh(new THREE.BoxGeometry(2.69, 0.16, 10.82), greenStripe);
    stripeG.position.y = 0.56;
    car.add(stripeG);

    for (let w = -4; w <= 4; w += 2) {
      for (const sx of [-1.34, 1.34]) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.72), winGlow);
        win.position.set(sx, 1.85, w);
        win.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        car.add(win);
      }
    }
    train.add(car);
  }
  return train;
}
