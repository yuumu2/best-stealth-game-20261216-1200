let ctx
export function unlock(){try{ctx??=new AudioContext();ctx.resume()}catch{}}
export function sound(type){
 if(!ctx)return
 let notes=({pin:[880,1760],plink:[1318,988,660],key:[659,831,988],bell:[196,294,392,587],chime:[660,880,1320],metal:[370,555],run:[93],break:[220,147]})[type]||[440]
 notes.forEach((n,i)=>{
 let o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.075
 o.frequency.value=n;o.type='triangle';o.connect(v);v.connect(ctx.destination)
 v.gain.setValueAtTime(.085,t);v.gain.exponentialRampToValueAtTime(.0001,t+(type==='run'?.12:.75))
 o.start(t);o.stop(t+.8)
 })
}
