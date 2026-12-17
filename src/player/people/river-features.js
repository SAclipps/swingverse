// River: narrow elegant face, high cheekbones, almond eyes, fine straight brows, delicate mouth.
export const portrait = /* glsl */`
float lineAA(float dist,float radius,float aa){
  return ss(radius+aa,radius-aa,abs(dist))*sat(radius/aa*1.4);
}
float spot(vec2 p,vec2 centre,vec2 size){
  return ss(1.,.18,length((p-centre)/size));
}
float flick(vec2 p,vec2 a,vec2 b,float w,float aa){
  vec2 ab=b-a;
  float u=sat(dot(p-a,ab)/dot(ab,ab));
  return lineAA(length(p-a-ab*u),w*(1.-.85*u),aa);
}
vec3 portrait(vec3 c,vec2 p,float lamp,float sky){
  float x=abs(p.x), y=p.y, s=sign(p.x);
  float expression=.65*look.w+.12*sin(time*.83)-.51*ss(1.56,3.1,motion.w);
  float ease=recognition.x*(s<0.?1.:.68);
  float smile=recognition.y*(s<0.?1.:.45);
  float setBrow=recognition.z;
  vec2 a=vec2(x,y);
  float aa=clamp(.45*max(fwidth(p.x),fwidth(p.y)),.075,5.);
  float light=sat(lamp*1.15+.12*sky+(1.-paint)*.7);
  vec3 ink=vec3(.045,.02,.035);
  vec3 blush=vec3(.07,.004,.003);
  vec3 sunFleck=vec3(1.,.70,.47)*(.48+.53*light)*(1.-.55*night);
  vec3 coldFleck=vec3(.43,.43,.72)*(.43+.39*sky)*(1.-.24*night);
  c*=1.-.2*ss(1640.,1687.,y);
  c+=.32*blush*spot(a,vec2(42.,1585.),vec2(34.,20.));
  c+=.18*smile*blush*spot(a,vec2(34.,1595.),vec2(19.,11.));
  c*=1.-.16*spot(a,vec2(26.,1620.),vec2(28.,19.));
  c*=1.-.18*spot(a,vec2(7.,1535.),vec2(22.,7.));

  // Brows: fine, high, slightly arched
  if(y>1591.&&y<1658.){
    float blink=look.z;
    float q=sat((x-11.1)/38.);
    float arch=4.8*q*(1.-q);
    float tilt=look.w*(s<0.?3.8:6.5)+s*1.8-1.4*blink;
    tilt+=2.5*ease-1.7*setBrow;
    float by=y-1633.5-tilt*(1.-.75*q);
    float eyebrow=1.05-.45*q+1.3*arch+1.3*ss(.32,.74,q)-3.8*ss(.7,1.12,q)-19.*max(0.,(x-51.)/40.);
    eyebrow-=.85*ease*arch;
    float weight=(3.8-1.3*q)*ss(-.018,.081,(x-8.)/40.)*ss(57.,40.,x);
    weight+=.32*ss(33.,13.,x)*ss(8.,16.,x);
    float brow=lineAA(by-eyebrow,weight,aa)*ss(9.-aa,9.+aa,x)*ss(55.+aa,54.,x);
    float loose=flick(vec2(x,by),vec2(30.,10.),vec2(43.,7.),.5,aa);
    c=mix(c,ink,max(brow,loose)*(.97-.1*light));
    // Eyelids - almond shaped
    float baseline=1612.5+5.2*q+s*.32;
    float aperture=1.-blink;
    float lid=baseline+arch*(7.0+.75*q+2.0*look.y+s*.25+.85*expression)+.7*sin(q*3.141593)*cos(6.28318*q);
    float lower=baseline-arch*(4.0+2.5*q-.6*look.y-.75*expression);
    lid-=arch*(.55*ease+.4*setBrow);
    lower+=arch*(.95*ease+.72*smile)*(.67+.64*q);
    float shut=baseline-arch*4.0;
    float top=mix(shut,lid,aperture), bottom=mix(shut,lower,aperture);
    float start=ss(11.1-aa,11.1+aa,x), end=ss(49.2+aa,49.2-aa,x);
    float opening=start*end*ss(bottom-aa,bottom+aa,y)*ss(top+aa,top-aa,y)*ss(.0,.19,aperture);
    float fold=top+1.4+arch*(1.8+3.0*blink);
    c=mix(c,ink,.5*lineAA(y-fold,.7,aa)*ss(.05,.25,q)*ss(1.,.68,q));
    c=mix(c,vec3(.58,.3,.25)+sunFleck*.22,.4*lineAA(y-fold+1.6,.95,aa)*ss(.14,.35,q)*ss(.95,.52,q));

    float irisX=s*30.5+look.x*7.5;
    vec2 r=p-vec2(irisX,1615.5+5.0*look.y+s*.25);
    float dist=length(r*vec2(1.,.975));
    float pearly=ss(0.,5.,top-y)*ss(0.,.3,arch);
    vec3 white=mix(vec3(.2,.11,.17),vec3(.56,.49,.53),pearly);
    white+=vec3(.24,.24,.27)*light;
    vec3 iris=mix(vec3(.055,.028,.04),vec3(.24,.12,.06),ss(-1.,-7.,r.y));
    iris+=vec3(.16,.085,.028)*ss(.0,1.,light);
    float amber=.5+.5*sin(atan(r.x,r.y)*35.+dist*.5);
    iris+=vec3(.038,.02,.008)*amber*ss(5.,7.,dist)*ss(0.,-6.,r.y);
    iris=mix(iris,ink,lineAA(dist-9.4,1.15,aa));
    float pupil=6.0+1.25*night;
    iris=mix(iris,ink,ss(pupil+aa,pupil-aa,dist));
    iris+=vec3(.06,.045,.11)*ss(2.,5.,r.y);
    vec3 eyeball=mix(white,iris,ss(10.2+aa,10.2-aa,dist));
    eyeball*=mix(vec3(1.),vec3(.57,.61,.9),night*paint);
    float glint=lineAA(length((r-vec2(3.7,3.4))*vec2(.84,1.31)),1.3,aa);
    glint=max(glint,lineAA(length(r-vec2(6.8,2.4)),.65,aa));
    eyeball+=mix(vec3(1.,.9,.72),vec3(.55,.7,.95),night)*glint*(.75+.4*light+.2*ease);
    c=mix(c,eyeball,opening);
    c=mix(c,ink,.78*lineAA(y-bottom,.28+.42*q,aa)*start*end*aperture);

  }

  // Nose: straight, narrow bridge
  float ridge=5.0+2.8*sq((y-1595.)*.05)+1.0*ss(1608.,1624.,y);
  c=mix(c,ink,.42*lineAA(x-ridge,.3,aa)*ss(1588.,1603.,y)*ss(1625.,1616.,y));
  c+=coldFleck*.32*spot(p,vec2(-3.,1595.),vec2(5.,25.));
  c+=sunFleck*.29*spot(p,vec2(1.2,1584.),vec2(6.,4.));
  float wing=length((a-vec2(10.5,1578.))*vec2(1.,.81));
  c=mix(c,ink,.52*lineAA(wing-5.5,.38,aa)*ss(8.5,15.,x)*ss(1588.,1582.,y));
  float nostril=1575.+.25*(x-10.)-.028*sq(x-10.);
  c=mix(c,ink,.58*lineAA(y-nostril,.85,aa)*ss(3.8,8.,x)*ss(13.5,9.5,x));
  c*=1.-.32*spot(a,vec2(3.,1574.),vec2(13.5,6.));

  // Mouth: delicate, slightly wide
  float width=26.5+.85*expression+1.05*smile;
  float b=x/width;
  float lift=s<0. ? 1.0+expression*1.8 : .6+expression*1.4;
  lift+=3.5*smile-.65*setBrow;
  float seam=1550.2+(1.5+lift)*b*b+.6*ss(.1,.5,b)-1.2*ss(.3,.8,b);
  float part=ss(.8,.05,b)*(.96-.95*expression)*(1.-.5*recognition.y-.16*setBrow);
  float high=seam+(8.0+.24*ss(.0,.28,b))*5.8*ss(1.1,.25,b);
  float low=seam-(8.2+part)*(1.-b*b);
  vec3 red=mix(c,vec3(.3,.09,.1),.32)+lamp*vec3(.18,.055,.045);
  vec3 rose=mix(c,vec3(.6,.26,.24)*mix(vec3(1.),vec3(.66,.68,1.),night),.26)+lamp*vec3(.2,.11,.023);
  c=mix(c,red,ss(high+aa,high-aa,y)*ss(seam-aa,seam+aa,y)*ss(1.04,.96,b));
  c=mix(c,rose,ss(low-aa-.95,low+aa+.45,y)*ss(seam+aa,seam-aa,y)*ss(1.04,.95,b));
  c=mix(c,ink,.9*lineAA(y-seam,.46+.43*b+part,aa)*ss(1.09,.91,b));
  c=mix(c,ink,.44*flick(a,vec2(width-2.,1550.8+lift),vec2(width+2.,1549.8+lift),.82,aa));
  c=mix(c,ink,.38*smile*flick(a,vec2(width+1.,1551.2+lift),vec2(width+3.,1553.5+lift),.68,aa));
  c+=vec3(.42,.3,.28)*lineAA(y-seam+.13,.4*part,aa)*ss(12.5,3.,abs(p.x-4.));
  c+=sunFleck*.26*flick(p,vec2(1.,1545.),vec2(10.,1545.3),.68,aa);
  c=mix(c,ink,.4*flick(a,vec2(3.5,1540.),vec2(12.,1541.8),.45,aa));
  c+=coldFleck*.21*spot(p,vec2(-3.5,1543.),vec2(10.,2.7));
  return c;
}
`