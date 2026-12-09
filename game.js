import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { WorldBuilder } from './world/newYork.js';
import { Player } from './character/player.js';
import { Swinging } from './character/swinging.js';
import { Combat } from './character/combat.js';
import { MobileControls } from './ui/mobileControls.js';
import { LocalProgress } from './systems/progress.js';

export class Game {
  constructor() {
    this.started = false;
    this.clock = new THREE.Clock();
    this.progress = new LocalProgress();
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x91b6d0);
    this.scene.fog = new THREE.Fog(0x91b6d0, 90, 650);
    this.camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, 0.1, 1400);
    this.camera.position.set(0, 5, 12);
    this.renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.querySelector('#game-root').prepend(this.renderer.domElement);
    this.keys = new Set();
    this.pointerLocked = false;
    this.cameraYaw = 0;
    this.cameraPitch = 0.18;
    this.raycaster = new THREE.Raycaster();
    this.mobile = new MobileControls();
    this._events();
  }
  async start() {
    if (this.started || this.starting) return;
    this.starting = true;
    const loadingText = document.querySelector('#loading small');
    try {
      if (loadingText) loadingText.textContent = 'Initializing physics...';
      await RAPIER.init();
      window.RAPIER = RAPIER;
      if (loadingText) loadingText.textContent = 'Building New York...';
      this.physics = new RAPIER.World({x:0, y:-9.81, z:0});
      this.world = new WorldBuilder(this.scene, this.physics);
      this.world.build();
      if (loadingText) loadingText.textContent = 'Loading Spider-Man model...';
      this.player = new Player(this.scene, this.physics, this.progress);
      await this.player.load('brand');
      this.swinging = new Swinging(this.scene, this.player, this.camera, this.raycaster, this.world);
      this.combat = new Combat(this.scene, this.player, this.progress);
      this.player.position.set(0, 3, 12);
      this.player.syncBody();
      this.lastTime = performance.now();
      this.started = true;
      this._animate();
      document.querySelector('#loading')?.classList.add('hidden');
      document.querySelector('#menu')?.classList.add('hidden');
      document.querySelector('#hud')?.classList.remove('hidden');
      this._toast('City systems online. Find a building and hold SWING / right mouse.');
    } catch (error) {
      this.started = false;
      console.error('[Spider-Man] Game initialization failed:', error);
      throw error;
    } finally {
      this.starting = false;
    }
  }
  async changeSuit(id) {
    if (this.player) await this.player.load(id);
    const select = document.querySelector('#suit-select');
    if (select) select.value = id;
  }
  _events() {
    addEventListener('resize', () => {
      this.camera.aspect = innerWidth/innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(innerWidth, innerHeight);
    });
    addEventListener('keydown', e => { this.keys.add(e.code); if (e.code === 'KeyC') this.cameraMode = !this.cameraMode; });
    addEventListener('keyup', e => this.keys.delete(e.code));
    this.renderer.domElement.addEventListener('click', () => {
      if (this.started && innerWidth > 800 && document.pointerLockElement !== this.renderer.domElement) this.renderer.domElement.requestPointerLock?.();
    });
    addEventListener('pointerlockchange', () => this.pointerLocked = document.pointerLockElement === this.renderer.domElement);
    addEventListener('mousemove', e => {
      if (!this.pointerLocked) return;
      this.cameraYaw -= e.movementX * 0.0024;
      this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch - e.movementY * 0.0018, -0.35, 0.8);
    });
    addEventListener('contextmenu', e => e.preventDefault());
    this.renderer.domElement.addEventListener('mousedown', e => {
      if (!this.started) return;
      if (e.button === 2) this.swinging?.attach();
      if (e.button === 0) this.combat?.attack();
    });
    addEventListener('mouseup', e => { if (e.button === 2) this.swinging?.release(); });
    this.mobile.onAction((name, pressed) => this._action(name, pressed));
  }
  _action(name, pressed) {
    if (!this.started || !pressed) return;
    if (name === 'swing') this.swinging.toggle();
    if (name === 'jump') this.player.jump();
    if (name === 'attack') this.combat.attack();
    if (name === 'zip') this.swinging.zip();
    if (name === 'dodge') this.player.dodge();
  }
  _animate() {
    if (!this.started) return;
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.033);
    this._update(dt);
    this.renderer.render(this.scene, this.camera);
    const fps = Math.round(1/Math.max(dt,0.001));
    const help = document.querySelector('#help');
    if (help && this.frameCount++ % 30 === 0) help.dataset.fps = `${fps} FPS`;
  }
  _update(dt) {
    const input = {
      forward: this.keys.has('KeyW') || this.mobile.axis.y < -0.15,
      back: this.keys.has('KeyS') || this.mobile.axis.y > 0.15,
      left: this.keys.has('KeyA') || this.mobile.axis.x < -0.15,
      right: this.keys.has('KeyD') || this.mobile.axis.x > 0.15,
      sprint: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
    };
    if (this.keys.has('Space')) { this.player.jump(); this.keys.delete('Space'); }
    if (this.keys.has('KeyE')) { this.swinging.attach(); this.keys.delete('KeyE'); }
    if (this.keys.has('KeyF')) { this.swinging.zip(); this.keys.delete('KeyF'); }
    if (this.keys.has('KeyQ')) { this.player.special(); this.keys.delete('KeyQ'); }
    this.player.update(dt, input, this.cameraYaw, this.swinging.active);
    this.swinging.update(dt);
    this.combat.update(dt);
    this.physics.step();
    this.player.readPhysics();
    this._camera(dt);
    this.world.update(this.player.position, dt);
    document.querySelector('#swing-status').textContent = this.swinging.active ? 'WEB CONNECTED' : 'WEB READY';
  }
  _camera(dt) {
    const p = this.player.position;
    const forward = new THREE.Vector3(Math.sin(this.cameraYaw), 0, Math.cos(this.cameraYaw));
    const target = p.clone().add(new THREE.Vector3(0, 1.2, 0));
    const distance = this.cameraMode ? 2.3 : 7.2;
    const desired = target.clone().addScaledVector(forward, distance).add(new THREE.Vector3(0, 2.5 + this.cameraPitch*3, 0));
    this.camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
    this.camera.lookAt(target);
  }
  _toast(message) {
    const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 4200);
  }
  dispose() { this.renderer?.dispose(); }
}