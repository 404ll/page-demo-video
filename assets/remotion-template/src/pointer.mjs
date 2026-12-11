import {sample,ease,ramp} from './timeline.mjs';

// 每段移动的端点保持不变；轻微弧线只作用于移动中段。
export function pointerAt(demo,time) {
  const p=sample(demo.cursor,time,['x','y']);
  const nextIndex=demo.cursor.findIndex(key=>key.at>time);
  if(nextIndex>0) {
    const from=demo.cursor[nextIndex-1],to=demo.cursor[nextIndex];
    const dx=to.x-from.x,dy=to.y-from.y,length=Math.hypot(dx,dy);
    if(length>0) {
      const u=ease((time-from.at)/(to.at-from.at));
      const bend=(to.curve??0)*Math.sin(Math.PI*u);
      p.x-=dy/length*bend;p.y+=dx/length*bend;
    }
  }
  return p;
}
export function pointerOpacity(demo,time) {
  let previous=true,result=1;
  for(const key of demo.cursor) {
    const next=key.visible!==false;
    if(next!==previous) {
      if(key.at>time)break;
      const p=ramp(time,key.at,.24);
      result=next?p:1-p;
      previous=next;
    }
  }
  return result;
}
export function clickPress(demo,time) {
  return Math.max(0,...demo.clicks.map(click=>{
    const age=time-click.at;
    if(age<0||age>=.24)return 0;
    return age<.065?ease(age/.065):age<.105?1:1-ease((age-.105)/.135);
  }));
}
