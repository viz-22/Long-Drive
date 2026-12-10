import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCollectedHearts,
  advanceSceneState,
  calculateJourneyCompletion,
  createInitialProgress,
  formatHeartsCounter,
  SCENE_ORDER,
} from './journeyRules';
import {
  GOLDEN_HEART_MESSAGE,
  getHeartMilestoneMessage,
  moveLane,
  stepHeartGame,
} from './heartGameLogic';
import { stepCompanionFollow } from './companionAi';
import { INITIAL_TRACKS } from '../music/playlistData';

test('scene progression preserves hearts across scenes', () => {
  let state = createInitialProgress();
  state = addCollectedHearts(state, 12, 1);
  assert.equal(state.heartsCollected, 17);
  state = advanceSceneState(state, 'sunflower-road');
  assert.equal(state.currentScene, 'sunflower-road');
  assert.equal(state.heartsCollected, 17);
  assert.equal(formatHeartsCounter(state.heartsCollected), '017');
  assert.ok(calculateJourneyCompletion(state) > 30);
  assert.equal(SCENE_ORDER[0], 'apartment');
  assert.equal(SCENE_ORDER[SCENE_ORDER.length - 1], 'final-letter');
});

test('heart game lane movement, magnet collection, and milestone messages work accurately', () => {
  assert.equal(moveLane(0, -1), 0);
  assert.equal(moveLane(0, 1), 1);
  assert.equal(moveLane(2, 1), 2);

  const collectibles = [
    { id: 1, lane: 0 as const, z: -0.5, kind: 'heart' as const, collected: false },
    { id: 2, lane: 2 as const, z: -0.5, kind: 'golden-heart' as const, collected: false },
  ];
  const res = stepHeartGame({
    dt: 0.016,
    playerLane: 1,
    playerX: 0,
    speedMultiplier: 1,
    magnetTimer: 4, // Magnet pulls hearts from adjacent lanes
    distance: 0,
    targetDistance: 100,
    collectibles,
    obstacles: [],
    invulnerableTimer: 0,
  });

  assert.equal(res.collectedRegular, 1);
  assert.equal(res.collectedGolden, 1);
  assert.equal(getHeartMilestoneMessage(15, false), 'One more reason to smile.');
  assert.equal(getHeartMilestoneMessage(15, true), GOLDEN_HEART_MESSAGE);
});

test('single-controller companion AI follows Vizzy and tightens when holding hands', () => {
  const resting = stepCompanionFollow({
    dt: 0.05,
    vizzyPos: { x: 0, z: 0 },
    vizzyYaw: 0,
    vizzyMoving: true,
    raya: {
      x: 4,
      z: 4,
      yaw: 0,
      walkSpeed: 0,
      holdingHands: false,
      lookingAtVizzy: false,
    },
    boundsRadius: 20,
  });

  assert.ok(resting.x < 4 && resting.z < 4);
  assert.ok(resting.walkSpeed > 0);

  let handState = { ...resting, holdingHands: true };
  for (let i = 0; i < 40; i++) {
    handState = stepCompanionFollow({
      dt: 0.05,
      vizzyPos: { x: 0, z: 0 },
      vizzyYaw: 0,
      vizzyMoving: false,
      raya: handState,
      boundsRadius: 20,
    });
  }
  const dist = Math.hypot(handState.x - 0, handState.z - 0);
  assert.ok(dist < 0.9, `expected hand-holding distance < 0.9m, got ${dist}`);
});

test('music playlist includes all four language categories and Acoustic Love Letter', () => {
  const titles = INITIAL_TRACKS.map((t) => t.title);
  for (const required of [
    'Anisuthide Yaako Indu',
    'Ninnindale',
    'Belageddu',
    'Ondu Malebillu',
    'Iktara',
    'Hawayein',
    'Raabta',
    'Shayad',
    'Heeriye',
    'Khaab',
    'With You',
    'Lover',
    'Excuses',
    'Perfect',
    'Until I Found You',
    'Yellow',
    "Can't Help Falling in Love",
  ]) {
    assert.ok(titles.includes(required), `Missing required song: ${required}`);
  }
  const acoustic = INITIAL_TRACKS.filter((t) => t.categoryId === 'acoustic');
  assert.ok(acoustic.length >= 2);
});
