// Who can play. Rook is built in, from the scene pack. Each other person is
// a module and a model of their own (see scripts/person.py), fetched only
// when chosen, so the game loads no more for Rook than before. `picture` is
// their portrait, painted by the game itself (head and shoulders, in their
// own outfit), for the Character panel and its menu entry. `outfit` is the
// one they wear until the player picks another.
export const people = [
  {id:'rook', picture:new URL('../../../art/people/rook.webp',import.meta.url).href, name:'Rook', outfit:'tide'},
  {id:'tam', picture:new URL('../../../art/people/tam.webp',import.meta.url).href, name:'Tam', outfit:'tide', look:()=>import('./tam.js').then(m=>m.look)},
  {id:'nia', picture:new URL('../../../art/people/nia.webp',import.meta.url).href, name:'Nia', outfit:'chalk', look:()=>import('./nia.js').then(m=>m.look)},
  {id:'kai', picture:new URL('../../../art/people/kai.webp',import.meta.url).href, name:'Kai', outfit:'moss', look:()=>import('./kai.js').then(m=>m.look)},
  {id:'sam', picture:new URL('../../../art/people/sam.webp',import.meta.url).href, name:'Sam', outfit:'mist', look:()=>import('./sam.js').then(m=>m.look)},
  {id:'river', picture:new URL('../../../art/people/river.webp',import.meta.url).href, name:'River', outfit:'mist', look:()=>import('./river.js').then(m=>m.look)},
  {id:'nightspider', picture:new URL('../../../art/people/nightspider.webp',import.meta.url).href, name:'Night Spider', outfit:'arachnid', look:()=>import('./nightspider.js').then(m=>m.look)},
  {id:'crimsongold', picture:new URL('../../../art/people/crimsongold.webp',import.meta.url).href, name:'Crimson Gold', outfit:'venom', look:()=>import('./crimsongold.js').then(m=>m.look)},
  {id:'stealthblue', picture:new URL('../../../art/people/stealthblue.webp',import.meta.url).href, name:'Stealth Blue', outfit:'chalk', look:()=>import('./stealthblue.js').then(m=>m.look)},
]
export const rook = people[0]
export const person = id => people.find(p => p.id === id)