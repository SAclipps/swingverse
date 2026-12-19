// Stealth Blue: midnight-blue mask, cyan-rimmed ice-white lenses and a frosty web pattern. A colder, narrower variant.
import {V, abs, max, min, mix, smooth} from '../atelier.js'

const mask = 0x061424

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

// Midnight cloth, lighter and colder over the skull.
function shade({y}) {
  const lift = smooth(1500, 1670, y)
  const r = Math.round(mix(3, 12, lift))
  const g = Math.round(mix(8, 24, lift))
  const b = Math.round(mix(18, 54, lift))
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

  // Frosty webbing over the midnight mask.
  float wx=sin((p.x+p.y*.27)*.46);
  float wy=sin((p.x-p.y*.27)*.46);
  float web=max(ss(.96,1.,abs(wx)),ss(.96,1.,abs(wy)));
  c=mix(c,c+vec3(.012,.040,.080),web*.48);

  // Narrow lenses with a cold cyan rim.
  vec2 q=vec2(x-31.,y-1615.);
  float ang=-.30;
  vec2 r=vec2(q.x*cos(ang)-q.y*sin(ang),q.x*sin(ang)+q.y*cos(ang));
  vec2 e=r/vec2(22.,44.);
  float d=length(e);
  float outer=ss(1.16,1.07,d)*ss(.98,1.04,d);
  float rim=ss(1.07,1.00,d)*ss(.85,.92,d);
  float lens=ss(.90,.84,d);
  vec3 cyan=vec3(.16,.85,1.)*(.82+.26*lamp);
  vec3 ice=mix(vec3(.82,.95,1.),vec3(.98,1.,1.),ss(-1.,1.,-e.y));
  ice+=vec3(.05,.20,.34)*ss(.42,0.,d)*.45;
  float glint=lineAA(d-.64,.11,aa)*ss(-.1,.8,e.x)*ss(.85,.15,e.y);
  ice+=vec3(.90,.98,1.)*glint*.46;
  float glint2=lineAA(d-.48,.06,aa)*ss(.45,-.35,e.x)*ss(.15,.75,e.y);
  ice+=vec3(.55,.82,1.)*glint2*.32;
  c=mix(c,vec3(.005,.01,.02),outer);
  c=mix(c,cyan,rim);
  c=mix(c,ice,lens);
  return c;
}
`

export const look = {face, hair, skin: mask, shade, portrait, height: .985, accent: 0x40e0ff}