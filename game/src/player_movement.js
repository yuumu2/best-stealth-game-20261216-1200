import {move,inside} from './level_geometry.js'
import {safe} from './shadow_math.js'
import {noise} from './footsteps.js'

export function walk(w,k,dt){
  const x=+(k.KeyD||k.ArrowRight||0)-(k.KeyA||k.ArrowLeft||0)
  const y=+(k.KeyS||k.ArrowDown||0)-(k.KeyW||k.ArrowUp||0)
  w.step=(w.step||0)-dt
  if(!x&&!y)return
  const sprint=k.ShiftLeft||k.ShiftRight
  w.p.a=Math.atan2(y,x)
  move(w,w.p,w.p.a,dt*(sprint?226:116),12)
  const metal=w.resonance.some(b=>inside(w.p,b,12))
  if(w.step<=0&&(metal||sprint&&!safe(w,w.p))){
    noise(w,w.p,metal?140:115,metal?'metal':'run')
    w.step=.32
  }
}
