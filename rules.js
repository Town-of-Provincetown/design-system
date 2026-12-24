  const {themes, families, palettes, accentOf} = require('./foundations.js')
  const rules = {
    sides: ['Side padding',2,7,.5,'vw'],
    vertical: ['Top and bottom padding',1,6,.5,'vw'],
    gap: ['Section spacing',16,48,4,'px'],
    radius: ['Corner radius',0,20,2,'px'],
    speed: ['Header transition',0,600,20,'ms'],
    split: ['Introduction width',40,50,1,'%'],
    columns: ['Feature columns',2,4,1,''],
    measure: ['Reading width',52,96,2,'ch'],
    rail: ['Sidebar width',192,288,8,'px'],
    font: ['Typeface',[...themes.map(t=>t.head),'System','Georgia']],
    motion: ['Interaction',families.map(t=>t.id)],
    accent: ['Palette',[...palettes.map(accentOf),'#08716c','#864020','#633795']]
  }
  const valid = v => v && typeof v==='object' && Object.keys(v).length===Object.keys(rules).length && Object.entries(rules).every(([k,[,min,max,step]])=>
    Array.isArray(min) ? min.includes(v[k]) :
    Number.isFinite(v[k]) && v[k]>=min && v[k]<=max && Number.isInteger((v[k]-min)/step))
  const validFile = data => data?.version===1 && valid(data.values)
  if(typeof module !== 'undefined') module.exports={rules,validFile}
