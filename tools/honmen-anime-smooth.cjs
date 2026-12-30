// 曲がる乗り物の動きの点検：画面の実際の時刻で0.05秒ごとに、進む向きと車の向きの差・速さの急な変化・向きの急な変化を数える
const fs=require('fs');global.window=global;global.ANIME_SCENES={};global.FIGURES={};
const F=process.argv[2]||'questions/honmen-anime.js';(0,eval)(fs.readFileSync(F,'utf8'));const only=process.argv.slice(3);
const at=(K,t)=>{let p=K[0];if(t<=p[0])return p;for(let i=1;i<K.length;i++){const q=K[i];if(t<=q[0]){const u=(t-p[0])/((q[0]-p[0])||1);return q.map((v,j)=>v==null?v:p[j]+(v-p[j])*u)}p=q}return p};
const st=(m,T)=>{if(!m)return T;for(let i=1;i<m.length;i++)if(T<=m[i][0])return m[i-1][1]+(m[i][1]-m[i-1][1])*(T-m[i-1][0])/((m[i][0]-m[i-1][0])||1);return m[m.length-1][1]};
const out=[];for(const id in ANIME_SCENES){if(only.length&&!only.includes(id))continue;const a=ANIME_SCENES[id].a;(a.parts||[]).forEach((p,n)=>{const K=p.k;if(!K||K.length<4)return;const rs=K.map(q=>q[4]||0);if(Math.max(...rs)-Math.min(...rs)<25)return;if(!/rect|ellipse/.test(p.svg))return;
const D=a.tmap?a.tmap[a.tmap.length-1][0]:a.dur,P=[];for(let t=0;t<=D;t+=.05)P.push(at(K,st(a.tmap,t)));let dir=0,acc=0,spin=0,mv=0,pv=null,pw=null,ex='';
for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i];if(A[3]<.9||B[3]<.9){pv=pw=null;continue}const dx=B[1]-A[1],dy=B[2]-A[2],v=Math.hypot(dx,dy)*20,w=((B[4]||0)-(A[4]||0))*20;if(v>4)mv++;
if(v>8){let e=Math.atan2(dx,-dy)*180/Math.PI-(B[4]||0);e=((e+540)%360)-180;if(Math.abs(e)>14){dir++;if(!ex)ex=(i*.05).toFixed(1)+'秒 差'+e.toFixed(0)}}
if(pv!=null){if(pv>12&&v>12&&Math.max(v/pv,pv/v)>1.3)acc++;if(Math.abs(w-pw)>45)spin++}pv=v;pw=w}
if(mv>10)out.push([id,n,'動くコマ'+mv,'向きのずれ'+dir,'速さの急変'+acc,'回る速さの急変'+spin,ex])})}
out.sort((a,b)=>+b[3].slice(5)-+a[3].slice(5));console.log(out.map(o=>o.join(' ')).join('\n'));
