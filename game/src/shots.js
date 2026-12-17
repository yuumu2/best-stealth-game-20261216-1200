import {vault} from './vault_stages.js'
import {point,offset,angle,D} from './config.js'
import {cycle} from './oculus_cycle.js'
import {cast,project} from './shadow_math.js'
import {plant} from './shadow_pins.js'
import {score} from './stealth_score.js'

const frames=[
  null,
  {stage:3,clock:9.6},
  {stage:9,clock:7.2},
  {stage:4,clock:22.2},
  {stage:3,clock:38.4}
]

function pose(guard,x,y,degrees){
  Object.assign(guard,{x,y,a:degrees*D})
}

function pin(w,source,degrees,distance){
  const bearing=degrees*D
  plant(w,{
    ...cast(source,bearing),...offset(source,bearing,distance),
    guard:source.kind?source:null
  })
}

function reliquary(w){
  const [watch,warden]=w.guards
  w.key=true
  w.relics.shift()
  pin(w,w.pillars[2],-149,151)
  if(w.scene===1){
    const inspected=w.pins[0]
    Object.assign(watch,{
      x:412,y:watch.route[0].y,state:1,time:1.1,gauge:0,
      inspect:inspected,goal:inspected
    })
    watch.a=angle(watch,inspected)
    pose(warden,805,365,142)
    pin(w,warden,-53,64)
    warden.time-=1.1
    w.p=point(517,309)
    return
  }
  pose(watch,413,374,-40)
  pose(warden,805,365,155)
  pin(w,w.pillars[5],-126,122)
  w.p={...w.exit}
  w.relics=[]
  w.broken=1
  w.miss=1
  w.done=true
  w.result=score(w,true)
  w.rows=[
    {n:1,rank:'S',total:3150,time:23.5},
    {n:2,rank:'A',total:2750,time:33.21},
    {n:1,rank:'A',total:2700,time:25.44},
    {n:2,rank:'B',total:1950,time:37.8},
    {n:3,time:w.clock,...w.result}
  ]
}

function sundial(w){
  const [first,second,watch,scout,lamp,warden]=w.guards
  pose(first,411,374,18)
  pose(second,805,381,180)
  pose(watch,416,194,145)
  pose(scout,880,360,-50)
  pose(lamp,1114,404,160)
  pose(warden,716,119,165)
  pin(w,w.pillars[2],-29,159)
  pin(w,first,-44,64)
  first.time-=1.5
  w.p=point(664,321)
  const plink=point(190,277)
  Object.assign(watch,{state:1,time:2,goal:plink,a:angle(watch,plink)})
  w.fx.push({...plink,r:245,type:'plink',age:.36},
    {x:490,y:475,r:140,type:'metal',age:.54})
}

function gallery(w){
  const [watch,bearer]=w.guards
  pin(w,w.pillars[2],-146,210)
  pin(w,w.pillars[5],-114,166)
  w.p=point(478,276)
  pose(watch,331,374,-29)
  const lamp=offset(w.pins[0],-117*D,88)
  const last=point(566,258)
  pose(bearer,lamp.x,lamp.y,28)
  Object.assign(bearer,{state:1,gauge:.78,time:2.8,ghost:{...last,life:2.8},goal:last})
  w.fx.push({...last,age:.2,type:'NEAR MISS  −100',r:0})
  w.relics.shift()
  w.miss=1
}

export function scene(i){
  const {stage,clock}=frames[i]
  const w=vault(stage,0)
  w.clock=clock
  w.scene=i
  w.sun=cycle(w)
  if(i===2)sundial(w)
  else if(i===3)gallery(w)
  else reliquary(w)
  project(w)
  return w
}
