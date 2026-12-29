/* Flug durch Lous Systeme, zweiter Teil: Sterne, Welt, Synapsen, Galaxie, Wurmloch, Lou. (c) 2026 Lars Oliver Benner */
(() => {
const {KOPF, IRIS} = window.FLUG_WELTEN;
const HIMMEL = `
vec3 himmel(vec3 d,float k){vec3 c=vec3(0);for(int i=0;i<2;i++){vec3 q=d*(38.+34.*float(i)),j=floor(q);float h=h31(j+float(i)*17.);vec3 o=vec3(h31(j+3.),h31(j+5.),h31(j+9.))*.6+.2;float r=length(q-j-o);
  c+=step(.90,h)*mix(vec3(1.,.72,.45),vec3(.6,.8,1.),fract(h*77.))*(.00055/(r*r*r+.0006))*(.25+h31(j+2.))*ss(.45,.2,r);}
 float n=fbm(d*2.1+3.),m=fbm(d*3.7+9.);c+=k*(vec3(.10,.05,.24)*pow(n,2.5)*1.7+vec3(.02,.13,.22)*pow(m,3.)*1.6+vec3(.35,.10,.06)*pow(n*m*1.9,3.5));return c;}
`;

/* Sternenflug und Lichtsprung. x Streckung, y Sprungtunnel, z Weg, w Sichtbarkeit */
const STERNE = KOPF + `
void main(){vec2 u=bild()*rot(uS*.03);vec3 c=vec3(0);float l=length(u),a=atan(u.y,u.x)/(2.*PI)+.5;
 for(int i=0;i<22;i++){float fi=float(i),N=26.+mod(fi*7.,23.),g=a*N+fi*.37,id=mod(floor(g),N),h=h21(vec2(id,fi)),h2=h21(vec2(fi+9.,id)),z=fract(h+uX.z*(.25+.12*h2)+1e-4)*7.+.12,R=.22+2.6*h2*h2+.2*h;
  float w=(floor(g)+.5+(h2-.5)*.5-fi*.37)/N*2.*PI-PI;vec2 d=vec2(cos(w),sin(w));float lang=uX.x*(3.5+4.*h);
  float r0=R/(z+lang),r1=R/max(z-lang*.05,.1);float s=clamp(dot(u,d),r0,r1),e=length(u-d*s),b=.0011+.0022/z*(1.-.4*uX.x);
  float hell=ss(7.,4.5,z)*ss(.12,.5,z);float st=b*b/(e*e+b*b*.4)*ss(.05,.0,e);vec3 f=mix(vec3(1.,.8,.6),vec3(.55,.78,1.),clamp(h*1.4+uX.x*.4,0.,1.));
  c+=f*st*hell*(.35+1.5*uX.x)*mix(1.,.35+.65*(s-r0)/max(r1-r0,.001),step(.01,uX.x))*1.4;}
 if(uX.y>.001){float t=.35/max(l,.015);vec2 d=u/max(l,1e-4);float zz=t*1.6+uX.z*5.;float n=fbm(vec3(d*2.6,zz*.42)),m=fbm(vec3(d*13.,zz*.16+n)),k=fbm(vec3(d*32.,zz*.08));
  vec3 q=mix(vec3(.01,.05,.22),vec3(.12,.48,1.25),pow(clamp(n*1.45-.2,0.,1.),1.5));q+=vec3(.7,.92,1.25)*pow(clamp(m*1.75-.55,0.,1.),2.5)*1.6;q+=vec3(.9,1.,1.2)*pow(clamp(k*1.8-.7,0.,1.),2.)*.9;q*=ss(0.,.45,l)*.85+.15;q+=vec3(.75,.9,1.2)*.03/(l*l+.022)*(.95+.12*uB);
  q=pow(q,vec3(1.35))*.62;c=mix(c,q*(.88+.07*uB),uX.y);}
 O=vec4(max(c*uX.w,0.),1.);}`;

/* Aus dem Nichts: Muster, dann eine Welt, dann ihr Sonnensystem. x = Musikzeit */
const WELT = KOPF + HIMMEL + `
const vec3 P0=vec3(30,0,0),GI=vec3(57,-1.,-9);
vec2 kugel(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(1e5,-1.);h=sqrt(h);return vec2(-b-h,-b+h);}
float ring(vec2 p,vec2 m,float r,float w){return w/(abs(length(p-m)-r)+w*.55);}
void main(){vec2 u=bild();float t=uX.x,flucht=max(0.,t-101.0);
 vec3 d0=normalize(vec3(-.35,.18,1.)),d1=normalize(vec3(1.,.030,.02)),d2=normalize(vec3(1.,.25,.22));float dr=ss(97.8,101.1,t);vec3 dd=normalize(mix(mix(d0,d1,dr),d2,ss(102.4,105.4,t)));
 float D=3.1-.35*ss(95.,100.5,t)+.4*flucht+3.2*(exp(flucht*.40)-1.);D=min(D,40.+D*.72);vec3 ro=P0+dd*D+vec3(0,D*.12*ss(103.,109.,t),0);
 vec3 ta=mix(P0,vec3(0),ss(101.6,107.5,t));mat3 m=blick(ro,ta,.25*sin((t-95.)*.25)-.2*ss(102.,110.,t));vec3 rd=m*normalize(vec3(u,1.55));
 float da=ss(98.4,100.8,t);vec3 c=himmel(rd,.62)*da;float vorn=1e5;
 // Sonne
 vec3 sd=normalize(-ro);float sl=length(ro),ca=dot(rd,sd),win=acos(clamp(ca,-1.,1.)),sr=asin(min(6./sl,1.));vec2 k=kugel(ro,rd,6.);
 float cor=0.;{vec3 q=normalize(cross(rd,sd)+1e-5);float st=fbm(vec3(q*3.5+uT*.05));cor=pow(sr/max(win,sr*.8),1.9)*(.6+.9*st);}vec3 sonne=vec3(1.5,.62,.18)*cor*(.42+.75*ss(100.6,101.3,t)*ss(103.2,102.4,t))+vec3(1.6,1.,.55)*pow(sr/max(win,sr),5.);
 if(k.y>0.&&k.x<1e4){vec3 n=(ro+rd*k.x)/6.;float g=fbm(n*6.+vec3(0,uT*.12,0)),f=fbm(n*17.-uT*.1);float mu=max(dot(n,-rd),0.);sonne=mix(vec3(1.7,.42,.06),vec3(3.2,1.9,.8),pow(clamp(g*.9+f*.55-.18,0.,1.),1.3))*(.55+.75*mu)*1.25;vorn=k.x;}
 // Bahnen und Guertel in der Ebene
 vec3 eb=vec3(0);if(abs(rd.y)>1e-4){float te=-ro.y/rd.y;if(te>0.&&te<vorn){vec3 q=ro+rd*te;float r=length(q.xz),px=te*2./(uR.y*1.55),kipp=max(abs(rd.y),.03);px=px/kipp*.6+.01;
   float rr[7]=float[7](11.,16.5,22.,30.,42.,58.,82.);for(int i=0;i<7;i++){float e=abs(r-rr[i]),w=px*1.1+.03;float an=atan(q.z,q.x);eb+=mix(vec3(1.2,.62,.2),vec3(.25,.65,1.3),float(i)/6.)*exp(-e*e/(w*w))*(.25+.9*pow(fract(an/(2.*PI)+float(i)*.37+uT*.03),3.))*min(1.,.25/w+.35);}
   float g=ss(47.,49.5,r)*ss(54.,51.,r);if(g>0.){float s=n2(q.xz*2.2)*n2(q.xz*7.+4.);eb+=vec3(.55,.42,.3)*g*pow(s*1.9,3.)*.8;}
   eb+=vec3(.9,.45,.15)*exp(-r*.055)*.10;}}
 eb*=ss(101.5,104.5,t);
 vec3 kp=c+eb+sonne*ss(99.6,101.2,t);
 // Planeten
 for(int i=0;i<6;i++){float fi=float(i);float R=i==0?.55:i==1?.95:i==2?.75:i==3?1.8:i==4?1.5:4.2,b=i==0?11.:i==1?16.5:i==2?22.:i==3?82.:i==4?42.:0.,w=fi*2.1+.6+uT*.02;vec3 z=i==5?GI:vec3(cos(w)*b,0,sin(w)*b),o=ro-z;vec2 h=kugel(o,rd,R);
  vec3 L=normalize(-z);if(da>.0&&h.x>0.&&h.x<vorn){vec3 n=(o+rd*h.x)/R;vec3 f=i==5?mix(vec3(.75,.52,.32),vec3(.95,.82,.62),n2(vec2(n.y*9.+.5*fbm(n*3.),1.))):mix(vec3(.5,.3,.2),vec3(.35,.55,.75),fract(fi*.37))*(.5+fbm(n*4.));float li=max(dot(n,L),0.);kp=(f*(li*.95+.015))*da+da*vec3(.5,.6,.9)*pow(1.-max(dot(n,-rd),0.),3.)*li*.6;vorn=h.x;
    if(i==5){vec3 rn=normalize(vec3(.25,1.,.32));vec3 p=n*R;float s=-dot(p,rn)/dot(L,rn);float r=length(p+L*s);if(s>0.&&r>5.4&&r<9.2)kp*=.35;}}
  if(i==5&&da>0.){vec3 rn=normalize(vec3(.25,1.,.32));float s=-dot(o,rn)/dot(rd,rn);if(s>0.&&s<vorn){vec3 p=o+rd*s;float r=length(p);if(r>5.3&&r<9.3){float a=(.35+.65*n2(vec2(r*7.,3.)))*n2(vec2(r*26.,1.))*1.5*ss(5.3,5.6,r)*ss(9.3,9.,r)*(1.-.85*ss(.12,.05,abs(r-7.7)));float sh=dot(p,L)<0.&&length(p-L*dot(p,L))<R?.06:1.;kp=mix(kp,vec3(1.05,.78,.50)*.75*sh,clamp(a,0.,.95));}}}}
 // Die Welt selbst
 {vec3 o=ro-P0;vec2 h=kugel(o,rd,1.);vec3 L=normalize(vec3(-1,.0,.0));float b=length(o-rd*dot(o,rd));float rn=ss(95.9,98.6,t),wa=ss(98.3,100.6,t);
  if(h.x>0.&&h.x<vorn){vec3 n=o+rd*h.x;float w=uT*.05;vec3 q=n;q.xz=rot(w)*q.xz;float la=asin(clamp(q.y,-1.,1.)),lo=atan(q.z,q.x);
   float hh=fbm(q*2.3+1.7)+.5*fbm(q*6.)-.25,land=ss(.50,.53,hh),wk=fbm(vec3(q*3.2)+fbm(q*2.+uT*.03)*1.6);float li=max(dot(n,L),0.),mu=max(dot(n,-rd),0.);
   vec3 f=mix(mix(vec3(.004,.03,.10),vec3(.01,.13,.22),ss(.36,.50,hh)),mix(vec3(.10,.17,.05),vec3(.46,.33,.16),ss(.54,.68,hh)),land);f=mix(f,vec3(.85),ss(.82,.93,abs(q.y)+.12*(hh-.5)));
   vec3 e=f*(li*2.1+.01);e+=vec3(1.4,1.,.7)*pow(max(dot(reflect(rd,n),L),0.),60.)*(1.-land)*1.2;float cl=ss(.52,.74,wk);e=mix(e,vec3(1.)*(li*1.7+.012),cl*.85);
   float nacht=ss(.08,-.15,dot(n,L));float st=pow(n3(q*34.)*n3(q*12.),3.)*22.;e+=vec3(1.7,.75,.22)*st*land*nacht*(1.-cl);
   e+=vec3(.15,.45,1.2)*pow(1.-mu,3.)*(li*1.6+.12+pow(max(dot(rd,L),0.),6.)*2.5);
   // vorher: ein Netz aus Licht, das sich schliesst
   vec2 g=vec2(lo/(2.*PI)*24.,la/PI*12.);vec2 gg=abs(fract(g)-.5);float lin=ss(.44,.495,max(gg.x,gg.y))+.8*ss(.03,.0,abs(gg.x-gg.y));float fr=fract(lo/(2.*PI)+.2)*.55+.45*(q.y*.5+.5);float da2=ss(fr-.06,fr,rn*1.1);
   vec3 netz=vec3(1.6,.8,.25)*lin*da2*(.55+.6*uB)+vec3(1.6,.9,.4)*ss(.014,.0,abs(fr-rn*1.1))*step(.02,rn)*(1.-step(.995,rn));netz+=vec3(.3,.13,.04)*pow(1.-mu,2.)*rn;
   float wf=ss(-.15,.15,wa*2.4-1.2-n.x*.9+.3*(hh-.5))*ss(0.,.05,wa);kp=mix(netz,e,wf)+netz*(1.-wa)*.25;vorn=h.x;}
  else if(dot(o,rd)<0.){float a=exp(-(b-1.)*15.);vec3 n=normalize(o-rd*dot(o,rd));kp+=vec3(.2,.55,1.4)*a*da*(max(dot(n,L)+.25,0.)*.9+pow(max(dot(rd,L),0.),10.)*2.2)*step(-dot(o,rd),vorn);kp+=vec3(1.3,.6,.2)*exp(-(b-1.)*5.)*.22*rn*(1.-da);}}
 // Das allererste Muster: Kreise, die aus einem Punkt wachsen
 {float g=ss(95.15,97.6,t),aus=ss(99.,96.9,t);vec2 q=u*rot((t-95.)*.35);float s=0.,sk=.62*mix(.2,1.,g);for(int r=0;r<2;r++)for(int i=0;i<6;i++){float w=float(i)*PI/3.+float(r)*PI/6.;vec2 mm=vec2(cos(w),sin(w))*sk*(r==0?1.:1.732);vec2 v=q-mm;float an=fract(atan(v.y,v.x)/(2.*PI)-w/(2.*PI)+.5);s+=ring(q,mm,sk,.0021)*ss(an-.03,an,g*1.4-float(r)*.32);}
  s+=ring(q,vec2(0),sk,.0021)+ring(q,vec2(0),sk*2.,.002)*ss(.6,1.,g)+ring(q,vec2(0),sk*2.732,.002)*ss(.8,1.,g);kp+=vec3(1.5,.74,.24)*min(s,3.)*.75*aus*ss(95.1,95.6,t)*(.7+.6*uB);kp+=vec3(1.6,1.,.6)*.0022/(dot(u,u)+.0012)*aus*ss(95.1,95.4,t);}
 kp+=min(sonne,2.)*.05*ss(100.5,102.,t);O=vec4(max(kp,0.),1.);}`;

/* Synapsen: ein Netz aus Zellen, dazwischen feuern die Spalten. x Weg, y Rueckzug */
const SYNAPSE = KOPF + `
#define G 5.
vec3 kern(vec3 c){return (c+.5+(vec3(h31(c+1.),h31(c+27.),h31(c+53.))-.5)*.62)*G;}
vec3 lich;float strom;
float ast(vec3 p,vec3 a,vec3 b,float id,float dick,inout vec4 r){vec3 ab=b-a,pa=p-a;float L=length(ab),h=clamp(dot(pa,ab)/(L*L),0.,1.);vec3 q=pa-ab*h;q+=(vec3(sin(h*17.+id*40.),cos(h*13.+id*23.),sin(h*11.+id*9.))*.12)*sin(h*PI);
 float x=(h-.5)*L;float R=dick*(.055+.17*exp(-h*L*1.5)+.17*exp(-(1.-h)*L*1.5)+.135*exp(-pow((abs(x)-.21)*4.2,2.)));float d=length(q)-R;float sp=abs(x)-.055;if(abs(x)<.4)d=max(d,-sp*.8);
 float w=fract(h*.5+id*7.-uK*.25);float pu=exp(-pow((w-.5)*13.,2.));if(d<r.x)r=vec4(d,pu,exp(-x*x*30.),id);
 float zuend=exp(-pow((fract(.25+id*7.-uK*.25)-.5)*9.,2.));lich+=vec3(1.5,.62,.16)*zuend*.010/(dot(q,q)+x*x*.7+.02)+vec3(1.4,.55,.14)*pu*.0016/(dot(q,q)+.012);return d;}
vec4 karte(vec3 p){vec4 r=vec4(1e3,0,0,0);p+=.16*sin(p.yzx*1.7)+.05*sin(p.zxy*5.3);vec3 c=floor(p/G),k=kern(c);float s=length(p-k)-.52-.10*sin(p.x*5.+p.y*4.)*sin(p.z*5.);
 for(int i=0;i<3;i++){vec3 e=vec3(i==0,i==1,i==2);float dick=i==2?1.25:.8;ast(p,k,kern(c+e),h31(c+float(i)*11.),dick,r);ast(p,kern(c-e),k,h31(c-e+float(i)*11.),dick,r);}
 float h=max(.35-abs(r.x-s),0.)/.35;float d=min(r.x,s)-h*h*.35*.25;if(s<r.x)r=vec4(d,.0,0.,-1.);r.x=d;return r;}
vec3 weg(float z){float i=floor(z),f=z-i;vec3 a=kern(vec3(0,0,i-1.)),b=kern(vec3(0,0,i)),c=kern(vec3(0,0,i+1.)),d=kern(vec3(0,0,i+2.));return .5*((2.*b)+(-a+c)*f+(2.*a-5.*b+4.*c-d)*f*f+(-a+3.*b-3.*c+d)*f*f*f);}
void main(){vec2 u=bild();float fahrt=ss(113.6,115.2,uT)*max(0.,uT-113.6),z=.42*fahrt+.045*fahrt*fahrt;z=min(z,2.6+z*.5);float y=uX.y;
 vec3 o0=kern(vec3(0));float a=2.4+uS*.95,ab=mix(3.4,1.75,ss(111.5,113.2,uT));vec3 r1=o0+vec3(cos(a)*ab,.55*sin(uS*.8)+.35,sin(a)*ab);
 float dw=.85+.35*sin(uS*.9);vec3 r2=weg(z)+vec3(cos(dw),sin(dw),0)*1.35,t2=weg(z+.75);float k=ss(113.7,115.4,uT);vec3 ro=mix(r1,r2,k),ta=mix(o0,t2,k);
 ro+=vec3(1.2,2.4,-9.)*y*y*1.7;ta=mix(ta,weg(z),y);mat3 m=blick(ro,ta,.3*sin(uS*.6)*k);vec3 rd=m*normalize(vec3(u,mix(1.25,1.45,y)));
 vec3 tief=mix(vec3(.012,.012,.05),vec3(.05,.012,.07),.5+.5*rd.y);float t=.05;bool tr=false;vec4 h;lich=vec3(0);vec3 gl=vec3(0);float far=mix(22.,34.,y);
 for(int i=0;i<84;i++){lich=vec3(0);h=karte(ro+rd*t);float s=max(h.x*.62,.012);gl+=lich*min(s,.5)*exp(-t*.085)*1.5;if(h.x<.0016*t+.001){tr=true;break;}t+=s;if(t>far)break;}
 vec3 c=tief;if(tr){vec3 p=ro+rd*t;vec2 e=vec2(.004+.001*t,0);vec3 n=normalize(vec3(karte(p+e.xyy).x-karte(p-e.xyy).x,karte(p+e.yxy).x-karte(p-e.yxy).x,karte(p+e.yyx).x-karte(p-e.yyx).x));
  float f=pow(1.-max(dot(n,-rd),0.),2.2),nz=fbm(p*7.);vec3 L=normalize(vec3(.4,.8,-.3));vec3 al=h.w<0.?vec3(.20,.08,.26):mix(vec3(.05,.10,.30),vec3(.20,.06,.30),h.w);
  c=al*(.35+.8*max(dot(n,L),0.))*(.55+nz)+f*mix(vec3(.10,.42,1.25),vec3(.75,.22,1.1),nz)*.95;c+=vec3(.5,.7,1.)*pow(max(dot(n,normalize(L-rd)),0.),50.)*.55;
  if(h.w<0.)c+=vec3(1.5,.55,.14)*pow(max(dot(n,-rd),0.),2.5)*(.28+1.0*uB)*(.4+nz);c+=vec3(1.9,.8,.2)*h.y*(.55+.5*uB)+vec3(1.2,.55,.2)*h.z*.35;c=mix(c,tief,1.-exp(-t*t*mix(.008,.0028,y)));}
 c+=gl*(.75+.75*uB);
 // Der Impuls, dem wir folgen
 for(int i=0;i<9;i++){float fi=float(i);vec3 q=weg(z+.62+.05*sin(uS*1.3)-.045*fi)+.10*vec3(sin(uT*9.+fi*2.),cos(uT*7.+fi*1.7),sin(uT*8.+fi))*step(.5,fi);float tt=dot(q-ro,rd);if(tt>.1){float e=length(ro+rd*tt-q);float st=(i==0?.0060:.0016/(1.+.25*fi))*(1.+1.1*uB);c+=mix(vec3(1.9,1.25,.65),vec3(.6,.6,1.8),fi/9.)*st/(e*e+.0009*(1.+tt*tt*.1))*exp(-e*3.)*k*(1.-.6*y)*(tr&&t<tt-.5?.30:1.);}}
 for(int i=0;i<3;i++){float fi=float(i);vec2 g=(u+vec2(sin(uT*.2+fi),-uT*.05*(fi+1.)))*(3.+2.5*fi),j=floor(g);vec2 o=h22(j+fi*9.);c+=vec3(.5,.35,1.)*ss(.09,.0,length(fract(g)-.2-.6*o))*step(.6,o.x)*.12*(.5+.5*sin(uT*2.+o.y*30.));}
 O=vec4(max(c,0.),1.);}`;

/* Galaxie: durch die Scheibe gerechnet, mit Staub und Sternen. x Sekunden seit Beginn */
const GALAXIE = KOPF + HIMMEL + `
float sterne(vec2 p,float k,float px){vec2 q=p*k,j=floor(q);vec2 o=h22(j)*.7+.15;float r=length(q-j-o);float w=max(.05,px*k*.9);return step(.55,h21(j+7.))*ss(w,0.,r)*pow(h21(j+3.),5.)*min(1.,.0036/(w*w));}
void main(){vec2 u=bild();float s=uX.x,a=.6+s*.42,D=1.02+s*.17+pow(max(0.,s-3.2),2.6)*.42,el=mix(.30,1.0,ss(0.,5.5,s));vec3 ro=vec3(cos(a)*cos(el),sin(el),sin(a)*cos(el))*D,ta=vec3(cos(a+1.4),0,sin(a+1.4))*.30*(1.-ss(1.,4.5,s));
 mat3 m=blick(ro,ta,.35*(1.-ss(2.,5.,s)));vec3 rd=m*normalize(vec3(u,1.4));vec3 c=himmel(rd,.35)*.8;float H=.13;float t0=0.,t1=9.;if(abs(rd.y)>1e-4){float x=(-H-ro.y)/rd.y,y=(H-ro.y)/rd.y;t0=max(0.,min(x,y));t1=max(x,y);}
 if(t1>t0){t1=min(t1,t0+3.2);float st=(t1-t0)/40.,t=t0+st*h21(gl_FragCoord.xy+fract(uT)*50.);vec3 su=vec3(0);float tr=1.;
  for(int i=0;i<40;i++){vec3 p=ro+rd*t;float r=length(p.xz);if(r<2.1){float an=atan(p.z,p.x),lg=log(r+.05),ph=an*2.-lg*4.6+uT*.12;float arm=pow(.5+.5*cos(ph),2.2),arm2=pow(.5+.5*cos(ph+1.05),5.);vec2 w=rot(lg*2.3-uT*.06)*p.xz;float n=fb2(w*4.5),n1=fb2(w*13.+3.);
    float hoch=exp(-abs(p.y)*mix(16.,34.,ss(0.,.6,r))),ab=exp(-r*1.75)*ss(2.05,1.4,r);float kern=exp(-dot(p*vec3(1,1.6,1),p*vec3(1,1.6,1))*34.);
    float de=ab*hoch*(.10+1.5*arm*n*n1*3.2);vec3 f=mix(vec3(1.5,.85,.42),vec3(.32,.58,1.5),ss(.12,.75,r));f=mix(f,vec3(1.6,.28,.6),ss(.62,.74,n1)*arm*ss(.2,.5,r));su+=tr*(f*de*17.+vec3(1.7,1.05,.55)*kern*7.*(.85+.35*uB))*st;
    float stb=arm2*ss(.38,.65,n)*hoch*ss(.08,.25,r)*ss(1.6,.9,r);tr*=exp(-stb*9.*st-de*.8*st);}t+=st;}
  c=c*tr+su;float te=-ro.y/rd.y;if(te>0.){vec3 p=ro+rd*te;float r=length(p.xz);if(r<2.1){float px=te/uR.y*2.;vec2 q=rot(log(r+.05)*2.3-uT*.06)*p.xz;float ar=pow(.5+.5*cos(atan(p.z,p.x)*2.-log(r+.05)*4.6+uT*.12),1.5);float v=sterne(q,30.,px)+sterne(q+5.,62.,px)+sterne(q+9.,110.,px);c+=mix(vec3(1.4,1.,.7),vec3(.7,.9,1.5),ss(.1,.7,r))*v*(.35+2.4*ar)*exp(-r*.9)*3.2;}}}
 O=vec4(max(c,0.),1.);}`;

/* Wurmloch rueckwaerts. x Weg, y: aus dem Schlund wird Lous Pupille */
const WURM = KOPF + IRIS + `
void main(){vec2 u=bild();float y=uX.y;vec3 c=vec3(0);vec2 v=u*rot(uS*.22+.05*uX.x);float pu=mix(3.2,.40,y*y*(3.-2.*y));vec2 q=v/mix(1.,pu,ss(.0,.5,y));if(y<.001)q=v;
 vec2 bi=vec2(.55*sin(uX.x*.11+1.),.42*cos(uX.x*.09))*(1.-y);vec2 w=q;float t=1.;for(int k=0;k<5;k++){t=1./max(length(w),.03);w=q-bi*min(t,9.)*.075*(1.+.03*t);}
 float l=length(w);t=.8/max(l,.02);vec2 d=w/max(l,1e-4);float z=t*1.1+uX.x;
 vec3 pp=vec3(d*1.5,z*.42);float n=fbm(pp+vec3(0,0,uT*.2)),n2_=fbm(vec3(d*3.4,z*.9)+n*2.2),n3_=fbm(vec3(d*15.,z*.24)+n*1.2);
 float wel=pow(1.-abs(2.*n2_-1.),7.),fa=pow(clamp(n3_*1.9-.62,0.,1.),2.2);
 c=mix(vec3(.004,.02,.10),vec3(.03,.24,.75),pow(clamp(n*1.5-.22,0.,1.),1.4));c+=vec3(.22,.72,1.4)*wel*.75+vec3(.65,.92,1.4)*fa*1.25;c+=vec3(.55,.25,1.2)*pow(clamp(n2_*n*3.-.55,0.,1.),2.)*.5;
 float ri=pow(.5+.5*sin(z*1.7),14.);c+=vec3(.25,.65,1.3)*ri*.45*(.6+n);c*=ss(.0,.35,l)*(1.-.0*l);c*=exp(-max(0.,t-5.)*.06);c+=vec3(.75,.92,1.3)*.022/(l*l+.014)*(.75+.7*uB);
 for(int i=0;i<10;i++){float fi=float(i),h=h11(fi+3.),wi=h*2.*PI*3.,zz=fract(h*7.-uX.x*.05*(1.+h11(fi)))*8.+.3;vec2 e=vec2(cos(wi),sin(wi));float s=clamp(dot(w,e),.7/(zz+1.2),.7/zz),g=length(w-e*s);c+=vec3(.8,.95,1.4)*.00003/(g*g+.00002)*ss(8.,5.,zz)*.8;}
 c=pow(c,vec3(1.4))*.62;c*=.9+.14*uB;
 if(y>.001){float r=length(u);float in_=ss(pu+.02,pu-.05,r);c*=mix(1.,in_*(1.-.96*ss(.35,1.,y)),ss(0.,.12,y));vec3 i=iris(u*rot(.3*(1.-y)),pu*.999<1.?pu:.999);if(pu<1.02)c+=i*1.25*ss(pu-.02,pu+.05,r)*(1.+.4*uB);c+=vec3(.3,.7,1.4)*exp(-abs(r-pu)*9.)*.5*(1.-y)*ss(0.,.1,y);}
 O=vec4(max(c,0.),1.);}`;

/* Lou. Kopf, Hals und Schultern als gerechneter Koerper. x = Musikzeit */
const LOU = KOPF + IRIS + `
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float keg(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a,pa=p-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
const vec3 AU=vec3(.275,.235,.455);const float AR=.142;
float lid,zuck,froh;
vec2 karte(vec3 p){vec3 o=p;float sx=sign(p.x);p.x=sqrt(p.x*p.x+.0004);
 float d=ell(p-vec3(0,.34,-.28),vec3(.56,.52,.70));d=smin(d,ell(p-vec3(.33,.02,-.10),vec3(.31,.36,.44)),.25);
 d=smin(d,ell(p-vec3(0,.33,.28),vec3(.30,.24,.34)),.22);
 float s=keg(p*vec3(1.,1.06,1.),vec3(0,.06,.38),vec3(0,-.13,1.20),.29,.185);s=smin(s,ell(p-vec3(.10,-.20,1.12),vec3(.135,.125,.22)),.12);d=smin(d,s,.16);
 float ki=keg(p,vec3(0,-.30,.10),vec3(0,-.385,1.02),.23,.115);
 float mund=abs(p.y+.285-(.10+.055*froh)*ss(.75,.15,p.z)-.035*ss(.10,.24,p.x)*ss(.9,.5,p.z))-.006;d=smin(d,ki,.05);d=smax(d,-max(mund,max(.18-p.z,p.x-.40)),.035);
 d=smin(d,ell(p-vec3(.235,.415,.42),vec3(.17,.070,.13)),.11);
 d=smax(d,-(length((p-AU-vec3(0,.0,.075))*vec3(.92,1.25,1.))-.105),.08);
 // Lider
 vec3 e=p-AU;e.xy=rot(.17)*e.xy;float sch=length(e)-AR-.016;float off=.036*lid;float ob=e.y-off+.9*e.x*e.x-(.012),un=-e.y-.062*mix(.35,1.,lid)+1.6*e.x*e.x;float li=max(sch,-min(-ob,-un)*1.);li=max(sch,-max(max(ob,un),-1.)*1.);d=smin(d,max(sch,min(0.,1.)-0.+max(-max(ob,un),0.)*1.),.060);
 vec2 r=vec2(d,1.);
 // Nase
 float na=ell(p-vec3(0,.015,1.335),vec3(.132,.100,.110));na=smin(na,ell(p-vec3(.075,-.015,1.345),vec3(.075,.07,.085)),.05);na=smax(na,-(length((p-vec3(.080,-.012,1.435))*vec3(1.,1.3,.8))-.036),.025);na=smax(na,-(abs(p.x)-.006+max(0.,p.y+.01)*2.),.02);r.x=smin(r.x,na+.012,.03);if(na<r.x+.012)r=vec2(min(na,r.x),2.);
 // Ohren
 vec3 q=p-vec3(.35,.68,-.26);float hz=o.x*0.;q.xy=rot(-.20+.14*zuck*step(0.,sx))*q.xy;q.xz=rot(-.35)*q.xz;float h=clamp(q.y/1.22,0.,1.);float br=mix(.215,.010,pow(h,.88))*(1.+.28*sin(h*3.1));float oh=(length(vec2(q.x*1.0,q.z*1.45+.05*h))-br);oh=max(oh,max(-q.y-.25,q.y-1.22))*.72;
 float mu=length(vec2(q.x,(q.z-.115-.02*h)*1.15))-br*.86;float oo=smax(oh,-max(mu,-(q.y-.06)),.03);if(oo<r.x+.1){float nd=smin(r.x,oo,.10);if(oo<r.x)r.y=mu<.022&&q.y>.05?3.:1.;r.x=nd;}
 // Hals, Schultern, Brust
 p.y-=.10;p*=1.27;float k=keg(p,vec3(0,-.10,-.42),vec3(0,-1.75,-.62),.54,.86);k=smin(k,ell(p-vec3(.80,-1.78,-.72),vec3(.85,.50,.55)),.35);k=smin(k,ell(p-vec3(1.95,-2.42,-.72),vec3(.80,.86,.80)),.22);k=smin(k,ell(p-vec3(.80,-2.72,-.22),vec3(.86,.62,.55)),.13);k=smin(k,keg(p,vec3(.30,-.55,-.10),vec3(.13,-1.95,-.02),.13,.11),.16);k=smin(k,ell(p-vec3(2.25,-3.5,-.6),vec3(.55,.9,.6)),.15);k=smin(k,keg(p,vec3(.35,-3.1,-.62),vec3(.25,-6.,-.62),.98,.72),.22);k*=.787;p=o;p.x=sqrt(o.x*o.x+.0004);
 float nd=smin(r.x,k,.18);if(k<r.x)r.y=1.;r.x=nd;
 float au=length(p-AU)-AR;if(au<r.x)r=vec2(au,4.);return r;}
float rost(vec3 p,vec3 n){float x=abs(p.x),w=(fbm(p*vec3(9.,9.,5.))-.5)*.16;float r=0.;
 r=max(r,ss(.105,.065,length((p.xy-vec2(sign(p.x)*.235,.475))*vec2(.85,1.15))+w*.35)*step(.2,p.z));
 float o=.10-.16*ss(.5,1.15,p.z)-.05*ss(.15,.6,x);r=max(r,ss(o+.05,o-.06,p.y+w)*ss(.05,.14,x+w*.6+ss(-.12,-.22,p.y))*ss(.0,.35,p.z+w)*ss(-.62,-.5,p.y+.0));
 r=max(r,ss(-.20,-.34,p.y+w)*ss(-.25,.05,p.z+w)*ss(.34,.22,x+w)*ss(-1.48,-1.25,p.y+w));
 r=max(r,ss(.0,.12,.52-length((vec2(x,p.y)-vec2(.63,-2.04))*vec2(.74,1.45))+w*1.5)*step(-.6,p.z)*step(p.y,-1.3));return clamp(r,0.,1.);}
void main(){vec2 u=bild();float t=uX.x;
 // Rueckfahrt in Stoessen, genau auf den Schlussakkorden
 float D=.215+.26*ss(143.,143.5,t)+.02*(t-143.);D+=.80*(1.-exp(-max(0.,t-143.92)*5.))+1.55*(1.-exp(-max(0.,t-144.82)*4.))+.50*ss(145.2,149.2,t)+.22*(1.-exp(-max(0.,t-149.2)*4.));
 float hin=ss(.3,3.4,D);vec3 ta=mix(AU+vec3(0,.0,.10),vec3(0,.16,.1),hin);ta.y=mix(ta.y,.02,ss(3.,5.,D));vec3 dir=normalize(mix(vec3(.10,.02,1.),vec3(.34-.10*ss(145.,149.,t)-.08*ss(149.2,149.6,t),-.05,1.),hin));vec3 ro=ta+dir*D;
 float hoch=max(1.,uR.y/uR.x*.66);mat3 m=blick(ro,ta,.0);vec3 rd=m*normalize(vec3(u*mix(1.,hoch,hin),1.9));
 float lz=exp(-pow((t-146.35)*8.,2.))+exp(-pow((t-148.1)*9.,2.));lid=mix(.62,.60,ss(149.15,149.35,t))*(1.-.96*min(lz,1.));zuck=exp(-pow((t-147.2)*7.,2.))-.6*exp(-pow((t-147.45)*8.,2.));
 float an=ss(149.17,149.32,t);froh=ss(149.8,150.3,t);vec3 weit=normalize(mix(vec3(.10,.02,1.),vec3(-.55,.10,1.),ss(144.9,146.3,t)*(1.-an)));
 vec3 c=mix(vec3(.004,.007,.026),vec3(.012,.035,.13),exp(-dot(u*vec2(.6,.9)-vec2(0,.05),u*vec2(.6,.9)-vec2(0,.05))*1.3));
 for(int i=0;i<3;i++){float fi=float(i);vec2 g=(u+vec2(0,-uT*.03*(fi+1.)))*(2.5+2.*fi),j=floor(g);vec2 o=h22(j+fi*7.);c+=vec3(1.1,.55,.18)*ss(.05,.0,length(fract(g)-.2-.6*o))*step(.72,o.x)*.22*(.5+.5*sin(uT*1.5+o.y*40.))*hin;}
 float s=max(.03,D-2.9);vec2 h;bool tr=false;float nah=1e3;for(int i=0;i<120;i++){h=karte(ro+rd*s);nah=min(nah,h.x/s);if(h.x<.0004*s+.00015){tr=true;break;}s+=h.x*.72;if(s>D+5.)break;}
 if(tr){vec3 p=ro+rd*s;vec2 e=vec2(.0009+.0006*s,0);vec3 n=normalize(vec3(karte(p+e.xyy).x-karte(p-e.xyy).x,karte(p+e.yxy).x-karte(p-e.yxy).x,karte(p+e.yyx).x-karte(p-e.yyx).x));
  vec3 L1=normalize(vec3(.65,.75,.85)),L2=normalize(vec3(-.95,.35,-.55)),L3=normalize(vec3(.95,.25,-.65));
  float sh=1.,q=.05;for(int i=0;i<20;i++){float d=karte(p+n*.015+L1*q).x;sh=min(sh,9.*d/q);q+=clamp(d,.03,.3);if(sh<.01||q>3.)break;}sh=clamp(sh,0.,1.);float ao=0.,g=1.;for(int i=1;i<5;i++){float d=float(i)*.06;ao+=g*(d-karte(p+n*d).x);g*=.65;}ao=clamp(1.-2.6*ao,.12,1.);
  vec3 al;float gl=.35,ro_=26.,fu=1.;bool auge=h.y>3.5;
  if(auge){float sx=p.x>0.?1.:-1.;vec3 c0=vec3(AU.x*sx,AU.yz),o=(p-c0)/AR;vec3 z=weit;if(an>0.)z=normalize(mix(weit,normalize(ro-c0),an));vec3 X=normalize(cross(vec3(0,1,0),z)),Y=cross(z,X);vec2 q=vec2(dot(o,X),dot(o,Y))/.66;float r=length(q);
   al=mix(iris(q,.40)*.62,vec3(.025,.018,.018),ss(.97,1.03,r));vec3 k=al*(.30+.85*sh*max(dot(n,L1),0.)+.10*an)*mix(.6,1.,ao);k+=iris(q,.40)*.30*(1.+an*.5)*step(r,1.);
   vec3 R=reflect(rd,n);k+=vec3(1.,.97,.9)*ss(.9965,.9985,dot(R,normalize(vec3(.55,.62,.9))))*2.0+vec3(.4,.6,1.)*ss(.97,.99,dot(R,normalize(vec3(-.7,.2,.8))))*.35;c=k;
  }else{
   float ra=rost(p,n);if(h.y>1.5&&h.y<2.5){al=vec3(.010,.010,.012);gl=1.2;ro_=38.;n=normalize(n+.25*(vec3(n3(p*95.),n3(p*95.+7.),n3(p*95.+13.))-.5));}
   else{// Fell: feine Straehnen laengs der Wuchsrichtung
    vec3 str=p.z>.3&&p.y>-.5?vec3(70.,70.,13.):p.y<-.6?vec3(46.,10.,46.):vec3(58.,20.,34.);float f1=n3(p*str),f2=n3(p*str*2.3+5.),fe=f1*.6+f2*.4;n=normalize(n+(vec3(n3(p*str+11.),n3(p*str+23.),n3(p*str+37.))-.5)*.42);
    if(h.y>2.5)ra=.85;al=mix(vec3(.017,.017,.021),vec3(.40,.070,.012),ra)*(.45+1.1*fe);gl=mix(.11,.12,ra);
    vec3 a2=vec3(abs(p.x),p.yz)-AU;float rd2=length(a2*vec3(.8,1.,1.));al*=mix(.30,1.,ss(.140,.185,rd2));gl*=mix(.5,1.,ss(.15,.2,rd2));
    float mu=abs(p.y+.285-(.10+.055*froh)*ss(.75,.15,p.z)-.035*ss(.10,.24,abs(p.x))*ss(.9,.5,p.z));al*=mix(.15,1.,p.z<.17||abs(p.x)>.42?1.:ss(.006,.036,mu));fu=p.z>.17?ss(.0,.03,mu):1.;}
   float d1=max(dot(n,L1),0.)*sh,wr=max(dot(n,L1)*.5+.5,0.);float r2=pow(clamp(1.-dot(n,-rd),0.,1.),2.4);
   c=al*(vec3(1.,.92,.84)*2.1*d1+vec3(.10,.16,.34)*(.6+.4*n.y)*ao+vec3(.10,.07,.06)*wr*ao);
   c+=vec3(.85,.9,1.)*gl*ao*ao*(pow(max(dot(n,normalize(L1-rd)),0.),ro_)*sh*.55+.07*pow(max(dot(n,normalize(L1-rd)),0.),6.)*sh);
   c+=r2*(vec3(.14,.40,1.25)*max(dot(n,L2)+.25,0.)*1.15+vec3(1.25,.55,.18)*max(dot(n,L3)+.15,0.)*.75)*mix(.3,1.,ao)*fu;
   vec3 a3=vec3(abs(p.x),p.yz)-AU;c+=al*vec3(.3,.9,2.4)*exp(-dot(a3,a3)*32.)*(.15+1.1*an);}
  c*=mix(1.,ss(-3.1,-1.7,p.y),.97);}
 vec3 sc=vec3(0);for(int i=0;i<2;i++){vec3 a=vec3(AU.x*(i==0?1.:-1.),AU.yz)+vec3(0,0,AR);vec3 v=(a-ro)*m;if(v.z>0.){vec2 q=v.xy/v.z*1.9/mix(1.,hoch,hin)-u;float r=dot(q,q);sc+=vec3(.12,.45,1.2)*(.0011/(r+.004)+.0006/(abs(q.y)*.9+.012)*exp(-abs(q.x)*7.)*.35)*exp(-max(0.,t-149.25)*.55);}}c+=sc*an*(.25+.9*exp(-max(0.,t-149.25)*2.2));
 O=vec4(max(c,0.),1.);}`;

Object.assign(window.FLUG_WELTEN, {STERNE, WELT, SYNAPSE, GALAXIE, WURM, LOU});
})();
