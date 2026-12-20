export const otherActor=actor=>actor==='patri'?'hulk':'patri';

export class Team{
  constructor(patri,hulk){
    this.active='patri';
    this.members={patri,hulk};
  }
  get current(){return this.members[this.active];}
  get other(){return this.members[otherActor(this.active)];}
  swap(){
    this.active=otherActor(this.active);
    return this.current;
  }
}
