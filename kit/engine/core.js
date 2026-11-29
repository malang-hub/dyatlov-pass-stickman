// core.js - Core engine for GrowKaz Stickman Studio
import * as THREE from 'three';
import { CanvasRenderer } from './canvas-renderer.js';

export class Engine {
  constructor(config) {
    this.config = config;
    this.width = config.width;
    this.height = config.height;
    this.fps = config.fps || 24;
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(
      -this.width / 2, this.width / 2,
      this.height / 2, -this.height / 2,
      -1000, 1000
    );
    this.camera.position.z = 100;
    this.renderer = new CanvasRenderer(this.width, this.height);
    this.time = 0;
    this.frame = 0;
  }

  setTime(t) {
    this.time = t;
    this.frame = Math.floor(t * this.fps);
  }

  async renderFrame() {
    return this.renderer.render(this.scene, this.camera);
  }

  getCanvas() {
    return this.renderer.canvas;
  }

  dispose() {
    this.renderer.dispose();
  }
}

export const V = (w, h) => ({ w, h });
export const CX = (E) => E.width / 2;
export const GY = (E) => E.height * 0.68;