import {vault} from './vault_stages.js'
import {cycle} from './oculus_cycle.js'
import {project} from './shadow_math.js'
import {pins,plant,recall,target,hands} from './shadow_pins.js'
import {walk} from './player_movement.js'
import {patrol} from './guard_ai.js'
import {detect} from './detection.js'
import {collect} from './stealth_score.js'
import {sound} from './audio_synth.js'
import {keys,listen} from './input.js'
import {c,floor,shutters,architecture,tag} from './world_renderer.js'
import {shadows,hardware} from './shadow_renderer.js'
import {cones,entities} from './entity_renderer.js'
import {hud,guide} from './hud_renderer.js'
import {save,debrief} from './debrief_overlay.js'
import {scene} from './shots.js'
let params=new URLSearchParams(location.search),id=Number(params.get('scene')||params.get('shot'))
function start(n,mode){
 let w=vault(n,mode);w.sun=cycle(w);project(w);return w
}
listen(c.canvas,(key,p)=>{
 if(w.scene)return
 if(key==='aim'){w.mouse=p;return}
 if(key==='blur'){if(!w.done)paused=true;return}
 if(w.done){if(key==='Enter'||key==='click')w=start(w.n%9+1,w.mode);return}
 if(key==='Escape'){paused=!paused;return}
 if(key==='KeyT'){w=start(w.n,w.mode);paused=false;return}
 if(paused){
 if(key==='Enter')paused=false
 if(key==='ArrowLeft'||key==='ArrowRight')w=start((w.n+(key==='ArrowLeft'?7:9))%9+1,w.mode)
 let choice=key==='click'&&p.y>=463&&p.y<=506?Math.round((p.x-433)/207):['Digit1','Digit2','Digit3'].indexOf(key)
 if(choice>=0&&choice<3){w=start(1,choice);paused=false}
 return
 }
 if(key==='KeyR')recall(w)
 if(key==='Space'||key==='click'){
 let q=target(w,p)
 if(!q||!hands(w)){w.note=w.clock+1.4;w.message=hands(w)?'MOVE WITHIN 64 PX OF A SHADOW':'NO FREE PINS  ·  [R] RECALL'}
 else plant(w,q)
 }
})
let last=performance.now()
function frame(now){
 let dt=Math.min(.08,(now-last)/1000);last=now
 if(!paused&&!w.done)while(dt>0&&!w.done){let step=Math.min(dt,1/60);tick(step);dt-=step}
 draw();requestAnimationFrame(frame)
}
let w=[1,2,3,4].includes(id)?scene(id):start(1,0),paused=false
function tick(dt){
 w.clock+=dt
 let s=cycle(w);if(s.warn&&!w.sun.warn)sound('chime');w.sun=s
 w.fx=w.fx.filter(f=>(f.age+=dt)<(f.r?1:1.35))
 patrol(w,dt);project(w);pins(w,dt);walk(w,keys,dt);detect(w,dt);collect(w)
 if(w.done)save(w)
}
function draw(){
 c.save();c.beginPath();c.rect(0,46,1280,628);c.clip()
 if(w.done){c.translate(-545,0)}
 let board=w.exitPins?{...w,pins:w.exitPins}:w
 floor(board);shadows(board);cones(board);shutters(board);architecture(board);hardware(board);entities(board)
 c.restore()
 hud(w)
 if(w.done)debrief(w)
 if(paused)guide(w)
 if(w.note>w.clock)tag(w.message,640,624)
}
draw()
if(!w.scene)requestAnimationFrame(frame)
