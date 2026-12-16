export const TAU=Math.PI*2, D=Math.PI/180, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x), point=(x,y)=>({x,y}), offset=(p,a,r)=>point(p.x+r*Math.cos(a),p.y+r*Math.sin(a))
export const gold='#ffd47c',cyan='#39f0f5',ink='#11182b',white='#f5f2e8', ranks=[2900,2400,1800]
export const kinds={Watchman:[200,70,4],Lantern:[175,65,0],Warden:[280,45,2.5],Scout:[210,90,4],Twin:[190,70,4]}
export const modes=['Campaign','Iron Eclipse','Daily Sundial'], states=['PATROL','SUSPICIOUS','SEARCHING','PINNED','ALERT']
