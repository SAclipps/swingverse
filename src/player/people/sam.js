// Sam: androgynous lean build, short springy curls all over, warm medium skin.
import {V, PI, TAU, sin, cos, abs, max, min, mix, smooth, rng, COIL} from '../atelier.js'
import {skull, skinOf} from './scalp.js'
import {portrait} from './sam-features.js'

const skin = 0x9d6b4a
const ink = 0x0c0605, root = 0x1a0e0c, dark = 0x281814, mid = 0x3a261e, warm = 0x4a3428
const scalp = 0x3a2820, curlColor = 0x2a1a14
const blend = (a, b, t) => [16,8,0].reduce((c,k) => c | Math.round(mix(a>>k&255,b>>k&255,t))<<k, 0)
const deg = PI/180

// Face: slightly narrower, softer features
function face(p, n, weights) {
  const {x,y,z} = p
  const ex = abs(x)-29, ey = y-1615
  const eye = smooth(22,10,abs(ey))*smooth(25,15,abs(ex))*smooth(74,92,z)
  const dome = 101.5-.18*ex-.016*ex*ex-.025*ey*ey
  p.z = mix(p.z,dome*1.05,eye)
  n.lerp(V(Math.sign(x)*(.17+.03*ex),.042*ey,1).normalize(),eye).normalize()
  if(eye>.3){ weights.length = 0; weights.push('head',1) }
  // Softer jaw
  const jaw = smooth(1495,1545,y)*smooth(35,75,abs(x))
  p.x *= 1-.03*jaw
  p.z -= 1*jaw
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
const hairline = curve([[0,35],[.5,32],[.9,22],[1.15,8],[1.3,2],[1.45,6],[1.7,6],[2.1,-4],[2.5,-22],[PI,-34]])

// How far above the hairline a point lies, in degrees.
const grownAt = ({x,y,z}) => {
  const a = Math.atan2(x,z+4), r = Math.hypot(x,y-1628,z+4)
  return Math.asin((y-1628)/r)/deg - hairline(a)
}

function hair(table) {
  const {put, panel, cord} = table
  const random = rng(88219)
  const drawn = shaped(table)
  const head = skull(drawn, V(0,1628,-4))
  const onSkin = skinOf(drawn, V(0,1628,-4))

  // Scalp base: close but visible
  panel(64,18,(u,v) => {
    const a = (u-.5)*2*PI, e = mix(hairline(a)-1.5*deg,89*deg,v)
    const d = at(a,e)
    const h = head.surface(d, 1.4+2*smooth(.5,1,d.y))
    return put(h,'head',v < .25 ? scalp : dark,COIL,[7*u,v],[0,.1+.1*v])
  },{closed:true})

  // Short springy curls all over (only behind hairline)
  for (let k = 0; k < 380; k++) {
    const a = (random()-.5)*2*PI
    const e = hairline(a) + 3*deg + random()*8*deg // well behind hairline
    if (e <= hairline(a)) continue
    const d = at(a,e)
    const base = head.surface(d, 1.8+1.5*random())
    const len = 1.5+2.0*random()
    const curl = (random()-.5)*1.5
    const points = [base]
    for (let i = 1; i <= 6; i++) {
      const t = i/6
      const off = V(
        sin(curl*4 + t*TAU)*.6,
        cos(curl*3 + t*TAU)*.4,
        sin(curl*5 + t*TAU)*.5
      ).multiplyScalar(len*t)
      points.push(base.clone().add(off).addScaledVector(d, len*t*.3))
    }
    // Verify all points are behind hairline
    let ok = true
    for (const pt of points) {
      const gp = grownAt(pt)
      if (gp < -2) { ok = false; break }
    }
    if (!ok) continue
    const col = random() < .25 ? ink : random() < .5 ? root : dark
    const widths = points.map((_,j) => (1.2+.6*random())*Math.pow(smooth(0,1,j/6),.7))
    cord(points, widths, 'head', col, COIL, {n:3, flat:.4, extra:(p,v)=>[0,.15+.25*sin(PI*v)]})
  }

  // Sideburns - short curls along temples (behind hairline)
  for (let s of [-1,1]) for (let k = 0; k < 18; k++) {
    const a = s*(1.3 + random()*.3) // temple area
    const e = hairline(a) + 2*deg + random()*6*deg // behind hairline
    if (e <= hairline(a)) continue
    const d = at(a,e)
    const p = onSkin(d, .35)
    const len = 1.2+1.8*random()
    const points = [p]
    for (let i = 1; i <= 4; i++) {
      const t = i/4
      points.push(p.clone().add(V(s*(.3+.5*random()), -len*t*.6, (random()-.5)*.4)))
    }
    cord(points, [1.0,.8,.5,.3], 'head', dark, COIL, {n:3, flat:.5})
  }
}

export const look = {face, hair, skin, portrait, height:.95}