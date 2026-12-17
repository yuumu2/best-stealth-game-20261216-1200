import {text,rect,dot,line,wheel,path,poly,glow,ring} from './world_renderer.js'
import {ink,gold,white,cyan,point,offset,kinds,states,modes} from './config.js'
import {stages} from './vault_stages.js'
import {score} from './stealth_score.js'

const census=[
  stages.length+' STAGES',
  Object.keys(kinds).length+' GUARD KINDS',
  states.length+' STATES',
  stages.flatMap(stage=>stage.pillars).length+' PILLARS',
  stages.flatMap(stage=>stage.relics).length+' RELICS',
  modes.length+' MODES'
].join(' · ')
const plan='PIN SHADOWS BEFORE ZENITH → NAIL THE WARDEN → KEY ✓ → EXIT UNSEEN'
export const num=value=>value.toLocaleString('en-US')

function heading(w){
  const mark=point(27,23)
  wheel(mark,16,gold,12)
  path(poly(mark,10),gold)
  text('UMBRAPIN',54,24,23,gold,'left','Georgia')
  text('0'+w.n+'   /   '+w.stage.name.toUpperCase(),212,16,14,white,'left')
  const location=w.stage.cloister.toUpperCase()+'  ·  '+modes[w.mode].toUpperCase()
  text(location,212,33,10,gold,'left')
  if(w.scene===1)text(plan,715,23,14,gold,'center','Arial',700)
  else text(w.key?'KEY ✓    →    EXIT UNSEEN':'◇  TAKE KEY    →    EXIT UNSEEN',669,23,16,gold)

  const result=w.done?w.result:score(w)
  text('SCORE  '+num(result.total),1260,14,21,white,'right')
  const ghost=w.alerts?'ALERTS '+w.alerts:'GHOST ✓'
  const summary=w.scene===1?
    num(result.total)+' = KEY '+num(result.lines[0])+' + RELIC '+(2-w.relics.length)+'×400':
    ghost+'    ◆  RELICS '+(2-w.relics.length)+'/2'
  text(summary,1260,35,13,gold,'right')
}

function dial(w){
  const p=point(42,689),sun=w.sun
  dot(p,30,ink,gold,2)
  wheel(p,28,gold,24)
  if(sun.warn||sun.zen){
    glow(p,48,'#ffb926')
    ring(p,31+4*Math.sin(w.clock*10),gold,3)
  }
  const a=sun.a+Math.PI
  line(p,offset(p,a,21),gold,2)
  dot(offset(p,a,16),6,gold)
  dot(p,4,white)
  text((sun.zen?'ZENITH  ':'SWEEP  ')+sun.left.toFixed(1)+' s',86,690,17,gold,'left')
  text(sun.zen?'→ SWEEP':'→ ZENITH',86,708,12,white,'left')
}

function inventory(w){
  text('SILVER PINS',293,690,13,white)
  text('[R] RECALL',293,708,11,cyan)
  for(let slot=0;slot<w.capacity;slot++){
    const x=366+54*slot,pin=w.pins[slot]
    const intact=slot<w.capacity-w.broken
    const color=pin?cyan:intact?white:'#75616b'
    const status=pin?(pin.drop?'FLOOR':pin.guard?'BOUND':'SET'):(intact?'READY':'LOST')
    line(point(x-4,700),point(x+4,684),color,3)
    dot(point(x+4,685),5,pin?gold:color,color)
    text(status,x,710,10,color)
  }
}

function trail(stage){
  for(let i=1;i<=stages.length;i++){
    const p=point(543+17*i,698),current=i===stage
    dot(p,8,current?gold:ink,'#907c58')
    text(i,p.x,p.y,10,current?ink:white)
  }
}

export function hud(w){
  rect(0,0,1280,46,ink)
  rect(0,674,1280,46,ink)
  for(const y of [45,675])rect(0,y,1280,1,gold)
  heading(w)
  dial(w)
  inventory(w)
  text(census,1262,698,13,gold,'right')
  if(w.scene===1||w.scene===2||w.done)trail(w.n)
  else text('[ESC]  GUIDE',630,698,13,white)
}

export function guide(w){
  rect(0,0,1280,720,'#080f21a8')
  rect(287,102,706,516,ink,gold,2,18)
  const mark=point(640,166)
  wheel(mark,39,gold,32)
  path(poly(mark,25),null,cyan,2)
  text('U M B R A P I N',640,239,40,gold,'center','Georgia')
  text('Take the Keystone. Slip through the east gate unseen.',640,287,18)
  const tips=[
    'WASD / ARROWS   Creep       SHIFT   Sprint       R   Recall oldest free pin',
    'SPACE / CLICK   Pin nearby shade or freeze a guard by his shadow',
    'Shadows hide you beyond 42 px. Only pinned cover and alcoves survive Zenith.',
    'Avoid lanterns and searching eyes. Lose a chase by hiding for five seconds.'
  ]
  tips.forEach((tip,i)=>text(tip,640,335+30*i,15,i===1?cyan:white))
  modes.forEach((name,i)=>{
    const x=433+207*i,active=w.mode===i
    rect(x-96,463,192,43,active?gold:'#293148',gold,1,6)
    text((i+1)+'   '+name,x,485,16,active?ink:white)
  })
  text('ENTER   Resume      ·      T   Restart      ·      1–3   Start mode',640,547,15,gold)
  text('Stages 1–9    ·    Select with ← →    ·    '+w.stage.name,640,581,14)
}
