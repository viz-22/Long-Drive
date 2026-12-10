import * as THREE from 'three';
import {
  LANE_X_POSITIONS,
  LaneIndex,
  CollectibleItem,
  TrafficObstacle,
} from '../game/heartGameLogic';
import { createAsphaltTexture } from './proceduralTextures';
import { createTrafficCar } from './VehicleSystem';

export interface HeartGameVisuals {
  group: THREE.Group;
  asphaltTex: THREE.CanvasTexture;
  magnetRing: THREE.Mesh;
  collectibles: CollectibleItem[];
  obstacles: TrafficObstacle[];
  syncVisuals: (time: number, playerX: number, magnetActive: boolean) => void;
  resetTrack: () => void;
  dispose: () => void;
}

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.25);
  s.bezierCurveTo(0, 0.35, -0.35, 0.55, -0.5, 0.25);
  s.bezierCurveTo(-0.65, -0.05, -0.25, -0.35, 0, -0.55);
  s.bezierCurveTo(0.25, -0.35, 0.65, -0.05, 0.5, 0.25);
  s.bezierCurveTo(0.35, 0.55, 0, 0.35, 0, 0.25);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function buildHeartGameVisuals(maxAnisotropy: number): HeartGameVisuals {
  const group = new THREE.Group();
  group.name = 'HeartCollectionGame';

  const asphaltTex = createAsphaltTexture(maxAnisotropy);
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(13.5, 240),
    new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.8 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, -80);
  road.receiveShadow = true;
  group.add(road);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 240),
    new THREE.MeshStandardMaterial({ color: 0x090f22, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -80);
  group.add(ground);

  // Glowing roadside curbs
  const curbMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  for (const sx of [-6.9, 6.9]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 240), curbMat);
    curb.position.set(sx, 0.1, -80);
    group.add(curb);
  }

  // Magnet ring around limo
  const magnetRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.8, 0.08, 8, 32),
    new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.75,
    })
  );
  magnetRing.rotation.x = Math.PI / 2;
  magnetRing.position.set(0, 0.35, 0);
  magnetRing.visible = false;
  group.add(magnetRing);

  const heartGeo = createHeartGeometry();
  const pinkHeartMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.2,
  });
  const goldHeartMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.75,
    roughness: 0.15,
    metalness: 0.85,
  });

  const collectibles: CollectibleItem[] = [];
  const heartMeshes: THREE.Mesh[] = [];
  const obstacles: TrafficObstacle[] = [];
  const obstacleMeshes: THREE.Group[] = [];

  const totalItems = 48;
  for (let i = 0; i < totalItems; i++) {
    const lane = ((i * 2 + Math.floor(i / 4)) % 3) as LaneIndex;
    const isGolden = i === 14 || i === 33;
    const item: CollectibleItem = {
      id: i,
      lane,
      z: -24 - i * 11.5,
      kind: isGolden ? 'golden-heart' : 'heart',
      collected: false,
    };
    collectibles.push(item);

    const mesh = new THREE.Mesh(heartGeo, isGolden ? goldHeartMat : pinkHeartMat);
    mesh.scale.setScalar(isGolden ? 1.25 : 0.92);
    mesh.position.set(LANE_X_POSITIONS[lane], 1.1, item.z);
    group.add(mesh);
    heartMeshes.push(mesh);
  }

  const obsColors = [0x94a3b8, 0x3b82f6, 0xa78bfa, 0x334155];
  for (let i = 0; i < 12; i++) {
    const lane = ((i * 2 + 1) % 3) as LaneIndex;
    const obs: TrafficObstacle = {
      id: i,
      lane,
      z: -48 - i * 38,
      speed: 7 + (i % 3) * 2.5,
      color: obsColors[i % obsColors.length],
    };
    obstacles.push(obs);
    const car = createTrafficCar(obs.color);
    car.position.set(LANE_X_POSITIONS[lane], 0, obs.z);
    group.add(car);
    obstacleMeshes.push(car);
  }

  function resetTrack() {
    for (let i = 0; i < collectibles.length; i++) {
      collectibles[i].collected = false;
      collectibles[i].z = -24 - i * 11.5;
      heartMeshes[i].visible = true;
    }
    for (let i = 0; i < obstacles.length; i++) {
      obstacles[i].z = -48 - i * 38;
    }
  }

  function syncVisuals(time: number, playerX: number, magnetActive: boolean) {
    magnetRing.visible = magnetActive;
    if (magnetActive) {
      magnetRing.position.x = playerX;
      magnetRing.scale.setScalar(1 + Math.sin(time * 8) * 0.08);
    }

    for (let i = 0; i < collectibles.length; i++) {
      const c = collectibles[i];
      const m = heartMeshes[i];
      if (c.collected) {
        m.visible = false;
      } else {
        m.visible = c.z > -160 && c.z < 12;
        m.position.set(
          LANE_X_POSITIONS[c.lane],
          1.15 + Math.sin(time * 3.5 + i) * 0.22,
          c.z
        );
        m.rotation.y = time * 2.2 + i;
      }
    }

    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      const m = obstacleMeshes[i];
      if (o.z > 14) {
        o.z -= 456;
      }
      m.visible = o.z > -160 && o.z < 12;
      m.position.set(LANE_X_POSITIONS[o.lane], 0, o.z);
    }
  }

  return {
    group,
    asphaltTex,
    magnetRing,
    collectibles,
    obstacles,
    syncVisuals,
    resetTrack,
    dispose: () => {
      heartGeo.dispose();
      pinkHeartMat.dispose();
      goldHeartMat.dispose();
      asphaltTex.dispose();
    },
  };
}
