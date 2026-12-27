// The colors, type and timing behind every live page. Everything here is in use.
const base = {ink:'#14181F', surface:'#FFFFFF', 'on-action':'#FFFFFF', weight:650, tracking:'-.035em'}
// Color roles are hand-picked. Only "action" carries small text on white.
const families = [
  {id:'water', name:'Water', use:'Harbor conditions', motion:'change', ms:180,
    action:'#1647CB', core:'#1955FF', light:'#50ECFF', spark:'#7664FF'},
  {id:'land', name:'Land', use:'Places, maps and data', motion:'slide', ms:280,
    action:'#007351', core:'#00AB78', light:'#C8F952', spark:'#00DBCD'},
  {id:'services', name:'Services', use:'Town business and records', motion:'check', ms:360,
    action:'#B2174B', core:'#F02665', light:'#FFBC39', spark:'#FF6346'}
]
const palettes = [{name:'Town', action:'#1D3FB8'}, ...families]
const ease = 'cubic-bezier(.2,.72,.16,1)'
if(typeof module !== 'undefined') module.exports = {base,families,palettes,ease}
