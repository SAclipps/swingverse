// Crimson Gold: deep crimson mask, black eye rims and warm gold-white lenses, with a darker webbed texture across the face.
import {V, abs, max, min, mix, smooth} from '../atelier.js'
import { print } from '../prints/venom.js'

const mask = 0x3a0814

// Keep the head close to the scan, smoothing the face into a mask-friendly
// shape and making sure the eye area follows the head bone.
function face(p, n, weights) {
  const {x, y, z} = p
  const skull = smooth(1500, 1555, y)
  const reach = 54 + 1.2*max(0, y - 1505)
  p.x = max(-reach, min(reach, x))
  p.x *= mix(.97, 1.07, smooth(1512, 1605, y))
  p.y += .06*(y - 1512)*skull
  const nape = -44 - 31*smooth(1510, 1635, y)
  p.z = (z < nape ? mix(nape, z, smooth(1545, 1600, y)) : z)*(1 + .04*skull)
  const ex = abs(x) - 29, ey = y - 1615
  const eye = smooth(22, 10, abs(ey))*smooth(25, 15, abs(ex))*smooth(74, 92, z)
  const dome = 104.4 - .18*ex - .016*ex*ex - .025*ey*ey
  p.z = mix(p.z, dome*1.063, eye)
  n.lerp(V(Math.sign(x)*(.18 + .032*ex), .043*ey, 1).normalize(), eye).normalize()
  if (eye > .3) {
    weights.length = 0
    weights.push('head', 1)
  }
  const throat = smooth(1506, 1488, y)
  p.z = mix(p.z, min(p.z, 10 + .2*(p.z - 10)), throat)
  p.x *= 1 - .2*throat
  const base = smooth(1492, 1465, y)
  p.x *= 1 - .12*base
  p.z = mix(p.z, -8 + .8*(p.z + 8), base)
}

// Crimson cloth that falls to near-black at the jaw and warms over the crown.
function shade({y}) {
  const lift = smooth(1490, 1670, y)
  const r = Math.round(mix(14, 62, lift))
  const g = Math.round(mix(2, 14, lift))
  const b = Math.round(mix(8, 28, lift))
  return (r << 16) | (g << 8) | b
}

// No loose hair: the close mask is the silhouette.
const hair = () => {}

const portrait = /* glsl */`
float lineAA(float dist,float radius,float aa){
  return ss(radius+aa,radius-aa,abs(dist))*sat(radius/aa*1.4);
}
float flick(vec2 p,vec2 a,vec2 b,float w,float aa){
  vec2 ab=b-a;
  float u=sat(dot(p-a,ab)/dot(ab,ab));
  return lineAA(length(p-a-ab*u),w*(1.-.85*u),aa);
}
vec3 portrait(vec3 c,vec2 p,float lamp,float sky){
  float x=abs(p.x), y=p.y;
  float aa=clamp(.45*max(fwidth(p.x),fwidth(p.y)),.075,5.);

  // Fine dark webbing with a warm thread catching the light.
  float wx=sin((p.x+p.y*.31)*.38);
  float wy=sin((p.x-p.y*.31)*.38);
  float web=max(ss(.95,1.,abs(wx)),ss(.95,1.,abs(wy)));
  c=mix(c,c+vec3(.055,.018,.012),web*.55);

  // Angular lenses: black outer rim, pale gold glass.
  vec2 q=vec2(x-30.,y-1613.);
  float ang=.18;
  vec2 r=vec2(q.x*cos(ang)-q.y*sin(ang),q.x*sin(ang)+q.y*cos(ang));
  vec2 e=r/vec2(25.,40.);
  float d=length(e);
  float outer=ss(1.17,1.08,d)*ss(.97,1.03,d);
  float rim=ss(1.07,1.01,d)*ss(.85,.91,d);
  float lens=ss(.89,.84,d);
  vec3 rimCol=vec3(.035,.012,.018)*(.8+.25*lamp);
  vec3 gold=mix(vec3(1.,.89,.58),vec3(1.,.98,.86),ss(-1.,1.,-e.y));
  gold+=vec3(.28,.16,.04)*ss(.45,0.,d)*.5;
  float glint=lineAA(d-.58,.10,aa)*ss(-.3,.7,e.x)*ss(.8,.1,e.y);
  gold+=vec3(1.,.96,.82)*glint*.42;
  float glint2=lineAA(d-.44,.06,aa)*ss(.4,-.3,e.x)*ss(.1,.7,e.y);
  gold+=vec3(1.,.80,.40)*glint2*.30;
  c=mix(c,vec3(.01,.005,.01),outer);
  c=mix(c,rimCol,rim);
  c=mix(c,gold,lens);
  return c;
}
`

export const look = {face, hair, skin: mask, shade, portrait, height: 1.005, accent: 0xffb347, print}