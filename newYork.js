import * as THREE from 'three';
export class WorldBuilder {
  constructor(scene, physics){this.scene=scene;this.physics=physics;this.swingTargets=[];this.chunks=new Map();}
  build(){
    const hemi=new THREE.HemisphereLight(0xd9edff,0x384052,2.0);this.scene.add(hemi);
    const sun=new THREE.DirectionalLight(0xfff0d8,3.1);sun.position.set(90,150,60);sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-120;sun.shadow.camera.right=120;sun.shadow.camera.top=120;sun.shadow.camera.bottom=-120;this.scene.add(sun);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),new THREE.MeshStandardMaterial({color:0x343c45,roughness:.94}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;this.scene.add(ground);
    const R=window.RAPIER;
    const floorBody=this.physics.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(0,-0.35,0));
    this.physics.createCollider(R.ColliderDesc.cuboid(900,0.25,900),floorBody);
    const roadMat=new THREE.MeshStandardMaterial({color:0x171c23,roughness:.9});
    const road=new THREE.Mesh(new THREE.PlaneGeometry(1800,24),roadMat);road.rotation.x=-Math.PI/2;road.position.y=.01;this.scene.add(road);
    const road2=road.clone();road2.rotation.z=Math.PI/2;this.scene.add(road2);
    const lineMat=new THREE.MeshBasicMaterial({color:0xe5d9a2});
    for(let i=-800;i<800;i+=8){const dash=new THREE.Mesh(new THREE.BoxGeometry(3,.025,.16),lineMat);dash.position.set(i,.03,0);this.scene.add(dash);}
    const colors=[0x687582,0x8b9298,0x4b5b6c,0xb1a99b,0x394958,0x766f68];
    for(let x=-8;x<=8;x++) for(let z=-8;z<=8;z++){
      if(Math.abs(x)<2 && Math.abs(z)<2) continue;
      const h=12+((Math.abs(x*17+z*31)*13)%62);
      const w=7+((x*x+z*z)%5);
      const mat=new THREE.MeshStandardMaterial({color:colors[Math.abs(x*7+z*11)%colors.length],roughness:.62,metalness:.18});
      const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),mat);
      b.position.set(x*27,h/2,z*27);b.castShadow=true;b.receiveShadow=true;this.scene.add(b);
      const buildingBody=this.physics.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(b.position.x,h/2,b.position.z));
      this.physics.createCollider(R.ColliderDesc.cuboid(w/2,h/2,w/2),buildingBody);
      this.swingTargets.push(b);
      const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.25,.35,w+.25),new THREE.MeshStandardMaterial({color:0x252c34}));
      roof.position.set(b.position.x,h+.17,b.position.z);this.scene.add(roof);
      // Repeating window grid gives each block a readable city facade.
      const winMat=new THREE.MeshStandardMaterial({color:0x9bc6dc,emissive:0x243b4b,emissiveIntensity:.3,metalness:.35,roughness:.28});
      for(let yy=3;yy<h-2;yy+=3.5) for(let xx=-w/2+1;xx<w/2-0.5;xx+=2.1){
        const win=new THREE.Mesh(new THREE.BoxGeometry(.9,1.45,.045),winMat);
        win.position.set(b.position.x+xx,yy,b.position.z+w/2+.025);this.scene.add(win);
      }
    }
    this._landmarks();
  }
  _landmarks(){
    const park=new THREE.Mesh(new THREE.PlaneGeometry(130,90),new THREE.MeshStandardMaterial({color:0x355b42}));
    park.rotation.x=-Math.PI/2;park.position.set(0,.04,-250);this.scene.add(park);
    for(let i=0;i<65;i++){
      const x=(Math.random()-.5)*120,z=-250+(Math.random()-.5)*80;
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,4,7),new THREE.MeshStandardMaterial({color:0x604632}));
      trunk.position.set(x,2,z);this.scene.add(trunk);
      const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.4,1),new THREE.MeshStandardMaterial({color:0x2d7146}));
      crown.position.set(x,5,z);this.scene.add(crown);
    }
    this._label('CENTRAL PARK',0,0,-300);
    this._label('TIMES SQUARE',0,0,95);
    this._label('BROOKLYN DISTRICT',280,0,-120);
  }
  _label(text,x,y,z){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
    const c=canvas.getContext('2d');c.fillStyle='#e9f5ff';c.font='bold 48px Arial';c.textAlign='center';c.fillText(text,256,78);
    const tex=new THREE.CanvasTexture(canvas);const m=new THREE.Mesh(new THREE.PlaneGeometry(28,7),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));
    m.position.set(x,25,z);this.scene.add(m);
  }
  update(){}
}