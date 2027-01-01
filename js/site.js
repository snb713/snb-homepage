/* SNB 홈페이지 공용 스크립트. 한국어(index.html)와 영어(en.html)가 함께 쓴다. T(한국어, 영어) */
{
const EN=document.documentElement.lang==='en',T=(k,e)=>EN?e:k;
const $=i=>document.getElementById(i), all=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));

if(!still)document.documentElement.classList.add('line-anim');

/* ---------- 3차원 설비 모형 ----------
   x,z는 바닥, y는 높이. 모든 설비는 볼록한 면의 모음이고, 먼 것부터 그린다. */
const box=(x,z,w,d,h,y=0)=>{const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;return[
 [[a,t,c],[b,t,c],[b,t,e],[a,t,e]],[[a,y,e],[b,y,e],[b,t,e],[a,t,e]],[[b,y,c],[a,y,c],[a,t,c],[b,t,c]],[[b,y,e],[b,y,c],[b,t,c],[b,t,e]],[[a,y,c],[a,y,e],[a,t,e],[a,t,c]]]};
const cyl=(x,z,r,h,r2=r,n=24)=>{const p=(i,R,y)=>[x+R*Math.cos(i/n*6.2832),y,z+R*Math.sin(i/n*6.2832)],f=[Array.from({length:n},(_,i)=>p(i,r2,h))];for(let i=0;i<n;i++)f.push([p(i,r,0),p(i+1,r,0),p(i+1,r2,h),p(i,r2,h)]);return f};
const saw=(x,z,w,d,h,n)=>{const F=[],s=w/n,c=z-d/2,e=z+d/2;for(let i=0;i<n;i++){const a=x-w/2+i*s,b=a+s,t=h+.95;F.push([[a,h,c],[a,h,e],[a,t,e],[a,t,c]],[[a,t,c],[a,t,e],[b,h,e],[b,h,c]],[[a,h,e],[b,h,e],[a,t,e]],[[a,h,c],[a,t,c],[b,h,c]])}return F};
const OBJ=[
 {n:T('공장','Plant'),saw:1,c:[-2.6,0,-2.2],f:[...box(-2.6,-2.2,6,3.6,2.1).slice(1),...saw(-2.6,-2.2,6,3.6,2.1,4)],h:3.2},
 {n:T('히트펌프','Heat pump'),c:[3.4,0,2.4],f:box(3.4,2.4,2.3,1.7,1.25),h:1.25,hot:1,fan:[[2.85,2.4],[3.95,2.4]]},
 {n:T('축열조','Storage'),c:[-.2,0,2.7],f:cyl(-.2,2.7,.95,2.5),h:2.5},
 {n:T('축열조','Storage'),c:[-2.6,0,2.7],f:cyl(-2.6,2.7,.95,2.5),h:2.5,mute:1},
 {n:T('냉각탑','Cooling tower'),c:[3.6,0,-2.6],f:cyl(3.6,-2.6,1.35,2.7,.95),h:2.7},
 {n:T('전력','Power'),c:[6,0,-.1],f:box(6,-.1,1,1.5,1.1),h:1.1},
 {n:T('계측기','Meter'),c:[-5.6,0,2.3],f:box(-5.6,2.3,.9,.9,.9),h:.9}];
const PIPE=[ /* k: 1 열, 0 전기 */
 {k:0,p:[[6,.25,.65],[6,.25,2.4],[4.55,.25,2.4]]},
 {k:1,p:[[2.25,.7,2.4],[.75,.7,2.4]]},
 {k:1,p:[[-1.15,.7,2.7],[-1.65,.7,2.7]]},
 {k:1,p:[[-2.6,1.6,1.75],[-2.6,1.6,.6],[-2.6,1.2,.6],[-2.6,1.2,-.4]]},
 {k:1,p:[[-.2,1.6,1.75],[-.2,1.6,.6],[-.2,1.2,.6],[-.2,1.2,-.4]]},
 {k:1,p:[[2.35,.6,-2.6],[.4,.6,-2.6]]},
 {k:1,p:[[3.4,.4,-1.25],[3.4,.4,1.55]]}];
const LINK=[[5,1,T('전기를 공급','supplies power')],[4,1,T('폐열을 전달','recovers heat')],[1,2,T('열을 저장','stores heat')],[2,0,T('온수를 공급','supplies hot water')],[6,3,T('온도를 측정','measures temperature')],[3,0,''],[6,0,T('전력을 측정','measures power')]];

function scene(cv,o){
 const g=cv.getContext('2d');let W=0,H=0,S=1,dy=0,cx=0,cy=0,yaw=-.62,m=[0,0,0],goal=o.mode||0,t=0;m[goal]=1;
 const P=(x,y,z)=>{const c=Math.cos(yaw),s=Math.sin(yaw),X=x*c-z*s,Z=x*s+z*c;return[cx+X*S,cy+dy+(Z*.5-y*.84)*S,Z]};
 const line=(p,cl)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(cl)g.closePath()};
 const L=o.light,C=L?{f:[198,204,222],a:[48,46,80],edge:'48,46,80',grid:'48,46,80',txt:'#1D1C30',tag:'#fff',am:'223,160,32'}:{f:[92,90,142],a:[24,23,44],edge:'214,218,240',grid:'170,174,214',txt:'#fff',tag:'#302E50',am:'245,185,66'};
 function size(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
  if(o.hero){const n=W<760;S=n?W/15.5:Math.min(W/23.5,H/13.2);cx=n?W*.52:W*.685;cy=n?H*.36:H*.47}else{S=o.mode===2?Math.min(W/16.5,H/12.4):Math.min(W/15.5,H/9.4);cx=W/2;cy=H*.6}}
 function shade(f){const[a,b,c]=f,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;const w=[Math.sin(yaw)*.84,.5,Math.cos(yaw)*.84],k=(n[0]*w[0]+n[1]*w[1]+n[2]*w[2]<0?-1:1)/l,q=[-.12,.82,.56];return Math.max(0,(n[0]*q[0]+n[1]*q[1]+n[2]*q[2])*k)}
 function solids(up,wire){const lift=up||0;
  OBJ.map(b=>[P(...b.c)[2],b]).sort((a,b)=>a[0]-b[0]).forEach(([,b])=>{
   const F=b.f.map(f=>{const q=f.map(v=>P(v[0],v[1]+lift,v[2]));let A=0;q.forEach((p,i)=>{const r=q[(i+1)%q.length];A+=p[0]*r[1]-r[0]*p[1]});return{f,q,A,z:q.reduce((s,p)=>s+p[2],0)/q.length+f.reduce((s,p)=>s+p[1],0)/f.length*.6}}).sort((a,b)=>a.z-b.z);
   F.forEach(({f,q})=>{line(q,1);
    if(wire){g.strokeStyle=`rgba(${C.am},${.75*wire})`;g.lineWidth=1.1;g.stroke();g.fillStyle=`rgba(${C.am},${.05*wire})`;g.fill();return}
    const k=.18+.82*shade(f),d=1-.62*m[1],hot=b.hot?m[0]:0,am=[245,185,66];
    const col=[0,1,2].map(i=>{let v=C.a[i]+(C.f[i]-C.a[i])*k;v=v+(am[i]*(.55+.45*k)-v)*hot;return Math.round(v)});
    g.fillStyle=L?`rgb(${col})`:`rgb(${col.map((v,i)=>Math.round(C.a[i]+(v-C.a[i])*d))})`;if(L&&m[1]>.1)g.globalAlpha=1-.35*m[1];g.fill();g.globalAlpha=1;
    if(f.length<5){g.strokeStyle=b.f.length>12&&!b.saw?g.fillStyle:`rgba(${C.edge},.42)`;g.lineWidth=1;g.stroke()}else{g.strokeStyle=`rgba(${C.edge},.5)`;g.stroke()}});
   if(b.fan&&!wire)b.fan.forEach(([x,z])=>{const n=28,R=.46;line(Array.from({length:n},(_,i)=>P(x+R*Math.cos(i/n*6.2832),b.h+.01,z+R*Math.sin(i/n*6.2832))),1);g.fillStyle='#17162B';g.fill();
     for(let k=0;k<4;k++){const a=t*3+k*1.5708;line([P(x,b.h+.02,z),P(x+R*.88*Math.cos(a),b.h+.02,z+R*.88*Math.sin(a)),P(x+R*.88*Math.cos(a+.6),b.h+.02,z+R*.88*Math.sin(a+.6))],1);g.fillStyle='#F5B942';g.fill()}})
  })}
 function at(p,u){let n=0;const s=p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1],q[2]-p[i][2]));let T=s.reduce((a,b)=>a+b,0)*u;for(;n<s.length-1&&T>s[n];n++)T-=s[n];const k=Math.min(1,T/s[n]),a=p[n],b=p[n+1];return[0,1,2].map(i=>a[i]+(b[i]-a[i])*k)}
 function draw(){if(!W)return;dy=S*(m[1]*1.4+m[2]*(o.hero?2.7:1.7));g.clearRect(0,0,W,H);
  g.lineWidth=1;for(let i=-10;i<=10;i++){const a=.2*(1-Math.abs(i)/11);g.strokeStyle=`rgba(${C.grid},${L?a*.8:a})`;line([P(i,0,-8),P(i,0,8)]);g.stroke();if(Math.abs(i)<=8){line([P(-10,0,i),P(10,0,i)]);g.stroke()}}
  PIPE.forEach(q=>{line(q.p.map(v=>P(...v)));g.lineJoin='round';g.lineCap='round';g.lineWidth=S*.16;const w=m[0];g.strokeStyle=q.k?`rgba(${C.am},${.22+.5*w})`:`rgba(${L?'48,46,80':'255,255,255'},${.22+.35*w})`;g.stroke()});
  solids();
  if(m[0]>.02)PIPE.forEach((q,j)=>{for(let i=0;i<3;i++){const p=P(...at(q.p,((t*.28+i/3+j*.13)%1)));g.beginPath();g.arc(p[0],p[1],S*.1,0,7);g.fillStyle=q.k?`rgba(${L?'48,46,80':'255,240,205'},${m[0]})`:`rgba(${L?'223,160,32':'255,255,255'},${m[0]})`;g.fill()}});
  if(m[1]>.02){const w=m[1],N=OBJ.map((b,i)=>P(b.c[0],b.h+1.5+(i%3)*.35,b.c[2]));
   OBJ.forEach((b,i)=>{const a=P(b.c[0],b.h,b.c[2]);g.strokeStyle=`rgba(${C.edge},${.45*w})`;g.setLineDash([3,4]);line([a,N[i]]);g.stroke();g.setLineDash([])});
   LINK.forEach(([a,b],j)=>{const p=N[a],q=N[b];g.strokeStyle=`rgba(${C.am},${.85*w})`;g.lineWidth=1.6;line([p,q]);g.stroke();const u=(t*.35+j*.19)%1;g.beginPath();g.arc(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,3.4,0,7);g.fillStyle=`rgba(${L?'48,46,80':'255,255,255'},${w})`;g.fill()});
   const fs=W<560?13:15;g.textBaseline='middle';g.textAlign='center';g.globalAlpha=w;
   if(W>=700){g.font=`400 13px 'IBM Plex Sans KR',sans-serif`;LINK.forEach(([a,b,s])=>{if(!s)return;const x=(N[a][0]+N[b][0])/2,y=(N[a][1]+N[b][1])/2,l=g.measureText(s).width+12;g.fillStyle=L?'#EDEFF5':'#17162B';g.fillRect(x-l/2,y-10,l,20);g.fillStyle=L?'#5C4310':'#F5D48E';g.fillText(s,x,y+1)})}
   g.font=`500 ${fs}px 'IBM Plex Sans KR',sans-serif`;
   OBJ.forEach((b,i)=>{const p=N[i];if(b.mute){g.beginPath();g.arc(p[0],p[1],6,0,7);g.fillStyle=`rgb(${C.am})`;g.fill();return}const l=g.measureText(b.n).width+20;g.fillStyle=b.hot?`rgb(${C.am})`:'#fff';g.fillRect(p[0]-l/2,p[1]-fs,l,fs*2);g.fillStyle='#1D1C30';g.fillText(b.n,p[0],p[1]+1)});g.globalAlpha=1}
  if(m[2]>.02){const w=m[2],u=o.hero?3.9:3.3,d=u*w;
   [[-5.6,-4],[7,-4],[7,4],[-6.4,4]].forEach(([x,z])=>{g.strokeStyle=`rgba(${C.am},${.5*w})`;g.setLineDash([2,5]);line([P(x,0,z),P(x,d,z)]);g.stroke();g.setLineDash([])});
   line([P(-6.6,d,-4.4),P(7.2,d,-4.4),P(7.2,d,4.2),P(-6.6,d,4.2)],1);g.fillStyle=L?`rgba(255,255,255,${.62*w})`:`rgba(23,22,43,${.6*w})`;g.fill();g.strokeStyle=`rgba(${C.am},${.7*w})`;g.lineWidth=1.2;g.stroke();
   solids(d,w);
   const s=-6.6+13.8*((t*.12)%1);line([P(s,0,-4.4),P(s,0,4.2),P(s,d+3,4.2),P(s,d+3,-4.4)],1);g.fillStyle=`rgba(${C.am},${.1*w})`;g.fill();g.strokeStyle=`rgba(${C.am},${.6*w})`;g.stroke()}
 }
 const step=dt=>{t+=dt;yaw=-.62+Math.sin(t*.12)*.2;for(let i=0;i<3;i++)m[i]+=((i===goal?1:0)-m[i])*Math.min(1,dt*4)};
 return{size,draw,step,go(i,now){goal=i;if(now){m=[0,0,0];m[i]=1}}}
}

/* 첫 화면 */
const hero=scene($('scene'),{hero:1}),mb=all('.modes [data-m]');let mode=0,run=!still,seen=true,clock=0,last=0;const HOLD=9;
const setMode=i=>{mode=i;clock=0;hero.go(i,still);mb.forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);b.style.setProperty('--p',run?0:1)});if(!run){hero.go(i,1);hero.draw()}};
mb.forEach((b,i)=>b.addEventListener('click',()=>setMode(i)));
const icon=()=>{$('pIcon').setAttribute('d',run?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 2l13 8-13 8z');$('pause').setAttribute('aria-label',run?T('움직임 멈추기','Pause motion'):T('움직임 재생','Play motion'))};
const loop=n=>{if(!run||!seen)return;const dt=Math.min(.05,(n-last)/1000||0);last=n;clock+=dt;if(clock>HOLD)setMode((mode+1)%3);mb[mode].style.setProperty('--p',clock/HOLD);hero.step(dt);hero.draw();requestAnimationFrame(loop)};
const play=()=>{last=performance.now();requestAnimationFrame(loop)};
$('pause').addEventListener('click',()=>{run=!run;icon();if(run)play();else mb[mode].style.setProperty('--p',1)});
const fit=()=>{hero.size();hero.draw();all('.pane:not([hidden]) canvas').forEach(c=>{c.s.size();c.s.draw()})};
addEventListener('resize',fit);
const io=new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!seen){seen=v;if(run)play()}seen=v});io.observe($('hero'));

/* 사업 범위: 300/600 굵기 대비 + 연결선 */
const WORK=T([
 [['에너지','전환',0],'공장과 건물의 에너지 전환을 함께 다룹니다. 고효율 설비 도입을 검토하고, 절감량 산정과 측정·검증(M&V)을 수행합니다. 기술 보고서와 통계를 정리해 공개합니다.',['고효율 설비 도입 검토','건물 에너지 전환: 냉난방·급탕의 고효율화와 전기화 검토','절감량 산정과 측정·검증(M&V)','기술 보고서와 통계 공개']],
 [['산업','AI',1],'설비 데이터의 의미와 관계를 온톨로지로 정리하고, 딥러닝을 부하 예측과 이상 진단, 운전 최적화에 적용합니다.',['설비 데이터 온톨로지','딥러닝 기반 부하 예측과 이상 진단','운전 최적화']],
 [['디지털','트윈',0],'설비를 가상 모델로 옮겨 도입 효과를 미리 계산하고, 실제 운전 결과와 비교합니다.',['설비의 가상 모델 구성','도입 효과 사전 계산','실제 운전과 비교']]
],[
 [['Energy','transition',0],'We cover the energy transition of both plants and buildings. We assess high-efficiency equipment and carry out savings estimates and measurement & verification (M&V). We compile and publish technical reports and statistics.',['High-efficiency equipment assessment','Building energy transition: efficient, electrified heating, cooling and hot water','Savings estimates and M&V','Open technical reports and statistics']],
 [['Industrial','AI',1],'We organize the meaning and relationships of equipment data as an ontology, and apply deep learning to load forecasting, fault diagnosis and operational optimization.',['Equipment data ontology','Load forecasting and fault diagnosis with deep learning','Operational optimization']],
 [['Digital','twin',0],'We model equipment virtually to estimate the effect of an upgrade in advance, then compare it with actual operation.',['Virtual equipment models','Upgrade effects estimated in advance','Comparison with actual operation']]]);
const wb=[];WORK.forEach(([[a,bTxt,isEn],d,p],i)=>{
 const full=a+' '+bTxt,li=el('li'),h=el('h3'),b=el('button'),lbl=el('span','w-lbl'),wire=el('span','w-wire'),pane=el('div','pane'),cv=el('canvas'),tx=el('div'),ul=el('ul','pts');
 lbl.append(el('span','w-thin',a),' ',el('strong','w-bold'+(isEn?' w-en':''),bTxt));
 wire.setAttribute('aria-hidden','true');
 b.type='button';b.setAttribute('aria-controls',pane.id='w'+i);b.append(lbl,wire);
 b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M24 4v40M4 24h40"/></svg>');
 cv.setAttribute('role','img');cv.setAttribute('aria-label',full+T('을 나타낸 설비 모형',' shown on a model plant'));cv.s=scene(cv,{light:1,mode:i});cv.s.step(.9);
 p.forEach(x=>ul.append(el('li','',x)));tx.append(el('p','',d),ul);pane.append(cv,tx);h.append(b);li.append(h,pane);$('workList').append(li);wb.push([li,b,pane,cv]);
 b.addEventListener('click',()=>open(b.getAttribute('aria-expanded')==='true'?-1:i))});
const open=i=>wb.forEach(([li,b,p,c],k)=>{const on=k===i;li.classList.toggle('is-open',on);b.setAttribute('aria-expanded',on);p.hidden=!on;if(on){c.s.size();c.s.draw()}});

/* 선언문: 핵심어(.kw) 밑선과 굵기 유지 + 스크롤에 맞춰 단어별 짙어짐 */
const sp=$('say').querySelector('p'),ws=[],kws=[];
[...sp.childNodes].forEach(node=>{
 if(node.nodeType===3){
  const parts=node.textContent.split(/(\s+)/);
  const frag=document.createDocumentFragment();
  parts.forEach(part=>{if(!part)return;if(/^\s+$/.test(part))frag.append(part);else{const s=el('span','sw',part);ws.push(s);frag.append(s)}});
  sp.replaceChild(frag,node);
 }else if(node.nodeType===1&&node.classList.contains('kw')){
  const parts=node.textContent.split(/(\s+)/),start=ws.length;
  node.textContent='';
  parts.forEach(part=>{if(!part)return;if(/^\s+$/.test(part))node.append(part);else{const s=el('span','sw',part);ws.push(s);node.append(s)}});
  kws.push({el:node,at:start});
 }
});

/* 구역 연결선 스크롤 드로우 */
const traces=all('.tr');
const updateTraces=()=>{
 if(still)return;
 const mid=innerHeight*.72,atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-24;
 traces.forEach(tr=>{
  const sec=tr.parentElement,r=sec.getBoundingClientRect(),type=tr.dataset.tr;
  const p=atEnd?1:(sec.id==='hero'?clamp((innerHeight-r.top)/Math.max(1,r.height),.35,1):clamp((mid-r.top)/Math.max(1,r.height),0,1));
  tr.style.setProperty('--p',p.toFixed(4));
  if(type==='rail'){
   all('.nd-dot,.nd-tri',tr).forEach((nd,idx)=>{nd.classList.toggle('lit',sec.id==='hero'?(idx===0||p>.52):p>(tr.classList.contains('tr-end')?.9:.14))});
  }else if(type==='bridge'){
   const p1=clamp(p/.24),p2=clamp((p-.22)/.16),p3=clamp((p-.36)/.18),p4=clamp((p-.52)/.48);
   tr.style.setProperty('--p1',p1.toFixed(4));tr.style.setProperty('--p2',p2.toFixed(4));
   tr.style.setProperty('--p3',p3.toFixed(4));tr.style.setProperty('--p4',p4.toFixed(4));
   const a=tr.querySelector('.nd-a'),b=tr.querySelector('.nd-b');
   if(a)a.classList.toggle('lit',p>.03);
   tr.classList.toggle('tri-lit',p>.28);
   if(b)b.classList.toggle('lit',p>.52);
  }else if(type==='elbow'){
   const p1=clamp(p/.74),p2=clamp((p-.72)/.22),p3=clamp((p-.92)/.08);
   tr.style.setProperty('--p1',p1.toFixed(4));tr.style.setProperty('--p2',p2.toFixed(4));tr.style.setProperty('--p3',p3.toFixed(4));
   const a=tr.querySelector('.nd-a'),b=tr.querySelector('.nd-b');
   if(a)a.classList.toggle('lit',p>.72);
   if(b)b.classList.toggle('lit',p>.92);
  }
 });
};

const onScroll=()=>{
 const r=sp.getBoundingClientRect(),k=still?1:(innerHeight*.86-r.top)/(innerHeight*.5+r.height*.4);
 ws.forEach((s,i)=>s.classList.toggle('off',i/ws.length>k));
 kws.forEach(({el:node,at})=>node.classList.toggle('kw-on',still||at/ws.length<=k));
 $('hd').classList.toggle('light',$('hero').getBoundingClientRect().bottom<80);
 updateTraces();
};
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',updateTraces);

/* 발간물 목록은 js/pubs.js에 있다 */
const CATS=[T('전체','All'),...SNB_CATS.map(c=>T(...c))],PUBS=SNB_PUBS.map(p=>({...p,ko:p.title[0],title:T(...p.title),d:p.d&&T(...p.d),cat:CATS[p.key]}));let cat=0,items=[];
try{items=JSON.parse(localStorage.getItem('snb-shelf')||'[]')}catch(e){}if(!Array.isArray(items))items=[];
const norm=s=>s.toLowerCase().replace(/[·\-]/g,' ').trim();
CATS.forEach((c,i)=>{const b=el('button','',c);b.type='button';b.addEventListener('click',()=>{cat=i;pubs()});$('tabs').append(b)});
function pubs(){const q=norm($('q').value),QS=q.split(/\s+/).filter(Boolean),R=PUBS.filter(p=>(cat===0||p.key===cat)&&QS.every(w=>norm(p.title+' '+p.cat+' '+(p.d||'')).includes(w)));
 all('button',$('tabs')).forEach((b,i)=>b.setAttribute('aria-pressed',i===cat));const L=$('pubList');L.textContent='';$('pubStatus').textContent=T('발간물 '+R.length+'건',R.length+' publications');
 if(!R.length){const p=el('p','none',T('일치하는 발간물이 없습니다. 다른 검색어나 분야를 골라 주세요.','No publications match. Try another word or field.'));L.append(p);return}
 R.forEach((p,i)=>{const a=el('article','tile'+(i===0?' big':'')+(i===2?' amb':'')+(R.length===1?' one':'')),h=el('h3');if(p.soon)h.textContent=p.title;else{const k=el('a','',p.title);k.href=p.href;h.append(k)}a.append(el('small','',p.cat),h);if(p.d&&i===0){const d=el('p','',p.d);d.style.cssText='margin-top:16px;max-width:34em;color:#D3D5E6';a.append(d)}
  const f=el('div','ft');f.append(el('b','',p.soon?T('준비 중','In preparation'):p.meta));if(!p.soon){const s=el('button','save',items.includes(p.ko)?T('담김','Saved'):T('담기','Save'));s.type='button';s.addEventListener('click',()=>tog(p.ko));f.append(s)}a.append(f);L.append(a)})}
function tog(t){const i=items.indexOf(t);i<0?items.push(t):items.splice(i,1);try{localStorage.setItem('snb-shelf',JSON.stringify(items))}catch(e){}shelf();pubs()}
function shelf(){$('shelfN').textContent=items.length;const u=$('shelfList');u.textContent='';if(!items.length)u.append(el('li','',T('아직 담은 자료가 없습니다.','Nothing saved yet.')));items.forEach(t=>{const p=PUBS.find(x=>x.ko===t),l=el('li','',p?p.title:t),b=el('button','',T('빼기','Remove'));b.addEventListener('click',()=>tog(t));l.append(b);u.append(l)})}
$('searchForm').addEventListener('submit',e=>{e.preventDefault();pubs()});$('q').addEventListener('input',pubs);
$('shelfBtn').addEventListener('click',e=>{const s=$('shelf');s.hidden=!s.hidden;e.currentTarget.setAttribute('aria-expanded',!s.hidden)});
$('goFind').addEventListener('click',()=>{$('pubs').scrollIntoView();$('q').focus({preventScroll:true})});
const menu=o=>{$('nav').classList.toggle('open',o);$('menuBtn').setAttribute('aria-expanded',o);$('menuBtn').setAttribute('aria-label',o?T('메뉴 닫기','Close menu'):T('메뉴 열기','Open menu'))};
$('menuBtn').addEventListener('click',()=>menu(!$('nav').classList.contains('open')));$('nav').addEventListener('click',()=>menu(false));addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

/* 계산기 */
const v=i=>parseFloat($(i).value),f=x=>x.toLocaleString(T('ko-KR','en-US'),{maximumFractionDigits:1});
const out=(o,t,n,u,s)=>{o.textContent='';o.append(el('span','t',t));if(n!=null){const b=el('span','n',n);b.append(el('em','',u));o.append(b)}if(s)o.append(el('span','t',s))};
const bar=(b,k,p,x,y)=>{b.children[0].style.width=p+'%';b.children[1].style.width=100-p+'%';k.textContent='';k.append(el('span','',x),el('span','',y))};
function hp(){const q=v('hq'),c=v('hc');if(!(q>=0&&c>0)){out($('ho'),T('열량은 0 이상, COP는 0보다 큰 값으로 입력하세요.','Enter a heat demand of 0 or more and a COP above 0.'));bar($('hb'),$('hk'),0,'','');$('hb').children[1].style.width=0;return}const e=q/c;out($('ho'),T('전력 사용량','Electricity used'),f(e),'kWh');if(c>=1)bar($('hb'),$('hk'),100/c,T('전기 ','Electricity ')+f(e)+' kWh',T('주변에서 얻는 열 ','Ambient heat ')+f(q-e)+' kWh');else bar($('hb'),$('hk'),100,T('전기 ','Electricity ')+f(e)+' kWh',T('COP가 1보다 작으면 주변에서 얻는 열이 없습니다','No ambient heat is gained below COP 1'))}
function mv(){const b=v('mb'),a=v('ma'),e=v('me');if(!(b>0&&a>=0)){out($('mo'),T('기준값과 실측값을 입력하세요.','Enter a baseline and a measured value.'));bar($('mbx'),$('mk'),0,'','');$('mbx').children[1].style.width=0;return}const s=b-a;out($('mo'),s<0?T('실측값이 기준값보다 큽니다','Measured use is above the baseline'):T('절감량','Energy saved'),f(s),'kWh',T('절감률 ','Savings rate ')+f(s/b*100)+'%'+(e>0?T(' · 탄소 감축 ',' · CO₂ avoided ')+f(s*e)+' kgCO₂':''));bar($('mbx'),$('mk'),Math.min(100,a/b*100),T('실측 ','Measured ')+f(a)+' kWh',s>=0?T('절감 ','Saved ')+f(s)+' kWh':'')}
['hq','hc'].forEach(i=>$(i).addEventListener('input',hp));['mb','ma','me'].forEach(i=>$(i).addEventListener('input',mv));
all('.seg button').forEach(b=>b.addEventListener('click',()=>all('.seg button').forEach(x=>{x.setAttribute('aria-pressed',x===b);$(x.dataset.c).hidden=x!==b})));

fit();icon();setMode(0);hero.go(0,1);hero.step(.6);hero.draw();if(run)play();open(0);pubs();shelf();hp();mv();onScroll();
if(document.fonts)document.fonts.ready.then(fit);
}
