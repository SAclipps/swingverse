// River: tall slender build, long straight hair with blunt ends, pale cool skin.
import {V, PI, TAU, sin, cos, abs, max, min, mix, smooth, rng, COIL, METAL} from '../atelier.js'
import {skull, skinOf} from './scalp.js'
import {portrait} from './river-features.js'

const skin = 0xc8b0a0
const ink = 0x0a0809, root = 0x161214, dark = 0x221c1e, mid = 0x363034, cool = 0x4a4450
const scalp = 0x3a3440, hairEnd = 0x5a5460, sheen = 0x6a6478
const silver = 0xb8c4d8
const blend = (a, b, t) => [16,8,0].reduce((c,k) => c | Math.round(mix(a>>k&255,b>>k&255,t))<<k, 0)
const deg = PI/180

function face(p, n, weights) {
  const {x,y,z} = p
  const ex = abs(x)-29, ey = y-1615
  const eye = smooth(22,10,abs(ey))*smooth(25,15,abs(ex))*smooth(74,92,z)
  const dome = 102.5-.18*ex-.016*ex*ex-.025*ey*ey
  p.z = mix(p.z,dome*1.06,eye)
  n.lerp(V(Math.sign(x)*(.16+.03*ex),.044*ey,1).normalize(),eye).normalize()
  if(eye>.3){ weights.length = 0; weights.push('head',1) }
  // Narrower jaw, higher cheekbones
  const cheek = smooth(1500,1560,y)*smooth(40,80,abs(x))
  p.x *= 1-.04*cheek
  p.z += 1.5*cheek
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
// Straight hairline, high forehead - pulled back (front at 35° like Nia/Kai)
const hairline = curve([[0,35],[.5,31],[.9,20],[1.15,10],[1.3,4],[1.45,6],[1.7,2],[2.1,-8],[2.5,-28],[PI,-40]])

// How far above the hairline a point lies, in degrees.
const grownAt = ({x,y,z}) => {
  const a = Math.atan2(x,z+6), r = Math.hypot(x,y-1634,z+6)
  return Math.asin((y-1634)/r)/deg - hairline(a)
}

function hair(table) {
  const {put, panel, cord} = table
  const random = rng(99117)
  const drawn = shaped(table)
  const head = skull(drawn, V(0,1634,-6))
  const onSkin = skinOf(drawn, V(0,1634,-6))

  // Scalp: cool pale base
  panel(64,18,(u,v) => {
    const a = (u-.5)*2*PI, e = mix(hairline(a)-1.5*deg,89*deg,v)
    const d = at(a,e)
    const h = head.surface(d, 1.2+1.8*smooth(.5,1,d.y))
    return put(h,'head',v < .2 ? scalp : dark,COIL,[7*u,v],[0,.1+.1*v])
  },{closed:true})

  // Long straight hair, blunt ends, swept back away from face
  for (let k = 0; k < 220; k++) {
    const a = (random()-.5)*2*PI
    const e = hairline(a) + 3*deg + random()*8*deg // well behind hairline
    if (e <= hairline(a)) continue
    const d = at(a,e)
    const base = head.surface(d, 2+1.5*random())
    const len = 35 + 25*random() // long hair
    const points = [base]
    for (let i = 1; i <= 16; i++) {
      const t = i/16
      const inward = -6 * Math.pow(t, 1.5) // curves inward toward back
      const back = -4 * t // sweeps back away from face
      points.push(base.clone().add(V(0, -len*t + inward, back*t)))
    }
    // Verify all points stay behind hairline
    let ok = true
    for (const pt of points) {
      if (grownAt(pt) < -2) { ok = false; break }
    }
    if (!ok) continue
    // Color gradient: darker at roots, lighter at ends
    const rootCol = random() < .3 ? ink : random() < .6 ? root : dark
    const endCol = random() < .4 ? hairEnd : mid
    const widths = points.map((_,j) => {
      const v = j/(points.length-1)
      return (1.8 + .8*random()) * Math.pow(1-v, .4) * (v < .05 ? .5 : 1) // blunt end
    })
    cord(points, widths, 'head', (p,v) => {
      if (v < .15) return rootCol
      if (v > .85) return endCol
      return blend(rootCol, endCol, smooth(.15,.85,v))
    }, COIL, {n:4, flat:.85, extra:(p,v)=>[0,.1+.3*v]})

    // Occasional silver highlight strand
    if (random() < .03) {
      const widths2 = widths.map(w => w * .6)
      cord(points, widths2, 'head', silver, COIL, {n:4, flat:.9, extra:(p,v)=>[0,.4*v]})
    }
  }

  // Face-framing strands (swept back along temples, behind hairline)
  for (let s of [-1,1]) for (let k = 0; k < 12; k++) {
    const a = s*(1.0 + random()*.3) // temple area
    const e = hairline(a) + 3*deg + random()*6*deg // behind hairline
    if (e <= hairline(a)) continue
    const d = at(a,e)
    const base = onSkin(d, 2.5)
    const len = 30 + 10*random()
    const points = [base]
    for (let i = 1; i <= 12; i++) {
      const t = i/12
      points.push(base.clone().add(V(s*1.2*t, -len*t*0.5, -3*t))) // sweeps back
    }
    // Verify behind hairline
    let ok = true
    for (const pt of points) {
      if (grownAt(pt) < -2) { ok = false; break }
    }
    if (!ok) continue
    const rootCol = random() < .5 ? root : dark
    cord(points, [1.5,1.3,1.0,.7,.4], 'head', (p,v)=>blend(rootCol, hairEnd, v), COIL, {n:4, flat:.8, extra:(p,v)=>[0,.2*v]})
  }

  // Small silver hoop in right ear
  const rightEar = head.surface(at(1.4, 12*deg), 5)
  cord([rightEar, rightEar.clone().add(V(2.2,0,1.2)), rightEar.clone().add(V(2.8,-.3,2.5))],
    [.6,.6,.15],'head',silver,METAL,{n:5})
}

export const look = {face, hair, skin, portrait, height:1.05}