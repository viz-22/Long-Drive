import * as THREE from 'three';

export type CharacterPose =
  | 'idle'
  | 'walk'
  | 'phone-call'
  | 'open-door'
  | 'sit-limo'
  | 'sit-cinema'
  | 'hold-hand'
  | 'rest-shoulder'
  | 'offer-bouquet'
  | 'receive-bouquet'
  | 'hug'
  | 'look-window';

export interface CharacterRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  skirtGroup?: THREE.Group;
  phoneProp?: THREE.Mesh;
  bouquetAnchor: THREE.Group;
  rightHandAnchor: THREE.Group;
  leftHandAnchor: THREE.Group;
  earPiercingCount?: number;
  leftCheekBlush?: THREE.Mesh;
  rightCheekBlush?: THREE.Mesh;
}

function createSkinMaterial(hex = 0xc98f69): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.58,
    metalness: 0.04,
  });
}

function addEyesAndBrows(head: THREE.Group, isRaya: boolean) {
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfefefe, roughness: 0.25 });
  const irisMat = new THREE.MeshStandardMaterial({
    color: isRaya ? 0x2b1b12 : 0x24170f,
    roughness: 0.15,
  });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090707 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const browMat = new THREE.MeshStandardMaterial({ color: 0x161215, roughness: 0.7 });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x110d10, roughness: 0.6 });

  const eyeRadius = isRaya ? 0.036 : 0.031;
  const eyeX = 0.068;
  const eyeY = 0.025;
  const eyeZ = 0.138;

  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * eyeX, eyeY, eyeZ);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius, 14, 12), eyeWhiteMat);
    sclera.scale.set(1.05, 0.92, 0.55);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius * 0.62, 12, 10), irisMat);
    iris.position.z = eyeRadius * 0.36;
    iris.scale.z = 0.45;
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius * 0.34, 10, 8), pupilMat);
    pupil.position.z = eyeRadius * 0.48;
    pupil.scale.z = 0.35;
    eyeGroup.add(pupil);

    const catchlight = new THREE.Mesh(
      new THREE.SphereGeometry(eyeRadius * 0.14, 8, 8),
      catchlightMat
    );
    catchlight.position.set(side * 0.008, 0.009, eyeRadius * 0.56);
    eyeGroup.add(catchlight);

    if (isRaya) {
      // Upper lash line
      const lash = new THREE.Mesh(
        new THREE.TorusGeometry(eyeRadius * 0.96, 0.0055, 6, 14, Math.PI * 0.85),
        lashMat
      );
      lash.position.set(0, 0.005, eyeRadius * 0.25);
      lash.rotation.z = Math.PI * 0.08;
      eyeGroup.add(lash);
    }

    // Eyebrow
    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.006, 0.044, 4, 8),
      browMat
    );
    brow.position.set(0, isRaya ? 0.052 : 0.048, 0.005);
    brow.rotation.z = Math.PI / 2 + side * (isRaya ? -0.1 : -0.05);
    eyeGroup.add(brow);

    head.add(eyeGroup);
  }

  // Nose
  const noseMat = createSkinMaterial(isRaya ? 0xd29a76 : 0xc28761);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.048, 10), noseMat);
  nose.position.set(0, -0.01, 0.155);
  nose.rotation.x = Math.PI * 0.38;
  head.add(nose);

  // Warm charming smile
  const lipMat = new THREE.MeshStandardMaterial({
    color: isRaya ? 0xc86475 : 0x9b5a55,
    roughness: 0.38,
  });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.007, 8, 16, Math.PI * 0.78),
    lipMat
  );
  smile.position.set(0, -0.058, 0.141);
  smile.rotation.x = Math.PI;
  smile.rotation.z = Math.PI * 0.11;
  head.add(smile);
}

/**
 * Character A: VIZZY
 * ~25yo handsome Indian man, neatly styled black hair, midnight-blue tailored suit,
 * crisp white formal shirt, formal shoes, charming smile.
 */
export function createVizzyCharacter(): CharacterRig {
  const root = new THREE.Group();
  root.name = 'VizzyCharacter';

  const skinMat = createSkinMaterial(0xc48963);
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x13141c, roughness: 0.62 });
  const suitMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e1f44,
    roughness: 0.55,
    metalness: 0.08,
    sheen: 0.35,
    sheenColor: new THREE.Color(0x2d4a8a),
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x111319,
    roughness: 0.22,
    metalness: 0.25,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.22,
    metalness: 0.88,
  });

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  const hipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.2), suitMat);
  hipMesh.castShadow = true;
  pelvis.add(hipMesh);

  // Torso
  const torso = new THREE.Group();
  torso.position.set(0, 0.08, 0);
  pelvis.add(torso);

  const jacketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.165, 0.48, 16), suitMat);
  jacketBody.scale.set(1.08, 1, 0.72);
  jacketBody.position.y = 0.24;
  jacketBody.castShadow = true;
  torso.add(jacketBody);

  // Crisp white shirt V-front & collar
  const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.06), shirtMat);
  shirtFront.position.set(0, 0.29, 0.112);
  torso.add(shirtFront);

  // Midnight-blue tie & gold tie clip
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.27, 0.02), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 }));
  tie.position.set(0, 0.26, 0.145);
  torso.add(tie);

  const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, 0.015), goldMat);
  pocketSquare.position.set(0.095, 0.36, 0.135);
  pocketSquare.rotation.z = -0.18;
  torso.add(pocketSquare);

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.12, 12), skinMat);
  neck.position.set(0, 0.52, 0);
  torso.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.67, 0.01);
  torso.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 18), skinMat);
  cranium.scale.set(0.92, 1.06, 0.98);
  cranium.castShadow = true;
  head.add(cranium);

  // Ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), skinMat);
    ear.scale.set(0.45, 0.9, 0.7);
    ear.position.set(side * 0.145, 0, 0);
    head.add(ear);
  }

  // Neatly styled black hair
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.162, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.024, -0.01);
  hairCap.rotation.x = -0.15;
  head.add(hairCap);

  const quiff = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.13, 6, 10), hairMat);
  quiff.position.set(0.02, 0.145, 0.06);
  quiff.rotation.z = Math.PI / 2.2;
  quiff.rotation.y = 0.2;
  head.add(quiff);

  addEyesAndBrows(head, false);

  // Arms
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.23, 0.44, 0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.2, 6, 10), suitMat);
    upper.position.y = -0.13;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.26, 0);
    shoulder.add(elbow);

    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.047, 0.19, 6, 10), suitMat);
    lower.position.y = -0.12;
    lower.castShadow = true;
    elbow.add(lower);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.03, 10), shirtMat);
    cuff.position.y = -0.23;
    elbow.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), skinMat);
    hand.position.y = -0.27;
    elbow.add(hand);

    const handAnchor = new THREE.Group();
    handAnchor.position.set(0, -0.28, 0.02);
    elbow.add(handAnchor);

    return { shoulder, elbow, handAnchor };
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Smartphone prop attached to right hand for Scene 1 call
  const phoneProp = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.125, 0.012),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    })
  );
  phoneProp.position.set(0, -0.02, 0.03);
  phoneProp.visible = false;
  rightArm.handAnchor.add(phoneProp);

  const bouquetAnchor = new THREE.Group();
  bouquetAnchor.position.set(0, 0.25, 0.35);
  torso.add(bouquetAnchor);

  // Legs
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, -0.05, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.32, 6, 10), suitMat);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.32, 6, 10), suitMat);
    shin.position.y = -0.21;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.23), shoeMat);
    shoe.position.set(0, -0.44, 0.045);
    shoe.castShadow = true;
    knee.add(shoe);

    return { hip, knee };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  return {
    root,
    pelvis,
    torso,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    phoneProp,
    bouquetAnchor,
    rightHandAnchor: rightArm.handAnchor,
    leftHandAnchor: leftArm.handAnchor,
  };
}

/**
 * Character B: RAJANI / RAYA (MOST IMPORTANT DESIGN ELEMENT)
 * - Soft pink blush on BOTH cheeks (visible in ALL lighting via emissive + offset)
 * - EXACTLY FOUR visible ear piercings on each ear (hoops + studs + delicate earrings)
 * - Elegant royal-blue & lavender flowing frock + bangles + footwear
 * - Visually identical across every single scene.
 */
export function createRayaCharacter(): CharacterRig {
  const root = new THREE.Group();
  root.name = 'RayaCharacter';

  const skinMat = createSkinMaterial(0xd59b78);
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x16131c, roughness: 0.48 });
  const royalBlueFabric = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    roughness: 0.52,
    metalness: 0.05,
    sheen: 0.75,
    sheenColor: new THREE.Color(0x93c5fd),
  });
  const lavenderFabric = new THREE.MeshPhysicalMaterial({
    color: 0xa78bfa,
    roughness: 0.48,
    metalness: 0.04,
    sheen: 0.85,
    sheenColor: new THREE.Color(0xe9d5ff),
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe5c158,
    roughness: 0.18,
    metalness: 0.9,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.92,
  });
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8f0,
    roughness: 0.15,
    clearcoat: 1,
  });

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.89, 0);
  root.add(pelvis);

  // Flowing Frock Skirt (multi-tiered royal-blue & lavender silhouette)
  const skirtGroup = new THREE.Group();
  pelvis.add(skirtGroup);

  const outerSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.44, 0.66, 26, 1, false),
    royalBlueFabric
  );
  outerSkirt.position.y = -0.24;
  outerSkirt.castShadow = true;
  skirtGroup.add(outerSkirt);

  const lavenderOverlay = new THREE.Mesh(
    new THREE.CylinderGeometry(0.152, 0.36, 0.42, 24, 1, true),
    lavenderFabric
  );
  lavenderOverlay.material.side = THREE.DoubleSide;
  lavenderOverlay.position.y = -0.12;
  skirtGroup.add(lavenderOverlay);

  // Waist Sash
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.025, 10, 24), lavenderFabric);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 0.08;
  skirtGroup.add(sash);

  // Torso
  const torso = new THREE.Group();
  torso.position.set(0, 0.08, 0);
  pelvis.add(torso);

  const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.14, 0.4, 18), royalBlueFabric);
  bodice.scale.set(1.02, 1, 0.72);
  bodice.position.y = 0.2;
  bodice.castShadow = true;
  torso.add(bodice);

  // Neckline lavender trim
  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 8, 18), goldMat);
  collarTrim.rotation.x = Math.PI / 2;
  collarTrim.position.set(0, 0.39, 0.02);
  torso.add(collarTrim);

  // Delicate pendant necklace
  const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), goldMat);
  pendant.position.set(0, 0.36, 0.115);
  torso.add(pendant);

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.11, 12), skinMat);
  neck.position.set(0, 0.44, 0);
  torso.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.59, 0.01);
  torso.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.148, 24, 20), skinMat);
  cranium.scale.set(0.92, 1.04, 0.96);
  cranium.castShadow = true;
  head.add(cranium);

  addEyesAndBrows(head, true);

  // PERMANENT SOFT PINK BLUSH ON BOTH CHEEKS (visible in all lighting!)
  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    emissive: 0xf472b6,
    emissiveIntensity: 0.45,
    roughness: 0.7,
    transparent: true,
    opacity: 0.76,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const leftCheekBlush = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), blushMat);
  leftCheekBlush.scale.set(1.28, 0.76, 0.4);
  leftCheekBlush.position.set(-0.082, -0.02, 0.124);
  leftCheekBlush.rotation.y = -0.42;
  head.add(leftCheekBlush);

  const rightCheekBlush = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), blushMat);
  rightCheekBlush.scale.set(1.28, 0.76, 0.4);
  rightCheekBlush.position.set(0.082, -0.02, 0.124);
  rightCheekBlush.rotation.y = 0.42;
  head.add(rightCheekBlush);

  // EARS + EXACTLY FOUR VISIBLE EAR PIERCINGS PER EAR
  for (const side of [-1, 1]) {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.148, -0.002, 0.008);
    head.add(earGroup);

    const earMesh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), skinMat);
    earMesh.scale.set(0.45, 1.15, 0.8);
    earGroup.add(earMesh);

    // 1. First lobe piercing: delicate gold hoop
    const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0046, 8, 16), goldMat);
    hoop1.position.set(side * 0.015, -0.04, 0.008);
    hoop1.rotation.y = Math.PI / 2;
    earGroup.add(hoop1);

    // 2. Second lobe piercing: sparkling crystal stud
    const stud2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.0115, 0), silverMat);
    stud2.position.set(side * 0.017, -0.016, -0.008);
    earGroup.add(stud2);

    // 3. Mid-helix piercing: small silver hoop
    const hoop3 = new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.0038, 8, 14), silverMat);
    hoop3.position.set(side * 0.017, 0.009, -0.014);
    hoop3.rotation.y = Math.PI / 2;
    earGroup.add(hoop3);

    // 4. Upper-helix piercing: delicate pearl & gold stud
    const stud4 = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 10, 10), pearlMat);
    stud4.position.set(side * 0.016, 0.032, -0.008);
    earGroup.add(stud4);
  }

  // Beautiful dark hair framing her face while keeping both ears & all 4 piercings visible
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.156, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairTop.position.set(0, 0.022, -0.015);
  hairTop.rotation.x = -0.22;
  head.add(hairTop);

  // Flowing back hair cascading down behind ears & shoulders
  const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.42, 16), hairMat);
  hairBack.scale.set(1.02, 1, 0.55);
  hairBack.position.set(0, -0.14, -0.095);
  head.add(hairBack);

  // Swept front bangs behind ear line
  for (const side of [-1, 1]) {
    const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.14, 5, 8), hairMat);
    strand.position.set(side * 0.105, 0.03, 0.068);
    strand.rotation.z = side * 0.35;
    strand.rotation.x = 0.18;
    head.add(strand);
  }

  // Arms with matching bangles
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.185, 0.37, 0);
    torso.add(shoulder);

    const sleeve = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), lavenderFabric);
    shoulder.add(sleeve);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.039, 0.18, 6, 10), skinMat);
    upper.position.y = -0.12;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.23, 0);
    shoulder.add(elbow);

    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.17, 6, 10), skinMat);
    lower.position.y = -0.11;
    lower.castShadow = true;
    elbow.add(lower);

    // Matching bangles on wrist
    for (let b = 0; b < 3; b++) {
      const bangle = new THREE.Mesh(
        new THREE.TorusGeometry(0.037, 0.0045, 6, 14),
        b % 2 === 0 ? goldMat : royalBlueFabric
      );
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = -0.185 - b * 0.011;
      elbow.add(bangle);
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.037, 10, 10), skinMat);
    hand.position.y = -0.24;
    elbow.add(hand);

    const handAnchor = new THREE.Group();
    handAnchor.position.set(0, -0.24, 0.02);
    elbow.add(handAnchor);

    return { shoulder, elbow, handAnchor };
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const bouquetAnchor = new THREE.Group();
  bouquetAnchor.position.set(0, 0.22, 0.28);
  torso.add(bouquetAnchor);

  // Legs & Elegant Footwear
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.08, -0.05, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 6, 10), skinMat);
    thigh.position.y = -0.18;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.37, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.28, 6, 10), skinMat);
    shin.position.y = -0.19;
    knee.add(shin);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.055, 0.19),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.25, metalness: 0.2 })
    );
    shoe.position.set(0, -0.4, 0.035);
    knee.add(shoe);

    return { hip, knee };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  root.userData.earPiercingCount = 4;

  return {
    root,
    pelvis,
    torso,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    skirtGroup,
    bouquetAnchor,
    rightHandAnchor: rightArm.handAnchor,
    leftHandAnchor: leftArm.handAnchor,
    earPiercingCount: 4,
    leftCheekBlush,
    rightCheekBlush,
  };
}

export function animateCharacterPose(
  rig: CharacterRig,
  pose: CharacterPose,
  time: number,
  walkSpeed = 0,
  isRaya = false
) {
  // Subtle breathing
  const breath = Math.sin(time * 2.1 + (isRaya ? 0.8 : 0)) * 0.015;
  rig.torso.position.y = 0.08 + breath * 0.4;

  // Reset base transforms smoothly
  let pelvisY = isRaya ? 0.89 : 0.94;
  let torsoRotX = 0;
  let torsoRotZ = 0;
  let headRotX = Math.sin(time * 1.3) * 0.03;
  let headRotY = Math.sin(time * 0.7 + (isRaya ? 1.5 : 0)) * 0.06;
  let headRotZ = 0;

  let lShX = 0.05;
  let lShZ = 0.12;
  let lElX = -0.15;
  let rShX = 0.05;
  let rShZ = -0.12;
  let rElX = -0.15;

  let lHipX = 0;
  let lKneeX = 0;
  let rHipX = 0;
  let rKneeX = 0;

  if (rig.phoneProp) {
    rig.phoneProp.visible = pose === 'phone-call';
  }

  if (pose === 'walk' || pose === 'hold-hand') {
    const stride = Math.min(1, walkSpeed / 2.6);
    const phase = time * (4.8 + stride * 2.2);
    const swing = Math.sin(phase) * 0.48 * Math.max(0.25, stride);
    lHipX = swing;
    rHipX = -swing;
    lKneeX = Math.max(0, -Math.cos(phase)) * 0.42 * stride;
    rKneeX = Math.max(0, Math.cos(phase)) * 0.42 * stride;
    lShX = -swing * 0.65;
    rShX = swing * 0.65;
    pelvisY += Math.abs(Math.sin(phase)) * 0.025 * stride;

    if (pose === 'hold-hand') {
      if (isRaya) {
        lShX = -0.22;
        lShZ = 0.42;
        lElX = -0.35;
      } else {
        rShX = -0.22;
        rShZ = -0.42;
        rElX = -0.35;
      }
    }
  } else if (pose === 'phone-call') {
    rShX = -1.25;
    rShZ = -0.25;
    rElX = -1.55;
    headRotY = -0.15 + Math.sin(time * 1.8) * 0.05;
    headRotZ = -0.06;
  } else if (pose === 'open-door') {
    rShX = -0.95;
    rShZ = -0.35;
    rElX = -0.3;
    torsoRotX = 0.1;
  } else if (pose === 'sit-limo' || pose === 'sit-cinema') {
    pelvisY = isRaya ? 0.56 : 0.6;
    lHipX = -Math.PI * 0.48;
    rHipX = -Math.PI * 0.48;
    lKneeX = Math.PI * 0.48;
    rKneeX = Math.PI * 0.48;
    if (pose === 'sit-cinema') {
      if (isRaya) {
        torsoRotZ = 0.14;
        headRotZ = 0.22;
        headRotX = -0.06;
      } else {
        // Vizzy places arm gently around Raya's shoulder
        lShX = -0.45;
        lShZ = 0.95;
        lElX = -0.4;
      }
    } else if (pose === 'sit-limo' && isRaya) {
      headRotY = 0.35 + Math.sin(time * 0.9) * 0.08;
    }
  } else if (pose === 'look-window') {
    pelvisY = 0.56;
    lHipX = -Math.PI * 0.48;
    rHipX = -Math.PI * 0.48;
    lKneeX = Math.PI * 0.48;
    rKneeX = Math.PI * 0.48;
    headRotY = isRaya ? 0.72 + Math.sin(time * 0.8) * 0.05 : -0.48;
    headRotX = -0.05;
  } else if (pose === 'rest-shoulder') {
    if (isRaya) {
      torsoRotZ = 0.15;
      headRotZ = 0.32;
      headRotY = 0.12;
      lShX = -0.25;
      lShZ = 0.38;
      lElX = -0.4;
    } else {
      rShX = -0.25;
      rShZ = -0.4;
      rElX = -0.4;
      headRotY = -0.2;
      headRotZ = -0.08;
    }
  } else if (pose === 'offer-bouquet') {
    lShX = -0.82;
    rShX = -0.82;
    lShZ = -0.18;
    rShZ = 0.18;
    lElX = -0.55;
    rElX = -0.55;
    torsoRotX = 0.08;
  } else if (pose === 'receive-bouquet') {
    lShX = -0.7;
    rShX = -0.7;
    lElX = -0.75;
    rElX = -0.75;
    headRotX = 0.06;
    headRotY = Math.sin(time * 2.2) * 0.1;
  } else if (pose === 'hug') {
    torsoRotX = 0.14;
    lShX = -1.05;
    rShX = -1.05;
    lShZ = -0.35;
    rShZ = 0.35;
    lElX = -0.85;
    rElX = -0.85;
    headRotZ = isRaya ? 0.22 : -0.22;
  }

  rig.pelvis.position.y = pelvisY;
  rig.torso.rotation.set(torsoRotX, 0, torsoRotZ);
  rig.head.rotation.set(headRotX, headRotY, headRotZ);
  rig.leftShoulder.rotation.set(lShX, 0, lShZ);
  rig.leftElbow.rotation.set(lElX, 0, 0);
  rig.rightShoulder.rotation.set(rShX, 0, rShZ);
  rig.rightElbow.rotation.set(rElX, 0, 0);
  rig.leftHip.rotation.set(lHipX, 0, 0);
  rig.leftKnee.rotation.set(lKneeX, 0, 0);
  rig.rightHip.rotation.set(rHipX, 0, 0);
  rig.rightKnee.rotation.set(rKneeX, 0, 0);

  if (rig.skirtGroup) {
    rig.skirtGroup.rotation.x = pose === 'sit-limo' || pose === 'sit-cinema' || pose === 'look-window' ? -0.45 : 0;
  }
}
