import {point,ranks} from './config.js'
import {geometry,box} from './level_geometry.js'
import {random} from './random.js'

export const cloisters=['Sunlit Cloister','Lantern Cloister','Grand Sundial']
const columns=[289,302,604,677,962,977]
export const stages=[
  ['Cloister Porch',[220,500,215,505,230,495],'W'],
  ['Pendulum Nave',[285,525,175,430,250,540],'WW'],
  ['Reliquary Nave',[222,493,360,552,218,491],'WB'],
  ['Lantern Gallery',[205,484,360,550,204,485],'WL'],
  ['Glass Spire',[255,515,185,470,285,530],'WLS'],
  ['Echo Court',[185,430,263,536,190,452],'BLW'],
  ['Twin Watch',[278,535,205,469,282,520],'TTS'],
  ['Zenith Vault',[204,446,295,552,180,430],'TTBL'],
  ['The Grand Sundial',[220,500,350,550,220,500],'TTWSLB']
].map(([name,ys,types],i)=>({
  name,types,cloister:cloisters[Math.floor(i/3)],
  pillars:ys.map((y,j)=>box(columns[j],y,72,72)),
  relics:[point(170+i*9,128),i===3?point(547,331):point(1090-i*7,587)],
  key:point(1095,i%2?528:147),iron:[2650,2150,1550]
}))
const lanes=[
  [145,374,510,374],[805,140,805,570],[416,154,416,579],
  [883,351,883,351],[1114,207,1114,470],[534,119,1030,119]
]
const roster={W:'Watchman',B:'Warden',L:'Lantern',S:'Scout',T:'Twin'}

export function vault(n,mode=0){
  const stage=stages[n-1]
  const rng=random(Number(new Date().toISOString().slice(0,10).replaceAll('-',''))+n)
  const shutters=n>=2?[box(725,n===9?284:261,19,148)]:[]
  const resonance=n>=4?[box(490,475,99,64)]:[]
  const guards=[...stage.types].map((t,i)=>{
    const [x,y,u,v]=t==='S'?[880,360,880,360]:lanes[i]
    const f=mode===2?rng():.42
    return {
      kind:roster[t],x:x+(u-x)*f,y:y+(v-y)*f,a:Math.atan2(v-y,u-x),
      route:[point(x,y),point(u,v)],next:1,state:0,gauge:0,
      time:0,step:0,pivot:2,wind:0
    }
  })
  return {
    ...geometry(stage.pillars,shutters,resonance),n,stage,mode,guards,
    thresholds:mode===1?stage.iron:ranks,capacity:mode===1?2:3,
    pins:[],broken:0,p:point(78,360),exit:point(1206,360),
    clock:0,alerts:0,miss:0,key:false,relics:stage.relics.map(p=>({...p})),
    fx:[],daily:mode===2?rng()*12:0
  }
}
