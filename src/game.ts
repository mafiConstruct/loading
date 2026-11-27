// @ts-nocheck
// Sandbox compatibility: hosted viewer blocks Web Storage (game does not use it); nothing needed.

const P=['#000000','#ffffff','#68372b','#70a4b2','#6f3d86','#588d43','#352879','#b8c76f','#6f4f25','#433900','#9a6759','#444444','#6c6c6c','#9ad284','#6c5eb5','#959595'];
const q=new URLSearchParams(location.search);let seed=+q.get('seed')||7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const cv=document.getElementById('c'),x=cv.getContext('2d');
const COLS=[2,3,4,5,7,10]; // candidate platform colours (C64 palette indices)
const G=window.G={t:0,mode:'title',px:60,py:100,vy:0,ground:false,lives:3,pct:0,solid:2,next:3,warn:0,sw:0,plats:[],score:0,dead:0,speed:0.9,over:0,input:{l:0,r:0,j:0},log:[]};
const LANES=[88,110,132,154];
G.scroll=0;G.segs=[];G.segEnd=0;G.lane=1;
function colourAfter(c){let n;do{n=COLS[Math.floor(rnd()*COLS.length)]}while(n===c);return n}
function genSeg(){ // one segment = one rule colour; a guaranteed walkable chain of that colour plus decoys of other colours
 const sc=G.segs.length?colourAfter(G.segs[G.segs.length-1].c):COLS[Math.floor(rnd()*COLS.length)]; const x0=G.segEnd, trk=Math.min(2,Math.floor(x0/1800)), len=(trk===2?230:300)+Math.floor(rnd()*100);
 G.segs.push({c:sc,x0,x1:x0+len});
 let x=x0; while(x<x0+len){const w=trk===2?28+Math.floor(rnd()*4)*4:(trk===1?30:36)+Math.floor(rnd()*4)*8; const dl=trk===1?(rnd()<0.5?-1:1):Math.floor(rnd()*3)-1; G.lane=Math.max(0,Math.min(3,G.lane+dl));
  G.plats.push({x,y:LANES[G.lane],w,c:sc});
  if(rnd()<0.7){const dlane=(G.lane+1+Math.floor(rnd()*3))%4; G.plats.push({x:x+Math.floor(rnd()*20)-10,y:LANES[dlane],w:30+Math.floor(rnd()*3)*8,c:colourAfter(sc)})}
  x+=w+(trk===2?22+Math.floor(rnd()*18):14+Math.floor(rnd()*16))}
 if(trk===2){const hs=G.plats.filter(p=>p.c===sc&&p.x>=x0-12);const l=hs[hs.length-1];if(l&&l.x+l.w<x0+len+6)l.w=Math.min(64,x0+len+6-l.x)}
 G.segEnd=x0+len+0; }
function segAt(wx){for(const sg of G.segs)if(wx>=sg.x0&&wx<sg.x1)return sg;return G.segs[G.segs.length-1]}
function reset(){G.jb=0;G.coy=0;G.pj=0;G.t=0;G.px=60;G.py=90;G.vy=0;G.lives=3;G.pct=0;G.plats=[];G.segs=[];G.segEnd=0;G.scroll=0;G.warn=0;G.dead=0;G.lane=1;G.dust=[];
 genSeg();genSeg();G.plats.unshift({x:-40,y:LANES[1],w:170,c:G.segs[0].c});G.solid=G.segs[0].c;G.next=G.segs[1].c;}
function tick(){ if(G.mode==='done'||G.mode==='over'){G.mt=(G.mt||0)+1;const held=G.input.j||G.input.l||G.input.r;G.idle=held?0:(G.idle||0)+1;G.arm=G.arm||(G.mt>(G.mode==='done'?430:45)&&G.idle>20)}else{G.mt=0;G.idle=0;G.arm=0}
 if(G.mode==='title'){if(G.input.j||G.start){G.start=0;G.mode='play';reset()}return}
 if(G.mode!=='play')return; G.t++;if(G.dust){for(const d of G.dust){d.x+=d.vx;d.y+=d.vy;d.vy+=0.05;d.t--}G.dust=G.dust.filter(d=>d.t>0)}
 const SP=1.0; G.speed=SP; G.scroll+=SP;
 while(G.segEnd<G.scroll+700)genSeg();
 if(!window.__noFilter)G.plats=G.plats.filter(p=>p.x+p.w>G.scroll-20);
 const wx=G.scroll+G.px+5, sg=segAt(wx); G.solid=sg.c; const nx=G.segs[G.segs.indexOf(sg)+1]; const wprev=G.warn;G.warn=(nx&&sg.x1-wx<170)?1:0;if(G.warn&&!wprev)sfx('warn');if(!G.warn&&wprev)sfx('switch'); G.next=nx?nx.c:sg.c;
 const i=G.input; if(G.dead>0){G.dead--;if(!G.dead){const p=G.plats.find(p=>p.x-G.scroll>40&&p.x-G.scroll<200&&p.c===G.solid);G.px=p?p.x-G.scroll+8:60;G.py=p?p.y-14:60;G.vy=0}return}
 if(i.l){G.px-=1.4;G.faceL=1} if(i.r){G.px+=1.4;G.faceL=0} G.px=Math.max(0,Math.min(300,G.px));
 G.vy+=0.22; const oy=G.py; G.py+=G.vy; G.ground=false;
 if(G.landT>0)G.landT--;
 if(G.vy>=0)for(const p of G.plats){const sx=p.x-G.scroll; if(p.c===G.solid&&G.px+10>sx&&G.px<sx+p.w&&oy+14<=p.y+1&&G.py+14>=p.y){if(G.vy>1.5){G.landT=6;sfx('land');G.dust=G.dust||[];const n=G.vy>4?6:4;for(let q=0;q<n;q++)G.dust.push({x:G.scroll+G.px+5,y:p.y,vx:(q%2?1:-1)*(0.4+q*0.15),vy:-0.5-(q%3)*0.2,t:14})}G.py=p.y-14;G.vy=0;G.ground=true;break}}
 if(i.j&&!G.pj)G.jb=6; G.pj=i.j; if(G.jb>0)G.jb--; if(G.ground)G.coy=6; else if(G.coy>0)G.coy--;
 if(G.jb>0&&G.coy>0){G.vy=-4.4;G.ground=false;G.jb=0;G.coy=0;sfx('jump')}

 G.pct+=0.0185; if(G.pct>=100){G.pct=100;G.mode='done';G.endT=-50;sfx('done')}
 if(G.px<=0||G.py>205){G.lives--;G.log.push('fell '+Math.round(G.pct));G.dead=45;sfx('fall');if(G.lives<=0){G.mode='over'}}
}

// ---- audio: small WebAudio synth, no files. sfx(name) is a no-op until the first key (browser rule).
const AU={ctx:null};function au(){if(!AU.ctx){try{AU.ctx=new (window.AudioContext||window.webkitAudioContext)();AU.m=AU.ctx.createGain();AU.m.gain.value=0.5;AU.m.connect(AU.ctx.destination)}catch(e){}}return AU.ctx}
function tone(c,t0,f0,f1,dur,type,vol,dest){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(dest);o.start(t0);o.stop(t0+dur+0.02)}
const SFX={jump:c=>[[300,620,0.09,'square',0.5]],land:c=>[[120,70,0.06,'triangle',0.6]],warn:c=>[[880,880,0.07,'square',0.35],[0,0]],switch:c=>[[220,440,0.12,'sawtooth',0.4]],fall:c=>[[400,60,0.35,'sawtooth',0.5]],done:c=>[[523,523,0.1,'square',0.4],[659,659,0.1,'square',0.4],[784,784,0.2,'square',0.4]]};

const mf=m=>440*Math.pow(2,(m-69)/12);
const PROG=[[[57,0],[53,1],[48,1],[55,1]],[[53,1],[55,1],[57,0],[57,0]],[[50,0],[46,1],[53,1],[48,1]],[[57,0],[53,1],[48,1],[55,1]],[[53,1],[48,1],[57,0],[48,1]]];
function barNotes(tr,bar){const [root,maj]=PROG[tr][bar%4],ch=[0,maj?4:3,7],L=[],st=0.125;
 if(tr===4){for(const n of ch)L.push([0,mf(root+n+12),mf(root+n+12),1.9,'triangle',0.09]);L.push([0,mf(root-12),mf(root-12),1.9,'sine',0.14]);if(bar===3)L.push([0.5,mf(root+24),mf(root+24),1.4,'square',0.04]);return L}
 if(tr===3){for(let k=0;k<16;k+=2){const n=root+ch[[0,2,1,2][(k>>1)%4]]+12;L.push([k*st,mf(n),mf(n),st*1.6,'square',0.04])}
  L.push([0,mf(root-24),mf(root-24),st*6,'triangle',0.13]);L.push([st*8,mf(root-24),mf(root-24),st*6,'triangle',0.13]);
  for(const [k,d] of [[0,2],[6,1],[10,0],[12,1]])L.push([k*st,mf(root+ch[d]+24),mf(root+ch[d]+24),st*3,'square',0.06]);return L}
 for(let k=0;k<16;k++){const o=k*st;
  let idx=tr===1?[0,2,1,2][k%4]:[0,1,2,1][k%4];const n=root+ch[idx]+12*((tr===1?(k>>1)&1:(k>>3)&1)+1);
  L.push([o,mf(n),mf(n),st*0.9,'square',tr===2?0.05:0.06]);
  if(k%4===0)L.push([o,mf(root-24),mf(root-24),st*3,'triangle',0.13]);
  if(tr===2&&k%8===0)L.push([o,120,40,0.12,'sine',0.2]);
  if(tr>=1&&k%4===2)L.push([o,mf(root+ch[2]+24),mf(root+ch[2]+24),st*0.6,'sawtooth',0.02])}
 return L}
const MU={next:0,bar:0,tr:-1};
function musicTick(){if(q.get('manual')||!AU.ctx||AU.ctx.state!=='running')return;const c=AU.ctx;
 const tr=G.mode==='play'?Math.min(2,Math.floor(G.pct/33.4)):(G.mode==='title'||G.mode==='story')?3:G.mode==='done'?4:-1;if(tr<0){MU.tr=-1;return}
if(tr!==MU.tr){MU.tr=tr;MU.bar=0;MU.next=Math.max(MU.next,c.currentTime+0.05)}
 while(MU.next<c.currentTime+0.5&&!(tr===4&&MU.bar>=4)){for(const n of barNotes(tr,MU.bar))tone(c,MU.next+n[0],n[1],n[2],n[3],n[4],n[5],AU.m);MU.next+=2;MU.bar++}}
setInterval(musicTick,100);
window.renderMusic=async function(tr){const c=new OfflineAudioContext(1,44100*8,44100);const m=c.createGain();m.gain.value=0.5;m.connect(c.destination);for(let b=0;b<4;b++)for(const n of barNotes(tr,b))tone(c,b*2+n[0],n[1],n[2],n[3],n[4],n[5],m);const buf=await c.startRendering();const d=buf.getChannelData(0);let pk=0,sq=0;for(const v of d){pk=Math.max(pk,Math.abs(v));sq+=v*v}return {track:tr,peak:+pk.toFixed(3),rms:+Math.sqrt(sq/d.length).toFixed(4),clipped:pk>=0.99}};
function play(name,c,dest,t){const L=SFX[name]();let at=t;for(const n of L){if(n[0]>0)tone(c,at,n[0],n[1],n[2],n[3],n[4],dest);at+=n[2]+0.02}}
function sfx(name){if(q.get('manual')&&!window.__au)return;const c=au();if(!c)return;if(c.state==='suspended')c.resume();play(name,c,AU.m,c.currentTime)}
window.renderSfx=async function(name){const c=new OfflineAudioContext(1,44100*1.2,44100);const m=c.createGain();m.gain.value=0.5;m.connect(c.destination);play(name,c,m,0);const b=await c.startRendering();const d=b.getChannelData(0);let pk=0,sq=0;for(const v of d){pk=Math.max(pk,Math.abs(v));sq+=v*v}return {name,peak:+pk.toFixed(3),rms:+Math.sqrt(sq/d.length).toFixed(4),clipped:pk>=0.99}}
function R(a,b,c,d,col){x.fillStyle=P[col];x.fillRect(Math.round(a),Math.round(b),c,d)}
const F={};
function txt(s,a,b,col){x.fillStyle=P[col];x.font='bold 8px monospace';x.fillText(s,a,b)}

const lg=document.createElement('canvas');lg.width=64;lg.height=10;
function bigText(str,sc,cols){const c=document.createElement('canvas');c.width=str.length*7+2;c.height=10;const g=c.getContext('2d');g.font='bold 8px monospace';g.fillStyle='#fff';g.fillText(str,1,8);const d=g.getImageData(0,0,c.width,10);for(let i=0;i<d.data.length;i+=4){const on=d.data[i+3]>110;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=on?255:0}g.putImageData(d,0,0);return {c,w:c.width,sc}}
const GL={L:['10000','10000','10000','10000','10000','10000','11111'],O:['01110','10001','10001','10001','10001','10001','01110'],A:['01110','10001','10001','11111','10001','10001','10001'],D:['11100','10010','10001','10001','10001','10010','11100'],I:['11111','00100','00100','00100','00100','00100','11111'],N:['10001','11001','10101','10101','10011','10001','10001'],G:['01110','10001','10000','10111','10001','10001','01111']};
function pf(str,X,Y,sc,col){for(let i=0;i<str.length;i++){const g=GL[str[i]];for(let r=0;r<7;r++)for(let c=0;c<5;c++)if(g[r][c]==='1')R(X+i*6*sc+c*sc,Y+r*sc,sc,sc,col)}}
const LOGO=bigText('LOADING',4),SUB=bigText('...',4);
function bigDraw(b,X,Y,col){const t=document.createElement('canvas');t.width=b.w;t.height=10;const g=t.getContext('2d');g.drawImage(b.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=P[col];g.fillRect(0,0,b.w,10);x.imageSmoothingEnabled=false;x.drawImage(t,0,0,b.w,10,X,Y,b.w*b.sc,10*b.sc)}
function disc(cx,cy,r,col){for(let yy=-r;yy<=r;yy++){const w=Math.floor(Math.sqrt(r*r-yy*yy));R(cx-w,cy+yy,2*w+1,1,col)}}
function reel(cx,cy,r,a){disc(cx,cy,r,9);disc(cx,cy,r-5,0);disc(cx,cy,7,9);disc(cx,cy,4,0);
 for(let k=0;k<6;k++){const an=a+k*Math.PI/3;for(let d=3;d<7;d++)R(cx+Math.cos(an)*d,cy+Math.sin(an)*d,1,1,0)}}
const STORY='YOU ARE THE LAST BYTE OF BLOCK 1.  THE TAPE IS SPINNING AND IT WILL NOT WAIT.  EVERY PLATFORM THAT HOLDS WEARS THE COLOUR OF THE BORDER.  WHEN THE BORDER FLASHES, THE TAPE IS ABOUT TO CHANGE.  GET TO 100 BEFORE THE LOAD ERROR GETS YOU.      ';
G.ft=0;
const CARDS=[['**** COMMODORE 64 BASIC V2 ****','','64K RAM SYSTEM  38911 BASIC BYTES FREE','','READY.','LOAD "LOADING",1','','PRESS PLAY ON TAPE','SEARCHING FOR LOADING','FOUND LOADING'],
['THE TAPE IS 90 SECONDS LONG.','YOU ARE THE LAST BYTE OF BLOCK 1.','','THE BORDER SAYS WHAT HOLDS YOU.','WHEN IT FLASHES, THE TAPE IS','ABOUT TO CHANGE COLOUR.','','FALL AND THE LOAD FAILS.','','ARROWS MOVE   SPACE JUMP','TOUCH: USE THE BUTTONS BELOW','PRESS SPACE OR TAP TO LOAD']];
G.card=0;G.ty=0;G.endT=0;
function basicScreen(lines,n,cur){R(0,0,320,200,14);R(16,16,288,168,6);let left=n,y=34;for(const ln of lines){const t=ln.slice(0,Math.max(0,left));if(left>0)txt(t,24,y,1);left-=ln.length+1;y+=12}
 if(cur!==false&&((G.ft>>4)&1)){const ln=Math.min(lines.length-1,0);R(24+Math.min(40,0),y-8,8,8,14)}}
function drawStory(){G.ft++;G.ty+=1.2;const L=CARDS[G.card],n=Math.floor(G.ty);R(0,0,320,200,14);R(16,16,288,168,6);let left=n,y=34,lastX=24,lastY=34;
 for(const ln of L){if(left>=0){const t=ln.slice(0,Math.max(0,left));txt(t,24,y,1);lastX=24+t.length*5;lastY=y}left-=ln.length+1;y+=12}
 if((G.ft>>4)&1)R(lastX,lastY-7,6,8,1)}
function bigByte(a,b,sc,f){R(a,b,10*sc,8*sc,0);R(a+sc,b+sc,8*sc,6*sc,1);R(a+6*sc,b+2*sc,2*sc,2*sc,0);R(a,b+8*sc,10*sc,7*sc,0);R(a+sc,b+8*sc,8*sc,6*sc,3);for(let k=0;k<4;k++)R(a+(2+k*2)*sc,b+10*sc,sc,2*sc,((G.ft>>3)>>k)&1?1:6);if(f){R(a+2*sc,b+15*sc,2*sc,3*sc,6);R(a+6*sc,b+15*sc,2*sc,3*sc,6)}else{R(a+sc,b+15*sc,2*sc,3*sc,6);R(a+7*sc,b+15*sc,2*sc,3*sc,6)}}
function drawEnd(){G.ft++;G.endT++;const t=G.endT;if(t<0){const k=(t+50)/50;for(let y=0;y<200;y+=8)R(0,y,320,Math.ceil(8*k),0);return}if(t===0)R(0,0,320,200,0);R(0,0,320,200,14);R(16,16,288,168,6);
 const fl=3-G.lives,L=['BLOCK 1 LOADED.',fl?('RECOVERED '+fl+' LOAD ERROR'+(fl>1?'S':'')+'.'):'0 LOAD ERRORS.','','READY.'];let left=Math.floor(t/2),y=34,cx=24,cy=34;
 for(const ln of L){if(left>0){const tt=ln.slice(0,left);txt(tt,24,y,1);cx=24+tt.length*5;cy=y}left-=ln.length+1;y+=12}
 const wait=130; // after READY. is typed, the byte walks in and becomes the cursor
 if(t>wait&&t<wait+90){const k=(t-wait)/90;const sc=Math.max(1,Math.round(4-3*k));bigByte(Math.round(300-(300-(24+5*6))*k),Math.round(150-(150-(cy+8))*k),sc,(t>>3)&1)}
 else if(t>=wait+90){if((G.ft>>4)&1)R(24,cy+3,6,8,1);if(t>wait+110){txt('YOU WERE NEVER THE LAST BYTE.',24,cy+34,1);}if(t>wait+170){txt('YOU WERE THE CURSOR.',24,cy+46,1)}if(t>wait+240){txt(G.touch?'TAP TO LOAD AGAIN':'PRESS SPACE OR R TO LOAD AGAIN',24,cy+70,7)}}
}

function draw(){if(G.mode==='story'){drawStory();return}if(G.mode==='done'){drawEnd();return}G.ft++;const warn=G.warn>0, flash=warn&&((G.t>>3)&1);
 const play=G.mode!=='title';const bc=G.mode==='over'?2:play?(G.dead>34?1:(warn&&flash?G.next:G.solid)):6;
 R(0,0,320,200,bc);
 if(play){const sh=(G.t>>1)%20;for(let y=-20+sh;y<200;y+=20){R(0,y,16,1,0);R(304,y,16,1,0);}for(let xx=-20+sh;xx<320;xx+=20){R(xx,0,1,16,0);R(xx,184,1,16,0)}}
 R(16,16,288,168,0);
 if(G.mode==='title'){const f=G.ft;
  for(let k=0;k<7;k++){const yy=26+Math.round(Math.sin(f*0.05+k*0.45)*8)+k*3;R(16,yy,288,3,[6,14,3,1,3,14,6][k])}
  pf('LOADING',58,28,5,0);pf('LOADING',55,25,5,1);
  txt('A TAPE-LOADED ADVENTURE',86,76,3);
  // cassette with spinning reels, the byte standing beside it
  R(106,86,108,52,0);R(108,88,104,48,11);R(112,91,96,17,1);R(112,108,96,1,12);txt('LOADING',144,103,0);
  R(124,112,72,20,0);const ra=f*0.08;for(const cx of [143,177]){disc(cx,122,9,9);disc(cx,122,5,0);for(let k=0;k<6;k++){const an=ra+k*Math.PI/3;R(cx+Math.cos(an)*4,122+Math.sin(an)*4,1,1,1)}}
  R(143,129,34,1,9);R(110,134,100,2,12);
  bigByte(80,100,2,(f>>3)&1);
  txt(G.touch?'TAP THE SCREEN TO START':'PRESS SPACE',G.touch?96:118,153,7);
  R(16,166,288,12,0);x.save();x.beginPath();x.rect(16,166,288,14);x.clip();x.font='bold 8px monospace';x.fillStyle=P[7];const sw=x.measureText(STORY).width,off=Math.floor(f*0.9)%Math.floor(sw);x.fillText(STORY,300-off,175);x.fillText(STORY,300-off+sw,175);x.fillText(STORY,300-off-sw,175);x.restore();
  return}
 const wld=Math.min(2,Math.floor(G.pct/33.4));
 if(wld===0){const rx=(G.scroll*0.08)%330;
  for(const bx of [60,230]){const px=((bx-rx)%330+330)%330-10;reel(px,98,30,G.t*0.04)}
  for(let k=0;k<288;k+=3)R(16+k,136+Math.round(Math.sin((k+G.t*0.6)*0.05)*2),2,1,9)}
 else if(wld===1){const o=G.scroll*0.15;for(let i=-1;i<12;i++){const ix=Math.floor(o/36)+i,h=40+((ix*7919)%5)*14,wd=28,bx=Math.round(16+i*36-(o%36));
   R(bx,184-h,wd,h,6);R(bx+1,185-h,wd-2,h-1,0);for(let k=0;k<h-6;k+=8){R(bx-2,184-h+4+k,2,2,6);R(bx+wd,184-h+4+k,2,2,6)}
   for(let r=0;r<h-10;r+=10)for(let c=0;c<2;c++)if(((ix*13+r*3+c*5+(G.t>>6))%7)<2)R(bx+5+c*12,184-h+6+r,4,3,9)}
  for(let k=0;k<288;k+=4)R(16+k,60+Math.round(Math.sin(k*0.08+G.t*0.02)*3),2,1,6)}
 else{for(let y=24;y<166;y+=7){const o=Math.round(Math.sin(y*0.07+G.t*0.025)*14);for(let x=16-((o%48)+48)%48;x<304;x+=48){const a=Math.max(16,x),b=Math.min(304,x+14);if(b>a)R(a,y,b-a,1,6)}}
  for(let yy=-16;yy<=16;yy++){const w=Math.floor(Math.sqrt(256-yy*yy));if((yy+16)%5<Math.max(0,(yy+16)/9))continue;R(160-w,100+yy,2*w,1,yy<0?4:2)}
  for(let k=0;k<3;k++){const yy=166+k*5+((G.t>>2)%5);if(yy<174)R(16,yy,288,1,6)}
  for(let k=-6;k<=6;k++){const bx=160+k*40-((G.scroll*0.5)%40);R(bx,166,1,8,6)}}
 if(G.dead>0&&G.mode==='play'){txt('?LOAD ERROR',116,44,1);if(G.dead<24)txt('RETRY...',128,56,7)}
 else if(G.pct>33.4&&G.pct<36.4)txt('TRACK 2: MEMORY',108,44,7);else if(G.pct>66.8&&G.pct<69.8)txt('TRACK 3: RASTER',108,44,7);else if(G.pct<2.5)txt('TRACK 1: THE TAPE',104,44,7);
 // bit-rot rising at the bottom (the cost of falling)
 for(let k=0;k<26;k++){const bx=16+((k*47+G.t*1.7)%288|0),by=182-((k*13+G.t*0.4)%10|0);R(bx,by,2,1,2)}
 x.save();x.beginPath();x.rect(16,26,288,158);x.clip();
 for(const edge of [33.4,66.8]){const pr=(G.pct-edge)/0.7;if(pr>=0&&pr<1){for(let y=0;y<200;y+=2){if(((y*37)%100)/100>pr)R(0,y,320,1,0)}}}
 for(const p of G.plats){const sx=Math.round(p.x-G.scroll);if(sx>320||sx+p.w<0)continue;const solid=p.c===G.solid,nxt=warn&&p.c===G.next;
  if(solid){const tk=Math.min(2,Math.floor(p.x/1800));
   if(tk===0){R(sx,p.y,p.w,7,p.c);R(sx,p.y,p.w,1,1);R(sx,p.y+5,p.w,2,0);for(let k=3;k<p.w-3;k+=8){R(sx+k,p.y+2,3,2,0)}R(sx,p.y+7,p.w,1,0);R(sx,p.y,1,7,1);R(sx+p.w-1,p.y,1,7,0)}
   else if(tk===1){R(sx,p.y,p.w,6,p.c);R(sx,p.y,p.w,1,1);R(sx+2,p.y+2,p.w-4,2,0);R(sx+3,p.y+2,2,2,1);for(let k=2;k<p.w-1;k+=4){R(sx+k,p.y+6,2,2,12)}R(sx,p.y,1,6,1);R(sx+p.w-1,p.y,1,6,0)}
   else{R(sx,p.y,p.w,7,p.c);R(sx,p.y,p.w,1,1);R(sx,p.y+2,p.w,1,0);R(sx,p.y+4,p.w,1,0);R(sx,p.y+6,p.w,1,0);R(sx,p.y+7,p.w,1,0);R(sx,p.y,1,7,1)}
   if(warn&&tk===2){const ph=(G.t>>3)&1;for(let k=3+ph*3;k<p.w-2;k+=6){R(sx+k,p.y,1,8,0)}}
   else if(warn){const ph=(G.t>>2)&1;for(let k=ph*2;k<p.w;k+=4){R(sx+k,p.y+1,2,2,0);R(sx+k+2-ph*2,p.y+4,2,1,0)}}}
  else{R(sx,p.y+2,p.w,3,0);for(let k=0;k<p.w;k+=4){R(sx+k,p.y+2,2,1,p.c);R(sx+k+2,p.y+4,2,1,p.c)}
   if(nxt){R(sx,p.y-3,p.w,1,flash?1:p.c);for(let k=2;k<p.w-2;k+=8)R(sx+k,p.y-5,3,1,flash?1:p.c)}}}
 x.restore();
 if(G.dust)for(const d of G.dust){R(Math.round(d.x-G.scroll),Math.round(d.y),d.t>7?2:1,d.t>7?2:1,1)}
 // the byte: outlined sprite, scarf of tape, bits on the chest
 if(!(G.dead>0&&((G.dead>>2)&1))){const a=Math.round(G.px),b=Math.round(G.py),f=G.ground?((G.t>>3)&1):2,fc=G.faceL?-1:1;
  const sw=Math.round(Math.sin(G.t*0.3)*1),fl2=(G.t>>4)&1;
  for(let k=1;k<=6;k++){R(fc>0?a+1-k*2:a+9+k*2-2,b+6+sw*(k&1),2,2,3)}
  R(a,b-1,10,8,0);R(a+1,b,8,6,1);R(a+1,b+5,8,1,15);R(fc>0?a+1:a+8,b+1,1,4,15);
  const bl=(G.t%150)<5&&G.ground;if(bl){R(a+(fc>0?5:2),b+3,3,1,0)}else{const eh=f===2?3:2;R(a+(fc>0?5:2),b+eh-1,3,3,0);R(a+(fc>0?6:3),b+eh,1,1,1)}if(f===2)R(a+4,b+5,3,1,0);
  R(a,b+7,10,7,0);R(a+1,b+7,8,6,3);R(a+1,b+7,8,1,1);R(a+1,b+12,8,1,14);R(fc>0?a+7:a+1,b+8,2,3,14);R(a+4,b-3,1,2,1);R(a+4,b-4,2,1,fl2?1:3);
  const bits=(G.t>>3)&255;for(let k=0;k<4;k++){R(a+2+k*2,b+9,1,2,((bits>>k)&1)?1:6)}
  if(f===0){R(a+2,b+13,2,3,0);R(a+6,b+13,2,3,0);R(a+2,b+13,2,2,6);R(a+6,b+13,2,2,6)}
  else if(f===1){R(a+1,b+13,2,3,0);R(a+7,b+13,2,3,0);R(a+1,b+13,2,2,6);R(a+7,b+13,2,2,6)}
  else{R(a+2,b+13,2,2,6);R(a+6,b+12,2,3,6)}
  if(G.ground&&G.landT>0)R(a-1,b+16,12,1,12)}
 R(16,16,288,10,0);txt('LOADING '+String(Math.floor(G.pct)).padStart(2,'0')+'%',20,24,1);txt('HOLDS',112,24,1);R(144,18,12,6,G.solid);R(144,18,12,1,1);
 if(warn){txt('NEXT',166,24,flash?1:12);R(193,17,14,8,1);R(194,18,12,6,G.next);}
 txt('TRIES '+G.lives,252,24,7);
 R(20,176,280,3,11);R(20,176,Math.floor(2.8*G.pct),3,7);
 if(G.pct<100&&((G.ft>>4)&1))R(20+Math.floor(2.8*G.pct),172,6,9,1);
 if(G.mode==='over'){R(70,70,180,50,2);R(72,72,176,46,0);txt('?LOAD ERROR',116,92,1);txt(G.touch?'TAP TO RETRY':'PRESS SPACE OR R',G.touch?126:106,108,7)}
 if(G.mode==='done'){R(50,66,220,60,0);R(50,66,220,1,5);txt('READY.',136,86,5);txt('BLOCK 1 LOADED',112,102,1);txt(G.touch?'TAP TO LOAD AGAIN':'PRESS SPACE OR R TO LOAD AGAIN',G.touch?112:66,118,7)}}
function pressJump(){const i=G.input;i.j=1;
 if(G.mode==='title'){if(q.get('manual')||q.get('skipstory'))G.start=1;else{G.mode='story';G.card=0;G.ty=0}}
 else if(G.mode==='story'){const n=CARDS[G.card].join('\n').length;if(G.ty<n)G.ty=n;else if(G.card<CARDS.length-1){G.card++;G.ty=0}else{G.start=0;reset();G.mode='play'}}
 else if((G.mode==='over'||G.mode==='done')&&G.arm){G.mode='title';G.endT=0}}
addEventListener('keydown',e=>{const i=G.input;if(!q.get('manual')){const c=au();if(c&&c.state==='suspended')c.resume()}if(e.key==='ArrowLeft')i.l=1;if(e.key==='ArrowRight')i.r=1;if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();pressJump()}
 if(e.key==='r'||e.key==='R'){if(G.mode==='done'&&!G.arm)return;G.mode='title';G.endT=0}});
// touch: tap the screen to start / advance / restart; on-screen pad for move and jump
const PADS={left:0,right:0,jump:0};
function padApply(){const i=G.input;i.l=PADS.left;i.r=PADS.right;if(!PADS.jump)i.j=0}
cv.addEventListener('pointerdown',e=>{G.touch=1;if(G.mode!=='play'){pressJump();e.preventDefault()}});
for(const ev of ['pointerup','pointercancel'])cv.addEventListener(ev,()=>{if(!PADS.jump)G.input.j=0});
document.querySelectorAll('[data-k]').forEach(btn=>{const k=btn.getAttribute('data-k');
 btn.addEventListener('pointerdown',e=>{e.preventDefault();G.touch=1;if(!q.get('manual')){const c=au();if(c&&c.state==='suspended')c.resume()}PADS[k]=1;if(k==='jump')pressJump();padApply()});
 for(const ev of ['pointerup','pointercancel','pointerleave'])btn.addEventListener(ev,()=>{PADS[k]=0;padApply()})});
function fit(){const coarse=matchMedia('(pointer:coarse)').matches;G.touch=G.touch||coarse;let emb=false;try{emb=window.top!==window}catch(e){emb=true}const padH=(coarse?92:34)+(emb?96:0),aw=innerWidth-16,ah=innerHeight-16-padH;const sc=Math.max(1,Math.min(aw/320,ah/200));cv.style.width=Math.floor(320*sc)+'px';cv.style.height=Math.floor(200*sc)+'px'}
addEventListener('resize',fit);fit();
addEventListener('keyup',e=>{const i=G.input;if(e.key==='ArrowLeft')i.l=0;if(e.key==='ArrowRight')i.r=0;if(e.key===' '||e.key==='ArrowUp')i.j=0});
let acc=0,last=performance.now();function frame(n){acc+=Math.min(100,n-last);last=n;while(acc>=16.667){if(!q.get('manual'))tick();acc-=16.667}draw();requestAnimationFrame(frame)}requestAnimationFrame(frame);
window.tick=tick;window.draw=draw;
