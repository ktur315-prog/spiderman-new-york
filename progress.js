const KEY='spiderman-nyu-save-v1';
export class LocalProgress {
  constructor(){this.data=this.load();}
  load(){try{return JSON.parse(localStorage.getItem(KEY))||{level:1,xp:0,unlocked:['brand'],suit:'brand',storyChapter:0};}catch{return {level:1,xp:0,unlocked:['brand'],suit:'brand',storyChapter:0};}}
  save(){localStorage.setItem(KEY,JSON.stringify(this.data));}
  addXP(amount){this.data.xp+=amount;while(this.data.xp>=this.data.level*100){this.data.xp-=this.data.level*100;this.data.level++;}this.save();}
}