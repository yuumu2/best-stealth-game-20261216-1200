import {vault} from './vault_stages.js'
import {point,offset,D} from './config.js'
import {cycle} from './oculus_cycle.js'
import {cast,project} from './shadow_math.js'
import {plant} from './shadow_pins.js'
import {score} from './stealth_score.js'

export function scene(i){
  const w=vault([0,3,9,4,3][i],0)
  w.scene=i
  w.clock=[0,9.6,7.2,22.2,38.4][i]
  w.sun=cycle(w)
  const [a,b,d,e,l,f]=w.guards
  function pose(g,x,y,t){
    Object.assign(g,{x,y,a:t*D})
  }
  function pin(s,t,r){
    const a=t*D
    plant(w,{...cast(s,a),...offset(s,a,r),guard:s.kind?s:null})
  }

  if(i===1||i===4){
    w.key=true
    w.relics.shift()
    pose(a,413,374,-40)
    pose(b,805,365,155)
    pin(w.pillars[2],-149,151)
    if(i===1){
      pin(b,-53,64)
      b.time-=1.1
      pose(a,401,406,-40)
      w.p=point(517,309)
      w.aim=offset(a,-42*D,89)
    }else{
      pin(w.pillars[5],-126,122)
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
  }
  if(i===2){
    pose(a,411,374,18)
    pose(b,805,381,180)
    pose(d,416,194,145)
    pose(e,880,360,-50)
    pose(l,1114,404,160)
    pose(f,716,119,165)
    pin(w.pillars[2],-29,159)
    pin(a,-44,64)
    a.time-=1.5
    w.p=point(664,321)
    const plink=point(190,277)
    Object.assign(d,{state:1,time:2,goal:plink,a:Math.atan2(plink.y-d.y,plink.x-d.x)})
    w.fx.push({...plink,r:245,type:'plink',age:.36},
      {x:490,y:475,r:140,type:'metal',age:.54})
  }
  if(i===3){
    pin(w.pillars[2],-146,210)
    pin(w.pillars[5],-114,166)
    w.p=point(478,276)
    pose(a,331,374,-29)
    const lamp=offset(w.pins[0],-117*D,88),last=point(566,258)
    pose(b,lamp.x,lamp.y,28)
    Object.assign(b,{state:1,gauge:.78,time:2.8,ghost:{...last,life:2.8},goal:last})
    w.fx.push({...last,age:.2,type:'NEAR MISS  −100',r:0})
    w.relics.shift()
    w.miss=1
  }
  project(w)
  return w
}
