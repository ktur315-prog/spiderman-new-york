import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODELS = {
  brand: '/assets/models/spider-man_brand_new_day_mff.glb',
  friendly: '/assets/models/friendly_neighborhood_spider-_man.glb',
  miles: '/assets/models/miles_from_spider-man_across_the_spider_verse.glb',
  eaves: '/assets/models/spider-man_eaves_brooks_suit_70s-90s.glb'
};
export class Player {
  constructor(scene, physics, progress) {
    this.scene = scene; this.physics = physics; this.progress = progress;
    this.position = new THREE.Vector3(0,3,12); this.velocity = new THREE.Vector3();
    this.loader = new GLTFLoader(); this.mixer = null; this.actions = {}; this.currentAction = null;
    this.group = new THREE.Group(); scene.add(this.group);
    const R = window.RAPIER;
    this.body = physics.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(0, 3, 12).setLinearDamping(0.08).setAngularDamping(1));
    physics.createCollider(R.ColliderDesc.capsule(0.72, 0.34).setFriction(0.0), this.body);
  }
  async load(id='brand') {
    const url = MODELS[id] || MODELS.brand;
    const gltf = await this.loader.loadAsync(url);
    if (this.model) { this.group.remove(this.model); this.model.traverse(o=>{if(o.isMesh){o.geometry?.dispose();}}); }
    this.model = gltf.scene;
    const box = new THREE.Box3().setFromObject(this.model);
    const size = box.getSize(new THREE.Vector3());
    const scale = 1.85 / Math.max(size.y, 0.001);
    this.model.scale.setScalar(scale);
    const center = box.getCenter(new THREE.Vector3());
    this.model.position.set(-center.x*scale, -box.min.y*scale, -center.z*scale);
    this.model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }});
    this.group.add(this.model);
    this.mixer = gltf.animations.length ? new THREE.AnimationMixer(this.model) : null;
    this.actions = {};
    if (this.mixer) {
      for (const clip of gltf.animations) {
        const key = clip.name.toLowerCase();
        const name = key.includes('idle') || key.includes('wait') ? 'idle' :
          key.includes('walk') ? 'walk' : key.includes('dash') || key.includes('run') ? 'run' :
          key.includes('atk') ? 'attack' : key.includes('hit') ? 'hit' : key.includes('die') ? 'die' : key;
        if (!this.actions[name]) this.actions[name] = this.mixer.clipAction(clip);
      }
      this.play('idle');
    }
    this.currentSuit = id;
    this.syncBody();
  }
  play(name) {
    if (!this.mixer) return;
    const action = this.actions[name] || this.actions.idle || Object.values(this.actions)[0];
    if (!action || action === this.currentAction) return;
    action.reset().fadeIn(0.18).play();
    this.currentAction?.fadeOut(0.18);
    this.currentAction = action;
  }
  syncBody() {
    if (this.body?.setTranslation) this.body.setTranslation({x:this.position.x,y:this.position.y,z:this.position.z}, true);
  }
  readPhysics() {
    if (this.body?.translation) {
      const p = this.body.translation(); this.position.set(p.x,p.y,p.z);
      const v = this.body.linvel?.(); if (v) this.velocity.set(v.x,v.y,v.z);
      this.group.position.copy(this.position);
    }
  }
  update(dt, input, yaw, swinging) {
    if (this.mixer) this.mixer.update(dt);
    const forward = new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    const move = new THREE.Vector3();
    if (input.forward) move.add(forward);
    if (input.back) move.sub(forward);
    if (input.right) move.add(right);
    if (input.left) move.sub(right);
    if (move.lengthSq()) {
      move.normalize().multiplyScalar(input.sprint ? 10 : 6);
      if (!swinging) {
        const vx = move.x, vz = move.z;
        this.velocity.x = THREE.MathUtils.damp(this.velocity.x, vx, 7, dt);
        this.velocity.z = THREE.MathUtils.damp(this.velocity.z, vz, 7, dt);
      }
      this.group.rotation.y = Math.atan2(move.x, move.z);
      if (!swinging) this.play(input.sprint ? 'run' : 'walk');
    } else if (!swinging) this.play('idle');
    if (this.body?.setLinvel) this.body.setLinvel({x:this.velocity.x,y:this.velocity.y,z:this.velocity.z}, true);
    this.group.position.copy(this.position);
  }
  jump() {
    if (this.position.y < 2.8) this.velocity.y = 8.2;
    else this.velocity.y = Math.max(this.velocity.y, 4.2);
    this.body?.setLinvel?.({x:this.velocity.x,y:this.velocity.y,z:this.velocity.z}, true);
  }
  dodge() { this.velocity.x *= 1.5; this.velocity.z -= 5; }
  special() { this.velocity.y += 4; }
}