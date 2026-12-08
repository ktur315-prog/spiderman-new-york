import * as THREE from 'three';
export class Swinging {
  constructor(scene, player, camera, raycaster, world) {
    this.scene=scene; this.player=player; this.camera=camera; this.raycaster=raycaster; this.world=world;
    this.active=false; this.anchor=null; this.rope=null; this.lineGeometry=new THREE.BufferGeometry();
    this.line = new THREE.Line(this.lineGeometry, new THREE.LineBasicMaterial({color:0xffffff, transparent:true, opacity:.95}));
    this.line.frustumCulled=false; scene.add(this.line);
  }
  attach() {
    if (this.active) return;
    const origin=this.player.position.clone().add(new THREE.Vector3(0,1.3,0));
    this.raycaster.setFromCamera(new THREE.Vector2(0,0), this.camera);
    this.raycaster.far=95;
    const hits=this.raycaster.intersectObjects(this.world.swingTargets, true);
    const hit=hits.find(h=>h.point.y > this.player.position.y + 1.5);
    if (!hit) { this.toast('Aim at a building above you'); return; }
    this.anchor=hit.point.clone(); this.ropeLength=origin.distanceTo(this.anchor);
    this.active=true;
    this.player.play('skill01');
  }
  release() { this.active=false; this.anchor=null; this.line.visible=false; }
  toggle() { this.active ? this.release() : this.attach(); }
  zip() {
    if (this.active && this.anchor) {
      const dir=this.anchor.clone().sub(this.player.position).normalize();
      this.player.velocity.addScaledVector(dir, 12);
      this.ropeLength=Math.max(4,this.ropeLength-3);
    } else {
      const dir=new THREE.Vector3(); this.camera.getWorldDirection(dir);
      this.player.velocity.addScaledVector(dir, 13);
    }
  }
  update(dt) {
    if (!this.active || !this.anchor) return;
    const p=this.player.position.clone().add(new THREE.Vector3(0,1.25,0));
    const delta=p.clone().sub(this.anchor); const len=delta.length();
    if (len > this.ropeLength) {
      const n=delta.normalize();
      const excess=len-this.ropeLength;
      this.player.position.addScaledVector(n,-excess);
      const radial=this.player.velocity.dot(n);
      if (radial>0) this.player.velocity.addScaledVector(n,-radial);
      this.player.body?.setTranslation?.({x:this.player.position.x,y:this.player.position.y,z:this.player.position.z}, true);
      this.player.body?.setLinvel?.({x:this.player.velocity.x,y:this.player.velocity.y,z:this.player.velocity.z}, true);
    }
    this.line.visible=true;
    const hand=this.player.position.clone().add(new THREE.Vector3(0,1.5,0));
    this.line.geometry.setFromPoints([hand,this.anchor]);
  }
  toast(msg) { const el=document.querySelector('#toast'); el.textContent=msg; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),1800); }
}