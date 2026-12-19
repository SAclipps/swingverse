// Night Spider: black mask, red-rimmed white eye lenses, faint blue web pattern.
import {V, abs, max, min, mix, smooth} from '../atelier.js'
import { print } from '../prints/arachnid.js'

const mask = 0x090a14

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

// The whole head, neck and hands are dark suit, with a slight blue lift toward
// the crown so the mask catches the dusk light.
function shade({y}) {
  const lift = smooth(1500, 1670, y)
  const r = Math.round(mix(6, 13, lift))
  const g = Math.round(mix(7, 15, lift))
  const b = Math.round(mix(16, 38, lift))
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

  // Faint blue web/dot texture on the black mask.
  float wx=sin((p.x+p.y*.35)*.42);
  float wy=sin((p.x-p.y*.35)*.42);
  float web=max(ss(.96,1.,abs(wx)),ss(.96,1.,abs(wy)));
  c=mix(c,c+vec3(.018,.024,.075),web*.42);

  // Large white lenses inside red rims.
  vec2 q=vec2(x-31.,y-1614.);
  float ang=-.22;
  vec2 r=vec2(q.x*cos(ang)-q.y*sin(ang),q.x*sin(ang)+q.y*cos(ang));
  vec2 e=r/vec2(24.,41.);
  float d=length(e);
  float outer=ss(1.16,1.07,d)*ss(.98,1.04,d);
  float rim=ss(1.06,1.00,d)*ss(.86,.92,d);
  float lens=ss(.90,.85,d);
  vec3 red=vec3(.94,.10,.17)*(.86+.22*lamp);
  vec3 white=mix(vec3(.90,.93,1.),vec3(1.,.96,1.),ss(-1.,1.,-e.y));
  white+=vec3(.10,.16,.30)*ss(.4,0.,d)*.4;
  float glint=lineAA(d-.66,.12,aa)*ss(-.2,.8,e.x)*ss(.9,.2,e.y);
  white+=vec3(1.,.93,.98)*glint*.45;
  float glint2=lineAA(d-.52,.07,aa)*ss(.5,-.4,e.x)*ss(.2,.8,e.y);
  white+=vec3(.75,.85,1.)*glint2*.35;
  c=mix(c,vec3(.01,.01,.02),outer);
  c=mix(c,red,rim);
  c=mix(c,white,lens);
  return c;
}
`

export const look = {face, hair, skin: mask, shade, portrait, height: .99, accent: 0xff3048, print}