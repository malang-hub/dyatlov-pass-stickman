// 02_orbit3d.js - Low-poly 3D orbit shot for Reaction Time
import * as THREE from 'three';

let scene3d = null;
let renderer3d = null;

export function registerShot(register) {
  register('02', {
    async render(ctx, engine, shot, config) {
      const width = engine.width;
      const height = engine.height;

      if (!scene3d) {
        init3D(width, height);
      }

      // Animate
      const time = engine.time;
      scene3d.rotation.y = time * 0.1;

      // Render Three.js to offscreen canvas then draw to 2D context
      renderer3d.render(scene3d, camera);
      const threeCanvas = renderer3d.domElement;
      ctx.drawImage(threeCanvas, 0, 0, width, height);
    }
  });
}

function init3D(width, height) {
  scene3d = new THREE.Scene();
  scene3d.background = new THREE.Color(0x0a0f0a);

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 5, 15);

  renderer3d = new THREE.WebGLRenderer({ canvas: createOffscreenCanvas(width, height), alpha: true });
  renderer3d.setSize(width, height);

  // Neural pathway - tube geometry
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-10, 0, 0),
    new THREE.Vector3(-5, 2, 0),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(5, -2, 0),
    new THREE.Vector3(10, 0, 0)
  ]);

  const tubeGeom = new THREE.TubeGeometry(curve, 64, 0.5, 8, false);
  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0x00ff88,
    roughness: 0.3,
    metalness: 0.7,
    emissive: 0x00ff88,
    emissiveIntensity: 0.3
  });
  const tube = new THREE.Mesh(tubeGeom, tubeMat);
  scene3d.add(tube);

  // Particles flowing along tube
  const particles = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({ color: 0x4ade80, size: 0.1, transparent: true, opacity: 0.8 })
  );
  scene3d.add(particles);

  // Lights
  scene3d.add(new THREE.AmbientLight(0x1a2a1a, 1));
  const key = new THREE.DirectionalLight(0x22c55e, 2);
  key.position.set(5, 10, 5);
  scene3d.add(key);
  const rim = new THREE.DirectionalLight(0x4ade80, 1);
  rim.position.set(-5, 5, -5);
  scene3d.add(rim);
}

function createOffscreenCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

let camera = null;