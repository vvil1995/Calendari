export const WIDTH = 360;
export const INITIAL_WIDTH = 184;
export const PERFECT_MARGIN = 7;

export function createTower() {
  const block = {x:(WIDTH-INITIAL_WIDTH)/2,width:INITIAL_WIDTH,floor:0,texture:0};
  const run = {floor:0,streak:0,blocks:[block],moving:null,failed:false};
  spawn(run);
  return run;
}

export function speed(floor) {
  return 86+118*(1-Math.exp(-floor/65));
}

function bounds(width) {
  return [-width*.35, WIDTH-width*.65];
}

function spawn(run) {
  const width=run.blocks.at(-1).width;
  const direction=run.floor%2===0?1:-1;
  run.moving={width,phase:direction===1?0:1,texture:(run.floor+1)%4};
}

export function movingX(run) {
  const [left,right]=bounds(run.moving.width);
  const position=1-Math.abs(1-run.moving.phase);
  return left+(right-left)*position;
}

export function move(run,dt) {
  if (run.failed) return;
  const [left,right]=bounds(run.moving.width);
  run.moving.phase=(run.moving.phase+dt*speed(run.floor)/(right-left))%2;
}

export function place(run) {
  if (run.failed) return null;
  const top=run.blocks.at(-1),moving=run.moving;
  const x=movingX(run);
  const left=Math.max(x,top.x);
  const right=Math.min(x+moving.width,top.x+top.width);
  if (right<=left) {
    run.failed=true;
    return {failed:true,cut:{x,width:moving.width,texture:moving.texture,floor:run.floor+1}};
  }

  const perfect=Math.abs(x-top.x)<=PERFECT_MARGIN;
  run.streak=perfect?run.streak+1:0;
  run.floor++;
  const block={x:perfect?top.x:left,width:perfect?top.width:right-left,texture:moving.texture,floor:run.floor};
  const restored=perfect&&run.streak%3===0&&block.width<INITIAL_WIDTH;
  if (restored) {
    const center=block.x+block.width/2;
    block.width=Math.min(INITIAL_WIDTH,block.width+20);
    block.x=Math.min(WIDTH-block.width,Math.max(0,center-block.width/2));
  }
  const cut=perfect?null:x<left?{x,width:left-x,texture:moving.texture,floor:run.floor}:
    {x:right,width:x+moving.width-right,texture:moving.texture,floor:run.floor};
  run.blocks.push(block);
  if(run.blocks.length>28)run.blocks.shift();
  spawn(run);
  return {perfect,restored,cut};
}
