// Sam: soft rounded face, gentle brows, modest nose, slight smile, warm eyes.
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
  float smile=recognition.y*(s<0.?1.:.55);
  float setBrow=recognition.z;
  vec2 a=vec2(x,y);
  float aa=clamp(.45*max(fwidth(p.x),fwidth(p.y)),.075,5.);
  float light=sat(lamp*1.15+.12*sky+(1.-paint)*.7);
  vec3 ink=vec3(.055,.025,.04);
  vec3 blush=vec3(.085,.005,.004);
  vec3 sunFleck=vec3(1.,.70,.47)*(.48+.53*light)*(1.-.55*night);
  vec3 coldFleck=vec3(.43,.43,.72)*(.43+.39*sky)*(1.-.24*night);
  c*=1.-.22*ss(1640.,1687.,y);
  c+=.38*blush*spot(a,vec2(40.,1582.),vec2(32.,18.));
  c+=.22*smile*blush*spot(a,vec2(32.,1592.),vec2(18.,10.));
  c*=1.-.18*spot(a,vec2(24.,1617.),vec2(26.,18.));
  c*=1.-.2*spot(a,vec2(6.,1532.),vec2(20.,6.));

  // Brows: soft, slightly arched, not heavy
  if(y>1591.&&y<1658.){
    float blink=look.z;
    float q=sat((x-11.1)/38.);
    float arch=4.2*q*(1.-q);
    float tilt=look.w*(s<0.?3.5:6.2)+s*1.6-1.3*blink;
    tilt+=2.3*ease-1.6*setBrow;
    float by=y-1631.5-tilt*(1.-.7*q);
    float eyebrow=1.15-.4*q+1.2*arch+1.2*ss(.32,.74,q)-3.5*ss(.7,1.12,q)-18.*max(0.,(x-51.)/40.);
    eyebrow-=.8*ease*arch;
    float weight=(4.0-1.2*q)*ss(-.018,.081,(x-8.)/40.)*ss(57.,40.,x);
    weight+=.3*ss(33.,13.,x)*ss(8.,16.,x);
    float brow=lineAA(by-eyebrow,weight,aa)*ss(9.-aa,9.+aa,x)*ss(55.+aa,54.,x);
    float loose=flick(vec2(x,by),vec2(31.,9.5),vec2(44.,6.5),.55,aa);
    c=mix(c,ink,max(brow,loose)*(.97-.095*light));
    // Eyelids
    float baseline=1611.5+5.0*q+s*.3;
    float aperture=1.-blink;
    float lid=baseline+arch*(6.5+.7*q+1.8*look.y+s*.22+.8*expression)+.65*sin(q*3.141593)*cos(6.28318*q);
    float lower=baseline-arch*(3.8+2.3*q-.55*look.y-.7*expression);
    lid-=arch*(.52*ease+.37*setBrow);
    lower+=arch*(.9*ease+.68*smile)*(.67+.64*q);
    float shut=baseline-arch*3.8;
    float top=mix(shut,lid,aperture), bottom=mix(shut,lower,aperture);
    float start=ss(11.1-aa,11.1+aa,x), end=ss(49.2+aa,49.2-aa,x);
    float opening=start*end*ss(bottom-aa,bottom+aa,y)*ss(top+aa,top-aa,y)*ss(.0,.19,aperture);
    float fold=top+1.3+arch*(1.7+2.8*blink);
    c=mix(c,ink,.48*lineAA(y-fold,.65,aa)*ss(.05,.24,q)*ss(1.,.65,q));
    c=mix(c,vec3(.55,.28,.24)+sunFleck*.2,.38*lineAA(y-fold+1.5,.9,aa)*ss(.13,.33,q)*ss(.95,.5,q));

    float irisX=s*29.5+look.x*7.2;
    vec2 r=p-vec2(irisX,1614.5+4.8*look.y+s*.22);
    float dist=length(r*vec2(1.,.975));
    float pearly=ss(0.,5.,top-y)*ss(0.,.3,arch);
    vec3 white=mix(vec3(.19,.1,.16),vec3(.54,.47,.51),pearly);
    white+=vec3(.22,.22,.25)*light;
    vec3 iris=mix(vec3(.06,.03,.045),vec3(.26,.13,.07),ss(-1.,-7.,r.y));
    iris+=vec3(.17,.09,.03)*ss(.0,1.,light);
    float amber=.5+.5*sin(atan(r.x,r.y)*33.+dist*.5);
    iris+=vec3(.04,.022,.009)*amber*ss(5.,7.,dist)*ss(0.,-6.,r.y);
    iris=mix(iris,ink,lineAA(dist-9.2,1.1,aa));
    float pupil=5.9+1.2*night;
    iris=mix(iris,ink,ss(pupil+aa,pupil-aa,dist));
    iris+=vec3(.055,.042,.1)*ss(2.,5.,r.y);
    vec3 eyeball=mix(white,iris,ss(9.9+aa,9.9-aa,dist));
    eyeball*=mix(vec3(1.),vec3(.55,.59,.88),night*paint);
    float glint=lineAA(length((r-vec2(3.5,3.2))*vec2(.84,1.31)),1.25,aa);
    glint=max(glint,lineAA(length(r-vec2(6.3,2.2)),.6,aa));
    eyeball+=mix(vec3(1.,.88,.7),vec3(.53,.68,.93),night)*glint*(.72+.38*light+.18*ease);
    c=mix(c,eyeball,opening);
    c=mix(c,ink,.75*lineAA(y-bottom,.26+.4*q,aa)*start*end*aperture);
  }

  // Nose: softer, less prominent
  float ridge=5.5+3.0*sq((y-1595.)*.05)+1.2*ss(1608.,1624.,y);
  c=mix(c,ink,.45*lineAA(x-ridge,.33,aa)*ss(1588.,1603.,y)*ss(1625.,1616.,y));
  c+=coldFleck*.3*spot(p,vec2(-3.,1595.),vec2(5.,25.));
  c+=sunFleck*.27*spot(p,vec2(1.5,1584.),vec2(6.5,4.2));
  float wing=length((a-vec2(11.,1578.5))*vec2(1.,.81));
  c=mix(c,ink,.55*lineAA(wing-5.8,.4,aa)*ss(9.,16.,x)*ss(1588.,1582.,y));
  float nostril=1574.5+.28*(x-10.)-.03*sq(x-10.);
  c=mix(c,ink,.6*lineAA(y-nostril,.9,aa)*ss(4.,8.5,x)*ss(14.,10.,x));
  c*=1.-.35*spot(a,vec2(3.5,1574.),vec2(14.,6.5));

  // Mouth: gentle cupid's bow, slightly upturned
  float width=27.+.8*expression+1.1*smile;
  float b=x/width;
  float lift=s<0. ? .95+expression*1.7 : .55+expression*1.3;
  lift+=3.2*smile-.6*setBrow;
  float seam=1549.8+(1.45+lift)*b*b+.58*ss(.1,.5,b)-1.15*ss(.3,.8,b);
  float part=ss(.78,.04,b)*(.95-.94*expression)*(1.-.48*recognition.y-.15*setBrow);
  float high=seam+(7.8+.22*ss(.0,.28,b))*5.5*ss(1.08,.24,b);
  float low=seam-(8.0+part)*(1.-b*b);
  vec3 red=mix(c,vec3(.32,.1,.11),.34)+lamp*vec3(.2,.06,.05);
  vec3 rose=mix(c,vec3(.62,.28,.26)*mix(vec3(1.),vec3(.68,.7,1.),night),.28)+lamp*vec3(.22,.12,.025);
  c=mix(c,red,ss(high+aa,high-aa,y)*ss(seam-aa,seam+aa,y)*ss(1.05,.97,b));
  c=mix(c,rose,ss(low-aa-.9,low+aa+.45,y)*ss(seam+aa,seam-aa,y)*ss(1.05,.96,b));
  c=mix(c,ink,.92*lineAA(y-seam,.44+.42*b+part,aa)*ss(1.1,.93,b));
  c=mix(c,ink,.45*flick(a,vec2(width-2.,1550.5+lift),vec2(width+2.,1549.5+lift),.85,aa));
  c=mix(c,ink,.4*smile*flick(a,vec2(width+1.,1551.+lift),vec2(width+3.2,1553.2+lift),.7,aa));
  c+=vec3(.45,.32,.3)*lineAA(y-seam+.14,.42*part,aa)*ss(13.,3.5,abs(p.x-4.));
  c+=sunFleck*.28*flick(p,vec2(1.,1545.),vec2(11.,1545.5),.7,aa);
  c=mix(c,ink,.43*flick(a,vec2(4.,1540.),vec2(13.,1542.),.48,aa));
  c+=coldFleck*.23*spot(p,vec2(-3.5,1543.),vec2(10.,2.8));
  return c;
}
`