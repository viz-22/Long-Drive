import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GraphicsQuality, SceneId } from '../game/types';
import {
  animateCharacterPose,
  CharacterPose,
  createRayaCharacter,
  createVizzyCharacter,
} from '../three/CharacterSystem';
import { createLimousine } from '../three/VehicleSystem';
import { createRomanticBouquet } from '../three/BouquetSystem';
import { createAuroraEnvironment } from '../three/AuroraEnvironment';
import { createRomanticMovieSequence } from '../three/RomanticMovieSequence';
import {
  buildApartmentWorld,
  buildBengaluruRoadWorld,
  buildHighwayBillboardWorld,
  buildSunflowerRoadWorld,
  buildViewpointWorld,
  buildAmphitheatreWorld,
} from '../three/WorldScenes';
import { buildHeartGameVisuals } from '../three/HeartGameScene';
import { createContactShadowTexture } from '../three/proceduralTextures';
import {
  CompanionState,
  stepCompanionFollow,
  clampToCircle,
} from '../game/companionAi';
import {
  LaneIndex,
  moveLane,
  stepHeartGame,
} from '../game/heartGameLogic';

export interface ExperienceStageCallbacks {
  onHeartCollect: (regular: number, golden: number) => void;
  onHeartGameProgress: (
    distanceRatio: number,
    magnetActive: boolean,
    speedKmh: number,
    hitObstacle: boolean
  ) => void;
  onHeartGameFinished: () => void;
  onClickSnackBasket: () => void;
  onClickShootingStar: () => void;
  onViewpointHandRange: (nearRaya: boolean) => void;
  onViewpointDeckReached: () => void;
  onMovieTimeUpdate: (elapsedSec: number, durationSec: number) => void;
  onWebglFallback: (reason: string) => void;
}

export interface ExperienceCanvasProps {
  sceneId: SceneId;
  mode: 'title' | 'playing' | 'paused' | 'gameover';
  quality: GraphicsQuality;
  subPhase: string;
  holdingHands: boolean;
  bouquetGiven: boolean;
  hugActive: boolean;
  donutStopActive: boolean;
  billboardZoom: boolean;
  mobileLaneTriggerRef: React.MutableRefObject<{ dir: -1 | 1; seq: number }>;
  mobileAccelRef: React.MutableRefObject<'up' | 'down' | 'none'>;
  mobileMagnetTriggerRef: React.MutableRefObject<number>;
  mobileWalkRef: React.MutableRefObject<{ x: number; y: number }>;
  callbacks: ExperienceStageCallbacks;
}

const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ExperienceCanvas: React.FC<ExperienceCanvasProps> = (props) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(props);
  stateRef.current = props;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const isSoftwareGl = detectSoftwareGl();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        stateRef.current.callbacks.onWebglFallback('WebGL context paused');
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x070d20);
      scene.fog = new THREE.FogExp2(0x070d20, 0.009);

      const camera = new THREE.PerspectiveCamera(
        50,
        (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
        0.1,
        280
      );
      camera.position.set(6, 3.6, 15);

      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      // Balanced 3-point lighting rig (warm key + cool sky/ground fill + rim)
      const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.78);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xffe6c2, 1.55);
      keyLight.position.set(16, 24, 18);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -22;
      keyLight.shadow.camera.right = 22;
      keyLight.shadow.camera.top = 22;
      keyLight.shadow.camera.bottom = -22;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
      rimLight.position.set(-14, 10, -16);
      scene.add(rimLight);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      // Consistent Characters & Limousine & Bouquet (reused across ALL scenes!)
      const vizzy = createVizzyCharacter();
      const raya = createRayaCharacter();
      const limo = createLimousine();
      const bouquet = createRomanticBouquet();
      bouquet.visible = false;
      scene.add(vizzy.root, raya.root, limo.root, bouquet);

      // Contact shadows beneath actors & limo
      const shadowTex = createContactShadowTexture();
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const vizzyShadow = new THREE.Mesh(new THREE.CircleGeometry(0.58, 16), shadowMat);
      vizzyShadow.rotation.x = -Math.PI / 2;
      const rayaShadow = new THREE.Mesh(new THREE.CircleGeometry(0.56, 16), shadowMat);
      rayaShadow.rotation.x = -Math.PI / 2;
      const limoShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 7.6), shadowMat);
      limoShadow.rotation.x = -Math.PI / 2;
      scene.add(vizzyShadow, rayaShadow, limoShadow);

      // Build All World Groups
      const apartmentWorld = buildApartmentWorld(maxAniso);
      const bengaluruWorld = buildBengaluruRoadWorld(maxAniso);
      const billboardWorld = buildHighwayBillboardWorld(maxAniso);
      const heartGameWorld = buildHeartGameVisuals(maxAniso);
      const sunflowerWorld = buildSunflowerRoadWorld(maxAniso);
      const viewpointWorld = buildViewpointWorld(maxAniso);
      const auroraEnv = createAuroraEnvironment();
      const movieSeq = createRomanticMovieSequence();
      const amphitheatreWorld = buildAmphitheatreWorld(movieSeq.texture, maxAniso);

      scene.add(
        apartmentWorld,
        bengaluruWorld.group,
        billboardWorld,
        heartGameWorld.group,
        sunflowerWorld.group,
        viewpointWorld,
        auroraEnv.group,
        amphitheatreWorld
      );

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Mutable simulation state
      const keys = new Set<string>();
      const camPos = camera.position.clone();
      const camLook = new THREE.Vector3(0, 1.5, 0);

      let lastSceneId: SceneId | null = null;
      let sceneElapsed = 0;
      let totalTime = 0;

      // Heart game state
      let hgLane: LaneIndex = 1;
      let hgPlayerX = 0;
      let hgDistance = 0;
      const hgTargetDistance = 540;
      let hgMagnetTimer = 0;
      let hgInvulnTimer = 0;
      let hgCompleted = false;
      let lastMobileSeq = 0;
      let lastMobileMagnet = 0;

      // Viewpoint single-player + Companion AI state
      let vpVizzyX = 0;
      let vpVizzyZ = 3.5;
      let vpVizzyYaw = Math.PI;
      let vpCameraYaw = 0;
      let vpCameraPitch = 0.28;
      let isDraggingCamera = false;
      let lastPointerX = 0;
      let lastPointerY = 0;
      let deckReachedSent = false;
      let lastNearRaya = false;

      let rayaCompanion: CompanionState = {
        x: 1.25,
        z: 4.1,
        yaw: Math.PI,
        walkSpeed: 0,
        holdingHands: false,
        lookingAtVizzy: true,
      };

      // Movie timer
      let movieElapsed = 0;

      // Raycaster for basket & shooting stars
      const raycaster = new THREE.Raycaster();
      const pointerNdc = new THREE.Vector2();

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        const code = e.code;
        keys.add(code);
        if (stateRef.current.sceneId === 'heart-game' && stateRef.current.mode === 'playing') {
          if (code === 'ArrowLeft' || code === 'KeyA') {
            hgLane = moveLane(hgLane, -1);
          } else if (code === 'ArrowRight' || code === 'KeyD') {
            hgLane = moveLane(hgLane, 1);
          } else if (code === 'Space' && hgMagnetTimer <= 0) {
            hgMagnetTimer = 5.5;
          }
        }
      };
      const onKeyUp = (e: KeyboardEvent) => {
        keys.delete(e.code);
      };
      const clearInputs = () => {
        keys.clear();
        isDraggingCamera = false;
      };

      const onPointerDown = (e: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);

        const curScene = stateRef.current.sceneId;
        if (curScene === 'limo-interior') {
          const hits = raycaster.intersectObject(limo.basketGroup, true);
          if (hits.length > 0) {
            stateRef.current.callbacks.onClickSnackBasket();
            return;
          }
        } else if (curScene === 'aurora') {
          const hits = raycaster.intersectObjects(auroraEnv.hitProxies, false);
          if (hits.length > 0) {
            stateRef.current.callbacks.onClickShootingStar();
            return;
          }
        }

        if (curScene === 'viewpoint') {
          isDraggingCamera = true;
          lastPointerX = e.clientX;
          lastPointerY = e.clientY;
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!isDraggingCamera) return;
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        vpCameraYaw -= dx * 0.006;
        vpCameraPitch = THREE.MathUtils.clamp(vpCameraPitch + dy * 0.004, 0.08, 0.72);
      };

      const onPointerUp = () => {
        isDraggingCamera = false;
      };

      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', clearInputs);
      window.addEventListener('resize', onResize);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);

      let frameId = 0;
      let lastTime = performance.now();
      let hudThrottle = 0;

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        gl.flush();
        const poll = () => {
          const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      const tick = () => {
        const now = performance.now();
        const rawDt = (now - lastTime) / 1000;
        lastTime = now;
        const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
        const realTimeDt = Math.min(Math.max(rawDt, 0.001), 0.35);

        const st = stateRef.current;
        const activeDt = st.mode === 'paused' ? 0 : dt;
        const activeRealDt = st.mode === 'paused' ? 0 : realTimeDt;
        totalTime += activeDt;
        sceneElapsed += activeDt;

        // Quality toggle live update
        renderer.shadowMap.enabled = !isSoftwareGl && st.quality === 'high';

        // Scene initialization on change
        if (lastSceneId !== st.sceneId) {
          lastSceneId = st.sceneId;
          sceneElapsed = 0;
          bouquet.visible = false;
          limo.exteriorRoof.visible = true;
          limo.sideWindows.forEach((w) => ((w.material as THREE.MeshPhysicalMaterial).opacity = 0.42));
          limo.passengerDoorPivot.rotation.y = 0;

          if (st.sceneId === 'heart-game') {
            hgLane = 1;
            hgPlayerX = 0;
            hgDistance = 0;
            hgMagnetTimer = 0;
            hgInvulnTimer = 0;
            hgCompleted = false;
            heartGameWorld.resetTrack();
          } else if (st.sceneId === 'viewpoint') {
            vpVizzyX = 0;
            vpVizzyZ = 3.2;
            vpVizzyYaw = Math.PI;
            vpCameraYaw = 0;
            vpCameraPitch = 0.26;
            deckReachedSent = false;
            rayaCompanion = {
              x: 1.25,
              z: 3.8,
              yaw: Math.PI,
              walkSpeed: 0,
              holdingHands: st.holdingHands,
              lookingAtVizzy: true,
            };
          } else if (st.sceneId === 'amphitheatre') {
            movieElapsed = 0;
            st.callbacks.onMovieTimeUpdate(0, movieSeq.durationSec);
          }
        }

        // Toggle world visibility cleanly (zero unmount stalls!)
        apartmentWorld.visible = st.sceneId === 'apartment' || st.sceneId === 'limo-invite';
        bengaluruWorld.group.visible = st.sceneId === 'bengaluru-drive';
        billboardWorld.visible = st.sceneId === 'highway-billboard';
        heartGameWorld.group.visible = st.sceneId === 'heart-game';
        sunflowerWorld.group.visible = st.sceneId === 'sunflower-road';
        viewpointWorld.visible = st.sceneId === 'viewpoint' || st.sceneId === 'aurora';
        auroraEnv.group.visible = st.sceneId === 'aurora' || st.sceneId === 'amphitheatre' || st.sceneId === 'bouquet' || st.sceneId === 'final-letter';
        amphitheatreWorld.visible = st.sceneId === 'amphitheatre' || st.sceneId === 'bouquet' || st.sceneId === 'final-letter';

        // Atmosphere sky & fog per scene
        if (st.sceneId === 'sunflower-road') {
          scene.background = new THREE.Color(0x3a2a4d);
          (scene.fog as THREE.FogExp2).color.setHex(0x3a2a4d);
          keyLight.color.setHex(0xfdba74);
          keyLight.intensity = 1.9;
        } else if (st.sceneId === 'viewpoint') {
          scene.background = new THREE.Color(0x281c3d);
          (scene.fog as THREE.FogExp2).color.setHex(0x281c3d);
          keyLight.color.setHex(0xfb923c);
          keyLight.intensity = 1.75;
        } else if (st.sceneId === 'aurora' || st.sceneId === 'amphitheatre' || st.sceneId === 'bouquet' || st.sceneId === 'final-letter') {
          scene.background = new THREE.Color(0x050918);
          (scene.fog as THREE.FogExp2).color.setHex(0x050918);
          keyLight.color.setHex(0x93c5fd);
          keyLight.intensity = 1.1;
        } else {
          scene.background = new THREE.Color(0x070d20);
          (scene.fog as THREE.FogExp2).color.setHex(0x070d20);
          keyLight.color.setHex(0xffe6c2);
          keyLight.intensity = 1.55;
        }

        // Default shadows & visibility
        vizzy.root.visible = true;
        raya.root.visible = true;
        limo.root.visible = true;
        vizzyShadow.visible = true;
        rayaShadow.visible = true;
        limoShadow.visible = true;

        let vizzyPose: CharacterPose = 'idle';
        let rayaPose: CharacterPose = 'idle';
        let vizzyWalkSpeed = 0;
        let rayaWalkSpeed = 0;

        // ================= SCENE CHOREOGRAPHY =================
        if (st.sceneId === 'apartment') {
          limo.root.position.set(-2.5, 0, 5.5);
          limo.root.rotation.set(0, Math.PI / 2, 0);

          if (st.mode === 'title') {
            vizzy.root.position.set(1.8, 0, 4.2);
            vizzy.root.rotation.y = -0.35;
            raya.root.position.set(0, 0, -4.6);
            raya.root.rotation.y = 0;
            // Live World Camera Tour around DS & Jacks
            _targetPos.set(Math.sin(totalTime * 0.22) * 8.5, 3.8, 12.5 + Math.cos(totalTime * 0.18) * 2.5);
            _targetLook.set(0, 2.2, -1.5);
          } else {
            vizzy.root.position.set(1.8, 0, 4.0);
            if (st.subPhase === 'intro' || st.subPhase === 'calling') {
              vizzyPose = 'phone-call';
              vizzy.root.rotation.y = 0.25;
              raya.root.position.set(0, 0, -4.6);
              _targetPos.set(3.8, 2.1, 7.6);
              _targetLook.set(1.6, 1.4, 3.2);
            } else {
              // Raya walks out of DS & Jacks toward Vizzy!
              const walkT = Math.min(1, sceneElapsed / 2.8);
              const rz = THREE.MathUtils.lerp(-4.2, 3.6, walkT);
              const rx = THREE.MathUtils.lerp(0, 0.75, walkT);
              raya.root.position.set(rx, 0, rz);
              raya.root.rotation.y = walkT < 1 ? 0.1 : 1.35;
              rayaPose = walkT < 1 ? 'walk' : 'idle';
              rayaWalkSpeed = walkT < 1 ? 2.1 : 0;
              vizzy.root.rotation.y = -1.3;
              // Close-up framing showing Raya's 4 ear piercings & pink cheek blush clearly
              _targetPos.set(rx + 0.55, 1.54, rz + 1.85);
              _targetLook.set(rx + 0.15, 1.4, rz);
            }
          }
        } else if (st.sceneId === 'limo-invite') {
          limo.root.position.set(0, 0, 5.2);
          limo.root.rotation.set(0, Math.PI / 2, 0);
          limo.passengerDoorPivot.rotation.y = st.subPhase === 'boarding' ? -1.15 : 0;
          if (st.subPhase === 'boarding') {
            vizzyPose = 'open-door';
            vizzy.root.position.set(0.3, 0, 3.4);
            vizzy.root.rotation.y = 0.4;
            raya.root.position.set(-0.55, 0, 3.45);
            raya.root.rotation.y = 0.2;
          } else {
            vizzy.root.position.set(0.7, 0, 2.7);
            vizzy.root.rotation.y = -0.6;
            raya.root.position.set(-0.6, 0, 2.7);
            raya.root.rotation.y = 0.6;
          }
          _targetPos.set(0.8, 2.15, 9.8);
          _targetLook.set(0, 1.3, 4.2);
        } else if (st.sceneId === 'limo-interior') {
          limo.root.position.set(0, 0, 0);
          limo.root.rotation.set(0, 0, 0);
          limo.exteriorRoof.visible = false; // Cutaway roof so interior & basket are crystal clear
          limo.sideWindows.forEach((w) => ((w.material as THREE.MeshPhysicalMaterial).opacity = 0.16));
          vizzy.root.position.set(-0.42, 0.05, -1.25);
          vizzy.root.rotation.y = 0.22;
          raya.root.position.set(0.42, 0.05, -1.25);
          raya.root.rotation.y = -0.25;
          vizzyPose = 'sit-limo';
          rayaPose = 'sit-limo';
          vizzyShadow.visible = false;
          rayaShadow.visible = false;
          _targetPos.set(0.15, 1.85, 1.15);
          _targetLook.set(0, 1.05, -1.15);
        } else if (st.sceneId === 'bengaluru-drive') {
          limo.root.position.set(0, 0, 0);
          limo.root.rotation.set(0, 0, 0);
          const driveSpeed = st.donutStopActive ? 0 : 7.5;
          bengaluruWorld.update(totalTime, activeDt, driveSpeed);
          limo.wheels.forEach((w) => (w.rotation.x += activeDt * driveSpeed));

          if (st.donutStopActive) {
            // Vizzy steps out to collect donut box
            vizzy.root.position.set(2.4, 0, 0.6);
            vizzy.root.rotation.y = 1.2;
            vizzyPose = 'walk';
            vizzyWalkSpeed = 1.4;
            raya.root.position.set(0.42, 0.05, -1.25);
            raya.root.rotation.y = 0.8;
            rayaPose = 'look-window';
            _targetPos.set(5.2, 2.1, 4.5);
            _targetLook.set(1.2, 1.1, 0);
          } else {
            // Panoramic drive showing Namma Metro passing above & Land Rover showrooms
            vizzy.root.position.set(-0.42, 0.05, -1.25);
            raya.root.position.set(0.42, 0.05, -1.25);
            vizzyPose = 'sit-limo';
            rayaPose = 'look-window';
            vizzyShadow.visible = false;
            rayaShadow.visible = false;
            const sidePan = Math.sin(sceneElapsed * 0.45) * 4.5;
            _targetPos.set(sidePan + 3.2, 2.8, 7.6);
            _targetLook.set(-1.5, 2.4, -14);
          }
        } else if (st.sceneId === 'highway-billboard') {
          const limoZ = Math.max(-16, -4 - sceneElapsed * 1.1);
          limo.root.position.set(-2.0, 0, limoZ);
          limo.root.rotation.set(0, Math.PI, 0);
          limo.wheels.forEach((w) => (w.rotation.x -= activeDt * 2.4));
          vizzy.root.position.set(limo.root.position.x - 0.4, 0.05, limo.root.position.z + 1.2);
          raya.root.position.set(limo.root.position.x + 0.4, 0.05, limo.root.position.z + 1.2);
          vizzyPose = 'sit-limo';
          rayaPose = 'look-window';
          vizzyShadow.visible = false;
          rayaShadow.visible = false;

          if (st.billboardZoom) {
            // Cut briefly to Raya smiling at the billboard + Vizzy looking at her
            limo.sideWindows.forEach((w) => ((w.material as THREE.MeshPhysicalMaterial).opacity = 0.12));
            _targetPos.set(limo.root.position.x + 2.35, 1.48, limo.root.position.z + 0.4);
            _targetLook.set(limo.root.position.x + 0.25, 1.28, limo.root.position.z + 1.2);
          } else {
            _targetPos.set(-3.4, 2.8, limo.root.position.z + 9.6);
            _targetLook.set(5.5, 5.6, -25);
          }
        } else if (st.sceneId === 'heart-game') {
          vizzy.root.visible = false;
          raya.root.visible = false;
          vizzyShadow.visible = false;
          rayaShadow.visible = false;

          if (st.mobileLaneTriggerRef.current.seq !== lastMobileSeq) {
            lastMobileSeq = st.mobileLaneTriggerRef.current.seq;
            hgLane = moveLane(hgLane, st.mobileLaneTriggerRef.current.dir);
          }
          if (st.mobileMagnetTriggerRef.current !== lastMobileMagnet) {
            lastMobileMagnet = st.mobileMagnetTriggerRef.current;
            if (hgMagnetTimer <= 0) hgMagnetTimer = 5.5;
          }

          let speedMult = 1.0;
          if (keys.has('ArrowUp') || keys.has('KeyW') || st.mobileAccelRef.current === 'up') {
            speedMult = 1.58;
          } else if (keys.has('ArrowDown') || keys.has('KeyS') || st.mobileAccelRef.current === 'down') {
            speedMult = 0.65;
          }

          if (st.mode === 'playing' && !hgCompleted) {
            const res = stepHeartGame({
              dt: activeDt,
              playerLane: hgLane,
              playerX: hgPlayerX,
              speedMultiplier: speedMult,
              magnetTimer: hgMagnetTimer,
              distance: hgDistance,
              targetDistance: hgTargetDistance,
              collectibles: heartGameWorld.collectibles,
              obstacles: heartGameWorld.obstacles,
              invulnerableTimer: hgInvulnTimer,
            });
            hgPlayerX = res.nextPlayerX;
            hgDistance = res.nextDistance;
            hgMagnetTimer = res.nextMagnetTimer;
            hgInvulnTimer = res.nextInvulnerableTimer;

            if (res.collectedRegular > 0 || res.collectedGolden > 0) {
              st.callbacks.onHeartCollect(res.collectedRegular, res.collectedGolden);
            }

            hudThrottle += activeDt;
            if (hudThrottle > 0.08 || res.hitObstacle) {
              hudThrottle = 0;
              st.callbacks.onHeartGameProgress(
                Math.min(1, hgDistance / hgTargetDistance),
                hgMagnetTimer > 0,
                Math.round(78 * speedMult),
                res.hitObstacle
              );
            }

            if (res.reachedGoal) {
              hgCompleted = true;
              st.callbacks.onHeartGameFinished();
            }
          }

          heartGameWorld.asphaltTex.offset.y -= activeDt * speedMult * 2.2;
          heartGameWorld.syncVisuals(totalTime, hgPlayerX, hgMagnetTimer > 0);

          limo.root.position.set(hgPlayerX, 0, 0);
          limo.root.rotation.set(0, Math.PI + (hgPlayerX - limo.root.position.x) * 0.05, 0);
          limo.wheels.forEach((w) => (w.rotation.x -= activeDt * 11 * speedMult));
          _targetPos.set(hgPlayerX * 0.6, 4.2, 10.6);
          _targetLook.set(hgPlayerX * 0.8, 1.2, -16);
        } else if (st.sceneId === 'sunflower-road') {
          sunflowerWorld.update(totalTime, activeDt);
          limo.root.position.set(0, 0, 0);
          limo.root.rotation.set(0, 0, 0);
          limo.wheels.forEach((w) => (w.rotation.x += activeDt * 6));
          limo.sideWindows.forEach((w) => ((w.material as THREE.MeshPhysicalMaterial).opacity = 0.12));

          vizzy.root.position.set(-0.4, 0.05, -1.2);
          vizzy.root.rotation.y = 0.55;
          raya.root.position.set(0.4, 0.05, -1.2);
          raya.root.rotation.y = 0.25;
          vizzyPose = 'look-window';
          rayaPose = 'look-window';
          vizzyShadow.visible = false;
          rayaShadow.visible = false;

          // Cinematic side-camera shot showing Raya looking out at sunflowers & lavender
          _targetPos.set(3.2, 1.55, -0.45);
          _targetLook.set(0.2, 1.3, -1.25);
        } else if (st.sceneId === 'viewpoint') {
          limo.root.position.set(8.5, 0, 7.5);
          limo.root.rotation.y = -2.2;

          // SINGLE PLAYER CONTROLLER FOR VIZZY + COMPANION AI FOR RAYA
          if (st.mode === 'playing') {
            let moveF = 0;
            let moveR = 0;
            if (keys.has('KeyW') || keys.has('ArrowUp')) moveF += 1;
            if (keys.has('KeyS') || keys.has('ArrowDown')) moveF -= 1;
            if (keys.has('KeyD') || keys.has('ArrowRight')) moveR += 1;
            if (keys.has('KeyA') || keys.has('ArrowLeft')) moveR -= 1;

            moveR += st.mobileWalkRef.current.x;
            moveF -= st.mobileWalkRef.current.y;

            const inputLen = Math.hypot(moveF, moveR);
            const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
            const speed = (sprint ? 5.2 : 3.2) * Math.min(1, inputLen);

            if (inputLen > 0.12) {
              const fwdX = -Math.sin(vpCameraYaw);
              const fwdZ = -Math.cos(vpCameraYaw);
              const rightX = Math.cos(vpCameraYaw);
              const rightZ = -Math.sin(vpCameraYaw);

              const dirX = fwdX * moveF + rightX * moveR;
              const dirZ = fwdZ * moveF + rightZ * moveR;
              const norm = Math.hypot(dirX, dirZ) || 1;
              const nx = dirX / norm;
              const nz = dirZ / norm;

              const clamped = clampToCircle(
                { x: vpVizzyX + nx * speed * activeDt, z: vpVizzyZ + nz * speed * activeDt },
                14.8
              );
              vpVizzyX = clamped.x;
              vpVizzyZ = Math.max(-15.3, clamped.z);
              vpVizzyYaw = Math.atan2(nx, nz);
              vizzyWalkSpeed = speed;
            }
          }

          rayaCompanion.holdingHands = st.holdingHands;
          rayaCompanion = stepCompanionFollow({
            dt: activeDt,
            vizzyPos: { x: vpVizzyX, z: vpVizzyZ },
            vizzyYaw: vpVizzyYaw,
            vizzyMoving: vizzyWalkSpeed > 0.15,
            raya: rayaCompanion,
            boundsRadius: 15.2,
          });
          rayaWalkSpeed = rayaCompanion.walkSpeed;

          const distToRaya = Math.hypot(vpVizzyX - rayaCompanion.x, vpVizzyZ - rayaCompanion.z);
          const isNear = distToRaya < 2.6;
          if (isNear !== lastNearRaya) {
            lastNearRaya = isNear;
            st.callbacks.onViewpointHandRange(isNear);
          }

          if (!deckReachedSent && vpVizzyZ < -8.5) {
            deckReachedSent = true;
            st.callbacks.onViewpointDeckReached();
          }

          vizzy.root.position.set(vpVizzyX, vpVizzyZ < -5.5 ? 0.35 : 0, vpVizzyZ);
          vizzy.root.rotation.y = vpVizzyYaw;
          raya.root.position.set(rayaCompanion.x, rayaCompanion.z < -5.5 ? 0.35 : 0, rayaCompanion.z);
          raya.root.rotation.y = rayaCompanion.yaw;

          vizzyPose = st.holdingHands
            ? 'hold-hand'
            : vizzyWalkSpeed > 0.2
            ? 'walk'
            : 'idle';
          rayaPose = st.holdingHands
            ? 'hold-hand'
            : rayaWalkSpeed > 0.2
            ? 'walk'
            : 'idle';

          // Smooth third-person orbit follow camera
          const camDist = 6.2;
          _targetPos.set(
            vpVizzyX + Math.sin(vpCameraYaw) * camDist * Math.cos(vpCameraPitch),
            1.6 + Math.sin(vpCameraPitch) * camDist,
            vpVizzyZ + Math.cos(vpCameraYaw) * camDist * Math.cos(vpCameraPitch)
          );
          _targetLook.set(
            (vpVizzyX + rayaCompanion.x) * 0.5,
            1.35,
            (vpVizzyZ + rayaCompanion.z) * 0.5
          );
        } else if (st.sceneId === 'aurora') {
          limo.root.position.set(9.5, 0, 7.5);
          auroraEnv.update(totalTime, activeDt, Math.min(1, 0.55 + sceneElapsed / 1.4));

          // Couple standing together on Rajani's Viewpoint deck under the Aurora
          vizzy.root.position.set(-0.34, 0.35, -13.8);
          vizzy.root.rotation.y = Math.PI - 0.15;
          raya.root.position.set(0.32, 0.35, -13.8);
          raya.root.rotation.y = Math.PI + 0.15;
          vizzyPose = 'rest-shoulder';
          rayaPose = 'rest-shoulder';

          _targetPos.set(0.3, 2.35, -7.8);
          _targetLook.set(0, 6.2, -32);
        } else if (st.sceneId === 'amphitheatre') {
          limo.root.position.set(-12, 0, 8);
          limo.root.rotation.y = 0.6;
          auroraEnv.update(totalTime, activeDt, 0.82);

          if (st.mode === 'playing') {
            movieElapsed = Math.min(movieSeq.durationSec, movieElapsed + activeRealDt);
            movieSeq.renderFrame(movieElapsed);
            hudThrottle += activeRealDt;
            if (hudThrottle > 0.25) {
              hudThrottle = 0;
              st.callbacks.onMovieTimeUpdate(movieElapsed, movieSeq.durationSec);
            }
          }

          // Couple sitting together on amphitheatre bench watching the 60s film
          vizzy.root.position.set(-0.34, 0.35, 2.2);
          vizzy.root.rotation.y = Math.PI;
          raya.root.position.set(0.34, 0.35, 2.2);
          raya.root.rotation.y = Math.PI;
          vizzyPose = 'sit-cinema';
          rayaPose = 'sit-cinema';
          vizzyShadow.visible = false;
          rayaShadow.visible = false;

          _targetPos.set(1.8, 3.2, 8.6);
          _targetLook.set(0, 2.65, -6.5);
        } else if (st.sceneId === 'bouquet') {
          limo.root.position.set(-12, 0, 8);
          auroraEnv.update(totalTime, activeDt, 0.85);
          bouquet.visible = true;

          if (st.hugActive) {
            vizzy.root.position.set(-0.18, 0.25, 2.2);
            vizzy.root.rotation.y = Math.PI / 2;
            raya.root.position.set(0.18, 0.25, 2.2);
            raya.root.rotation.y = -Math.PI / 2;
            vizzyPose = 'hug';
            rayaPose = 'hug';
            bouquet.position.set(0.75, 0.82, 2.15);
            bouquet.rotation.set(0.4, 0, 0.2);
            // Close-up framing keeping Raya's 4 ear piercings & pink blush visible
            _targetPos.set(0.4, 1.55, 4.1);
            _targetLook.set(0, 1.35, 2.2);
          } else if (st.bouquetGiven) {
            vizzy.root.position.set(-0.68, 0.25, 2.2);
            vizzy.root.rotation.y = Math.PI / 2;
            raya.root.position.set(0.48, 0.25, 2.2);
            raya.root.rotation.y = -Math.PI / 2;
            vizzyPose = 'idle';
            rayaPose = 'receive-bouquet';
            bouquet.position.set(0.18, 1.18, 2.2);
            bouquet.rotation.set(0.15, 0.3, -0.2);
            _targetPos.set(-0.15, 1.62, 4.3);
            _targetLook.set(0.35, 1.42, 2.2);
          } else {
            vizzy.root.position.set(-0.78, 0.25, 2.2);
            vizzy.root.rotation.y = Math.PI / 2;
            raya.root.position.set(0.56, 0.25, 2.2);
            raya.root.rotation.y = -Math.PI / 2;
            vizzyPose = 'offer-bouquet';
            rayaPose = 'idle';
            bouquet.position.set(-0.22, 1.18, 2.2);
            bouquet.rotation.set(0.2, 0, -0.35);
            _targetPos.set(0, 1.7, 5.1);
            _targetLook.set(0, 1.25, 2.2);
          }
        } else if (st.sceneId === 'final-letter') {
          limo.root.position.set(-12, 0, 8);
          auroraEnv.update(totalTime, activeDt, 0.95);
          bouquet.visible = true;
          bouquet.position.set(1.05, 0.92, 2.2);
          bouquet.rotation.set(0.6, 0.2, -0.2);

          vizzy.root.position.set(-0.34, 0.35, 2.2);
          vizzy.root.rotation.y = 0.15;
          raya.root.position.set(0.34, 0.35, 2.2);
          raya.root.rotation.y = -0.15;
          vizzyPose = 'sit-cinema';
          rayaPose = 'sit-cinema';
          vizzyShadow.visible = false;
          rayaShadow.visible = false;

          _targetPos.set(-1.6, 2.2, 6.4);
          _targetLook.set(0.6, 1.6, -6);
        }

        // Apply skeletal animations
        animateCharacterPose(vizzy, vizzyPose, totalTime, vizzyWalkSpeed, false);
        animateCharacterPose(raya, rayaPose, totalTime, rayaWalkSpeed, true);

        // Ground contact shadows
        vizzyShadow.position.set(vizzy.root.position.x, vizzy.root.position.y + 0.02, vizzy.root.position.z);
        rayaShadow.position.set(raya.root.position.x, raya.root.position.y + 0.02, raya.root.position.z);
        limoShadow.position.set(limo.root.position.x, 0.025, limo.root.position.z);
        limoShadow.rotation.z = limo.root.rotation.y;

        // Smooth camera exponential damping
        const camAlpha = 1 - Math.exp(-5.5 * Math.max(dt, 0.008));
        camPos.lerp(_targetPos, camAlpha);
        camLook.lerp(_targetLook, camAlpha);
        camera.position.copy(camPos);
        camera.lookAt(camLook);

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', clearInputs);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        auroraEnv.dispose();
        movieSeq.dispose();
        heartGameWorld.dispose();
        shadowTex.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch (err) {
      stateRef.current.callbacks.onWebglFallback(
        err instanceof Error ? err.message : 'WebGL unavailable'
      );
    }
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="experience-canvas"
      className="fixed inset-0 w-full h-full z-0"
    />
  );
};
