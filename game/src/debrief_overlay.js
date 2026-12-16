import {text,rect,line,wheel} from './world_renderer.js'
import {point,gold,ink,cyan,white} from './config.js'
import {stages} from './vault_stages.js'
import {num} from './hud_renderer.js'

export function save(w){
  try{
    const k='umbra-'+w.mode+(w.mode===2?new Date().toISOString().slice(0,10):'')
    const rows=JSON.parse(localStorage.getItem(k)||'[]')
    rows.push({n:w.n,time:w.clock,...w.result})
    localStorage.setItem(k,JSON.stringify(rows))
    w.rows=rows
  }catch{
    w.rows=[]
  }
}

export function debrief(w){
  const x=749,r=1246,m=998
  rect(716,46,564,628,ink)
  rect(727,58,540,602,null,'#9d7b45',1,12)
  text('VAULT CLEARED',x,100,32,gold,'left','Georgia')
  text('STAGE '+w.n+'  ·  '+w.stage.name.toUpperCase(),x,135,16,white,'left')
  const q=point(1191,117)
  wheel(q,48,gold,32)
  text('RANK',q.x,99,11,gold)
  text(w.result.rank,q.x,128,39,white,'center','Georgia')
  const labels=['Keystone','Relics    '+(2-w.relics.length)+' × 400',
    'Pins intact    '+(w.capacity-w.broken)+' × 250','Ghost unseen','Near miss    '+w.miss+' × −100']
  w.result.lines.forEach((v,i)=>{
    text(labels[i],x,188+i*31,17,white,'left')
    text((v>0?'+':'')+num(v),r,188+i*31,18,v<0?'#ff9275':gold,'right')
  })
  line(point(x,333),point(r,333),gold)
  text('TOTAL',x,362,24,gold,'left')
  text(num(w.result.total),r,362,31,gold,'right','Georgia')
  text('STAGE HISTORY',x,416,14,cyan,'left')
  text('TOP 5  /  CLOISTER',1030,416,14,cyan,'left')
  const rows=w.rows||[]
  for(let i=0;i<3;i++){
    const n=Math.floor((w.n-1)/3)*3+i+1
    const best=rows.filter(a=>a.n===n).sort((a,b)=>b.total-a.total)[0]
    text(n+'   '+stages[n-1].name,x,451+i*29,14,white,'left')
    text(best?best.rank+'   '+num(best.total):'—',996,451+i*29,14,gold,'right')
  }
  rows.filter(a=>stages[a.n-1].cloister===w.stage.cloister)
    .sort((a,b)=>a.time-b.time).slice(0,5).forEach((a,i)=>{
      text('0'+(i+1)+'     Stage '+a.n,1030,450+i*24,14,white,'left')
      text(a.time.toFixed(2)+' s',r,450+i*24,14,gold,'right')
    })
  rect(x,586,r-x,49,gold,null,1,6)
  const next=w.n===9?'CLOISTER COMPLETE   ·   PLAY AGAIN':
    'NEXT: STAGE '+(w.n+1)+' '+stages[w.n].name.toUpperCase()
  text(next,m,611,16,ink)
  text('ENTER  /  CONTINUE',m,649,11,gold)
}
