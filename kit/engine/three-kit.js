// three-kit.js - Three.js helpers for low-poly 3D shots in GrowKaz Stickman Studio
import * as THREE from 'three';

export function createLowPolyMountain(options = {}) {
  const { width = 200, height = 150, depth = 100, color = '#2d3a3a', detail = 4 } = options;
  const geometry = new THREE.ConeGeometry(width, height, detail, 1, true);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.9,
    metalness: 0.0,
    flatShading: true
  });
  const mountain = new THREE.Mesh(geometry, material);
  mountain.rotation.x = -Math.PI / 2;
  return mountain;
}

export function createLowPolyTerrain(options = {}) {
  const { width = 500, height = 500, segments = 20, noiseScale = 0.01, amplitude = 30 } = options;
  const geometry = new THREE.PlaneGeometry(width, height, segments, segments);
  const positions = geometry.attributes.position.array;

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const noise = Math.sin(x * noiseScale) * Math.cos(y * noiseScale) * amplitude;
    positions[i + 2] = noise + (Math.random() - 0.5) * 5;
  }

  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    color: '#1a1f2a',
    roughness: 0.95,
    metalness: 0.0,
    flatShading: true
  });
  return new THREE.Mesh(geometry, material);
}

export function createTent(options = {}) {
  const { color = '#ff6b35', scale = 1 } = options;
  const group = new THREE.Group();

  // Tent body - low poly cone
  const bodyGeom = new THREE.ConeGeometry(20 * scale, 35 * scale, 4);
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, flatShading: true });
  const body = new THREE.Mesh(bodyGeom, bodyMat);
  body.position.y = 17.5 * scale;
  group.add(body);

  // Tent floor
  const floorGeom = new THREE.CylinderGeometry(20 * scale, 20 * scale, 2 * scale, 4);
  const floorMat = new THREE.MeshStandardMaterial({ color: '#1a1510', roughness: 0.9, flatShading: true });
  const floor = new THREE.Mesh(floorGeom, floorMat);
  floor.position.y = 1 * scale;
  group.add(floor);

  return group;
}

export function createPineTree(options = {}) {
  const { height = 60, color = '#1a3a1a', scale = 1 } = options;
  const group = new THREE.Group();

  // Trunk
  const trunkGeom = new THREE.CylinderGeometry(3 * scale, 5 * scale, 15 * scale, 4);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#2d1810', roughness: 0.9, flatShading: true });
  const trunk = new THREE.Mesh(trunkGeom, trunkMat);
  trunk.position.y = 7.5 * scale;
  group.add(trunk);

  // Foliage layers
  for (let i = 0; i < 3; i++) {
    const foliageGeom = new THREE.ConeGeometry((18 - i * 4) * scale, 20 * scale, 4);
    const foliageMat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true });
    const foliage = new THREE.Mesh(foliageGeom, foliageMat);
    foliage.position.y = 15 * scale + i * 15 * scale;
    group.add(foliage);
  }

  return group;
}

export function createSnowParticles(count = 1000, area = 500) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * area;
    positions[i * 3 + 1] = Math.random() * area;
    positions[i * 3 + 2] = (Math.random() - 0.5) * area;
    velocities[i * 3] = (Math.random() - 0.5) * 0.5;
    velocities[i * 3 + 1] = -0.5 - Math.random() * 1.5;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    sizes[i] = 0.5 + Math.random() * 1.5;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.PointsMaterial({
    color: '#ffffff',
    size: 2,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true
  });

  const particles = new THREE.Points(geometry, material);
  particles.userData = { velocities, area };
  return particles;
}

export function updateSnowParticles(particles, dt) {
  const positions = particles.geometry.attributes.position.array;
  const velocities = particles.userData.velocities;
  const area = particles.userData.area;
  const count = positions.length / 3;

  for (let i = 0; i < count; i++) {
    positions[i * 3] += velocities[i * 3] * dt * 60;
    positions[i * 3 + 1] += velocities[i * 3 + 1] * dt * 60;
    positions[i * 3 + 2] += velocities[i * 3 + 2] * dt * 60;

    if (positions[i * 3 + 1] < -50) {
      positions[i * 3] = (Math.random() - 0.5) * area;
      positions[i * 3 + 1] = area + 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * area;
    }
  }

  particles.geometry.attributes.position.needsUpdate = true;
}

export function createBlueprintGrid(size = 1000, divisions = 50, color = '#00ff88') {
  const geometry = new THREE.BufferGeometry();
  const positions = [];

  for (let i = -divisions; i <= divisions; i++) {
    const pos = (i / divisions) * size / 2;
    // X lines
    positions.push(-size / 2, 0, pos, size / 2, 0, pos);
    // Z lines
    positions.push(pos, 0, -size / 2, pos, 0, size / 2);
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.3
  });

  return new THREE.LineSegments(geometry, material);
}

export function createDataOverlay(text, position, options = {}) {
  // Creates a text sprite for data overlays
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(10, 15, 10, 0.8)';
  ctx.fillRect(0, 0, 512, 128);
  ctx.font = 'bold 24px monospace';
  ctx.fillStyle = options.color || '#00ff88';
  ctx.textAlign = 'left';
  ctx.fillText(text, 16, 64);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.position.copy(position);
  sprite.scale.set(200, 50, 1);

  return sprite;
}

export function setupMoodyLighting(scene, style = 'emerald') {
  const styles = {
    emerald: { ambient: '#1a2a1a', key: '#22c55e', rim: '#4ade80', fill: '#166534' },
    ember: { ambient: '#2a1508', key: '#f97316', rim: '#fb923c', fill: '#9a3412' },
    arctic: { ambient: '#08151a', key: '#06b6d4', rim: '#22d3ee', fill: '#0e7490' },
    sakura: { ambient: '#1a0812', key: '#ec4899', rim: '#f472b6', fill: '#9d174d' },
    retro: { ambient: '#141008', key: '#ca8a04', rim: '#eab308', fill: '#854d0e' }
  };

  const s = styles[style] || styles.emerald;

  // Ambient
  const ambient = new THREE.AmbientLight(s.ambient, 0.5);
  scene.add(ambient);

  // Key light (rim)
  const key = new THREE.DirectionalLight(s.key, 1.5);
  key.position.set(100, 200, 100);
  key.castShadow = true;
  scene.add(key);

  // Rim light
  const rim = new THREE.DirectionalLight(s.rim, 1.0);
  rim.position.set(-100, 100, -100);
  scene.add(rim);

  // Fill
  const fill = new THREE.DirectionalLight(s.fill, 0.5);
  fill.position.set(0, 50, -100);
  scene.add(fill);

  return { ambient, key, rim, fill };
}