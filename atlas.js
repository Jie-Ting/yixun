// 憶尋 v9.0.7 • 手繪地圖 B。只讀取目前畫面已有的收藏。
(function(){
'use strict';
const houses=[2,3,4,7,8,9,11,12,13,15,20,21,22,23,24,25]
const symbols=['📚','🎓','💡','⭐','🔭','🌱','🍰','☕','🐾','🧶','🏺','🎮','🎵','🎬','🎈','🌸','🧳','🌍','🐳','🚲','🎨','⚾','🪙','💻','📰','🎲','📷','🧭','🌿','🏠','🔮','🧪','👟','🎧','🔍']
const rules=[
[/迷因|梗圖|笑話|諧音|搞笑/,20,'🎈'],[/電影|影評|戲劇|追劇|動漫/,8,'🎬'],[/音樂|樂器|吉他|歌|演唱/,21,'🎵'],[/樂園|遊樂/,7,'🎈'],[/天文|星空|宇宙|觀星/,4,'⭐'],[/研究|論文|文獻/,3,'📚'],[/教學|課程|教育/,2,'🎓'],[/人工智慧|AI|程式|軟體|科技/i,22,'💻'],[/理財|財經|投資/,3,'🪙'],[/植物|園藝|種植|盆栽/,23,'🌱'],[/陶藝|陶土|陶瓷/,15,'🏺'],[/毛線|編織/,23,'🧶'],[/攝影|拍照/,25,'📷'],[/貓|狗|寵物/,23,'🐾'],[/咖啡|飲料/,11,'☕'],[/料理|美食|食譜|甜點|烘焙/,11,'🍰'],[/日本|京都/,24,'🌸'],[/旅行|旅遊|鐵道|景點/,12,'🧳'],[/登山|露營|健行/,13,'🧭'],[/藝術|畫|設計/,15,'🎨'],[/電玩|遊戲/,9,'🎮'],[/時事|新聞|社會/,3,'📰']]
function decoration(group,i){
 const ai=group.find(it=>it.landmark&&houses.includes(it.landmark.house)&&symbols.includes(it.landmark.symbol))
 if(ai)return ai.landmark
 const name=group[0].small||'未分類'
 const match=rules.find(r=>r[0].test(name))||rules.find(r=>r[0].test((group[0].tags||[]).join(' ')))
 if(match)return {house:match[1],symbol:match[2]}
 const h=Array.from(name).reduce((a,v)=>(31*a+v.codePointAt(0))>>>0,0)
 return {house:[[2,3,22,4],[8,7,20,21],[11,23,13,12],[3,24,22,25]][i][h%4],symbol:Array.from(name)[0]}
}
const assets=[]
function mount(root,options){
const {items,pending,onArea,onGroup,onItem,onPending,onFail,base}=options
const cat=['知識與學習','娛樂與文化','生活與實用','時事與社會']
const fill=['#b0d58a','#ffa4a8','#ffcb7e','#90dbe1'],tone=['#518657','#bf5656','#be782d','#36809a']
const groups=cat.map(()=>new Map())
for(const it of items.slice().sort((a,b)=>a.savedAt-b.savedAt)){
 const m=groups[cat.indexOf(it.big)]
 if(!m)continue
 const name=it.small||'未分類'
 if(!m.has(name))m.set(name,[])
 m.get(name).push(it)
}
const zones=groups.map((m,i)=>Array.from(m,([name,rows])=>({name,art:decoration(rows,i),rows:rows.slice().reverse()})))
const subs=zones.map(v=>v.map(t=>t.name)),styles=zones.map(v=>v.map(t=>t.art.house))
const subcounts=i=>zones[i].map(t=>t.rows.length)
const counts=zones.map(v=>v.reduce((n,t)=>n+t.rows.length,0)).concat(0)
const total=items.length,pattern=total?counts:[9,9,12,0,0]
const $=s=>root.querySelector(s),c=$('canvas'),ctx=c.getContext('2d'),imgs=assets
const PI=Math.PI,{sin,cos,min,max,abs,hypot}=Math,cap=(x,a,b)=>min(b,max(a,x)),sum=v=>v.reduce((a,b)=>a+b,0)
let LAND,W,H,fit,z=1,center=[600,420],areas=[],blocks=[],pins=[],hits=[],anim=0,ready=false,layer,subLayer,dead=false
const test=document.createElement('canvas').getContext('2d')
const visibleCount=min(total,30),landSize=total?5+25*total/(total+9):0
const photos=new Map()
let frame=0
function schedule(){if(!frame&&!dead)frame=requestAnimationFrame(()=>{frame=0;if(!dead)paint()})}
function thumb(p,x,y,w,h){
 const it=p.item,src=it.image
 if(src&&/^https:\/\//i.test(src)){
  if(!photos.has(src)&&photos.size<180){
   const image=new Image();image.referrerPolicy='no-referrer'
   image.onload=schedule;image.src=src;photos.set(src,image)
  }
  const image=photos.get(src)
  if(image&&image.naturalWidth){let scale=max(w/image.naturalWidth,h/image.naturalHeight),a=w/scale,b=h/scale
   ctx.drawImage(image,(image.naturalWidth-a)/2,(image.naturalHeight-b)/2,a,b,x,y,w,h);return}
 }
 ctx.fillStyle=fill[p.i];ctx.fillRect(x,y,w,h);ctx.fillStyle='#263a30';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold '+max(13,min(18,w/5))+'px sans-serif'
 const text=Array.from(it.title||it.platform||it.small)
 for(let i=0;i<2;i++)ctx.fillText(text.slice(i*5,i*5+5).join(''),x+w/2,y+h*(.33+i*.36),w-5)
}
function badge(g,art,x,y,w){
 g.save();g.beginPath();g.arc(x+w*.32,y-w*.26,w*.23,0,PI*2);g.fillStyle='#fffcf1';g.fill();g.lineWidth=1;g.strokeStyle='#916837';g.stroke()
 g.textAlign='center';g.textBaseline='middle';g.font='bold '+w*.3+'px "Segoe UI Emoji",sans-serif';g.fillStyle='#374932';g.fillText(art.symbol,x+w*.32,y-w*.26,w*.38);g.restore()
}


const make=()=>{let el=document.createElement('canvas');el.width=1800;el.height=1260;let g=el.getContext('2d');g.scale(1.5,1.5);return g}
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),screen=([x,y])=>[(x-center[0])*fit*z+W/2,(y-center[1])*fit*z+H/2],world=([x,y])=>[(x-W/2)/fit/z+center[0],(y-H/2)/fit/z+center[1]]
const N=720,grid=[],profile=[],r2=new Float64Array(N)
for(let i=0;i<N;i++){
 const t=i*2*PI/N
 const edge=1+.042*sin(7*t)+.027*sin(13*t)+.013*sin(31*t)+.009*cos(51*t)+.005*sin(93*t)
 profile.push([-2.25,-.37,1.92,.85,-1.48].map((ang,j)=>{
  let d=t-ang
  return edge**2*(1+.47*cos(d)+.22*cos(2*d)+.22*sin((3+j)*d+.4*j)+.11*cos((7+j)*d))
 }))
}
for(let j=0;j<5;j++){let avg=sum(profile.map(p=>p[j]))/N;for(let p of profile)p[j]/=avg}
for(let x=5;x<1200;x+=7)for(let y=5;y<840;y+=7){
let a=(x-600)/391,b=(y-420)/265;grid.push([[x,y],(Math.round(Math.atan2(b,a)*N/(PI*2))+N)%N,a*a+b*b])}
function coast(r=1){let path=new Path2D
for(let i=0;i<N;i++){
 let t=2*PI*i/N,k=Math.sqrt(r2[i])*r
 path.lineTo(600+391*k*cos(t),420+265*k*sin(t))}
path.closePath();return path}
function shape(v){for(let i=0;i<N;i++){
 let p=profile[i];r2[i]=(p[0]*v[0]+p[1]*v[1]+p[2]*v[2]+p[3]*v[3]+p[4]*v[4])/30}}
let dots=[],ghost=[]
function coastline(){
shape(pattern.map(n=>30*n/sum(pattern)));ghost=[1,1.12,1.25].map(r=>coast(r))
shape(counts.map(v=>v*landSize/(total||1)));LAND=coast();dots=[]
for(let [pt,i,t] of grid)if(t<r2[i])dots.push(pt)
}
function cut(set,n,axis,skew,seed){
let cache=[];let f=v=>cache[v]??=(skew*(v-(axis?600:420))+15*sin(v*.026+seed)+6*sin(v*.066+seed)+3*sin(v*.145+seed))
let lo=-800,hi=2000;for(let t=0;t<16;t++){let m=(lo+hi)/2,k=0;for(let p of set)if(p[axis]-f(p[1-axis])<m)k++;if(k<set.length*n)lo=m;else hi=m}
let a=[],b=[];for(let p of set)(p[axis]-f(p[1-axis])<hi?a:b).push(p)
let path=new Path2D();path.moveTo(-2000,-2000);for(let i=-100;i<=1400;i+=3)axis?path.lineTo(i,hi+f(i)):path.lineTo(hi+f(i),i)
axis?path.lineTo(1400,-2000):path.lineTo(-2000,1400);path.closePath()
let other=new Path2D(path);other.rect(-100,-100,1500,1200);return [[a.length?a:[set[0]],path],[b.length?b:[set[set.length-1]],other]]
}
function mid(set){let x=0,y=0;for(let p of set){x+=p[0];y+=p[1]}return [x/set.length,y/set.length]}
function split(set,ids,weights,paths,fn,level=0){
if(ids.length===1)return fn(set,ids[0],paths)
let k=Math.ceil(ids.length/2),a=ids.slice(0,k),b=ids.slice(k),frac=sum(a.map(i=>weights[i]))/sum(ids.map(i=>weights[i]))
let [x,y]=mid(set),sx=0,sy=0;for(let p of set){sx+=abs(p[0]-x);sy+=abs(p[1]-y)}
let axis=level===0?0:level===1&&weights===counts?1:+(sx<sy),skew=level===0?-.32:level%2?-.36:.27
let parts=cut(set,frac,axis,skew,level*5)
parts.forEach(([s,path],i)=>split(s,i?b:a,weights,[...paths,path],fn,level+1))
}
function clipped(g,paths,fn){g.save();g.clip(LAND);for(let path of paths)g.clip(path,'evenodd');fn();g.restore()}
function outline(g,paths,color,w){g.strokeStyle=color;g.lineWidth=w;for(let p of paths)g.stroke(p)}
const crop=[[15,28,258,246],[283,46,267,217],[554,8,284,269],[841,13,272,264],[1120,16,273,260],[21,302,247,246],[300,295,234,261],[548,284,282,278],[838,294,268,259],[1113,291,280,268],[14,593,256,219],[274,569,275,253],[552,573,276,248],[830,566,282,258],[1123,570,265,247],[7,838,270,260],[278,840,275,263],[556,832,265,268],[829,845,282,253],[1116,841,278,263]]
let terrain=[],sceneTime=0,sceneFrame,showNames=true,prevCount=0
function sprite(id,x,y,w){
if(id>=20){let j=id-20;ctx.drawImage(imgs[5],j%3*512,Math.floor(j/3)*512,512,512,x-w/2,y-w/2,w,w);return}
 let [a,b,u,v]=crop[id],h=v*w/u
 ctx.drawImage(imgs[4],a,b,u,v,x-w/2,y-h/2,w,h)
}
let riverX=null,branchX=null;function river(g){
 riverX=branchX=null;
 if(total<3)return
 let a=(counts[0]-counts[1])/total,b=(counts[3]-counts[2])/total
 let length=380*Math.sqrt(visibleCount/30)*min(1,(total-2)/9),fx=y=>600+80*a+(.16+.23*b)*y+29*sin(y*.023+a)+8*sin(y*.061)
 riverX=y=>abs(y-420)>length?-999:fx(y-420)
 if(total>=14)branchX=y=>{let f=(406-y)*17/(175*(visibleCount-13));return f<0||f>1?-999:fx(-14)+f*(260+60*b)+14*sin(f*17)}
 function path(start,end,branch){
 let p=new Path2D()
 for(let t=0;t<=160;t++){
 let f=t/160,y=start+(end-start)*f,x=branch?fx(start)+f*(260+60*b)+14*sin(f*17):fx(y)
 p.lineTo(x,y+420)}
 let w=(branch?3:5)+Math.sqrt(visibleCount)*1.55
 for(let [color,scale] of [['#8c745a',1.24],['#f8e7b8',1.13],['#529e9e',.94],['#87d6ce',.63],['#d4fff2',.16]]){
 g.lineWidth=w*scale;g.strokeStyle=color;g.stroke(p)}
 }
 g.save();g.clip(LAND);g.lineCap='round';g.lineJoin='round'
 if(total>=14)path(-14,-14-175*(visibleCount-13)/17,true)
 path(-length,length,false)
 if(total>=9){
 const y=length*.32;g.translate(fx(y),420+y);g.rotate(-.21)
 for(let i=-4;i<=4;i++){g.fillStyle=i%2?'#c7874a':'#e6b770';g.fillRect(i*4,-9,4,18)}
 for(let dy of [-8,7]){g.strokeStyle='#75472c';g.lineWidth=2;g.beginPath();g.moveTo(-16,dy);g.lineTo(20,dy);g.stroke()}
 }
 g.restore()
}
function compose(){
 let old=new Map(terrain.map(m=>[m.key,m])),fresh=[]
 let woods=min(20,Math.floor((total+1)/2.5)+Math.floor((counts[0]+counts[3])/6))
 let hills=min(8,Math.floor((total+counts[3])/6))
 const field=areas.flatMap(o=>o.pool)
 function place(pool,id,key,size,area,seed){
 let best=-1e8,pos=pool[0],prior=old.get(key)
 let theta=seed*2.4-.8,base=area?area.pos:[600,420],radius=area?Math.sqrt(min(area.n,30))*40:Math.sqrt(visibleCount)*53
 let target=[base[0]+cos(theta)*radius*1.05,base[1]+sin(theta)*radius*.82]
 let candidates=min(pool.length,max(15,Math.floor(6000/blocks.length)),460)
 for(let j=0;j<candidates;j++){
 let q=pool[Math.floor(j*pool.length/candidates)],score=-dist(q,target)
 if(riverX)score-=max(0,size*.49+8-abs(q[0]-riverX(q[1])))*4
 if(branchX)score-=max(0,size*.42+5-abs(q[0]-branchX(q[1])))*2.5
 for(let ob of areas){
 let gap=hypot((ob.pos[0]-q[0])*.65,ob.pos[1]-q[1])
 score-=max(0,(size*.47+54)-gap)*4.6
 }
 for(let ob of fresh){
 let d=hypot(q[0]-ob.pos[0],q[1]-ob.pos[1])
 score-=max(0,(size+ob.size)*.50-d)*7
 }
 if(score>best){best=score;pos=q}
 }
 fresh.push({id,key,pos,area,size,from:prior?.pos||pos,newborn:!prior})
 }
 for(let bl of blocks){
  let {i,j,n}=bl,sz=min(151,87+Math.sqrt(n)*13)
  place(bl.pool,styles[i][j],'b'+i+'-'+j,sz,bl,2*i+j)
  fresh.at(-1).primary=true
 }
 for(let j=0;j<hills;j++)place(field,18,'m'+j,74,null,j+1)
 for(let j=0;j<woods;j++)place(field,16+(j%2),'t'+j,40+(j%3)*7,null,j+2)
 for(let a of areas){
 let group=fresh.filter(m=>m.primary&&m.area.parent===a).sort((a,b)=>b.area.n-a.area.n||a.area.j-b.area.j)
 group.forEach((m,i)=>m.rank=i)
}
terrain=fresh.sort((a,b)=>a.pos[1]-b.pos[1]);sceneTime=performance.now()
 cancelAnimationFrame(sceneFrame)
 function animate(t){if(!total||dead)return;paint();if(t-sceneTime<315)sceneFrame=requestAnimationFrame(animate)}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&total)sceneFrame=requestAnimationFrame(animate)
}
const town=options.town
let rich=50
const redraw=()=>{rich=50+Math.min(40,items.reduce((n,it)=>n+(town.seen(it)?1:0)+(town.lit(it)?2:0),0));paint()}
if(town)town.repaint=redraw
function hamster(x,y,w){
 if(town&&town.pet.complete&&town.pet.naturalWidth){ctx.drawImage(town.pet,x-w*.64,y-w*.64,w*1.28,w*1.28);hits.unshift({x,y,w,h:w,pet:true})}
 else sprite(19,x,y,w)
}
function ratio(m){
 let d=rich/100
 if(!m.area){
 let list=terrain.filter(o=>!o.area&&((o.id===18)===(m.id===18))).sort((a,b)=>+a.key.slice(1)- +b.key.slice(1))
 return cap((.1+.9*d)*list.length-list.indexOf(m),0,1)
 }
 if(!m.primary)return cap((d-.57)*2.33,0,1)
 let ix=m.rank
 if(ix===0||town&&ix<3&&zones[m.area.i][m.area.j].rows.some(town.seen))return 1
 if(ix===1)return cap((d-.13)/.34,0,1)
 return cap((d-.53-(ix-2)*.17)/.26,0,1)
}
function scenery(k,L){
 let t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:cap((performance.now()-sceneTime)/300,0,1),u=1-(1-t)**3
 let hot=[],d=rich/100
 ctx.save()
 for(let obj of terrain){
 let visible=L&&obj.primary?1:ratio(obj)
 if(!visible)continue
 let [x,y]=screen(obj.pos.map((v,j)=>obj.from[j]*(1-u)+v*u))
 let w=cap(obj.size*k,obj.primary?38:obj.area?19:10,obj.area?132:107)
 w*=obj.primary?(.64+.39*d):(.68+.32*d)
 if(obj.primary)w=max(w,L?38:31+8*d)
 if(obj.newborn)w*=.2+.8*u
 if(x<-w||x>W+w||y<-w||y>H+w)continue
 ctx.globalAlpha=(L===2?.16+.13*d:1)*(obj.newborn?u:1)*visible
 if(town&&obj.primary&&L<2)town.bloom(ctx,zones[obj.area.i][obj.area.j].rows,x,y,w);if(w>2){sprite(obj.id,x,y,w);if(obj.primary)badge(ctx,zones[obj.area.i][obj.area.j].art,x,y,w)}
 if(obj.area&&visible>.45&&L<2)hot.push({x,y,w:max(w,34),h:max(w,34),ob:obj.area,landmark:true,primary:obj.primary})
 }
 ctx.restore()
 return hot
}

function generate(){
areas=[];blocks=[];pins=[];coastline();if(!total)return
let ids=[0,2,4,1,3].filter(i=>counts[i])
let g=layer=make(),h=subLayer=make();g.clearRect(0,0,1200,840);h.clearRect(0,0,1200,840)
split(dots,ids,counts,[],(s,i,paths)=>{
let pos=mid(s),a={i,pos,paths,n:counts[i],name:cat[i]};areas.push(a);let codes=new Set(s.map(([x,y])=>x*1000+y));a.pool=s.filter(([x,y])=>[28000,-28000,28,-28].every(d=>codes.has(x*1000+y+d)));if(!a.pool.length)a.pool=s
clipped(g,paths,()=>{g.fillStyle=fill[i];g.fillRect(0,0,1200,840);outline(g,paths,'#fff6dc',7);outline(g,paths,'#7f5d43',2)})
let nums=subcounts(i)
split(s,nums.map((_,j)=>j).filter(j=>nums[j]),nums,paths,(ss,j,pp)=>{
let m=mid(ss),bl={pos:m,i,j,n:nums[j],name:subs[i][j],paths:pp};blocks.push(bl)
clipped(h,pp,()=>{h.fillStyle=['#ffffff34','#79510012','#fff6c548','#77a59122'][j%4];h.fillRect(0,0,1200,840);outline(h,pp,'#fffbe9',4);outline(h,pp,'#745736',.85)})
let chosen=[],cells=new Set(ss.map(([x,y])=>x*1000+y)),pool=ss.filter(([x,y])=>[14000,-14000,14,-14].every(step=>cells.has(x*1000+y+step)))
if(!pool.length)pool=ss;bl.pool=pool;bl.parent=a
for(let k=0;k<min(12,nums[j]);k++){
let angle=k*2.4-.64,rad=nums[j]===1?0:nums[j]===2?39:k<3?56:87,target=[m[0]+rad*cos(angle),m[1]+rad*sin(angle)];let best=-1e9,pick=m;for(let p of pool){let score=-dist(target,p)+(chosen.length?min(49,...chosen.map(q=>dist(q,p))):0);if(score>best){best=score;pick=p}}
chosen.push(pick);let pin={pos:pick,i,j,k,bl,item:zones[i][j].rows[k]};pins.push(pin);(bl.pins||(bl.pins=[])).push(pin)
}
},1)
})
g.save();g.clip(LAND)
let fade=g.createRadialGradient(600,400,35,600,420,510);fade.addColorStop(0,'#fff9d954');fade.addColorStop(.85,'#fffdf017');fade.addColorStop(1,'#967d441b');g.fillStyle=fade;g.fillRect(0,0,1200,840)
for(let i=0;i<3300;i++){
 let x=(i*71.234)%1200,y=(i*107.372+58*sin(i))%840
 g.fillStyle=i%2?'#fffcda36':'#75502212';g.beginPath();g.ellipse(x,y,1+1.6*(1+sin(i)),.6+.47*cos(i),sin(i)*.6,0,PI*2);g.fill()
}
g.restore();compose()
g.strokeStyle='#8f754e';g.lineWidth=1.6;g.stroke(LAND)
}
const stage=()=>z<1.72?0:z<3.9?1:2
function resize(){W=c.clientWidth;H=c.clientHeight;let d=min(devicePixelRatio,2);c.width=W*d;c.height=H*d;fit=min(W/1140,(H-90)/785);paint()}
function halo(t,x,y,size,ink='#283924'){ctx.font='900 '+size+'px "Microsoft JhengHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#fffdf1';ctx.lineWidth=size*.26;ctx.strokeText(t,x,y);ctx.fillStyle=ink;ctx.fillText(t,x,y)}
function paint(){
if(!ready||dead)return
if(!fit)return;let k=fit*z,L=stage(),d=c.width/W;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);hits=[]
ctx.save();ctx.translate(W/2-center[0]*k,H/2-center[1]*k);ctx.scale(k,k)
ctx.globalAlpha=1
ctx.setLineDash([4,5]);ctx.strokeStyle='#a586525a';ctx.lineWidth=1/k;for(let f of ghost)ctx.stroke(f);ctx.setLineDash([])
if(!total){$('#where').textContent='全景 · 0 個小區';ctx.restore();sprite(19,W/2,H/2-40,92);halo('還沒有分類收藏',W/2,H/2+38,23);halo('在 LINE 收藏後，地圖就會長出來',W/2,H/2+78,min(17,W/19));return}
ctx.globalAlpha=.7+.003*rich;ctx.drawImage(layer.canvas,0,0,1200,840)
ctx.globalAlpha=.55+.0045*rich;river(ctx)
ctx.save();ctx.clip(LAND);ctx.lineCap='round'
if(rich>10||L)for(let a of areas){
 let visible=terrain.filter(m=>m.area?.parent===a&&(L?m.primary:ratio(m)>.45))
 let previous=[]
 for(let m of visible){
 if(previous.length){
 let n=nearest(previous,m.pos),[x,y]=m.pos,[u,v]=n.pos
 ctx.globalAlpha=(L?.44:.008*rich)*min(L?1:ratio(m),L?1:ratio(n))
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2+18,(v+y)/2-14,u,v)
 ctx.setLineDash([]);ctx.strokeStyle='#fff7cf';ctx.lineWidth=5;ctx.stroke()
 ctx.setLineDash([3,8]);ctx.strokeStyle='#a5683e';ctx.lineWidth=1.4;ctx.stroke()
 }
 previous.push(m)
 }
}
ctx.restore();ctx.globalAlpha=cap((z-1.32)*2,0,1);ctx.drawImage(subLayer.canvas,0,0,1200,840);ctx.globalAlpha=1
ctx.restore()
let hot=scenery(k,L);let boxes=[];if(L>0){ctx.save();ctx.setLineDash([3,6]);ctx.lineWidth=2;ctx.strokeStyle="#91623f88";for(let bl of blocks){let pp=bl.pins||[];ctx.beginPath();for(let q of pp)ctx.lineTo(...screen(q.pos));ctx.stroke()}ctx.restore()}
function reserve(x,y,w,h){if(boxes.some(([a,b,u,v])=>abs(a-x)<(w+u)/2&&abs(b-y)<(h+v)/2))return false;boxes.push([x,y,w,h]);return true}
let compact=L===0&&areas.length>=2&&k*Math.sqrt(visibleCount/30)*780<areas.length*98
if(!showNames&&L===0){}else if(compact){
let sorted=areas.slice().sort((a,b)=>a.pos[1]-b.pos[1])
let [cx,cy]=screen([600,420]),dx=min(105,W*.25),dy=min(157,H*.31)
let slots=[[0,-dy],[-dx,-dy*.37],[dx,-dy*.37],[-dx,dy*.6],[dx,dy*.6]]
if(sorted.length===2)slots=[[-dx,-dy*.46],[dx,dy*.46]]
else if(sorted.length===3)slots=[[0,-dy],[-dx,dy*.88],[dx,dy*.88]]
else if(sorted.length===4)slots=[[-dx,-dy*.9],[dx,-dy*.9],[-dx,dy*.85],[dx,dy*.85]]
for(let i=0;i<sorted.length-1;i++)if(slots[i][1]===slots[i+1][1]&&sorted[i].pos[0]>sorted[i+1].pos[0]){let a=sorted[i];sorted[i]=sorted[i+1];sorted[i+1]=a}
sorted.forEach((ob,i)=>{
let [u,v]=screen(ob.pos),x=cx+slots[i][0],y=cy+slots[i][1]
ctx.strokeStyle=tone[ob.i];ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.arc(u,v,4,0,2*PI);ctx.fillStyle=tone[ob.i];ctx.fill()
})
sorted.forEach((ob,i)=>{
let x=cx+slots[i][0],y=cy+slots[i][1],sz=min(19,W/20)
halo(ob.name,x,y-9,sz);halo(ob.n+' 篇',x,y+12,16);reserve(x,y,sz*5+5,44);hits.push({x,y,w:sz*5+6,h:44,ob})})
}else if(L<2){
let list=(L?blocks:areas).slice().sort((a,b)=>b.n-a.n)
for(let obj of list){
let [x,y]=screen(obj.pos),size=L?cap(k*12,16,24):cap(k*32,17,33)
size=min(size,160/max(1,obj.name.length));if(obj.n<3)size*=.88;if(!L&&W<600)size*=.94
if(!L&&areas.length===1&&total<9)y-=Math.sqrt(visibleCount/30)*270*k+size*1.2;let w=min(obj.name.length,10)*max(size,15)+12,h=size*2.25
if(x<-w||x>W+w||y<-h||y>H+h)continue
if(L&&hot.some(v=>v.primary&&hypot(v.x-x,v.y-y)<v.w*.52+h*.4)){let shift=y>H/2?-1:1;let v=hot.find(v=>v.primary&&hypot(v.x-x,v.y-y)<v.w*.52+h*.4);y=v.y+shift*(h+v.w)*.49}if(!reserve(x,y,w,h)){
let yy=[y-h,y+h,y-h*2,y+h*2].find(t=>t>43&&t<H-38&&reserve(x,t,w,h))
if(!yy)continue;y=yy
}
halo(obj.name.length>10?obj.name.slice(0,9)+"…":obj.name,x,y-size*.37,max(size,15));halo(obj.n+' 篇',x,y+size*.69,max(15,size*.72))
hits.push({x,y,w:w+14,h,ob:obj})
}
}else{
let w=cap(k*31,55,114),h=w*.73
for(let p of pins.slice().sort((a,b)=>dist(a.pos,center)-dist(b.pos,center))){
let [x,y]=screen(p.pos);if(x<-w||x>W+w||y<-h||y>H+h*2)continue
if(!reserve(x,y,w+3,h+13)){ctx.fillStyle=tone[p.i];ctx.beginPath();ctx.arc(x,y,6,0,2*PI);ctx.fill();hits.push({x,y,w:21,h:21,ob:p,dot:true});continue}
ctx.save();ctx.shadowColor='#35200255';ctx.shadowBlur=8;ctx.shadowOffsetY=4;ctx.fillStyle='#fffef5';ctx.beginPath();ctx.roundRect(x-w/2,y-h-9,w,h,10);ctx.fill();ctx.shadowBlur=0;ctx.beginPath();ctx.moveTo(x-9,y-12);ctx.lineTo(x,y+2);ctx.lineTo(x+9,y-12);ctx.fill()
ctx.beginPath();ctx.roundRect(x-w/2+4,y-h-5,w-8,h-8,7);ctx.clip();thumb(p,x-w/2+4,y-h-5,w-8,h-8);ctx.restore()
hits.push({x,y:y-h/2-5,w,h:h+14,ob:p})
}}
hits.push(...hot);let r=cap(k*(rich<30?70:92),rich<30?30:36,rich<30?65:84);if(L<2){for(let point of [...(total<10?[[600,420+265*Math.sqrt(visibleCount/30)+45]]:[]),[455,391],[590,240],[610,593],[774,290],[332,421],[450,212],[689,508],[310,325]]){let [hx,hy]=screen(point);if(hx>40&&hx<W-50&&hy>60&&hy<H-60&&!hot.some(o=>hypot(o.x-hx,o.y-hy)<(o.w+r)*.46)&&reserve(hx,hy,r,r)){hamster(hx,hy,r);break}}}
if(town&&!L&&!hits.some(v=>v.pet))hamster(W-42,H*.68,W<500?48:66);let cur=(L?blocks:areas).find(o=>o.paths.every(path=>test.isPointInPath(path,...center,"evenodd")))||nearest(L?blocks:areas,center)
$('#where').textContent=L?cat[cur.i]+(L===2?' › '+cur.name:''):'全景 · '+blocks.length+' 個小區'
$('#scale').textContent=Math.round(z*100)+'%'
}
const nearest=(list,p)=>list.reduce((a,b)=>dist(a.pos,p)<dist(b.pos,p)?a:b)
function clampCenter(){center=[cap(center[0],0,1200),cap(center[1],0,840)]}
function go(p,n){if(!total)return;stop();
cancelAnimationFrame(anim);let old=center,start=z,t0=performance.now()
function step(t){let f=1-(1-cap((t-t0)/390,0,1))**3;center=p.map((v,i)=>old[i]+(v-old[i])*f);z=start+(n-start)*f;paint();if(f<1)anim=requestAnimationFrame(step)}
anim=requestAnimationFrame(step)}
function home(){go([600,420],1)}
function tap(p){if(!total)return;let a=hits.find(({x,y,w,h})=>abs(p[0]-x)<=w/2&&abs(p[1]-y)<=h/2)
if(a?.pet)return town.open();let spot=hits.filter(v=>v.landmark&&abs(v.x-p[0])<v.w*.48&&abs(v.y-p[1])<v.h*.48).sort((l,r)=>dist([l.x,l.y],p)-dist([r.x,r.y],p))[0]
if(spot)return browse(spot.ob)
if(a){if(a.dot)return go(a.ob.pos,min(12,z*1.7));return jump(a.ob)}
let point=world(p)
if(!test.isPointInPath(LAND,...point))return home()
let obj=(stage()?blocks:areas).find(a=>a.paths.every(path=>test.isPointInPath(path,...point,'evenodd')))
if(stage()===2)return go(point,min(12,z*1.5));jump(obj||nearest(areas,point))}
const pointers=new Map()
function coords(e){let b=c.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
function zoomAt(p,q,newZ){if(!total)return;let a=world(p);z=cap(newZ,1,12);center=[a[0]-(q[0]-W/2)/fit/z,a[1]-(q[1]-H/2)/fit/z];clampCenter();paint()}
let start,dragged=false
c.onpointerdown=e=>{if(!ready||!total)return;stop();cancelAnimationFrame(anim);c.setPointerCapture(e.pointerId);start=coords(e);pointers.set(e.pointerId,start);dragged=pointers.size>1}
c.onpointermove=e=>{if(!pointers.has(e.pointerId))return
let a=[...pointers.values()],p=coords(e);pointers.set(e.pointerId,p);let b=[...pointers.values()]
if(a.length>1){dragged=true;zoomAt(mid(a),mid(b),z*dist(...b)/max(1,dist(...a)))}
else if(dragged||dist(start,p)>5){zoomAt(dragged?a[0]:start,p,z);dragged=true}}
c.onpointerup=e=>{if(!pointers.delete(e.pointerId))return;if(!dragged&&!pointers.size)tap(coords(e))}
c.onpointercancel=c.onlostpointercapture=e=>{pointers.delete(e.pointerId);dragged=true}
c.onwheel=e=>{if(!total)return;stop();e.preventDefault();cancelAnimationFrame(anim);let p=coords(e);zoomAt(p,p,z*Math.exp(-cap(e.deltaY*(e.deltaMode?16:1),-180,180)*.0028)) }
c.onkeydown=e=>{if(!total)return;let m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();center=center.map((x,i)=>x+80*m[i]/fit/z);clampCenter();paint()}else if(e.key==='+'||e.key==='=')$('#plus').click();else if(e.key==='-')$('#minus').click();else if(e.key==='Home')home()}
function stop(){cancelAnimationFrame(anim)}
function browse(bl){onGroup(cat[bl.i],bl.name)}
function jump(ob){
 if(!ob)return
 if(ob.item){onItem(ob.item);return}
 if(ob.j==null){onArea(cat[ob.i]);go(ob.pos,2.1)}
 else go(ob.pos,5.2)
}
function controls(){
 $('#plus').onclick=()=>go(center,min(12,z*1.55))
 $('#minus').onclick=()=>z<1.6?home():go(center,z/1.55)
 $('#home').onclick=home
 $('#names').onclick=()=>{showNames=!showNames;$('#names').textContent=showNames?'純地景':'地名';home()}
 const nav=$('.zones')
 for(let a of areas){
  const box=document.createElement('details'),head=document.createElement('summary'),group=zones[a.i]
  head.textContent=a.name+'　'+a.n+' 篇 · '+group.filter(t=>t.rows.length).length+' 個小區'
  head.style.color=tone[a.i];box.append(head);nav.append(box)
  for(let t of group){
   let btn=document.createElement('button');btn.type='button'
   let icon=document.createElement('canvas');icon.width=icon.height=100
   let g=icon.getContext('2d'),id=t.art.house,[x,y,w,h]=id>=20?[(id-20)%3*512,Math.floor((id-20)/3)*512,512,512]:crop[id]
   g.drawImage(imgs[id>=20?5:4],x,y,w,h,0,5,90,90);badge(g,t.art,45,50,90)
   btn.append(icon,document.createTextNode(t.name+'　'+t.rows.length+' 篇 · '+t.rows.filter(it=>!it.openedAt).length+' 還沒看'))
   btn.onclick=()=>onGroup(a.name,t.name);box.append(btn)
  }
 }
 if(pending){let btn=$('.pending');btn.hidden=false;btn.textContent='待整理 · '+pending+' 篇 ›';btn.onclick=onPending}
 if(!total)root.querySelectorAll('.stage button').forEach(b=>b.disabled=true)
}
c.addEventListener('touchend',e=>e.preventDefault(),{passive:false})
let observer
Promise.all([4,5].map(i=>{
 if(!assets[i]){let img=new Image();img.src=base+(i===4?'atlas-main.png':'atlas-extra.png');assets[i]=img}
 return assets[i].decode()
})).then(()=>{
 if(dead)return
 generate();controls();ready=true;resize();if(town)redraw()
 observer=new ResizeObserver(()=>{if(!dead&&c.clientWidth)resize()});observer.observe(c)
}).catch(e=>{if(!dead){console.warn('Atlas unavailable',e);onFail()}})
return ()=>{if(town&&town.repaint===redraw)town.repaint=null;dead=true;stop();cancelAnimationFrame(frame);cancelAnimationFrame(sceneFrame);observer?.disconnect();photos.forEach(i=>i.onload=null);photos.clear()}
}
window.YixunAtlas={mount}
})()

