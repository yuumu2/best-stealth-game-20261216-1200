import {text,rect,dot,line,wheel,path,poly,glow,ring} from './world_renderer.js'
import {ink,gold,white,cyan,point,offset,kinds,states,modes} from './config.js'
import {stages} from './vault_stages.js'
import {score} from './stealth_score.js'

const census=[
  stages.length+' STAGES',
  Object.keys(kinds).length+' GUARD KINDS',
  states.length+' STATES',
  stages.flatMap(s=>s.pillars).length+' PILLARS',
  stages.flatMap(s=>s.relics).length+' RELICS',
  modes.length+' MODES'
].join(' · ')
export const num=n=>n.toLocaleString('en-US')

export function hud(w){
  rect(0,0,1280,46,ink)
  rect(0,674,1280,46,ink)
  for(const y of [45,675])rect(0,y,1280,1,gold)
  const mark=point(27,23)
  wheel(mark,16,gold,12)
  path(poly(mark,10),gold)
  text('UMBRAPIN',54,24,23,gold,'left','Georgia')
  text('0'+w.n+'   /   '+w.stage.name.toUpperCase(),212,16,14,white,'left')
  text(w.stage.cloister.toUpperCase()+'  ·  '+modes[w.mode].toUpperCase(),212,33,10,gold,'left')
  const plan=w.scene===1?'PIN SHADOWS BEFORE ZENITH → NAIL THE WARDEN → KEY ✓ → EXIT UNSEEN':
    w.key?'KEY ✓    →    EXIT UNSEEN':'◇  TAKE KEY    →    EXIT UNSEEN'
  text(plan,669,23,w.scene===1?12:16,gold)
  text('SCORE  '+num(w.done?w.result.total:score(w).total),1260,16,17,white,'right')
  const summary=w.scene===1?'1,400 = KEY 1,000 + RELIC 1×400':
    (w.alerts?'ALERTS '+w.alerts:'GHOST ✓')+'    ◆  RELICS '+(2-w.relics.length)+'/2'
  text(summary,1260,34,11,gold,'right')
  const q=point(42,689),s=w.sun
  dot(q,30,ink,gold,2)
  wheel(q,28,gold,24)
  if(s.warn||s.zen){
    glow(q,48,'#ffb926')
    ring(q,31+4*Math.sin(w.clock*10),gold,3)
  }
  line(q,offset(q,s.a+Math.PI,21),gold,2)
  dot(offset(q,s.a+Math.PI,16),6,gold)
  dot(q,4,white)
  text((s.zen?'ZENITH  ':'SWEEP  ')+s.left.toFixed(1)+' s',86,690,17,gold,'left')
  text(s.zen?'→ SWEEP':'→ ZENITH',86,708,12,white,'left')
  text('SILVER PINS',293,690,13,white)
  text('[R] RECALL',293,708,11,cyan)
  for(let i=0;i<w.capacity;i++){
    const x=366+i*54,p=w.pins[i],intact=i<w.capacity-w.broken
    const col=p?cyan:intact?white:'#75616b'
    line(point(x-4,700),point(x+4,684),col,3)
    dot(point(x+4,685),5,p?gold:col,col)
    text(p?p.drop?'FLOOR':p.guard?'BOUND':'SET':intact?'READY':'LOST',x,710,10,col)
  }
  text(census,1262,698,13,gold,'right')
  if(w.scene===2||w.done){
    for(let i=1;i<=9;i++){
      const p=point(543+i*17,698)
      dot(p,8,i===w.n?gold:ink,'#907c58')
      text(i,p.x,p.y,10,i===w.n?ink:white)
    }
  }else text('[ESC]  GUIDE',630,698,13,white)
}

export function guide(w){
  rect(0,0,1280,720,'#080f21a8')
  rect(287,102,706,516,ink,gold,2,18)
  wheel(point(640,166),39,gold,32)
  path(poly(point(640,166),25),null,cyan,2)
  text('U M B R A P I N',640,239,40,gold,'center','Georgia')
  text('Take the Keystone. Slip through the east gate unseen.',640,287,18)
  const tips=[
    'WASD / ARROWS   Creep       SHIFT   Sprint       R   Recall oldest free pin',
    'SPACE / CLICK   Pin nearby shade or freeze a guard by his shadow',
    'Shadows hide you beyond 42 px. Only pinned cover and alcoves survive Zenith.',
    'Avoid lanterns and searching eyes. Lose a chase by hiding for five seconds.'
  ]
  tips.forEach((t,i)=>text(t,640,335+i*30,15,i===1?cyan:white))
  modes.forEach((t,i)=>{
    const x=433+i*207
    rect(x-96,463,192,43,i===w.mode?gold:'#293148',gold,1,6)
    text((i+1)+'   '+t,x,485,16,i===w.mode?ink:white)
  })
  text('ENTER   Resume      ·      T   Restart      ·      1–3   Start mode',640,547,15,gold)
  text('Stages 1–9    ·    Select with ← →    ·    '+w.stage.name,640,581,14)
}
