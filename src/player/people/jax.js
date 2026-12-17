// Jax: athletic build, skin fade with short twisted locs on top, faint stubble shadow along jaw.
import {V, PI, TAU, sin, cos, abs, max, min, mix, smooth, rng, COIL, METAL} from '../atelier.js'
import {skull, skinOf} from './scalp.js'
import {portrait} from './jax-features.js'

const skin = 0x4a2a1a
const ink = 0x080403, root = 0x0f0806, espresso = 0x1a0e0a, brown = 0x2a160d, darkBrown = 0x3a2012
const stubble = 0x3a2418, scalp = 0x2a1810, shadow = 0x241812
const gold = 0xe8c45e
const blend = (a, b, t) => [16,8,0].reduce((c,k) => c | Math.round(mix(a>>k&255,b>>k&255,t))<<k, 0)
const deg = PI/180

// Face: slightly broader jaw, lifted cheekbones, smoothed eye sockets.
function face(p, n, weights) {
  const {x,y,z} = p
  const ex = abs(x)-29, ey = y-1615
  const eye = smooth(22,10,abs(ey))*smooth(25,15,abs(ex))*smooth(70,88,z)
  const dome = 99.5-.18*ex-.016*ex*ex-.025*ey*ey
  p.z = mix(p.z,dome,eye)
  n.lerp(V(Math.sign(x)*(.19+.03*ex),.04*ey,1).normalize(),eye).normalize()
  if(eye>.3){ weights.length = 0; weights.push('head',1) }
  // Slightly wider jaw
  const jaw = smooth(1490,1540,y)*smooth(30,70,abs(x))
  p.x *= 1+.05*jaw
  p.z += 2*jaw
}

function shaped(table) {
  const n = V(0,0,1), w = []
  return {...table, vertex: i => { const p = table.vertex(i); face(p,n,w); return p }}
}

const at = (a,e) => V(sin(a)*cos(e),sin(e),cos(a)*cos(e))
const curve = knots => a => {
  const b = abs(a)
  for (let k = 1; k < knots.length; k++) if (b <= knots[k][0]) {
    const [a0,e0] = knots[k-1], [a1,e1] = knots[k]
    return mix(e0,e1,smooth(a0,a1,b))
  }
  return knots.at(-1)[1]
}
// Hairline for fade: high on sides, pulled back on top (front at 35° like Nia/Kai)
const hairline = curve([[0,35],[.5,32],[.9,22],[1.15,12],[1.3,8],[1.45,10],[1.7,8],[2.1,0],[2.5,-18],[PI,-30]])

// How far above the hairline a point lies, in degrees.
const grownAt = ({x,y,z}) => {
  const a = Math.atan2(x,z+2), r = Math.hypot(x,y-1630,z+2)
  return Math.asin((y-1630)/r)/deg - hairline(a)
}

function hair(table) {
  const {put, panel, cord} = table
  const random = rng(77413)
  const drawn = shaped(table)
  const head = skull(drawn, V(0,1630,-2))
  const onSkin = skinOf(drawn, V(0,1630,-2))

  // Scalp fade: close cut on sides/back, longer on top
  panel(64,20,(u,v) => {
    const a = (u-.5)*2*PI
    const e = mix(hairline(a)-1.5*deg,89*deg,Math.pow(v,.85))
    const d = at(a,e)
    const h = head.surface(d, 1.8+2.5*smooth(.5,1,d.y))
    const isFade = abs(a) > 1.3 || (a < 0 && a > -1.3 && d.y < -10)
    const col = isFade ? (v < .3 ? scalp : root) : (v < .4 ? darkBrown : brown)
    return put(h,'head',col,COIL,[8*u,v],[0,0])
  },{closed:true})

  // Short twisted locs on top (pulled back from hairline toward crown)
  for (let k = 0; k < 45; k++) {
    const a = (random()-.4)*1.6 - .3
    if (abs(a) > 1.1) continue
    // Start well behind hairline, only on top/back
    const startElev = hairline(a) + 5*deg + random()*5*deg
    if (startElev < hairline(a) + 2*deg) continue // ensure behind hairline
    const from = at(a, startElev)
    const endDir = at(a, -35*deg) // pulled further back
    const points = []
    for (let i = 0; i <= 18; i++) {
      const t = i/18
      const d = V().lerpVectors(from, endDir, t).normalize()
      points.push(head.surface(d, mix(6, 3, t) + 1.2*sin(PI*t)))
    }
    const twist = random()*TAU
    const radius = 2.8 + .8*random()
    const widths = points.map((_,j) => {
      const v = j/(points.length-1)
      return radius * (1 + .15*sin(twist + v*12)) * Math.sqrt(smooth(0,1,v))
    })
    const col = random() < .6 ? darkBrown : (random() < .5 ? brown : espresso)
    cord(points, widths, 'head', col, COIL, {n:4, flat:.7, extra:(p,v)=>[0,.2+.3*sin(PI*v)]})
    // Pen stroke along loc
    if (random() < .7) {
      const frame = j => {
        const t = points[min(points.length-1,j+1)].clone().sub(points[max(0,j-1)]).normalize()
        const n = points[j].clone().sub(head.centre)
        n.addScaledVector(t,-n.dot(t)).normalize()
        return {t,n,s:t.clone().cross(n).normalize()}
      }
      const penCol = random() < .5 ? ink : root
      panel(1,points.length-1,(u,v,i,j) => {
        const {n,s} = frame(j)
        const w = widths[j]
        const p = points[j].clone().addScaledVector(s,(random()<.5?1:-1)*w*.75).addScaledVector(n,w*.5)
        return put(p,'head',penCol,COIL,[u,v],[0,.25])
      })
    }
  }

  // Stubble shadow along jawline
  for (let k = 0; k < 120; k++) {
    const a = (random()-.5)*2.6 - .3
    const e = -5*deg + (random()*1.2)*deg
    const d = at(a,e)
    const p = onSkin(d, .25)
    const len = .6+1.2*random()
    const down = V(0,-1,0).addScaledVector(d,d.y).normalize()
    cord([p,onSkin(d,.25+.2*len).addScaledVector(down,len*.5),onSkin(d,.25).addScaledVector(down,len)],
      [.18,.12,.03],'head',stubble,COIL,{n:3,flat:.5,extra:[0,.2]})
  }

  // Small gold stud in left ear
  const leftEar = head.surface(at(-1.45, 15*deg), 6)
  cord([leftEar, leftEar.clone().add(V(-2.5,0,1.5)), leftEar.clone().add(V(-3.2,-.5,2.8))],
    [.7,.7,.2],'head',gold,METAL,{n:5})
}

export const look = {face, hair, skin, portrait, height:.98}