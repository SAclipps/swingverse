// Jax: strong jaw, broad nose, full lips, calm confident eyes; no freckles.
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
  float smile=recognition.y*(s<0.?1.:.49);
  float setBrow=recognition.z;
  vec2 a=vec2(x,y);
  float aa=clamp(.45*max(fwidth(p.x),fwidth(p.y)),.075,5.);
  float light=sat(lamp*1.15+.12*sky+(1.-paint)*.7);
  vec3 ink=vec3(.04,.015,.03);
  vec3 blush=vec3(.06,.003,.002);
  vec3 sunFleck=vec3(1.,.70,.47)*(.48+.53*light)*(1.-.55*night);
  vec3 coldFleck=vec3(.43,.43,.72)*(.43+.39*sky)*(1.-.24*night);
  c*=1.-.25*ss(1640.,1687.,y);
  c+=.3*blush*spot(a,vec2(45.,1585.),vec2(36.,20.));
  c+=.18*smile*blush*spot(a,vec2(38.,1595.),vec2(22.,12.));
  c*=1.-.2*spot(a,vec2(28.,1619.),vec2(30.,20.));
  c*=1.-.22*spot(a,vec2(8.,1535.),vec2(24.,7.));

  // Brow: heavy, level, a slight arch at the outer end.
  if(y>1591.&&y<1658.){
    float blink=look.z;
    float q=sat((x-11.1)/38.);
    float arch=3.5*q*(1.-q);
    float tilt=look.w*(s<0.?2.8:5.2)+s*1.2-1.1*blink;
    tilt+=2.0*ease-1.4*setBrow;
    float by=y-1628.6-tilt*(1.-.6*q);
    float eyebrow=1.3-.35*q+1.0*arch+1.1*ss(.32,.74,q)-3.2*ss(.7,1.12,q)-17.*max(0.,(x-51.)/40.);
    eyebrow-=.7*ease*arch;
    float weight=(4.5-1.0*q)*ss(-.018,.081,(x-8.)/40.)*ss(57.,40.,x);
    weight+=.28*ss(33.,13.,x)*ss(8.,16.,x);
    float brow=lineAA(by-eyebrow,weight,aa)*ss(9.-aa,9.+aa,x)*ss(55.+aa,54.,x);
    float loose=flick(vec2(x,by),vec2(34.,8.5),vec2(46.,5.8),.5,aa);
    c=mix(c,ink,max(brow,loose)*(.97-.09*light));
    // Eyelids
    float baseline=1610.8+4.5*q+s*.25;
    float aperture=1.-blink;
    float lid=baseline+arch*(5.8+.6*q+1.5*look.y+s*.18+.7*expression)+.6*sin(q*3.141593)*cos(6.28318*q);
    float lower=baseline-arch*(3.2+2.0*q-.5*look.y-.65*expression);
    lid-=arch*(.48*ease+.33*setBrow);
    lower+=arch*(.8*ease+.6*smile)*(.67+.64*q);
    float shut=baseline-arch*3.5;
    float top=mix(shut,lid,aperture), bottom=mix(shut,lower,aperture);
    float start=ss(11.1-aa,11.1+aa,x), end=ss(49.2+aa,49.2-aa,x);
    float opening=start*end*ss(bottom-aa,bottom+aa,y)*ss(top+aa,top-aa,y)*ss(.0,.19,aperture);
    float fold=top+1.1+arch*(1.5+2.5*blink);
    c=mix(c,ink,.42*lineAA(y-fold,.55,aa)*ss(.04,.22,q)*ss(1.,.6,q));
    c=mix(c,vec3(.5,.22,.18)+sunFleck*.18,.33*lineAA(y-fold+1.3,.8,aa)*ss(.12,.3,q)*ss(.95,.45,q));

    float irisX=s*28.5+look.x*6.8;
    vec2 r=p-vec2(irisX,1613.8+4.5*look.y+s*.18);
    float dist=length(r*vec2(1.,.975));
    float pearly=ss(0.,5.,top-y)*ss(0.,.3,arch);
    vec3 white=mix(vec3(.17,.09,.14),vec3(.5,.43,.47),pearly);
    white+=vec3(.18,.18,.2)*light;
    vec3 iris=mix(vec3(.05,.025,.035),vec3(.22,.1,.05),ss(-1.,-7.,r.y));
    iris+=vec3(.14,.07,.02)*ss(.0,1.,light);
    float amber=.5+.5*sin(atan(r.x,r.y)*31.+dist*.5);
    iris+=vec3(.035,.018,.007)*amber*ss(5.,7.,dist)*ss(0.,-6.,r.y);
    iris=mix(iris,ink,lineAA(dist-8.8,1.0,aa));
    float pupil=5.7+1.15*night;
    iris=mix(iris,ink,ss(pupil+aa,pupil-aa,dist));
    iris+=vec3(.05,.035,.08)*ss(2.,5.,r.y);
    vec3 eyeball=mix(white,iris,ss(9.5+aa,9.5-aa,dist));
    eyeball*=mix(vec3(1.),vec3(.53,.57,.84),night*paint);
    float glint=lineAA(length((r-vec2(3.2,2.9))*vec2(.84,1.31)),1.15,aa);
    glint=max(glint,lineAA(length(r-vec2(5.8,1.9)),.55,aa));
    eyeball+=mix(vec3(1.,.86,.65),vec3(.5,.65,.9),night)*glint*(.68+.35*light+.16*ease);
    c=mix(c,eyeball,opening);
    c=mix(c,ink,.7*lineAA(y-bottom,.24+.35*q,aa)*start*end*aperture);
    c=mix(c,ink,.45*flick(a,vec2(46.,1541.),vec2(52.,1542.5),1.0,aa));
  }

  // Nose ridge
  float ridge=6.0+3.5*sq((y-1595.)*.05)+1.5*ss(1608.,1624.,y);
  c=mix(c,ink,.48*lineAA(x-ridge,.35,aa)*ss(1588.,1603.,y)*ss(1625.,1616.,y));
  c+=coldFleck*.28*spot(p,vec2(-3.,1595.),vec2(5.,25.));
  c+=sunFleck*.24*spot(p,vec2(2.,1585.),vec2(7.,4.5));
  float wing=length((a-vec2(12.,1579.))*vec2(1.,.81));
  c=mix(c,ink,.58*lineAA(wing-6.0,.42,aa)*ss(10.,17.,x)*ss(1588.,1582.,y));
  float nostril=1574.+.3*(x-10.)-.035*sq(x-10.);
  c=mix(c,ink,.63*lineAA(y-nostril,.95,aa)*ss(4.3,9.,x)*ss(14.4,10.4,x));
  c*=1.-.33*spot(a,vec2(4.,1575.),vec2(15.,7.));

  // Mouth: full, wide, slight cupid's bow
  float width=28.5+.7*expression+1.*smile;
  float b=x/width;
  float lift=s<0. ? .85+expression*1.5 : .45+expression*1.1;
  lift+=2.8*smile-.52*setBrow;
  float seam=1549.2+(1.35+lift)*b*b+.54*ss(.09,.49,b)-1.05*ss(.29,.79,b);
  float part=ss(.75,.03,b)*(.93-.92*expression)*(1.-.45*recognition.y-.13*setBrow);
  float high=seam+(7.5+.2*ss(.0,.27,b))*5.2*ss(1.05,.22,b);
  float low=seam-(7.5+part)*(1.-b*b);
  vec3 red=mix(c,vec3(.28,.08,.09),.3)+lamp*vec3(.17,.05,.04);
  vec3 rose=mix(c,vec3(.57,.25,.23)*mix(vec3(1.),vec3(.64,.66,1.),night),.24)+lamp*vec3(.19,.1,.02);
  c=mix(c,red,ss(high+aa,high-aa,y)*ss(seam-aa,seam+aa,y)*ss(1.03,.96,b));
  c=mix(c,rose,ss(low-aa-.8,low+aa+.4,y)*ss(seam+aa,seam-aa,y)*ss(1.03,.95,b));
  c=mix(c,ink,.88*lineAA(y-seam,.4+.38*b+part,aa)*ss(1.075,.9,b));
  c=mix(c,ink,.43*flick(a,vec2(width-2.,1550.2+lift),vec2(width+2.,1549.+lift),.8,aa));
  c=mix(c,ink,.35*smile*flick(a,vec2(width+.8,1550.6+lift),vec2(width+2.9,1552.5+lift),.65,aa));
  c+=vec3(.4,.28,.26)*lineAA(y-seam+.12,.38*part,aa)*ss(12.,3.,abs(p.x-4.));
  c+=sunFleck*.24*flick(p,vec2(1.,1545.),vec2(10.,1545.2),.65,aa);
  c=mix(c,ink,.4*flick(a,vec2(4.,1540.),vec2(12.,1541.5),.43,aa));
  c+=coldFleck*.2*spot(p,vec2(-3.5,1543.),vec2(10.,2.7));
  return c;
}
`