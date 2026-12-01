// Bloomvale render — Three.js scene, lighting, shadows, tone mapping, camera.
// One 3/4 top-down orbit camera: drag to see all sides, scroll to zoom.
// ACES tone mapping + soft shadows give the Pixar polish; the sun's colour
// and height follow the time of day (dusk turns it low and orange).

import * as THREE from '../vendor/three.module.min.js';

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  return renderer;
}

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfe8ff);
  scene.fog = new THREE.Fog(0xbfe8ff, 26, 55);
  const hemi = new THREE.HemisphereLight(0xdff4ff, 0x8a5a33, 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2d0, 2.4);
  sun.position.set(7, 11, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -11;
  sun.shadow.camera.right = 11;
  sun.shadow.camera.top = 11;
  sun.shadow.camera.bottom = -11;
  sun.shadow.camera.far = 40;
  scene.add(sun);
  return { scene, sun, hemi };
}

/** Orbit camera rig: azimuth / elevation / distance, with damped drag. */
export function createCameraRig() {
  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
  const rig = {
    camera,
    target: new THREE.Vector3(0, 0, 0.3),
    azimuth: 0,
    elevation: 0.85,
    distance: 13.5,
    update() {
      const el = rig.elevation, az = rig.azimuth, d = rig.distance;
      camera.position.set(
        rig.target.x + Math.sin(az) * Math.cos(el) * d,
        rig.target.y + Math.sin(el) * d,
        rig.target.z + Math.cos(az) * Math.cos(el) * d,
      );
      camera.lookAt(rig.target);
    },
  };
  rig.update();
  return rig;
}

/** Shift the light for a time of day: 0 = morning, 0.5 = midday, 1 = dusk.
 *  The sky stays blue until late in the day — only the last stretch warms. */
export function setTimeOfDay(sun, hemi, scene, t) {
  const w = Math.max(0, (t - 0.6) / 0.4); // 0 until late afternoon, 1 at dusk
  const warm = new THREE.Color(0xfff2d0).lerp(new THREE.Color(0xff9a4d), w * 0.85);
  sun.color.copy(warm);
  sun.intensity = 2.4 - t * 1.1;
  sun.position.set(7 - t * 9, 11 - t * 7.5, 5);
  hemi.intensity = 0.85 - t * 0.35;
  const sky = new THREE.Color(0xbfe8ff).lerp(new THREE.Color(0xffb27a), w * 0.8);
  scene.background = sky;
  scene.fog.color.copy(sky);
}
