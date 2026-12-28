{
const TAU=Math.PI*2, $=s=>document.querySelector(s), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let C={};
const probe=document.createElement('i');probe.hidden=true;document.body.append(probe);
const colors=()=>{for(const k of ['ink','mute','acc','sup','bg','line','tint']){probe.style.color=`var(--${k})`;C[k]=getComputedStyle(probe).color}};
colors();

// 描画ヘルパー
const pen=(x,W,H)=>({x,W,H,
  line(a,b,c,d,col=C.ink,w=1.5,dash=[]){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash);x.stroke();x.setLineDash([])},
  arrow(a,b,c,d,col=C.ink,w=2.5){const L=Math.hypot(c-a,d-b);if(L<2)return;const t=Math.atan2(d-b,c-a),h=Math.min(10,L);this.line(a,b,c-h*.7*Math.cos(t),d-h*.7*Math.sin(t),col,w);x.beginPath();x.moveTo(c,d);x.lineTo(c-h*Math.cos(t-.42),d-h*Math.sin(t-.42));x.lineTo(c-h*Math.cos(t+.42),d-h*Math.sin(t+.42));x.fillStyle=col;x.fill()},
  text(s,a,b,col=C.ink,al='left',sz=13){x.font=`500 ${sz}px "Zen Kaku Gothic New",sans-serif`;x.fillStyle=col;x.textAlign=al;x.fillText(s,a,b)},
  dot(a,b,r=5,col=C.acc){x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=col;x.fill()},
  ring(a,b,r,col=C.ink,w=1.5,dash=[]){x.beginPath();x.arc(a,b,r,0,TAU);x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash);x.stroke();x.setLineDash([])},
  rect(a,b,w,h,col=C.tint){x.fillStyle=col;x.fillRect(a,b,w,h)},
  plot(f,u0,u1,X,Y,col=C.ink,w=2,dash=[]){x.beginPath();const n=300;for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;x[i?'lineTo':'moveTo'](X(u),Y(f(u)))}x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash);x.stroke();x.setLineDash([])},
  area(f,u0,u1,X,Y,col=C.tint){x.beginPath();x.moveTo(X(u0),Y(0));const n=200;for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;x.lineTo(X(u),Y(f(u)))}x.lineTo(X(u1),Y(0));x.fillStyle=col;x.fill()},
  cross(a,b,r=9,col=C.ink){this.ring(a,b,r,col,2);const k=r*.7;this.line(a-k,b-k,a+k,b+k,col,2);this.line(a-k,b+k,a+k,b-k,col,2)},
  out(a,b,r=9,col=C.ink){this.ring(a,b,r,col,2);this.dot(a,b,3,col)}
});
const map=(a,b,c,d)=>u=>c+(u-a)/(b-a)*(d-c), f=(v,n=2)=>v.toFixed(n), par=(a,b)=>a*b/(a+b);
const T=(max,rate,n='時刻 t',u='s',v=0,d=1)=>({k:'t',n,u,min:0,max,step:max/500,v,rate,d});

const A={
f1:{h:260,c:[{k:'e',n:'固体の比誘電率',u:'',min:1,max:10,step:.5,v:6,d:1}],draw(g,s){
  const e=s.e,sh=1/(1+e),x0=12,x1=g.W*.56,X0=g.W*.68,X1=g.W-12,y=v=>230-200*(v<sh?v/sh*.5:.5+(v-sh)/(1-sh)*.5);
  g.rect(x0,130,x1-x0,100);
  for(let i=1;i<10;i++)g.line(x0,y(i/10),x1,y(i/10),C.acc,1.5);
  g.line(x0,30,x1,30,C.ink,4);g.line(x0,230,x1,230,C.ink,4);
  g.rect(x0+6,72,44,20,C.bg);g.text('空気',x0+12,87);g.rect(x0+6,170,44,20,C.bg);g.text('固体',x0+12,185);
  g.line(X0,30,X0,230);g.line(X0,230,X1,230);g.line(X0,130,X1,130,C.mute,1,[4,4]);
  const px=v=>X0+(X1-X0)*v;g.line(px(0),230,px(sh),130,C.sup,3);g.line(px(sh),130,px(1),30,C.sup,3);
  g.text('電位→',X1,250,C.mute,'right');g.text('高さ',X0,20,C.mute,'center');
  return `電界の比　空気 : 固体 = <b>${f(e,1)} : 1</b>　／　電圧の分担　空気 ${f(100*(1-sh),0)} %、固体 ${f(100*sh,0)} %`}},
f4:{h:270,c:[{k:'l',n:'間隔 l',u:'m',min:.1,max:1.1,step:.01,v:.2,d:2}],draw(g,s){
  const X=map(-.3,1.1,34,g.W-26),a=1.2/(TAU*.3),b=3/(TAU*(.3+s.l)),k=95,y=140,z=Math.abs(a-b)<.008;
  g.line(X(0),30,X(0),225);g.arrow(X(0),110,X(0),60);g.text('A 1.2 A',X(0),20,C.ink,'center');
  g.line(X(s.l),30,X(s.l),225);g.arrow(X(s.l),60,X(s.l),110,C.sup);g.text('B 3 A',X(s.l)+(s.l<.25?18:0),244,C.sup,'center');
  g.line(X(-.3),y,X(s.l),y,C.mute,1,[4,4]);
  g.rect(X(-.3)-9,y-a*k,18,a*k,C.ink);g.rect(X(-.3)-9,y,18,b*k,C.sup);
  g.dot(X(-.3),y,z?9:6);g.text('P',X(-.3)+13,y-7,C.acc);
  g.text('手前向き',8,y-a*k-9,C.ink);g.text('奥向き',8,Math.min(264,y+b*k+18),C.sup);
  return `A の磁界 ${f(a,3)} A/m（手前）、B の磁界 ${f(b,3)} A/m（奥）。${z?'<b>打ち消し合って合成磁界は零</b>':`差は ${f(Math.abs(a-b),3)} A/m。l を${b>a?'広げる':'縮める'}と零に近づく`}`}},
f7:{h:260,c:[{k:'r',n:'R₂',u:'Ω',min:.1,max:8,step:.1,v:4,d:1}],draw(g,s){
  const P=r=>81*r/(1.5+r)**2,X=map(0,8,42,g.W-14),Y=map(0,15,225,20);
  g.line(X(0),225,X(8),225);g.line(X(0),225,X(0),20);g.line(X(1.5),225,X(1.5),Y(13.5),C.mute,1,[4,4]);
  g.plot(P,0,8,X,Y,C.acc,3);g.dot(X(s.r),Y(P(s.r)),7,C.ink);
  g.text('P₂ [W]',X(0)+6,20,C.mute);g.text('R₂ [Ω]',X(8),245,C.mute,'right');g.text('r//R₁ = 1.5',X(1.5),245,C.ink,'center');
  return `例：E = 12 V、r = 2 Ω、R₁ = 6 Ω。R₂ の電力 <b>${f(P(s.r),1)} W</b>（最大は 1.5 Ω のとき 13.5 W）`}},
f8:{h:270,c:[{k:'x',n:'周波数 f / f_A',u:'',min:.5,max:1.4,step:.005,v:.6,rate:.12,d:2}],draw(g,s){
  const X=map(.5,1.4,34,g.W-14),Y=map(-3,3,255,15),F=[[x=>x-1/x,C.ink,'A',1],[x=>2*x-1/x,C.sup,'B',.707],[x=>3*x-2/x,C.acc,'AB',.816]];
  g.x.save();g.x.beginPath();g.x.rect(34,10,g.W,250);g.x.clip();
  F.forEach(([h,c])=>g.plot(h,.5,1.4,X,Y,c,2.5));g.x.restore();
  g.line(X(.5),Y(0),X(1.4),Y(0));g.line(X(.5),15,X(.5),255);
  F.forEach(([h,c,n,z])=>{const on=Math.abs(s.x-z)<.012;g.dot(X(z),Y(0),on?10:5,c);g.text('f'+({A:'ᴀ',B:'ʙ',AB:'ᴀʙ'})[n],X(z),n=='AB'?Y(0)-13:Y(0)+22,c,'center',15)});
  g.line(X(s.x),15,X(s.x),255,C.mute,1,[4,4]);F.forEach(([h,c])=>{const y=Y(h(s.x));if(y>12&&y<258)g.dot(X(s.x),y,4,c)});
  g.text('誘導性',X(1.4),28,C.mute,'right');g.text('容量性',X(1.4),250,C.mute,'right');
  return `縦軸はリアクタンス。0 を横切る点が共振。低い方から <b>f<sub>B</sub>（0.71）→ f<sub>AB</sub>（0.82）→ f<sub>A</sub>（1.00）</b>`}},
f9:{h:300,c:[{k:'m',opt:['基本波どうし','第3調波どうし','電圧1次×電流3次'],v:0}],draw(g,s){
  const D=[[100,1,0,20,1,-30,866],[50,3,-30,17.32,3,30,217],[100,1,0,17.32,3,30,0]][s.m],r=Math.PI/180;
  const e=t=>D[0]*Math.sin(D[1]*t+D[2]*r),i=t=>D[3]*Math.sin(D[4]*t+D[5]*r),X=map(0,TAU,40,g.W-10),Y=map(-110,110,115,15),Z=map(-1900,1900,290,140),p=t=>e(t)*i(t);
  g.line(40,Y(0),g.W-10,Y(0),C.mute,1);g.plot(e,0,TAU,X,Y,C.ink,2);g.plot(t=>i(t)*4,0,TAU,X,Y,C.sup,2,[6,3]);
  g.text('e',18,Y(0)-8);g.text('i',18,Y(0)+14,C.sup);
  g.area(p,0,TAU,X,Z);g.plot(p,0,TAU,X,Z,C.acc,2.5);g.line(40,Z(0),g.W-10,Z(0),C.mute,1);g.line(40,Z(D[6]),g.W-10,Z(D[6]),C.ink,2,[6,4]);
  g.text('p',18,Z(0)+5,C.acc);g.text('平均',g.W-12,Z(D[6])-6,C.ink,'right');
  return D[6]?`積 p は正の側に偏り、平均は <b>${D[6]} W</b>`:'積 p の正と負が同じ面積になり、<b>平均は 0 W</b>'}},
f10:{h:260,c:[T(8,1.1,'時刻 t','s',1.4,1)],draw(g,s){
  const X=map(-.6,8,38,g.W-12),Y=map(0,1.4,225,20),l=t=>1-Math.exp(-t),c=t=>Math.exp(-t/2),t=Math.max(s.t,.01);
  g.line(X(-.6),225,X(8),225);g.line(X(0),232,X(0),15);g.line(X(0),Y(1),X(8),Y(1),C.mute,1,[4,4]);g.text('1 A',X(0)-5,Y(1)+5,C.ink,'right');
  g.plot(l,0,t,X,Y,C.sup,2);g.plot(c,0,t,X,Y,C.ink,2,[6,4]);g.plot(u=>l(u)+c(u),0,t,X,Y,C.acc,3.5);
  g.dot(X(t),Y(l(t)),4,C.sup);g.dot(X(t),Y(c(t)),4,C.ink);g.dot(X(t),Y(l(t)+c(t)),6);
  g.text('t [s]',X(8),245,C.mute,'right');
  return `<span class="s">コイル側 ${f(l(t))} A</span> ＋ 放電側（破線）${f(c(t))} A ＝ <b>i<sub>S</sub> ${f(l(t)+c(t))} A</b>`}},
f12:{h:240,c:[{k:'V',n:'電圧 V',u:'V',min:100,max:1000,step:50,v:400,d:0},{...T(1.25,.45,'経過','',.7,2),hide:1}],draw(g,s){
  const q=Math.min(s.t,1)**2,x0=30,x1=g.W-30,vf=5.931e5*Math.sqrt(s.V),y=70;
  g.rect(x0-10,20,10,100,C.ink);g.rect(x1,20,10,100,C.acc);g.text('陰極 −',x0-10,138);g.text('陽極 ＋',x1+10,138,C.acc,'right');
  for(let i=0;i<4;i++)g.arrow(x1-14,32+i*26,x0+14,32+i*26,C.line,1.5);
  const px=x0+9+(x1-x0-18)*q;for(let i=1;i<7;i++){const w=Math.max(0,Math.min(s.t,1)-i*.07)**2;g.x.globalAlpha=.45-i*.06;g.dot(x0+9+(x1-x0-18)*w,y,8)}g.x.globalAlpha=1;
  g.dot(px,y,9);g.text('−',px,y+5,C.bg,'center',15);
  const w=x1-x0;g.text('運動エネルギー ½mv²',x0,168);g.rect(x0,176,w,16,C.line);g.rect(x0,176,w*q,16,C.acc);g.text('0',x0,212,C.mute);g.text('eV',x1,212,C.mute,'right');
  return `いまの速さ ${f(vf*Math.sqrt(q)/1e6)}×10⁶ m/s　／　陽極での速さ <b>${f(vf/1e6)}×10⁶ m/s</b>（√V に比例）`}},
f15:{h:290,c:[T(TAU*2,1.1,'位相 ωt','rad',2.2,1)],draw(g,s){
  const R=Math.min(52,g.W*.14),cx=R+12,cy=95,X=map(0,TAU*2,cx+R+28,g.W-8),Y=map(-1,1,cy+R,cy-R),Z=map(0,1,270,200),t=s.t;
  g.ring(cx,cy,R,C.line);g.arrow(cx,cy,cx+R*Math.cos(t),cy-R*Math.sin(t));g.arrow(cx,cy,cx+R*.8*Math.cos(t-TAU/4),cy-R*.8*Math.sin(t-TAU/4),C.acc);
  g.line(X(0),cy,X(TAU*2),cy,C.mute,1);g.plot(Math.sin,0,TAU*2,X,Y);g.plot(u=>-.8*Math.cos(u),0,TAU*2,X,Y,C.acc,2.5);
  g.line(X(t),cy-R-8,X(t),270,C.mute,1,[4,4]);g.dot(X(t),Y(Math.sin(t)),5,C.ink);g.dot(X(t),Y(-.8*Math.cos(t)),5);
  g.area(u=>Math.cos(u)**2,0,TAU*2,X,Z);g.plot(u=>Math.cos(u)**2,0,TAU*2,X,Z,C.sup,2);g.line(X(0),270,X(TAU*2),270);g.dot(X(t),Z(Math.cos(t)**2),5,C.sup);
  g.text('電圧 v',12,26);g.text('電流 i',64,26,C.acc);g.text('エネルギー',10,224,C.sup);g.text('½Li²',10,243,C.sup);
  return `i = ${f(-50*Math.cos(t),1)} A　／　W = <b>${f(12.5*Math.cos(t)**2,1)} J</b>（最大 12.5 J）。電流の矢印は常に電圧の90°後ろ`}},
f18:{h:260,c:[{k:'m',n:'変調率 m',u:'%',min:0,max:120,step:1,v:33,d:0}],draw(g,s){
  const m=s.m/100,X=map(0,TAU*2,14,g.W-14),Y=map(-7,7,245,15),v=t=>3*(1+m*Math.sin(t));
  g.line(14,Y(0),g.W-14,Y(0),C.mute,1);g.x.lineJoin='round';
  {const x=g.x;x.beginPath();for(let i=0;i<=1400;i++){const t=TAU*2*i/1400;x[i?'lineTo':'moveTo'](X(t),Y(v(t)*Math.sin(t*14)))}x.strokeStyle=C.ink;x.lineWidth=1.2;x.stroke()}
  g.plot(v,0,TAU*2,X,Y,C.acc,2.5,[6,4]);g.plot(t=>-v(t),0,TAU*2,X,Y,C.acc,2.5,[6,4]);
  const a=6*(1+m),b=6*(1-m),t1=TAU/4,t2=TAU*.75;
  g.line(X(t1),Y(a/2),X(t1),Y(-a/2),C.sup,3);if(b>0)g.line(X(t2),Y(b/2),X(t2),Y(-b/2),C.sup,3);
  g.text('A',X(t1)+6,Y(a/2)-5,C.sup,'left',15);g.text('B',X(t2)+6,Y(Math.max(b,0)/2)-10,C.sup,'left',15);
  return m>1?'<b>過変調</b>：包絡線がつぶれ、元の信号を正しく復調できない':`A = ${f(a,1)} V、B = ${f(b,1)} V → m = (A−B)/(A+B) = <b>${s.m} %</b>`}},
s4:{h:260,c:[{k:'m',opt:['同じ向き','逆向き'],v:0},{...T(TAU,1.2,'','',.6,1),hide:1}],draw(g,s){
  const y=130,a=g.W*.3,b=g.W*.7,d=b-a,sg=s.m?-1:1;
  [.4,.7,1].forEach(k=>{g.ring(a,y,d*k*.98,C.line,1.5);for(let i=0;i<4;i++){const th=s.t+i*TAU/4+k,px=a+d*k*.98*Math.cos(th),py=y+d*k*.98*Math.sin(th);g.arrow(px+6*Math.sin(th),py-6*Math.cos(th),px-7*Math.sin(th),py+7*Math.cos(th),C.mute,1.5)}});
  g.rect(b-13,y-13,26,26,C.bg);g.cross(a,y,11);s.m?g.out(b,y,11):g.cross(b,y,11);
  g.arrow(b,y+13,b,y+72,C.sup);g.text('A がつくる磁界',Math.min(b+8,g.W-6),y+92,C.sup,b+100>g.W?'right':'left');
  g.arrow(a+sg*14,y,a+sg*62,y,C.acc,4);g.arrow(b-sg*14,y,b-sg*62,y,C.acc,4);g.text('A',a,y-20,C.ink,'center',16);g.text('B',b,y-20,C.ink,'center',16);
  return s.m?'電流が逆向きなら力も逆転し、<b>反発</b>する':'A は +x、B は −x の力を受け、<b>引き合う</b>'}},
s8:{h:260,c:[T(TAU*2,1.1,'位相 ωt+θ','rad',.9,1)],draw(g,s){
  const R=Math.min(74,g.W*.19),cx=R+8,cy=130,X=map(0,TAU*2,cx+R+16,g.W-8),t=s.t,u=R/2,Y=v=>cy-v*u,q=Math.sqrt(3);
  const P=(m,p)=>[cx+u*m*Math.cos(t+p),cy-u*m*Math.sin(t+p)],e1=P(1,0),e2=P(q,TAU/4),v=P(2,TAU/6);
  g.ring(cx,cy,R,C.line);g.line(...e1,...v,C.mute,1,[4,3]);g.line(...e2,...v,C.mute,1,[4,3]);
  g.arrow(cx,cy,...e1);g.arrow(cx,cy,...e2,C.sup);g.arrow(cx,cy,...v,C.acc,3.5);
  g.line(X(0),cy,X(TAU*2),cy,C.mute,1);
  [[1,0,C.ink,2],[q,TAU/4,C.sup,2],[2,TAU/6,C.acc,3.5]].forEach(([m,p,c,w])=>{const h=z=>m*Math.sin(z+p);g.plot(h,0,TAU*2,X,Y,c,w);g.dot(X(t),Y(h(t)),5,c)});
  g.line(X(t),cy-R-8,X(t),cy+R+8,C.mute,1,[4,4]);
  g.text('e₁',12,24);g.text('e₂',40,24,C.sup);g.text('v = e₁+e₂',68,24,C.acc);
  return `e₁ ${f(Math.sin(t))}E ＋ e₂ ${f(q*Math.cos(t))}E ＝ <b>v ${f(Math.sin(t)+q*Math.cos(t))}E</b>。v は e₁ の60°前を回る`}},
s9:{h:260,c:[{k:'f',n:'周波数 f',u:'Hz',min:20,max:120,step:1,v:50,d:0}],draw(g,s){
  const xc=150/s.f,z=Math.hypot(4,xc),I=100/z,k=Math.min(26,g.W*.07),x0=20,y0=50,X=map(20,120,g.W*.52,g.W-12),Y=map(0,26,225,25);
  g.arrow(x0,y0,x0+4*k,y0);g.arrow(x0+4*k,y0,x0+4*k,y0+xc*k,C.sup);g.arrow(x0,y0,x0+4*k,y0+xc*k,C.acc,3.5);
  g.text('R = 4 Ω',x0+2*k,y0-10,C.ink,'center');g.text(`X = ${f(xc,1)}`,x0+4*k-6,y0+xc*k+20,C.sup,'right');g.text(`Z = ${f(z)}`,x0,y0+xc*k*.5+36,C.acc);
  g.line(X(20),225,X(120),225);g.line(X(20),225,X(20),20);const h=q=>100/Math.hypot(4,150/q);g.plot(h,20,120,X,Y,C.ink);
  [50,60].forEach(q=>{g.line(X(q),225,X(q),Y(h(q)),C.mute,1,[3,3]);g.text(q,X(q)+(q==50?-3:3),243,C.mute,q==50?'right':'left')});
  g.dot(X(s.f),Y(I),7);g.text('I [A]',X(20)+5,22,C.mute);g.text('f [Hz]',X(120),243,C.mute,'right');
  return `X<sub>C</sub> = ${f(xc)} Ω、Z = ${f(z)} Ω → <b>I = ${f(I,1)} A</b>。周波数を上げるほど電流は増える`}},
s10:{h:240,c:[T(5,.8,'時刻 t/τ','',1,1)],draw(g,s){
  const h=t=>1+Math.exp(-t),X=map(0,5,44,g.W-12),Y=map(0,2.3,205,20),t=Math.max(s.t,.01);
  g.line(X(0),205,X(5),205);g.line(X(0),205,X(0),15);g.line(X(0),Y(1),X(5),Y(1),C.mute,1,[4,4]);
  g.text('I₀',X(0)-6,Y(2)+5,C.acc,'right',15);g.text('I',X(0)-8,Y(1)+5,C.ink,'right',15);
  g.plot(h,0,t,X,Y,C.acc,3.5);g.dot(X(t),Y(h(t)),6);g.text('時間',X(5),226,C.mute,'right');
  const p=1-Math.exp(-t),bx=X(3.1),bw=X(5)-bx;g.text('C の充電',bx,Y(2.1),C.sup);g.rect(bx,Y(2.1)+8,bw,12,C.line);g.rect(bx,Y(2.1)+8,bw*p,12,C.sup);
  return `点 A の電流は定常値の <b>${f(h(t))} 倍</b>。充電が進むほど C の枝の電流が減り、最後は 12 Ω だけに流れる`}},
s12:{h:270,c:[{k:'b',n:'磁束密度（限界値の何倍か）',u:'倍',min:.7,max:2,step:.05,v:1.6,d:2},{...T(40,2.4,'','',4,1),hide:1}],draw(g,s){
  const top=30,bot=235,d=bot-top,R=d/(2*s.b*s.b),x0=26,end=(g.W-20-x0)/R;
  let hit=99;if(s.b<1)hit=Math.acos(1-d/R);const lim=Math.min(end+1,hit),th=s.t%(lim+1.2),q=Math.min(th,lim);
  g.rect(0,14,g.W,16,C.acc);g.rect(0,bot,g.W,16,C.ink);g.text('陽極 ＋',8,45,C.acc);g.text('陰極 −',g.W-8,266,C.ink,'right');
  for(let i=0;i<3;i++){const x=g.W*(.62+i*.13);g.cross(x,58,6,C.mute)}g.text('B（奥向き）',g.W*.58,85,C.mute);
  const P=a=>[x0+R*(a-Math.sin(a)),bot-R*(1-Math.cos(a))],x=g.x;
  x.beginPath();x.moveTo(...P(0));for(let a=0;a<=q;a+=.05)x.lineTo(...P(a));x.lineTo(...P(q));x.strokeStyle=C.ink;x.lineWidth=2.5;x.stroke();
  const [px,py]=P(q),vx=1-Math.cos(q),vy=Math.sin(q);
  g.arrow(px,py,px,py-34,C.acc);g.arrow(px,py,px+34*vy,py+34*vx,C.sup);g.dot(px,py,7,C.ink);
  g.text('電界の力',8,65,C.acc);g.text('ローレンツ力',8,85,C.sup);
  return s.b<1?'磁束密度が足りず、<b>陽極に届いてしまう</b>':s.b<1.03?'ちょうど陽極をかすめる限界':`最高点は間隔の ${f(100/s.b/s.b,0)} %。陽極に届かず <b>サイクロイド</b> を描いて +x へ進む`}},
s13:{h:290,c:[{k:'b',n:'ベース電流 I_B',u:'μA',min:1,max:11,step:.1,v:4.8,d:1}],draw(g,s){
  const X=map(0,6,36,g.W-52),Y=map(0,3.2,255,15),ic=.25*s.b,vc=5*(1-ic/3);
  for(let i=1;i<=6;i++){g.line(X(i),255,X(i),15,C.line,1);g.text(i,X(i),273,C.mute,'center')}for(let i=1;i<=3;i++){g.line(X(0),Y(i),X(6),Y(i),C.line,1);g.text(i,X(0)-8,Y(i)+5,C.mute,'right')}
  g.line(X(0),255,X(6),255);g.line(X(0),255,X(0),15);
  [2,4,6,8,10].forEach(b=>{g.plot(v=>.25*b*(1-Math.exp(-v*14)),0,6,X,Y,C.ink,1.5);g.text(b+' μA',X(6)+5,Y(.25*b)+5)});
  g.plot(v=>.25*s.b*(1-Math.exp(-v*14)),0,6,X,Y,C.sup,2,[6,4]);g.line(X(0),Y(3),X(5),Y(0),C.acc,3);
  g.line(X(vc),Y(ic),X(vc),255,C.acc,1.5,[4,4]);g.dot(X(vc),Y(ic),7);
  g.text('コレクタ電流 [mA]',X(0)+5,12,C.mute);g.text('コレクタ-エミッタ間電圧 [V]',X(6),288,C.mute,'right');
  return `動作点　V<sub>CE</sub> = <b>${f(vc,1)} V</b>、I<sub>C</sub> = ${f(ic)} mA　→　R<sub>B</sub> = 4.3 V ÷ ${f(s.b,1)} μA = <b>${f(4.3/s.b)} MΩ</b>`}},
s15:{h:290,c:[{k:'c',n:'コンデンサ C',u:'μF',min:0,max:300,step:1,v:60,d:0}],draw(g,s){
  const k=Math.min(9,(g.W-120)/17),x0=30,y0=70,ic=3*TAU*50*s.c*1e-6*115.47,q=18.48-ic,I=Math.hypot(13.86,q),pf=13.86/I;
  g.arrow(x0,y0,Math.min(g.W-10,x0+13.86*k+80),y0,C.mute,2);g.text('相電圧 V（基準）',x0+30,y0-10,C.mute);
  const lx=x0+13.86*k,ly=y0+18.48*k;g.arrow(x0,y0,lx,ly,C.ink);g.text('負荷 23.1 A',lx+6,ly+5>280?278:ly+5);
  g.arrow(lx,ly,lx,ly-ic*k,C.sup,3);g.arrow(x0,y0,lx,y0+q*k,C.acc,4);
  g.text(`C の電流 ${f(ic,1)} A`,lx+8,ly-Math.max(ic*k/2,24),C.sup);g.text(`電源 ${f(I,1)} A`,lx+8,y0+q*k+(q<3&&q>-3?20:5),C.acc);
  return `力率 <b>${f(pf,3)}</b>${pf>.9995?'　無効電流がちょうど打ち消された（C ≒ 170 μF）':q<0?'　入れすぎて進み力率になっている':'　まだ遅れ力率。C を増やす'}`}},
s17:{h:290,c:[{k:'x',n:'右の間隔 x',u:'mm',min:1,max:4,step:.05,v:1,d:2}],draw(g,s){
  const c2=88.5/s.x,V=97.35/(8.85+c2)*1000,q1=8.85*V/1000,W=g.W,fl=170,a=W*.12,aw=W*.16,b=W*.42,bw=W*.5,h=34,yr=fl-h*s.x;
  g.rect(0,fl,W,12,C.ink);g.text('金属床',W/2,fl+30,C.ink,'center');
  const mx=a+aw/2,nx=b+bw/2;g.line(mx,fl-h,mx,16);g.line(mx,16,nx,16);g.line(nx,16,nx,yr);
  g.rect(a,fl-h-6,aw,6,C.acc);g.rect(b,yr-6,bw,6,C.acc);
  const n=Math.round(22*q1/97.35),put=(x,w,y,m)=>{for(let i=0;i<m;i++)g.text('＋',x+w*(i+.5)/m,y-10,C.acc,'center',m>14?11:14)};put(a,aw,fl-h,n);put(b,bw,yr,22-n);
  const spark=V>=2500;if(spark){const x=g.x;x.beginPath();x.moveTo(mx,fl-h);x.lineTo(mx-7,fl-h+12);x.lineTo(mx+6,fl-h+18);x.lineTo(mx,fl);x.strokeStyle=C.sup;x.lineWidth=3;x.stroke()}
  g.text('d',a+aw+5,fl-h/2+5);g.text('x',b+bw+5,fl-h*s.x/2+5);
  g.text('電圧',10,238);const w=W-20;g.rect(10,246,w,16,C.line);g.rect(10,246,w*V/3200,16,spark?C.acc:C.sup);g.line(10+w*2538/3200,240,10+w*2538/3200,268,C.ink,2);g.text('放電 2.5 kV',10+w*2538/3200,284,C.ink,'center');
  return `電圧 <b>${f(V,0)} V</b>。合計電荷は 97.4 nC のまま、左の電荷が ${f(q1,1)} nC に${s.x>1?'増えた':'なっている'}`}}
};

// ---- 10年分で追加した図 ----
A.plate={h:250,c:[{k:'x',n:'極板の間隔',u:'倍',min:1,max:3,step:.05,v:2,d:2},{k:'m',opt:['電源を外した','電源につないだまま'],v:0}],draw(g,s){
  const c=1/s.x,V=s.m?1:s.x,Q=c*V,W=c*V*V/2/.5,w=g.W*.42,y=40+50*s.x;
  g.rect(12,34,w,6,C.acc);g.rect(12,y,w,6,C.ink);const n=Math.round(12*Q);for(let i=0;i<n;i++){g.text('＋',12+w*(i+.5)/n,30,C.acc,'center');g.text('−',12+w*(i+.5)/n,y+22,C.ink,'center')}
  const x0=g.W*.56,W0=g.W-x0-12,m=3.05;[['静電容量',c,8*c,'μF',C.ink],['電圧',V,1000*V,'V',C.sup],['エネルギー',W,4*W,'J',C.acc]].forEach(([t,r,v,u,col],i)=>{const q=30+i*66;g.text(t,x0,q);g.text(f(v,u=='V'?0:1)+' '+u,g.W-12,q,col,'right');g.rect(x0,q+8,W0,14,C.line);g.rect(x0,q+8,W0*r/m,14,col)});
  return s.m?'電圧が一定。離すと電荷が電源へ戻り、エネルギーは<b>減る</b>':'電荷が一定。離すと電圧が上がり、エネルギーは<b>増える</b>（外力の仕事）'}};
A.pair=o=>{const [c1,v1,c2,v2,u,e]={a:[1,1,2,0,'V','CV²'],b:[4,75,2,0,'V','J'],c:[4,2,2,4,'V','μJ']}[o],vf=(c1*v1+c2*v2)/(c1+c2);
  return {h:250,c:[{k:'t',n:'電荷の移動',u:'%',min:0,max:100,step:1,v:100,rate:45,d:0}],draw(g,s){
  const q=1-(1-s.t/100)**2,a=v1+(vf-v1)*q,b=v2+(vf-v2)*q,m=Math.max(v1,v2)*1.12,k=Math.min(60,(g.W-90)/(c1+c2)),B=205,Y=v=>B-170*v/m,x1=(g.W-k*(c1+c2)-40)/2,x2=x1+k*c1+40;
  g.rect(x1,Y(a),k*c1,B-Y(a),C.tint);g.rect(x2,Y(b),k*c2,B-Y(b),C.tint);
  [[x1,c1,a],[x2,c2,b]].forEach(([x,c,v],i)=>{g.line(x,30,x,B,C.ink,3);g.line(x+k*c,30,x+k*c,B-(i?0:12),C.ink,3);g.line(x,B,x+k*c,B,C.ink,3);g.line(x,Y(v),x+k*c,Y(v),C.acc,3)});
  g.rect(x1+k*c1-1,B-12,44,12,C.tint);g.line(x1+k*c1,B-12,x2,B-12,C.ink,2);g.line(x1+k*c1,B,x2,B,C.ink,2);
  g.line(x1,Y(vf),x2+k*c2,Y(vf),C.sup,1.5,[5,4]);
  const un=o=='a'?'C':o=='b'?' mF':' μF';g.text(o=='a'?'C':c1+un,x1+k*c1/2,B+20,C.ink,'center');g.text(o=='a'?'2C':c2+un,x2+k*c2/2,B+20,C.ink,'center');g.text('高さ＝電圧、底面積＝静電容量、水量＝電荷',g.W/2,B+40,C.mute,'center',12);
  const w=(c1*a*a+c2*b*b)/2,sc=o=='b'?1e-3:1;
  return `電圧 ${f(a,2)}${o=='a'?'V':' V'} と ${f(b,2)}${o=='a'?'V':' V'}　／　エネルギーの和 <b>${f(w*sc,o=='a'?3:2)} ${e}</b>（水量の合計は変わらない）`}}};
A.pot={h:270,c:[{k:'m',opt:['(a)','(b)','(c)','(d)'],v:2}],draw(g,s){
  const [a,d]=[[2,1],[1,2],[.5,1],[1,.5]][s.m],b=a+d,X=map(0,3.2,36,g.W-12),Y=map(0,2.4,225,20),h=r=>1/r;
  g.line(X(0),225,X(3.2),225);g.line(X(0),225,X(0),20);g.plot(h,.42,3.2,X,Y,C.ink,2.5);
  g.rect(X(0),Y(h(a)),X(a)-X(0),Y(h(b))-Y(h(a)));[a,b].forEach((r,i)=>{g.line(X(0),Y(h(r)),X(r),Y(h(r)),C.acc,1.5,[4,4]);g.line(X(r),225,X(r),Y(h(r)),C.mute,1,[3,3]);g.dot(X(r),Y(h(r)),6);g.text('AB'[i],X(r),244,C.ink,'center',15)});
  g.dot(X(0),225,8,C.sup);g.text('P',X(0),248,C.sup,'center');g.text('電位',X(0)+6,18,C.mute);g.text('距離 [m]',X(3.2),262,C.mute,'right');
  return `V<sub>AB</sub> ∝ 1/${a} − 1/${b} = <b>${f(1/a-1/b,2)}</b>　（帯の高さが電位差）`}};
A.rl=o=>o=='a'?{h:260,c:[{k:'R',n:'抵抗 R',u:'Ω',min:.5,max:4,step:.1,v:2,d:1},T(5,1.1,'時刻 t','s',5,1)],draw(g,s){
  const X=map(0,5,34,g.W-12),Y=map(0,6.4,225,18),h=R=>t=>3/R*(1-Math.exp(-R*t)),t=Math.max(s.t,.01);
  g.line(X(0),225,X(5),225);g.line(X(0),225,X(0),18);[1,2,3].forEach(i=>g.text(i,X(0)-8,Y(i)+5,C.mute,'right'));
  g.line(X(0),Y(3/s.R),X(5),Y(3/s.R),C.sup,1,[4,4]);g.plot(h(1),0,5,X,Y,C.ink,2,[3,4]);g.plot(h(s.R),0,t,X,Y,C.acc,3.5);g.dot(X(t),Y(h(s.R)(t)),6);
  g.line(X(0),Y(0),X(1.2),Y(3.6),C.mute,1);g.text('初めの傾き V/L は同じ',X(1.2)+6,Y(3.9),C.mute,'left',12);g.text('t [s]',X(5),245,C.mute,'right');
  return `最終値 V/R = <b>${f(3/s.R)} A</b>、時定数 L/R = <b>${f(1/s.R)} s</b>（点線は R = 1 Ω）`}}:
 {h:260,c:[T(5,.9,'時刻 t/τ','',1,2)],draw(g,s){
  const X=map(0,5,40,g.W-12),Y=map(0,1.08,225,15),r=t=>1-Math.exp(-t),l=t=>Math.exp(-t),t=Math.max(s.t,.01);
  g.line(X(0),225,X(5),225);g.line(X(0),225,X(0),15);g.text('E',X(0)-8,Y(1)+5,C.ink,'right');g.line(X(0),Y(1),X(5),Y(1),C.mute,1,[4,4]);
  g.plot(r,0,5,X,Y,C.acc,3);g.plot(l,0,5,X,Y,C.sup,3);g.line(X(t),225,X(t),Y(1),C.mute,1,[4,4]);g.dot(X(t),Y(r(t)),6);g.dot(X(t),Y(l(t)),6,C.sup);
  [1,2,3,4].forEach(i=>g.text(i+'τ',X(i),244,C.mute,'center'));g.text('抵抗の電圧（電流も同じ形）',X(5),Y(.9)+4,C.acc,'right');g.text('コイルの電圧',X(5),Y(.09),C.sup,'right');
  return `v<sub>R</sub> = <b>${f(r(t),3)} E</b>、<span class="s">v<sub>L</sub> = ${f(l(t),3)} E</span>（合計は常に E）`}};
A.reso={h:290,c:[{k:'x',n:'周波数 f / f₀',u:'',min:.4,max:2.2,step:.01,v:.7,rate:.3,d:2}],draw(g,s){
  const Q=2,I=x=>1/Math.hypot(1,Q*(x-1/x)),i=I(s.x),L=i*Q*s.x,K=i*Q/s.x,k=48,x0=40,y0=140,X=map(.4,2.2,g.W*.5,g.W-10),Y=map(0,1.1,245,25);
  g.arrow(x0,y0,x0+i*k*1.6,y0,C.ink,3);g.arrow(x0-6,y0,x0-6,y0-L*k,C.acc,3);g.arrow(x0+4,y0,x0+4,y0+K*k,C.sup,3);
  g.text('V_L'.replace('_L','ʟ'),x0-14,y0-L*k-6,C.acc,'center');g.text('Vᴄ',x0+4,y0+K*k+17,C.sup,'center');g.text('Vʀ（電流）',x0+i*k*1.6+4,y0+5);
  g.line(X(.4),245,X(2.2),245);g.line(X(.4),245,X(.4),25);g.plot(I,.4,2.2,X,Y,C.ink,2.5);g.line(X(1),245,X(1),Y(1),C.mute,1,[4,4]);g.dot(X(s.x),Y(i),7);
  g.text('電流',X(.4)+5,22,C.mute);g.text('f₀',X(1),264,C.ink,'center');g.text('容量性',X(.4)+4,283,C.sup);g.text('誘導性',X(2.2),283,C.acc,'right');
  return Math.abs(s.x-1)<.02?'<b>共振</b>：Vʟ と Vᴄ が打ち消し合い、電流が最大になる':s.x<1?'f₀ より低い：Vᴄ が勝って<b>容量性</b>。電流は電圧より進む':'f₀ より高い：Vʟ が勝って<b>誘導性</b>。電流は電圧より遅れる'}};
A.w2={h:270,c:[{k:'p',n:'負荷の力率角 φ',u:'°',min:0,max:90,step:.5,v:62.5,d:1}],draw(g,s){
  const r=Math.PI/180,a=p=>Math.cos((p-30)*r),b=p=>Math.cos((p+30)*r),X=map(0,90,34,g.W-14),Y=map(-.6,1.8,250,15),t=p=>a(p)+b(p);
  g.line(X(0),Y(0),X(90),Y(0));g.line(X(0),250,X(0),15);g.line(X(60),250,X(60),15,C.mute,1,[4,4]);g.text('60°（力率0.5）',X(60)-5,28,C.mute,'right',12);
  g.plot(t,0,90,X,Y,C.acc,3.5);g.plot(a,0,90,X,Y,C.ink,2);g.plot(b,0,90,X,Y,C.sup,2);g.line(X(s.p),250,X(s.p),15,C.mute,1);
  [[t,C.acc],[a,C.ink],[b,C.sup]].forEach(([h,c])=>g.dot(X(s.p),Y(h(s.p)),6,c));g.text('W₁+W₂',X(3),Y(1.76)+22,C.acc);g.text('W₁',X(14),Y(1.02));g.text('W₂',X(8),Y(.58),C.sup);
  const k=490/a(62.5);return `電流を固定した例：W₁ = ${f(k*a(s.p),0)} W、<span class="s">W₂ = ${f(k*b(s.p),0)} W</span> → 和 <b>${f(k*t(s.p),0)} W</b>${b(s.p)<0?'（W₂ が逆振れ）':''}`}};
A.wave={h:260,c:[{k:'m',opt:['正弦波','三角波','方形波','半分だけの方形波'],v:0}],draw(g,s){
  const F=[t=>Math.abs(Math.sin(t)),t=>1-Math.abs(((t/Math.PI)%1)*2-1),()=>1,t=>(t/Math.PI)%1<.5?1:0][s.m],[a,r]=[[.637,.707],[.5,.577],[1,1],[.5,.707]][s.m],X=map(0,TAU*1.5,14,g.W-86),Y=map(0,1.1,235,20);
  g.area(F,0,TAU*1.5,X,Y);g.plot(F,0,TAU*1.5,X,Y,C.ink,2.5);g.line(X(0),235,X(TAU*1.5),235);
  g.line(X(0),Y(1),g.W-80,Y(1),C.mute,1.5,[4,4]);g.line(X(0),Y(r),g.W-80,Y(r),C.acc,2.5);g.line(X(0),Y(a),g.W-80,Y(a),C.sup,2.5);
  const same=s.m==2;g.text(same?'三つとも等しい':'最大値',g.W-76,Y(1)+(same?-6:5),C.mute,'left',same?11:13);if(!same){g.text('実効値',g.W-76,Y(r)+2,C.acc);g.text('平均値',g.W-76,Y(a)+(r-a<.1?16:5),C.sup)}
  return `波形率 = ${f(r)}/${f(a)} = <b>${f(r/a)}</b>、波高率 = 1/${f(r)} = <b>${f(1/r)}</b>${s.m==3?'　整流形計器の指示は平均値×1.11 = 最大値の0.555倍':''}`}};
A.hall={h:260,c:[{k:'m',opt:['p形（正孔）','n形（自由電子）'],v:0},{...T(1,.35,'','',.7,1),hide:1}],draw(g,s){
  const n=s.m,x0=16,x1=g.W-16,t0=60,b0=190,w=x1-x0,col=n?C.sup:C.acc;
  g.rect(x0,t0,w,b0-t0);g.rect(x0,t0-8,w,8,C.ink);g.rect(x0,b0,w,8,C.ink);
  for(let i=0;i<9;i++){const p=(s.t+i/9)%1,q=n?1-p:p,y=t0+22+(i*37%60)+(b0-t0-46-(i*37%60)*.55)*p*p*.75;g.dot(x0+w*q,Math.min(y,b0-10),9,col);g.text(n?'−':'＋',x0+w*q,Math.min(y,b0-10)+5,C.bg,'center')}
  for(let i=0;i<10;i++)g.text(n?'−':'＋',x0+w*(i+.5)/10,b0+24,col,'center',15);for(let i=0;i<10;i++)g.text(n?'＋':'−',x0+w*(i+.5)/10,t0-14,C.mute,'center',15);
  g.arrow(x0+4,24,x0+74,24);g.text('電流 I',x0+80,29);g.out(x1-84,24,8);g.text('B 手前向き',x1,29,C.ink,'right',12);
  const xm=g.W/2;n?g.arrow(xm,t0+12,xm,b0-14,C.ink,3):g.arrow(xm,b0-14,xm,t0+12,C.ink,3);g.text('電界',xm+8,(t0+b0)/2);
  g.text('キャリヤが寄る側',x0,b0+48,C.mute);
  return n?'電子は電流と逆に動くが、力の向きは同じ。下側に<b>負</b>が集まり、電界の向きが反対になる':'正孔は電流と同じ向きに動き、力を受けて下側に<b>正</b>の電荷が集まる'}};
A.ball={h:280,c:[{k:'q',n:'電荷の積（Q² の何倍か）',u:'倍',min:.5,max:8,step:.1,v:3,d:1}],draw(g,s){
  const k=.9*3/s.q;let a=0,b=1;for(let i=0;i<40;i++){const u=(a+b)/2;k*u**3<Math.sqrt(1-u*u)?a=u:b=u}
  const L=Math.min(200,g.W*.42),x=g.W/2,y=24,xa=x-L*a,xb=x+L*a,yb=y+L*Math.sqrt(1-a*a);
  g.line(x-40,y,x+40,y,C.ink,4);g.line(x,y,x,y+L,C.mute,1,[4,4]);g.line(x,y,xa,yb,C.ink,2);g.line(x,y,xb,yb,C.ink,2);
  const F=26+s.q*5;g.arrow(xa-12,yb,xa-12-F,yb,C.acc,3);g.arrow(xb+12,yb,xb+12+F,yb,C.acc,3);g.arrow(xa,yb+12,xa,yb+48,C.sup,3);g.arrow(xb,yb+12,xb,yb+48,C.sup,3);
  g.dot(xa,yb,13,C.ink);g.dot(xb,yb,13,C.ink);g.text('反発力',Math.min(xb+14,g.W-46),yb-20,C.acc);g.text('重力',xb+8,yb+46,C.sup);g.text('d',x,yb-6,C.ink,'center',16);
  return `距離 d = 糸の長さの <b>${f(2*a)} 倍</b>。${Math.abs(s.q-3)<.05?'接触前（Q × 3Q）。4倍にすると接触後の状態':Math.abs(s.q-4)<.05?'接触後（2Q × 2Q）。接触前より離れた':''}`}};
A.bh={h:290,c:[{k:'m',n:'最大磁界 H_m',u:'倍',min:.5,max:1.6,step:.05,v:1.2,d:2},{...T(1,.25,'','',.1,2),hide:1}],draw(g,s){
  const hc=.32,w=.45,Hm=s.m,th=Math.tanh,c=(th((Hm+hc)/w)-th((Hm-hc)/w))/2,up=h=>th((h-hc)/w)+c,dn=h=>th((h+hc)/w)-c,X=map(-1.7,1.7,12,g.W-12),Y=map(-1.15,1.15,275,15);
  {const x=g.x;x.beginPath();for(let i=0;i<=80;i++){const h=-Hm+2*Hm*i/80;x[i?'lineTo':'moveTo'](X(h),Y(up(h)))}for(let i=80;i>=0;i--){const h=-Hm+2*Hm*i/80;x.lineTo(X(h),Y(dn(h)))}x.fillStyle=C.tint;x.fill()}
  g.line(X(-1.7),Y(0),X(1.7),Y(0));g.line(X(0),275,X(0),15);g.plot(up,-Hm,Hm,X,Y,C.ink,2.5);g.plot(dn,-Hm,Hm,X,Y,C.ink,2.5);
  let a=0;for(let i=0;i<200;i++){const h=-Hm+2*Hm*(i+.5)/200;a+=(dn(h)-up(h))*2*Hm/200}
  let lo=-Hm,hi=0;for(let i=0;i<30;i++){const m=(lo+hi)/2;dn(m)<0?lo=m:hi=m}
  g.line(X(0),Y(0),X(0),Y(dn(0)),C.acc,5);g.line(X(lo),Y(0),X(0),Y(0),C.sup,5);g.text('残留磁気',X(0)+8,Y(dn(0))+16,C.acc);g.text('保磁力',X(lo)-6,Y(0)+18,C.sup,'right');
  const t=s.t%1,h=t<.5?-Hm+4*Hm*t:Hm-4*Hm*(t-.5);g.dot(X(h),Y(t<.5?up(h):dn(h)),7);g.text('B',X(0)-8,24,C.ink,'right',15);g.text('H',X(1.7),Y(0)-8,C.ink,'right',15);
  return `ループの面積（1周で失うエネルギー）：最大磁界1.2倍のときを100として <b>${f(a/A.bh.ref*100,0)}</b>`}};
A.bh.ref=(()=>{const hc=.32,w=.45,Hm=1.2,th=Math.tanh,c=(th((Hm+hc)/w)-th((Hm-hc)/w))/2;let a=0;for(let i=0;i<200;i++){const h=-Hm+2*Hm*(i+.5)/200;a+=(th((h+hc)/w)-th((h-hc)/w)-2*c)*2*Hm/200}return a})();
A.circ={h:290,c:[{k:'v',n:'電子の速さ',u:'倍',min:.4,max:1.6,step:.05,v:1,d:2},{k:'b',n:'磁束密度 B',u:'倍',min:.8,max:2,step:.05,v:1,d:2},{...T(60,1,'','',.9,1),hide:1}],draw(g,s){
  const r=62*s.v/s.b,x=g.W/2,y0=262,a=s.t*1.6*s.b,px=x+r*Math.sin(a),py=y0-r+r*Math.cos(a);
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)g.out(g.W*(i+.5)/5,35+j*70,4,C.line);
  g.ring(x,y0-r,r,C.ink,2);g.dot(x,y0,4,C.mute);g.text('出発点',x-10,y0+18,C.mute,'right');
  g.arrow(px,py,px+46*Math.cos(a),py-46*Math.sin(a),C.ink,3);g.arrow(px,py,px-36*Math.sin(a),py-36*Math.cos(a),C.acc,3);g.dot(px,py,9,C.sup);g.text('−',px,py+5,C.bg,'center',15);
  g.text('速度',10,22);g.text('ローレンツ力（中心向き）',52,22,C.acc);g.text('磁界は手前向き',g.W-10,282,C.mute,'right');
  return `半径 r = mv/eB → <b>${f(s.v/s.b)} 倍</b>、周期 T = 2πm/eB → <b>${f(1/s.b)} 倍</b>（速さを変えても周期は同じ）`}};
A.vsel={h:250,c:[{k:'v',n:'電子の速さ（E/B の何倍か）',u:'倍',min:.4,max:1.6,step:.05,v:1.4,d:2},{...T(7,1.6,'','',4,1),hide:1}],draw(g,s){
  const x0=24,k=(g.W-60)/7,d=s.v-1,P=t=>[x0+k*(t+d*Math.sin(t))*1,125-d*85*(1-Math.cos(t))/1.05],t=Math.min(s.t,7),x=g.x;
  g.rect(0,14,g.W,8,C.ink);g.rect(0,228,g.W,8,C.ink);g.line(x0,125,g.W-10,125,C.mute,1,[4,4]);
  x.beginPath();for(let u=0;u<=t;u+=.05)x[u?'lineTo':'moveTo'](...P(u));x.strokeStyle=C.ink;x.lineWidth=2.5;x.stroke();
  const [px,py]=P(t);g.arrow(px,py,px,py+34,C.sup,3);g.arrow(px,py,px,py-34*s.v,C.acc,3);g.dot(px,py,9,C.ink);g.text('磁界の力（初め）evB',8,44,C.acc);g.text('電界の力 eE',8,216,C.sup);
  return Math.abs(d)<.03?'<b>v = E/B</b>：二つの力がつり合い、まっすぐ進む':d>0?'速すぎる：磁界の力が勝って上へ曲がる':'遅すぎる：電界の力が勝って下へ曲がる'}};
A.coil={h:260,c:[{k:'x',n:'中心からの位置 x/a',u:'',min:-3,max:3,step:.05,v:.8,rate:1.1,d:2}],draw(g,s){
  const H=x=>(1+x*x)**-1.5,X=map(-3,3,14,g.W-14),Y=map(0,1.1,150,15),y=205,x=g.x;
  g.line(X(-3),150,X(3),150);g.line(X(0),150,X(0),12,C.mute,1,[4,4]);g.plot(H,-3,3,X,Y,C.acc,3);g.dot(X(s.x),Y(H(s.x)),7);g.text('H(x)',X(0)+6,14,C.acc);
  g.line(X(-3),y,X(3),y,C.mute,1);x.beginPath();x.ellipse(X(0),y,10,38,0,0,TAU);x.strokeStyle=C.ink;x.lineWidth=3;x.stroke();
  g.arrow(X(s.x),y,X(s.x)+8+70*H(s.x),y,C.acc,4);g.dot(X(s.x),y,5,C.ink);g.text('コイル',X(0),256,C.ink,'center');
  return `磁界は中心の <b>${f(100*H(s.x),0)} %</b>。左右どちら側でも、矢印は同じ向き`}};
A.adc={h:280,c:[{k:'x',n:'未知電圧 Vₓ',u:'V',min:.5,max:4,step:.1,v:4,d:1},T(3.05,.7,'経過（T₁の何倍か）','',3,2)],draw(g,s){
  const X=map(0,3.05,34,g.W-10),Y=map(0,4.4,175,20),T2=s.x/2,vo=t=>t<1?s.x*t:Math.max(0,s.x-2*(t-1)),t=s.t;
  g.line(X(0),175,X(3.05),175);g.line(X(0),175,X(0),15);g.line(X(1),215,X(1),20,C.mute,1,[4,4]);g.line(X(1+T2),215,X(1+T2),160,C.mute,1,[4,4]);
  g.plot(vo,0,3.05,X,Y,C.line,2);g.plot(vo,0,Math.max(t,.01),X,Y,C.acc,3.5);g.dot(X(t),Y(vo(t)),6);g.text('積分器の出力',X(0)+5,16,C.mute);
  g.text('T₁（一定）',X(.5),195,C.ink,'center');g.text('T₂',X(1+T2/2),195,C.sup,'center');
  const e=Math.min(t,1+T2);for(let i=0;i<e*20;i++)g.line(X(i/20),240,X(i/20),218,i<20?C.ink:C.sup,1.5);g.line(X(0),240,X(3.05),240,C.mute,1);g.text('クロックパルス',X(0),260,C.mute);
  const n2=Math.round(1000*Math.max(0,Math.min(t-1,T2)));return `N₁ = ${Math.round(1000*Math.min(t,1))}、N₂ = ${n2} → Vₓ = (N₂/1000)×2.0 V = <b>${f(n2/500)} V</b>${t<1+T2?'（計測中）':''}`}};
A.schm={h:280,c:[T(2,.32,'入力の変化（上げて下げる）','',.7,2)],draw(g,s){
  const v=s.t<1?5*s.t:5*(2-s.t),up=s.t<1,hi=up?v<3:v<2,X=map(0,5,40,g.W-20),Y=map(0,5,220,40),o=hi?5:0;
  g.line(X(0),220,X(5)+8,220);g.line(X(0),220,X(0),22);g.text('出力 [V]',X(0)+6,22,C.mute);g.text('入力 [V]',X(5),262,C.mute,'right');
  g.line(X(0),Y(5),X(3),Y(5),C.acc,3);g.line(X(3),Y(5),X(3),Y(0),C.acc,3);g.line(X(3),Y(0),X(5),Y(0),C.acc,3);g.line(X(2),Y(0)-3,X(3),Y(0)-3,C.sup,3);g.line(X(2),Y(0),X(2),Y(5)+5,C.sup,3);g.line(X(0),Y(5)+5,X(2),Y(5)+5,C.sup,3);
  g.arrow(X(3),110,X(3),150,C.acc,3);g.arrow(X(2),150,X(2),110,C.sup,3);g.text('上げるとき',X(3)+8,130,C.acc);g.text('下げるとき',X(2)-8,130,C.sup,'right');[1,2,3,4,5].forEach(i=>g.text(i,X(i),240,C.mute,'center'));
  g.dot(X(v),Y(o),8,C.ink);
  return `${up?'上昇中':'下降中'}　入力 ${f(v)} V、＋端子（しきい値） <b>${hi?3:2} V</b> → 出力 <b>${o} V</b>`}};
A.clip={h:260,c:[{k:'e',n:'直流電源 E',u:'V',min:0,max:9,step:.5,v:5,d:1},T(TAU*2,1.3,'位相 ωt','rad',2,1)],draw(g,s){
  const X=map(0,TAU*2,34,g.W-10),Y=map(-11,11,245,15),vi=t=>10*Math.sin(t),vo=t=>Math.max(vi(t),s.e),t=s.t,on=vi(t)>s.e;
  g.line(X(0),Y(0),X(TAU*2),Y(0));g.line(X(0),245,X(0),15);g.plot(vi,0,TAU*2,X,Y,C.mute,1.5,[5,4]);g.plot(vo,0,TAU*2,X,Y,C.acc,3.5);g.line(X(t),245,X(t),15,C.mute,1);g.dot(X(t),Y(vi(t)),5,C.ink);g.dot(X(t),Y(vo(t)),6);g.text('E',X(0)-8,Y(s.e)+5,C.acc,'right',15);
  return `(a) 直列のダイオード：<b>${on?'導通':'遮断'}</b>　(d) 並列のダイオード：<b>${on?'遮断':'導通'}</b> → 出力 ${f(vo(t),1)} V`}};
A.swing={h:290,c:[{k:'a',n:'信号の振幅',u:'μA',min:0,max:20,step:1,v:10,d:0},{...T(TAU*10,2,'','',1,1),hide:1}],draw(g,s){
  const X=map(0,12,34,g.W-50),Y=map(0,12.6,250,15),ib=30+s.a*Math.sin(s.t),ic=ib/5,v=12-ic;
  for(let i=2;i<=12;i+=2){g.text(i,X(i),268,C.mute,'center');g.text(i,X(0)-6,Y(i)+5,C.mute,'right')}g.line(X(0),250,X(12),250);g.line(X(0),250,X(0),15);
  [10,20,30,40,50,60].forEach(b=>{g.plot(u=>b/5*(1-Math.exp(-u*5)),0,12,X,Y,b==30?C.ink:C.mute,b==30?2.2:1);g.text(b+' μA',X(12)+4,Y(b/5)+5,C.ink,'left',12)});
  g.line(X(0),Y(12),X(12),Y(0),C.acc,2.5);g.line(X(6-s.a/5),Y(6+s.a/5),X(6+s.a/5),Y(6-s.a/5),C.sup,7);g.line(X(v),Y(ic),X(v),250,C.acc,1.5,[4,4]);g.dot(X(v),Y(ic),8);
  g.text('コレクタ電流 [mA]',X(0)+5,12,C.mute);g.text('コレクタ-エミッタ間電圧 [V]',X(12),286,C.mute,'right');
  return `ベース電流 ${f(ib,0)} μA → コレクタ電流 ${f(ic,1)} mA → V<sub>CE</sub> <b>${f(v,1)} V</b>（6 V ± ${f(s.a/5,1)} V）`}};
const layers=(g,L,W,note)=>{ // L=[厚さの割合,比誘電率] 上から
  const tot=L.reduce((a,[d,e])=>a+d/e,0),x1=g.W*.56,X0=g.W*.68,X1=g.W-12,px=v=>X0+(X1-X0)*v;let y=30,v=1;
  g.line(X0,30,X0,230);g.line(X0,230,X1,230);
  L.forEach(([d,e],i)=>{const h=200*d,dv=d/e/tot,y2=y+h,v2=v-dv;g.rect(12,y,x1-12,h,i%2?C.bg:C.tint);if(i)g.line(12,y,x1,y,C.mute,1);
    for(let k=19;k>0;k--){const p=k/20;if(p<v&&p>v2+1e-9)g.line(12,y+h*(v-p)/dv,x1,y+h*(v-p)/dv,C.acc,1.3)}
    g.line(px(v),y,px(v2),y2,C.sup,3);const t='εr = '+(+e.toFixed(2));g.rect(18,y+h/2-10,62,20,C.bg);g.text(t,22,y+h/2+5);y=y2;v=v2});
  g.line(12,30,x1,30,C.ink,4);g.line(12,230,x1,230,C.ink,4);g.text('電位→',X1,250,C.mute,'right');g.text('高さ',X0,20,C.mute,'center')};
A.field=o=>o=='a'?{h:260,c:[{k:'m',opt:['A：積み重ね（直列）','B：並置（並列）'],v:0}],draw(g,s){
  if(!s.m){layers(g,[[1/6,2],[1/3,3],[1/2,6]]);return '等電位線の混み具合が電界の強さ。上から 1.8、1.2、0.6（×V/d）。<b>比誘電率が小さい層ほど強い</b>'}
  const w=g.W-24;let x=12;[[1/6,2],[1/3,3],[1/2,6]].forEach(([p,e],i)=>{const W=w*p;g.rect(x,40,W,150,i%2?C.bg:C.tint);g.rect(x,190,W-3,e*7,C.sup);g.text('εr='+e,x+W/2,62,C.ink,'center',12);x+=W});
  for(let k=1;k<10;k++)g.line(12,40+15*k,g.W-12,40+15*k,C.acc,1.3);g.line(12,40,g.W-12,40,C.ink,4);g.line(12,190,g.W-12,190,C.ink,4);g.text('青い帯の高さ＝電束密度（電荷の濃さ）',12,250,C.sup);
  return '等電位線の間隔はどこも同じ。電界は三つとも V/d で等しく、<b>電荷は比誘電率が大きい所に多く集まる</b>'}}:
 {h:260,c:[{k:'e',n:'固体の比誘電率',u:'',min:1,max:8,step:.01,v:4,d:2}],draw(g,s){layers(g,[[.8,s.e],[.2,1]]);const a=10/(4/s.e+1);
  return `10 kV、空気層1 mmのとき：空気の電界 <b>${f(a,2)} kV/mm</b>、固体 ${f(a/s.e,2)} kV/mm。固体の境界の電位は ${f(a*10,0)} %`}};
A.bar=o=>{const Z={r6:[[['I',90/165,100],['II',40/165,50],['III',35/165,50]],220,150,'A','全体の電流',183.3],v:[[['V₁',18/48,150],['V₂',30/48,300]],480,380,'V','全体の電圧',400],s:[[['A₁',2/7,50],['A₂',5/7,100]],170,120,'A','全体の電流',140]}[o],D=Z[0],M=Math.max(...D.map(d=>d[2]));
  return {h:26+D.length*68,c:[{k:'I',n:Z[4],u:Z[3],min:0,max:Z[1],step:1,v:Z[2],d:0}],draw(g,s){const x0=40,w=g.W-x0-66;let hit='';
  D.forEach(([n,p,m],k)=>{const v=s.I*p,y=24+k*68,over=v>m+.05,W=w*m/M;if(over&&!hit)hit=n;g.text(n,8,y+22,C.ink,'left',16);g.rect(x0,y,W,30,C.line);g.rect(x0,y,W*Math.min(1,v/m),30,over?C.acc:C.sup);g.line(x0+W,y-5,x0+W,y+35,C.ink,2);g.text(f(v,1)+' '+Z[3],x0+W+6,y+21,over?C.acc:C.ink);g.text(`最大目盛 ${m} ${Z[3]}`,x0,y+47,C.mute)});
  return hit?`<b>${hit} が振り切れた。</b>ほかの計器に余裕があっても、これ以上は測れない`:`まだ測れる。最初に振り切れるのは全体が <b>${Z[5]} ${Z[3]}</b> のとき`}}};
A.f16=A.bar('r6');
{const b=A.s13;A.s13=o=>o!='h29'?b:{...b,c:[{...b.c[0],v:6}],draw(g,s){
  const X=map(0,12,36,g.W-52),Y=map(0,3.2,255,15),ic=.25*s.b,vc=9*(1-ic/3);
  for(let i=2;i<=12;i+=2)g.text(i,X(i),273,C.mute,'center');for(let i=1;i<=3;i++){g.line(X(0),Y(i),X(12),Y(i),C.line,1);g.text(i,X(0)-8,Y(i)+5,C.mute,'right')}g.line(X(0),255,X(12),255);g.line(X(0),255,X(0),15);
  [2,4,6,8,10].forEach(q=>{g.plot(v=>.25*q*(1-Math.exp(-v*7)),0,12,X,Y,C.ink,1.5);g.text(q+' μA',X(12)+5,Y(.25*q)+5)});g.line(X(0),Y(3),X(9),Y(0),C.acc,3);g.line(X(vc),Y(ic),X(vc),255,C.acc,1.5,[4,4]);g.dot(X(vc),Y(ic),7);
  g.text('コレクタ電流 [mA]',X(0)+5,12,C.mute);g.text('コレクタ-エミッタ間電圧 [V]',X(12),288,C.mute,'right');
  return `動作点　V<sub>CE</sub> = <b>${f(vc,1)} V</b>、I<sub>C</sub> = ${f(ic)} mA　→　R<sub>B</sub> = 9 V ÷ ${f(s.b,1)} μA = <b>${f(9/s.b)} MΩ</b>`}}}
// 図を組み立てる（回を切り替えるたびに呼ぶ）
let list=[];
function setup(root){
  list.forEach(o=>{ro.unobserve(o.cv);io.unobserve(o.cv)});list=[];
  for(const box of root.querySelectorAll('[data-anim]')){
    const [n,op]=box.dataset.anim.split(':'),a=typeof A[n]=='function'?A[n](op):A[n],s={},cv=box.querySelector('canvas'),out=box.querySelector('.out'),ctl=box.querySelector('.ctl'),id=box.closest('article').id;
    const o={a,s,cv,out,vis:false,play:false,sync:[]};
    for(const c of a.c){s[c.k]=c.v;
      if(c.opt){const d=document.createElement('div');d.className='seg';d.setAttribute('role','group');
        c.opt.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',i==c.v);b.onclick=()=>{s[c.k]=i;[...d.children].forEach((e,j)=>e.setAttribute('aria-pressed',j==i));draw(o)};d.append(b)});ctl.append(d)}
      else{if(c.rate){o.p=c;const b=document.createElement('button');b.type='button';b.className='pl';o.btn=b;b.onclick=()=>{o.play=!o.play;label(o)};ctl.append(b);if(!still){o.play=true;s[c.k]=c.min}label(o)}
        if(!c.hide){const l=document.createElement('label');l.innerHTML=`<span>${c.n.replace(/_(\w)/,'<sub>$1</sub>')}</span><input type="range" id="${id}-${c.k}" min="${c.min}" max="${c.max}" step="${c.step}"><output></output>`;
          const r=l.querySelector('input'),v=l.querySelector('output');r.oninput=()=>{s[c.k]=+r.value;if(c.rate){o.play=false;label(o)}draw(o)};
          o.sync.push(()=>{const q=Math.min(c.max,s[c.k]);r.value=q;v.textContent=q.toFixed(c.d)+(c.u?' '+c.u:'')});ctl.append(l)}}}
    cv.o=o;list.push(o);ro.observe(cv);io.observe(cv)}}
function label(o){o.btn.textContent=o.play?'一時停止':'再生';}
function draw(o){const W=o.cv.clientWidth,H=o.a.h,d=Math.min(3,devicePixelRatio||1);if(!W)return;
  if(o.cv.width!=Math.round(W*d)||o.cv.height!=Math.round(H*d)){o.cv.width=Math.round(W*d);o.cv.height=Math.round(H*d);o.cv.style.height=H+'px'}
  const x=o.cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
  const p=o.p,t=p&&o.s[p.k];if(p)o.s[p.k]=Math.min(t,p.max);
  const h=o.a.draw(pen(x,W,H),o.s);if(p)o.s[p.k]=t;if(o.last!=h)o.out.innerHTML=o.last=h;o.sync.forEach(q=>q())}
const ro=new ResizeObserver(es=>es.forEach(e=>draw(e.target.o))),io=new IntersectionObserver(es=>es.forEach(e=>{e.target.o.vis=e.isIntersecting}),{rootMargin:'60px'});
let last=0;requestAnimationFrame(function tick(n){const dt=Math.min(.05,(n-last)/1000);last=n;
  for(const o of list)if(o.play&&o.vis){const p=o.p;o.s[p.k]+=p.rate*dt;if(o.s[p.k]>p.max+p.rate*1.2)o.s[p.k]=p.min;draw(o)}requestAnimationFrame(tick)});
const redo=()=>{colors();list.forEach(draw)};
new MutationObserver(redo).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',redo);document.fonts?.ready.then(redo);

// 回の切り替え
const cache={},view=$('#view'),home=$('#home'),bar=$('#bar');let now='',seq=0;
const math=r=>{if(window.renderMathInElement)renderMathInElement(r,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,strict:false})};
async function go(){
  const m=location.hash.match(/^#([hr]\d+[fs]?)(?:-(\d+))?$/),id=m&&IDS.includes(m[1])?m[1]:'',me=++seq;
  if(id!=now){
    if(id){home.hidden=true;view.hidden=bar.hidden=false;
      if(!cache[id]){view.innerHTML='<p class="w load">解説を読み込んでいます</p>';
        try{const r=await fetch('y/'+id+'.json');if(!r.ok)throw 0;const [h,...q]=await r.json();cache[id]=h+'<div class="w">'+q.join('')+'</div>'}catch{if(me==seq)view.innerHTML='<p class="w load">読み込めませんでした。通信を確かめて、もう一度開いてください。</p>';now='';return}}
      if(me!=seq)return;view.innerHTML=cache[id];math(view);setup(view)}
    else{view.innerHTML='';setup(view);home.hidden=false;view.hidden=bar.hidden=true}
    now=id;document.querySelectorAll('#bar a').forEach(a=>{const on=a.hash=='#'+id;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');if(on)a.parentNode.scrollLeft=a.offsetLeft-a.parentNode.offsetLeft-20})}
  const t=m&&m[2]&&document.getElementById(id+'-'+m[2]);t?t.scrollIntoView():scrollTo(0,0)}
addEventListener('hashchange',go);
// 答えを隠して解く
const hb=$('#hide');hb.onclick=()=>{const on=document.body.classList.toggle('quiz');hb.setAttribute('aria-pressed',on);hb.textContent=on?'答えを表示':'答えを隠す';document.querySelectorAll('.open').forEach(e=>e.classList.remove('open'));list.forEach(draw)};
document.addEventListener('click',e=>{const b=e.target.closest('.rev');if(b)b.closest('article').classList.add('open')});
// 分野で探す
const fb=$('#fld');fb.onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!='true';[...fb.children].forEach(x=>x.setAttribute('aria-pressed',x==b&&on));
  const k=on?b.dataset.f:'';let n=0;document.querySelectorAll('#mat td a').forEach(a=>{const h=k&&(k=='mv'?a.classList.contains('mv'):a.dataset.f==k);a.classList.toggle('hit',!!h);n+=!!h});$('#cnt').textContent=k?`${b.textContent}：${n}問。色の付いたマスを選ぶと解説へ移ります。`:'マスを選ぶと解説へ移ります。'};
go();
}
