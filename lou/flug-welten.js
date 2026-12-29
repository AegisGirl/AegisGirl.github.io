/* Flug durch Lous Systeme: die Welten. Alles gerechnet, kein Bild, kein Film. (c) 2026 Lars Oliver Benner */
(() => {
const KOPF = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uR; uniform float uT,uS,uP,uB,uK,uQ; uniform vec4 uX; uniform sampler2D uG; out vec4 O;
#define PI 3.14159265
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(7.1,3.7,1.3);a*=.5;}return s;}
float fb2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
mat3 blick(vec3 ro,vec3 ta,float r){vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(sin(r),cos(r),0.)));return mat3(u,cross(u,w),w);}
vec2 bild(){return (2.*gl_FragCoord.xy-uR)/uR.y;}
float kasten(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float zyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float zeichen(float n,vec2 f){f=clamp(f,.02,.98);return texture(uG,(vec2(mod(n,8.),floor(n/8.))+vec2(f.x,1.-f.y))/8.).r;}
`;

/* Lous Auge: dieselbe Iris im Wurmloch und im Gesicht. p in Irisradien, w = Pupille */
const IRIS = `
vec3 iris(vec2 p,float w){float r=length(p),a=atan(p.y,p.x),q=clamp((r-w)/(1.-w),0.,1.);vec2 d=vec2(cos(a),sin(a));
 float f=fbm(vec3(d*9.,q*1.3)),g=fbm(vec3(d*26.,q*2.2+4.)),k=pow(clamp(g*1.5-.15,0.,1.),1.6);
 vec3 c=mix(vec3(.01,.09,.34),vec3(.06,.42,1.05),k);c=mix(c,vec3(.38,.80,1.25),pow(clamp(f*1.7-.60,0.,1.),2.)*(1.-q*.5));
 float kr=.22+.10*fbm(vec3(d*5.,1.));c=mix(c,vec3(.42,.26,.10)*(.3+k),ss(kr,kr-.13,q)*.40);c*=ss(1.02,.80,r)*.9+.1;c*=mix(.35,1.,ss(0.,.12,q));return c*ss(w-.03,w+.03,r);}
`;

/* Platine: 45-Grad-Bahnen, je drei nebeneinander, dazu Bauteile. Gleicher Bau fuer den Anfang und fuer den Chip am Ende (uX.w=1) */
const PLATINE = KOPF + `
float bahn(vec2 p){vec2 c=floor(p),f=p-c-.5;float h=h21(c+7.),d=9.;
 if(h<.72){if(h<.36)f.x=-f.x;for(int i=-1;i<2;i++){float s=float(i)*.2;d=min(d,min(abs(f.x-f.y+.5-s),abs(f.x-f.y-.5-s))*.7071);}d-=.042;}
 else{if(h<.86)f=f.yx;for(int i=-1;i<2;i++){float s=float(i)*.2;d=min(d,abs(f.y-s)-.042);
   float y=max(.4-abs(f.y),0.);d=min(d,length(vec2(f.x-s,y))-.042);vec2 v=vec2(f.x-s,abs(f.y)-.4);d=min(d,max(length(v)-.082,.036-length(v)));}}
 return d;}
float mitte;                      // 1 = Bauteile rund um den Hauptchip
vec4 zelle(vec2 c){return vec4(h22(c+3.),h22(c*1.7+19.));}
bool frei(vec2 c,vec4 h){return mitte>.5?max(abs(c.x),abs(c.y))<1.5:abs(c.x*3.+1.5)<1.6;}
float art;
vec2 karte(vec3 p){vec2 r=vec2(p.y,0.);
 vec2 c=floor(p.xz/3.);if(mitte>.5)c=round(p.xz/3.);
 vec4 h=zelle(c);vec3 q=p;q.xz-=mitte>.5?c*3.:(c+.5)*3.;
 float g=.55;
 if(!frei(c,h)){
  if(h.x<.3){float s=.55+.35*h.y;vec3 b=vec3(s,.13+.1*h.z,s*mix(.7,1.,h.w));float d=kasten(q-vec3(0,b.y+.05,0),b,.03);if(d<r.x)r=vec2(d,2.);
    vec3 e=q;bool lr=abs(e.x)/b.x>abs(e.z)/b.z;float l=lr?e.z:e.x,a=lr?abs(e.x)-b.x:abs(e.z)-b.z,m=lr?b.z:b.x;
    l-=.12*clamp(round(l/.12),-floor(m/.12-.5),floor(m/.12-.5));d=kasten(vec3(l,e.y-.07,a-.05),vec3(.032,.07-.045*step(.04,a),.1),.012);if(d<r.x)r=vec2(d,3.);}
  else if(h.x<.52){vec3 e=q;e.xz=abs(e.xz)-vec2(.62*step(.5,h.z),.62);float R=.36+.14*h.y,H=.45+.5*h.w;float d=zyl(e-vec3(0,H,0),R-.02,H)-.02;d=max(d,-(abs(length(e.xz)-R*.86)-.012)*step(2.*H-.03,e.y)+0.);if(d<r.x)r=vec2(d,4.);}
  else if(h.x<.82){vec3 e=q;e.xz-=vec2(.62,.45)*clamp(round(e.xz/vec2(.62,.45)),-1.,1.);float d=kasten(e-vec3(0,.075,0),vec3(.17,.075,.09),.015);if(d<r.x)r=vec2(d,5.);}
  else{vec3 e=q;float d=kasten(e-vec3(0,.3,0),vec3(.8,.3,.8),.1);d=min(d,zyl(e-vec3(0,.6,0),.5,.08));if(d<r.x)r=vec2(d,6.);}
 }
 if(mitte>.5){float d=kasten(p-vec3(0,.1,0),vec3(3.6,.1,3.6),.03);if(d<r.x)r=vec2(d,7.);
  d=kasten(p-vec3(0,.36,0),vec3(2.5,.2,2.5),.09);d=max(d,-kasten(p-vec3(0,.5,0),vec3(1.05,.4,1.05),.05));if(d<r.x)r=vec2(d,8.);
  d=kasten(p-vec3(0,.22,0),vec3(.9,.06,.9),.01);if(d<r.x)r=vec2(d,9.);}
 vec2 w=abs(mitte>.5?p.xz/3.-c:p.xz/3.-c-.5);r.x=min(r.x,max(.12,(.5-max(w.x,w.y))*3.+.25));
 return r;}
void main(){vec2 u=bild();mitte=uX.w;vec3 ro,ta;float rl=0.,fl=1.5;
 if(mitte<.5){float z=uX.x,p=uP;
  ro=vec3(.55*sin(z*.16),mix(.17,1.5,ss(.18,.95,p)*ss(.18,.95,p))+.012*uB,z);
  float v=1.5+2.2*p;ta=vec3(.55*sin((z+v)*.16)+.25*sin(z*.09),mix(.1,.45,p),z+v);rl=.22*cos(z*.16);fl=mix(1.15,1.45,p);
 }else{float a=uX.x,D=uX.y;ro=vec3(cos(a)*D*.75,.35+D*.72,sin(a)*D*.75);ta=vec3(cos(a+1.9),0.,sin(a+1.9))*uX.z;rl=.3*sin(a*.7);fl=1.35;}
 mat3 m=blick(ro,ta,rl);vec3 rd=m*normalize(vec3(u,fl));
 float t=.02,far=mitte>.5?70.:26.;vec2 h=vec2(0);bool tr=false;
 for(int i=0;i<110;i++){h=karte(ro+rd*t);if(h.x<.0009*t+.0003){tr=true;break;}t+=h.x*(h.y>.5?.85:.9);if(t>far)break;}
 vec3 nacht=mix(vec3(.004,.010,.018),vec3(.012,.03,.05),pow(max(0.,1.-abs(rd.y)),6.)),c=nacht;
 if(tr){vec3 p=ro+rd*t;vec2 e=vec2(.0012*max(1.,t*.6),0);vec3 n=normalize(vec3(karte(p+e.xyy).x-karte(p-e.xyy).x,karte(p+e.yxy).x-karte(p-e.yxy).x,karte(p+e.yyx).x-karte(p-e.yyx).x));
  vec3 a=vec3(.02),em=vec3(0);float gl=.3,sp=.6;
  float px=t/uR.y*2.2,welle=0.;vec2 q=p.xz;float dicht=mitte>.5?2.:1.6;
  float spur=mitte>.5?length(q)*.55-uK*1.0:q.y*.45-uK*.5+n2(q*.45)*2.2;
  if(h.y<.5||(h.y>6.5&&h.y<7.5)){q*=dicht;px*=dicht;float d=bahn(q),k=ss(px+.004,-px,d),det=ss(.55,.12,px);k=mix(.33,k,det);
   float d1=bahn(q+vec2(.02,0)),d2=bahn(q+vec2(0,.02));vec2 g=vec2(d1-d,d2-d)/.02;float rand=ss(.05,.0,abs(d))*det;n=normalize(n+vec3(g.x,0,g.y)*rand*.75);
   float web=.5+.5*sin(q.x*46.)*sin(q.y*46.);a=mix(mix(vec3(.004,.022,.026),vec3(.006,.03,.034),web*ss(.08,.0,px)),vec3(.55,.24,.075),k);gl=mix(.35,.9,k);sp=mix(.5,1.6,k);
   float w=fract(spur),pu=pow(w,9.)*ss(1.,.985,w);welle=pu;float id=h21(floor(q)+31.);
   em=k*(vec3(1.,.42,.09)*(.05+.10*uB)+vec3(1.5,.62,.16)*pu*(2.6+1.8*uB)*step(.25,id)+vec3(.1,.8,1.3)*pow(fract(spur*1.7+.4),22.)*1.7*step(id,.3));
   em+=vec3(1.,.4,.1)*pu*.16*ss(.35,.0,d);}
  else if(h.y<2.5){a=vec3(.013);gl=.5;vec2 c=floor(p.xz/3.);if(mitte>.5)c=round(p.xz/3.);vec2 f=mitte>.5?p.xz-c*3.:p.xz-(c+.5)*3.;
   if(n.y>.7){float z=floor(f.y/.13+20.);float s=step(.45,h21(vec2(floor(f.x/.055),z+c.x*7.)))*step(abs(f.x),.3+.14*h11(z+c.y))*step(abs(f.y),.2)*step(.3,fract(f.y/.13))*step(.2,fract(f.x/.055));a+=.16*s*ss(.03,.004,t/uR.y);
     float g=length(f-vec2(-.4,.36));a+=.05*ss(.05,.04,g);}}
  else if(h.y<3.5){a=vec3(.62,.6,.58);gl=.95;sp=2.;}
  else if(h.y<4.5){a=n.y>.8?vec3(.5):vec3(.012,.018,.03);gl=.85;sp=1.4;if(n.y<.5){vec2 c=floor(p.xz/3.);a+=vec3(.3,.18,.06)*step(.4,h21(c))*step(p.y,.22);}}
  else if(h.y<5.5){float s=fract((p.x)/.62);a=vec3(.24,.16,.10);if(n.y>.5)a*=.7;gl=.5;}
  else if(h.y<6.5){a=n.y>.8&&p.y>.62?vec3(.45,.22,.09)*(.6+.4*sin(length(fract(p.xz/3.)-.5)*220.)):vec3(.03);gl=.6;}
  else if(h.y<8.5){a=vec3(.36,.35,.35);gl=.8;sp=1.3;vec2 v=p.xz;if(n.y>.8&&p.y>.5){float s=0.;
     vec2 z=(v-vec2(-.95,1.42))/.62;if(z.x>0.&&z.x<3.&&z.y>0.&&z.y<1.)s=zeichen(56.+floor(z.x),vec2(fract(z.x),1.-z.y));
     vec2 o=(v-vec2(-.42,-2.2))/.84;if(o.x>0.&&o.x<1.&&o.y>0.&&o.y<1.)s=max(s,zeichen(41.,vec2(o.x,1.-o.y)));
     a*=1.-.8*s;em+=vec3(1.,.55,.18)*s*(.35+.7*uB);a*=.85+.15*n2(v*vec2(260.,3.));}}
  else{vec2 v=p.xz;float g=max(ss(.03,.0,abs(fract(v.x*5.)-.5)-.44),0.);vec2 b=fract(v*7.),i=floor(v*7.);float l=step(.12,b.x)*step(.12,b.y);a=vec3(.03,.05,.1);
     float r=length(v);em=.7*l*mix(vec3(.05,.35,1.5),vec3(1.7,.65,.12),step(.6,h21(i)))*(.12+.9*pow(fract(h21(i+4.)+uK*.25),6.));em+=vec3(1.4,1.,.7)*exp(-r*r*16.)*uX.z*0.+vec3(.8,.7,1.2)*exp(-r*r*14.)*.55;gl=.9;}
  vec3 L=normalize(mitte>.5?vec3(.5,.8,.3):vec3(-.45,.75,.5)),H=normalize(L-rd);float di=max(dot(n,L),0.),ff=pow(1.-max(dot(n,-rd),0.),4.);
  float sh=1.;{float s=.05;for(int i=0;i<14;i++){float d=karte(p+n*.01+L*s).x;sh=min(sh,7.*d/s);s+=clamp(d,.04,.4);if(sh<.02||s>3.5)break;}sh=clamp(sh,0.,1.);}
  float ao=clamp(karte(p+n*.12).x/.12,0.,1.)*.7+.3;
  vec3 k=vec3(.55,.75,1.)*1.7*di*sh+vec3(.05,.09,.13)*ao+vec3(1.,.55,.2)*.9*exp(-t*.7)*max(dot(n,-rd),0.);
  c=a*k*ao+em;c+=mix(vec3(.6,.8,1.),a*1.8,.55)*sp*pow(max(dot(n,H),0.),mix(12.,90.,gl))*sh*gl*1.4;
  vec3 re=reflect(rd,n);c+=ff*gl*.35*mix(vec3(.02,.08,.12),vec3(.5,.24,.08),ss(.2,-.1,re.y));
  if(h.y>1.5&&mitte<.5)c+=a*vec3(1.6,.65,.18)*exp(-p.y*3.)*(.35+uB*.5);
  c=mix(c,nacht,1.-exp(-pow(t/(mitte>.5?46.:9.5),2.2)));}
 if(mitte<.5){float st=0.;for(int i=0;i<3;i++){vec2 g=(u*rot(.3)+vec2(uX.x*.05*float(i+1),0))*(5.+4.*float(i)),j=floor(g);vec2 o=h22(j+float(i)*31.);st+=ss(.05,.0,length(fract(g)-.15-.7*o))*step(.82,o.x)*(.4+.6*sin(uT+o.y*30.));}c+=vec3(1.,.6,.25)*max(st,0.)*.12;}
 O=vec4(max(c,0.),1.);}`;

/* Grafikkarte: ueber die Karte, zwischen den Fluegeln hindurch, an den Kuehlrippen entlang auf den Kern */
const KARTE = KOPF + `
vec3 gro;float dreh;
vec2 karte(vec3 p){vec2 r=vec2(1e3,0.);vec3 o=p;float k=clamp(round(p.x/4.7),-1.,1.);p.x-=k*4.7;float R=length(p.xy);
 float d=max(kasten(vec3(o.xy,p.z),vec3(7.6,2.75,.32),.12),2.02-R);d=max(d,-(kasten(vec3(abs(p.x)-2.35,abs(o.y)-2.5,p.z-.32),vec3(.9,.7,.07),.02)));r=vec2(d*.9,1.);
 d=length(vec2(R-2.06,p.z-.3))-.045;if(d<r.x)r=vec2(d,2.);
 if(p.z<.9){vec3 q=p;q.xy=rot(dreh*(k==0.?1.:-1.)+k)*q.xy;d=max(length(q.xy)-.56,abs(q.z)-.2)-.03;if(d<r.x)r=vec2(d,3.);
  float a=atan(q.y,q.x),s=2.*PI/11.;a+=(R-.5)*.35;a-=s*round(a/s);float z=q.z+.02-a*R*.62;d=max(max(abs(z)-.018,R-1.94),max(.5-R,abs(a)*R-.40*R*.62))*.55;
  d=max(d,.42-length(o-gro));if(d<r.x)r=vec2(d,4.);}
 if(o.z<-.5){vec3 q=o;float loch=length(q.xy-vec2(1.25,0.));q.x=mod(q.x,.2)-.1;d=max(max(abs(q.x)-.018,o.z+.62),-(o.z+3.6));d=max(d,max(abs(o.y)-2.6,abs(o.x)-7.4));d=max(d,.75-loch);d*=.8;if(d<r.x)r=vec2(d,5.);
  vec3 h=o-vec3(0,0,-2.);h.y=abs(h.y)-1.35;h.z-=.55*round(h.z/.55*1.)*0.;d=length(h.yz)-.16;d=max(d,.72-loch);if(d<r.x)r=vec2(d,6.);
  d=o.z+4.6;if(d<r.x)r=vec2(d,7.);d=kasten(o-vec3(1.25,0,-4.5),vec3(.62,.62,.12),.01);if(d<r.x)r=vec2(d,8.);}
 return r;}
void main(){vec2 u=bild();dreh=uX.x;float p=uP,a=ss(0.,.56,p),b=ss(.5,.74,p),c1=ss(.66,1.,p);
 vec3 ro=mix(mix(vec3(-7.5,-5.6,3.1),vec3(-1.2,-3.4,3.6),a),vec3(1.25,-.02,2.2),b);ro.z=mix(ro.z,-4.27,c1*c1*(3.-2.*c1));
 vec3 ta=mix(mix(vec3(-3.,0.,.2),vec3(.4,-.2,0.),a),vec3(1.25,0.,-5.),ss(.42,.7,p));
 gro=ro;vec3 w=normalize(ta-ro),up=normalize(mix(vec3(0,.25,1.),vec3(sin(p*5.),cos(p*5.),.001),ss(.5,.72,p))),U=normalize(cross(w,up));mat3 m=mat3(U,cross(U,w),w);vec3 rd=m*normalize(vec3(u,mix(1.5,1.05,c1)));
 float t=.02;vec2 h;bool tr=false;vec3 gl=vec3(0);for(int i=0;i<120;i++){vec3 q=ro+rd*t;h=karte(q);if(h.x<.0008*t+.0004){tr=true;break;}
  float k=clamp(round(q.x/4.7),-1.,1.);gl+=vec3(.12,.5,1.)*.0016/(.01+pow(length(vec2(length(q.xy-vec2(k*4.7,0))-2.06,q.z-.3)),2.)*3.);t+=min(h.x,.6)*.88;if(t>26.)break;}
 vec3 c=vec3(.004,.008,.016)*(1.+u.y);
 if(tr){vec3 q=ro+rd*t;vec2 e=vec2(.0015,0);vec3 n=normalize(vec3(karte(q+e.xyy).x-karte(q-e.xyy).x,karte(q+e.yxy).x-karte(q-e.yxy).x,karte(q+e.yyx).x-karte(q-e.yyx).x));
  vec3 al=vec3(.02),em=vec3(0);float g=.6,k=clamp(round(q.x/4.7),-1.,1.);vec2 l=q.xy-vec2(k*4.7,0);
  if(h.y<1.5){al=vec3(.022,.024,.03);al*=.8+.4*n2(q.xy*vec2(3.,160.));g=.8;float s=abs(abs(q.y)-2.45);em=vec3(1.,.5,.14)*ss(.03,.01,s)*step(.2,q.z)*(.4+1.2*pow(fract(q.x*.12-uK*.25),5.));}
  else if(h.y<2.5){float a=atan(l.y,l.x);em=mix(vec3(.1,.55,1.5),vec3(1.5,.7,.2),.5+.5*sin(a+uK*.8))*(1.1+1.6*uB);}
  else if(h.y<3.5){al=vec3(.03);g=.9;if(n.z>.8){vec2 f=l*1.15+.5;if(max(abs(l.x),abs(l.y))<.43){float s=zeichen(45.,f);em=vec3(1.4,.7,.2)*s*(.5+uB);}}}
  else if(h.y<4.5){al=vec3(.035,.038,.045);g=.7;}
  else if(h.y<5.5){al=vec3(.42,.43,.46);g=.9;em=vec3(.05,.18,.4)*exp((q.z+4.6)*-.8)*.6;}
  else if(h.y<6.5){al=vec3(.85,.36,.16);g=1.;}
  else if(h.y<7.5){al=vec3(.01,.03,.03);vec2 v=fract(q.xy*3.)-.5;em=vec3(.9,.4,.1)*ss(.08,.05,length(v))*.4;}
  else{vec2 v=(q.xy-vec2(1.25,0))/.62;vec2 i=floor(v*9.),f=fract(v*9.);float l=step(.1,f.x)*step(.1,f.y);vec2 i2=floor(v*54.);float r=h21(i),r2=h21(i2);
    em=.55*l*(mix(vec3(.03,.3,1.1),vec3(1.2,.5,.1),step(.72,r))*(.10+.25*r2+.9*pow(fract(r+uK*.5),5.))+vec3(.12,.05,.25)*(.5+.5*sin(v.x*7.+v.y*5.+rd.x*9.)));al=vec3(.05);}
  vec3 L=normalize(vec3(-.4,-.5,.9)),H=normalize(L-rd);float ff=pow(1.-max(dot(n,-rd),0.),4.),ao=clamp(karte(q+n*.15).x/.15,.0,1.)*.75+.25;
  c=al*(vec3(.75,.88,1.)*1.6*max(dot(n,L),0.)+.09)*ao+em;c+=mix(vec3(.7,.85,1.),al*2.,.5)*pow(max(dot(n,H),0.),mix(14.,80.,g))*g*1.3*ao;
  float ab=length(l)-2.06;c+=al*vec3(.3,1.1,2.4)*exp(-abs(ab)*1.6)*max(.15,dot(n,normalize(vec3(-l*sign(ab),.4))))*1.3;
  c+=ff*.2*vec3(.2,.5,.9)*ao;c=mix(c,vec3(.004,.01,.02),1.-exp(-t*t*.004));}
 O=vec4(max(c+gl*(.5+.7*uB),0.),1.);}`;

/* Im Prozessor: eine Stadt aus Rechenwerken, zwischen den Bloecken rasen die Daten */
const PROZESSOR = KOPF + `
float weg(float z){return 5.*sin(z*.045)+2.5*sin(z*.021+1.);}
float hoehe(vec2 c){float x=abs(c.x+.5-weg(c.y+.5));float h=h21(c),g=h21(floor(c/4.)+9.);h=.12+pow(h,3.)*3.4*(.4+g)+step(.93,h)*3.;return mix(.05,h,ss(1.1,3.6,x));}
void main(){vec2 u=bild();float z=uX.x,p=uP;float v=2.5+p*2.;
 vec3 ro=vec3(weg(z),mix(3.4,.75,ss(0.,.3,p))+.25*sin(z*.07),z),ta=vec3(weg(z+v),mix(.2,.7,ss(0.,.35,p))+.25*sin((z+v)*.07),z+v);
 float ro1=(weg(z+3.)-2.*weg(z)+weg(z-3.))*-.5;mat3 m=blick(ro,ta,ro1);vec3 rd=m*normalize(vec3(u,mix(1.3,1.0,p)));
 vec3 himmel=mix(vec3(.012,.04,.10),vec3(.0,.004,.012),ss(-.05,.5,rd.y));vec3 c=himmel;
 vec2 cel=floor(ro.xz),st=sign(rd.xz),inv=1./max(abs(rd.xz),1e-4),tm=(st*(cel-ro.xz)+max(st,0.))*inv;float t=0.;bool tr=false;vec3 n=vec3(0,1,0);float H=0.;vec2 tref=vec2(0);vec3 glut=vec3(0);
 for(int i=0;i<90;i++){float te=min(tm.x,tm.y);H=hoehe(cel);vec3 bo=vec3(cel.x+.5,H*.5,cel.y+.5),b=vec3(.43,H*.5,.43),o=ro-bo,i3=1./(abs(rd)+1e-5)*(step(0.,rd)*2.-1.),t0=-o*i3-abs(i3)*b,t1=-o*i3+abs(i3)*b;float a=max(max(t0.x,t0.y),t0.z),e=min(min(t1.x,t1.y),t1.z);
  if(a<e&&a>0.){t=a;tr=true;n=-(step(0.,rd)*2.-1.)*step(t0.yzx,t0.xyz)*step(t0.zxy,t0.xyz);tref=cel;break;}
  float ab=abs(cel.x+.5-weg(cel.y+.5));
  if(rd.y<0.&&-ro.y/rd.y<te&&-ro.y/rd.y>0.){t=-ro.y/rd.y;tr=true;n=vec3(0,1,0);H=0.;tref=cel;break;}
  if(te>75.)break;if(tm.x<tm.y){tm.x+=inv.x;cel.x+=st.x;}else{tm.y+=inv.y;cel.y+=st.y;}}
 if(tr){vec3 q=ro+rd*t;vec2 f=fract(q.xz)-.5;float r=h21(tref+5.),px=t/uR.y*2.5;vec3 al=vec3(.012,.018,.03),em=vec3(0);
  vec3 fa=r<.68?vec3(.06,.45,1.2):r<.9?vec3(1.3,.55,.13):vec3(.7,.25,1.2);
  if(H>0.){float k;if(n.y>.5){k=max(abs(f.x),abs(f.y));em=fa*ss(.395-px,.405,k)*1.5;vec2 g=floor(f*14.);em+=fa*step(.72,h21(g+tref*3.))*step(k,.36)*(.10+.8*pow(fract(h21(tref)+uK*.5),7.))*ss(.12,.02,px);}
   else{float s=abs(n.x)>.5?f.y:f.x;float oben=ss(px+.03,.0,H-q.y);em=fa*oben*1.3;vec2 g=vec2(floor((s+.5)*11.),floor(q.y*13.));float w=step(.62,h21(g+tref*7.));float zug=pow(fract(q.y*.7-uK*.5+r*7.),8.);
     em+=fa*w*(.07+1.1*zug)*ss(.12,.02,px)*step(.12,fract((s+.5)*11.))*step(.2,fract(q.y*13.));em+=fa*ss(.43-px-.012,.43,abs(s))*.45;}}
  else{float x=q.x-weg(q.z),sp=abs(fract(x*2.5)-.5)/2.5;float id=floor(x*2.5),lauf=fract(q.z*.055+h11(id+40.)-uK*(.24+.16*h11(id+9.)));em=mix(vec3(.08,.6,1.6),vec3(1.7,.7,.16),step(.55,h11(id+3.)))*ss(.026+px*.5,.004,sp)*(.10+5.*pow(lauf,26.))*ss(4.2,1.,abs(x));
     float gr=min(abs(f.x),abs(f.y));em+=vec3(.03,.16,.36)*ss(.47,.5,max(abs(f.x),abs(f.y)))*.7;al=vec3(.01,.015,.025);
     vec3 rr=reflect(rd,n);em+=vec3(.02,.07,.16)*pow(1.-max(-rd.y,0.),4.);}
  float di=max(dot(n,normalize(vec3(.3,.8,-.5))),0.);c=al*(di*2.+.3)+em*(.75+.5*uB);c=mix(c,himmel,1.-exp(-t*t*.0011));}
 // Pakete, die an der Kamera vorbeischiessen
 for(int i=0;i<16;i++){float fi=float(i),r=h11(fi+.5),r2=h11(fi+60.);float zz=ro.z+fract(r*9.+(r2>.4?-1.:1.)*uK*(.12+.12*r2))*46.;vec3 a=vec3(weg(zz)+(r-.5)*3.2,.35+r2*2.1,zz),d=normalize(vec3(weg(zz+1.)-weg(zz),0,1.)),b=a+d*(1.2+2.*p);
  vec3 ba=b-a,oa=ro-a;float baba=dot(ba,ba),bard=dot(ba,rd),baoa=dot(ba,oa),rdoa=dot(rd,oa),nn=baba-bard*bard;float s=clamp((baoa-bard*rdoa)/max(nn,1e-3),0.,1.);vec3 pp=a+ba*s;float tt=dot(pp-ro,rd);if(tt>.3&&(!tr||tt<t)){float ds=length(ro+rd*tt-pp);c+=mix(vec3(1.8,.75,.2),vec3(.25,.85,1.8),step(.5,r2))*(.00055/(ds*ds+.0004))*s*exp(-tt*.04)*.55;}}
 O=vec4(max(c,0.),1.);}`;

/* Datenstrom: erst Bits, dann Zahlen, dann Hieroglyphen aus Gold, am Ende bleibt Staub */
const STROM = KOPF + `
void main(){vec2 u=bild();float p=uP,z=uX.x;u*=rot(.25*sin(uS*.23)+p*.8);vec2 bieg=vec2(.32*sin(uS*.31),.24*cos(uS*.27))*(1.-.6*p);
 float myst=ss(.22,.72,p),auf=ss(.74,1.,p);vec3 c=vec3(0);vec3 kalt=vec3(.12,.75,1.2),gold=vec3(1.5,.72,.2);
 for(int i=0;i<5;i++){float fi=float(i),R=.75+fi*.55+auf*auf*(4.+fi*3.);vec2 w=u;float tt=R/max(length(w),.02);for(int k=0;k<3;k++){w=u-bieg*min(tt,14.)*.045;tt=R/max(length(w),.012);}
  float a=atan(w.y,w.x)/(2.*PI)+.5+fi*.13+(mod(fi,2.)-.5)*uS*.012,N=16.+fi*10.,gz=tt*1.35+z*(1.-.12*fi);vec2 g=vec2(a*N,gz*N/(2.*PI*R)*mix(1.,.8,auf)),ic=floor(g),f=fract(g);
  float sp=mod(ic.x,N),r=h21(vec2(sp,fi*17.)),kopf=fract(ic.y*.021*(1.+r)+r*9.-uK*(.10+.12*r)*(r>.5?1.:-1.));float hell=pow(kopf,5.)*1.6+.10;float wer=h21(vec2(sp+fi*50.,ic.y)+floor(uK*.5*(step(.8,r)))*.37);
  float glyph=wer<ss(.22,.72,p)*1.15-.1?32.+floor(h21(ic+fi)*16.):p>.12+.3*h21(ic+7.)?floor(h21(ic+3.)*16.)+8.:floor(h21(ic+1.)*2.);
  float s=zeichen(glyph,f*1.16-.08);float nah=ss(.0,.10,length(w))*ss(26.,3.,tt);s*=nah*(1.-auf*step(h21(ic+99.),auf*1.4));float heil=step(31.5,glyph);
  c+=s*hell*mix(kalt,gold,max(heil,myst*.55))*(1.05-.13*fi)*(1.+.7*uB*heil);
  float faden=ss(.06,.0,abs(f.x-.5))*pow(fract(gz*.05+r*5.-uK*.25),22.)*step(.7,r)*nah;c+=faden*mix(kalt,gold,myst)*1.6*(1.-auf);}
 float l=length(u-bieg*.4);c+=mix(vec3(.10,.42,.8),vec3(1.1,.5,.16),myst)*(.035/(l*l+.03))*(1.-auf)*(.5+.35*uB);
 // Staub, der uebrig bleibt
 for(int i=0;i<4;i++){float fi=float(i),d=fract(fi/4.+uS*.018),k=mix(14.,1.4,d);vec2 g=u*k+fi*13.7,j=floor(g);vec2 o=h22(j+fi*5.);float q=length(fract(g)-.2-.6*o);c+=vec3(1.3,.75,.32)*ss(.07,.0,q)*step(.62,o.y)*ss(0.,.2,d)*ss(1.,.7,d)*ss(.45,.95,p)*(.4+.6*sin(uT*1.3+o.x*40.))*.5;}
 O=vec4(max(c,0.),1.);}`;

window.FLUG_WELTEN = {KOPF, IRIS, PLATINE, KARTE, PROZESSOR, STROM};
})();
