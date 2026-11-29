// rig2d.js - 2D character rigging for GrowKaz Stickman Studio
import * as THREE from 'three';

export class StickFigure {
  constructor(options = {}) {
    this.color = options.color || '#ffffff';
    this.rimColor = options.rimColor || '#4ade80';
    this.scale = options.scale || 1;
    this.group = new THREE.Group();
    this.parts = {};
    this.build();
  }

  build() {
    const s = this.scale;
    const material = new THREE.MeshBasicMaterial({ color: this.color });
    const rimMaterial = new THREE.MeshBasicMaterial({ color: this.rimColor, transparent: true, opacity: 0.6 });

    // Head
    const headGeom = new THREE.CircleGeometry(12 * s, 16);
    this.parts.head = new THREE.Mesh(headGeom, material);
    this.parts.head.position.y = 40 * s;
    this.group.add(this.parts.head);

    // Head rim
    const headRimGeom = new THREE.RingGeometry(12 * s, 13 * s, 16);
    this.parts.headRim = new THREE.Mesh(headRimGeom, rimMaterial);
    this.parts.headRim.position.y = 40 * s;
    this.group.add(this.parts.headRim);

    // Torso
    const torsoGeom = new THREE.CapsuleGeometry(8 * s, 30 * s, 4, 8);
    this.parts.torso = new THREE.Mesh(torsoGeom, material);
    this.parts.torso.position.y = 10 * s;
    this.group.add(this.parts.torso);

    // Arms
    this.parts.leftArm = this.createLimb(30 * s, 6 * s, material, true);
    this.parts.rightArm = this.createLimb(30 * s, 6 * s, material, false);
    this.parts.leftArm.position.set(-16 * s, 20 * s, 0);
    this.parts.rightArm.position.set(16 * s, 20 * s, 0);
    this.group.add(this.parts.leftArm);
    this.group.add(this.parts.rightArm);

    // Legs
    this.parts.leftLeg = this.createLimb(35 * s, 8 * s, material, true);
    this.parts.rightLeg = this.createLimb(35 * s, 8 * s, material, false);
    this.parts.leftLeg.position.set(-8 * s, -15 * s, 0);
    this.parts.rightLeg.position.set(8 * s, -15 * s, 0);
    this.group.add(this.parts.leftLeg);
    this.group.add(this.parts.rightLeg);

    // Rim highlights on limbs
    this.addRimHighlights();
  }

  createLimb(length, width, material, isLeft) {
    const geom = new THREE.CapsuleGeometry(width, length - width * 2, 4, 8);
    return new THREE.Mesh(geom, material);
  }

  addRimHighlights() {
    const rimMat = new THREE.MeshBasicMaterial({ color: this.rimColor, transparent: true, opacity: 0.4 });
    // Add subtle rim to torso
    const torsoRim = new THREE.Mesh(
      new THREE.CapsuleGeometry(9, 32, 4, 8),
      rimMat
    );
    torsoRim.position.y = 10;
    this.group.add(torsoRim);
  }

  setPose(pose) {
    // pose: { leftArm: { rotation: z }, rightArm: {...}, leftLeg: {...}, rightLeg: {...}, head: {...}, torso: {...} }
    if (pose.leftArm) this.parts.leftArm.rotation.z = pose.leftArm.rotation || 0;
    if (pose.rightArm) this.parts.rightArm.rotation.z = pose.rightArm.rotation || 0;
    if (pose.leftLeg) this.parts.leftLeg.rotation.z = pose.leftLeg.rotation || 0;
    if (pose.rightLeg) this.parts.rightLeg.rotation.z = pose.rightLeg.rotation || 0;
    if (pose.head) this.parts.head.rotation.z = pose.head.rotation || 0;
    if (pose.torso) this.parts.torso.rotation.z = pose.torso.rotation || 0;
  }

  lookAt(target) {
    // Simple head turn toward target
    const dx = target.x - this.group.position.x;
    const dy = target.y - this.group.position.y;
    this.parts.head.rotation.z = Math.atan2(dy, dx) * 0.3;
  }

  getGroup() {
    return this.group;
  }
}

export function createCharacter(name, color, rimColor, scale = 1) {
  return new StickFigure({ color, rimColor, scale });
}