const effects={
  jump:[392,587],coin:[880,1320],gift:[524,660,784],heart:[523,784,1047],
  coffee:[330,494,659],star:[659,784,988,1318],hurt:[225,164],splash:[570,295,140],stomp:[295,370],
  finish:[523,659,784,1047],victory:[523,659,784,1047,784,880,1047,1318]
};
// Melodia original, amb campanetes i una segona veu suau.
const melody=[72,76,79,76,74,77,81,77,76,79,84,79,74,71,67,0,72,76,79,81,79,76,74,0,69,72,76,74,71,74,72,0];

export class Sound {
  enabled=false;
  context=null;
  next=0;
  index=0;

  async toggle(){
    if(this.enabled){
      this.enabled=false;
      await this.context?.suspend();
      return false;
    }
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return false;
    try{
      this.context??=new Context();
      await this.context.resume();
      this.enabled=true;
      this.next=0;
      return true;
    }catch{
      return false;
    }
  }

  note(freq,start,length,volume,type='sine'){
    const c=this.context,osc=c.createOscillator(),gain=c.createGain();
    osc.type=type;osc.frequency.value=freq;
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.016);
    gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    osc.connect(gain);gain.connect(c.destination);
    osc.start(start);osc.stop(start+length+.01);
  }

  play(name){
    if(!this.enabled||!effects[name])return;
    effects[name].forEach((freq,i)=>this.note(freq,this.context.currentTime+i*(name==='victory'?.16:.085),.19,.075,'triangle'));
  }

  tick(active){
    if(!active||!this.enabled||this.context.state!=='running')return;
    const now=this.context.currentTime;
    if(this.next<now-.2)this.next=now;
    if(this.next>now+.04)return;
    const pitch=melody[this.index++%melody.length];
    if(pitch){
      const freq=440*2**((pitch-69)/12);
      this.note(freq,this.next,.28,.033,'triangle');
      if(this.index%4===1)this.note(freq/2,this.next,.53,.024);
    }
    this.next+=.31;
  }
}
