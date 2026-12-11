/* Icebay Cup: original fixed-step tabletop sport, no dependencies. */
'use strict';
(function(g){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),D=1/120,SPEED=1.44,R=13,HALF=140,END=496,HACK=66;
const levels=[
 {name:'白帆湾',en:'SAIL BAY',title:'入港赛',n:2,hx:0,hy:378,color:'#ee7354',opps:[[53,387]],turns:[],medal:'定点',badge:'帆',hint:'橙壶比蓝壶更靠靶心'},
 {name:'盐灯码头',en:'SALT DOCK',title:'破阵赛',n:3,hx:-21,hy:383,color:'#f2aa45',opps:[[-23,386],[-9,313]],turns:[],medal:'击出',badge:'锚',hint:'撞开守壶，抢占靶心'},
 {name:'极夜港',en:'POLAR NIGHT',title:'港湾决赛',n:3,hx:17,hy:384,color:'#56ceb1',opps:[],turns:[1,2],medal:'反超',badge:'星',hint:'橙蓝交替，橙方最后一投'}
];
const stone=(x,y,team,id)=>({x,y,vx:0,vy:0,team,id,r:R,spin:0,ang:0,out:false,hit:false,trail:[],wall:false});
const dist=(s,l)=>Math.hypot(s.x-l.hx,s.y-l.hy);
function board(i){let l=levels[i];return l.opps.map((p,k)=>stone(...p,1,-k-1))}
function score(ss,l){const a=ss.filter(s=>!s.out&&dist(s,l)<=76+R).map(s=>({s,d:dist(s,l)})).sort((a,b)=>a.d-b.d);let nearest=[Infinity,Infinity];for(const k of a)nearest[k.s.team]=Math.min(nearest[k.s.team],k.d);let t=a.length?a[0].s.team:-1;const tie=Number.isFinite(nearest[0])&&Math.abs(nearest[0]-nearest[1])<0.055;if(tie)t=-1;let n=t<0?0:a.filter(k=>k.s.team===t&&k.d<nearest[1-t]-.05).length;return {team:t,n,nearest,leader:t<0?null:a[0].s.id}}
function impulse(s,ang,p,spin=0){const v=Math.sqrt(2*82*(30+clamp(p,0,1)*510));s.vx=Math.sin(ang)*v;s.vy=Math.cos(ang)*v;s.spin=spin;s.ang=ang}
function step(ss,dt,io={},events){let mov=false;for(const s of ss){if(s.out)continue;const v=Math.hypot(s.vx,s.vy);if(v<1.0){s.vx=s.vy=0;continue}const active=io.id===s.id&&io.on;let a=active?30:82;let f=Math.max(0,1-a*dt/v);const u=s.vx/v, w=s.vy/v;let lateral=(s.spin*(active?0.32:1)*Math.min(v/75,1)*3.0+(active?clamp(io.steer||0,-1,1)*34:0));s.vx=s.vx*f+w*lateral*dt;s.vy=s.vy*f-u*lateral*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.ang+=(s.spin*.7+s.vx*.008)*dt;mov=true;
if(s.y>END+R||s.y<7-R){s.out=true;s.vx=s.vy=0;events?.('out',s);continue}
if(s.x<-HALF+R||s.x>HALF-R){const side=Math.sign(s.x),vel=Math.abs(s.vx);s.x=side*(HALF-R);if(s.vx*side>0){s.vx*=-.82;s.vy*=.985;s.wall=true;if(vel>9)events?.('rail',s,null,vel)}}}
for(let i=0;i<ss.length;i++){let a=ss[i];if(a.out)continue;for(let j=i+1;j<ss.length;j++){let b=ss[j];if(b.out)continue;let dx=b.x-a.x,dy=b.y-a.y,ds=Math.hypot(dx,dy);if(ds>=R*2||ds<.0001)continue;let nx=dx/ds,ny=dy/ds,k=(2*R-ds)/2+.001;a.x-=nx*k;a.y-=ny*k;b.x+=nx*k;b.y+=ny*k;const rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rel>0){const j=rel*.93;a.vx-=j*nx;a.vy-=j*ny;b.vx+=j*nx;b.vy+=j*ny;a.hit=b.hit=true;a.spin*=.3;b.spin=clamp(-nx*.3,-.4,.4);if(rel>8)events?.('hit',a,b,rel);mov=true}}}return mov}
function outcome(ss,l){const q=score(ss,l);return (q.team===1?130+q.n*12:q.team===0?-70-q.n*10:-20)-Math.min(270,q.nearest[1])*.6+Math.min(130,q.nearest[0])*.15}
function bot(ss,l,turn){const opponent=ss.filter(s=>s.team===0&&!s.out).sort((a,b)=>dist(a,l)-dist(b,l));const dest=[[l.hx,l.hy],[l.hx-13,l.hy-16],[l.hx+18,l.hy+8],[l.hx-21,l.hy-22]];if(opponent[0])dest.push([opponent[0].x,opponent[0].y]);let best=null;let ix=0;for(let di=0;di<dest.length;di++){const [x,y]=dest[di];const base=Math.atan2(x,y-HACK);for(const off of [-.045,0,.045])for(const extra of di===4?[60,115,190]:[-10,18]){const d=Math.hypot(x,y-HACK)+extra,ang=base+off+(turn===1?.009:-.012),p=clamp((d-30)/510,0,1);const arr=ss.map(s=>({...s,trail:[]}));let s=stone(0,HACK,1,704);impulse(s,ang,p,0);arr.push(s);for(let t=0;t<760;t++)if(!step(arr,D*SPEED))break;let val=outcome(arr,l)+(di===4?-.7:0);if(!best||val>best.val+.01)best={ang,p,val,mode:di===4?'击打':'占位',x,y};ix++}}return best}
g.IceCore={levels,board,score,step,stone,impulse,bot,dist,clamp,D,SPEED,R,HALF,END,HACK};
})(typeof globalThis==='object'?globalThis:this);
