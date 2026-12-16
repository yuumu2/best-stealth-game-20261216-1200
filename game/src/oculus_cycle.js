import {D} from './config.js'

export function cycle(w){
  const sweep=w.mode===1?10:w.n===9?12:18
  const elapsed=w.clock+w.daily
  const t=elapsed%(sweep+6),zen=t>=sweep
  let arc=Math.cos(Math.PI*Math.min(1,t/sweep))
  if(Math.floor(elapsed/(sweep+6))%2)arc=-arc
  return {
    a:(-44-110*arc)*D,zen,left:(zen?sweep+6:sweep)-t,
    length:zen?18:180,warn:!zen&&t>=sweep-2
  }
}
