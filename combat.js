import * as THREE from 'three';
export class Combat {
  constructor(scene,player,progress){this.scene=scene;this.player=player;this.progress=progress;this.cooldown=0;this.combo=0;}
  attack(){if(this.cooldown>0)return;this.cooldown=.38;this.combo=(this.combo%4)+1;this.player.play('attack');}
  update(dt){this.cooldown=Math.max(0,this.cooldown-dt);}
}