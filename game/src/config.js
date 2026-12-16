export const TAU = Math.PI * 2
export const D = Math.PI / 180
export const point = (x,y) => ({x,y})
export const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
export const angle = (a,b) => Math.atan2(b.y-a.y,b.x-a.x)
export const offset = (p,a,r) => point(p.x+r*Math.cos(a),p.y+r*Math.sin(a))
export const gold='#ffd47c', cyan='#39f0f5', ink='#11182b', white='#f5f2e8'
export const ranks=[2900,2400,1800]
// Cone reach, full angle, seconds before a bound guard breaks free.
export const kinds={
  Watchman:[200,70,4],
  Lantern:[175,65,0],
  Warden:[280,45,2.5],
  Scout:[210,90,4],
  Twin:[190,70,4]
}
export const modes=['Campaign','Iron Eclipse','Daily Sundial']
export const states=['PATROL','SUSPICIOUS','SEARCHING','PINNED','ALERT']
