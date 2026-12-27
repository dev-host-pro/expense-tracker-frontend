import * as T from '/shared/vendor/three/three.module.js'
import {group,mesh} from './wallet.js'

const {PI,sin,cos,min,max}=Math
const tau=2*PI
function canvas(w,h,paint){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 paint(el.getContext('2d'))
 const tex=new T.CanvasTexture(el)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
function ring(c,r,width,color){
 c.strokeStyle=color;c.lineWidth=width
 c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
}
// Original die, used for the moving tokens and the face of the alert gauge.
function mint(){
 const texture=canvas(512,512,c=>{
  c.translate(256,256)
  const gradient=c.createLinearGradient(-152,-240,196,242)
  ;['#838383','#ffffff','#bfbfbf','#686868','#eeeeee','#9e9e9e'].forEach((s,i)=>gradient.addColorStop(i/5,s))
  c.fillStyle=gradient;c.fillRect(-256,-256,512,512)
  for(let i=0;i<8300;i++){
   c.fillStyle=i%2?'#ffffff24':'#27191222'
   c.fillRect(250*sin(i*1.991),256*cos(i*2.401),1.8,1.25)
  }
  ring(c,245,12,'#fff');ring(c,236,4,'#383838');ring(c,206,3,'#f4f4f4');ring(c,202,2,'#565656')
  for(let i=0;i<96;i++){
   c.rotate(tau/96);c.fillStyle='#555';c.fillRect(-3,212,6,17)
   c.fillStyle='#fff';c.fillRect(0,213,4,15)
  }
  for(let i=-1;i<=1;i+=2){
   c.save();c.scale(i,1)
   for(let j=0;j<9;j++){
    const angle=-.72+j*.187
    c.save();c.rotate(angle);c.translate(166,0);c.rotate(-.49)
    c.beginPath();c.ellipse(0,0,7,16,0,0,tau);c.fillStyle='#eee';c.fill()
    c.strokeStyle='#555';c.lineWidth=2;c.stroke();c.restore()
   }
   c.restore()
  }
  c.rotate(-PI/2)
  c.font='bold 263px "DejaVu Sans",sans-serif';c.textAlign='center'
  for(const [delta,color]of [[6,'#3b3b3b'],[-4,'#fff'],[0,'#d9d9d9']]){c.fillStyle=color;c.fillText('₹',0,90+delta)}
  c.font='bold 29px "DejaVu Sans",sans-serif';c.fillStyle='#494949';c.fillText('2 0 2 6',0,154)
 })
 const ribs=canvas(512,32,c=>{
  for(let i=0;i<512;i++){c.fillStyle=['#5d5d5d','#d6d6d6','#f5f5f5','#929292'][i%4];c.fillRect(i,0,1,32)}
  c.fillStyle='#484848';c.fillRect(0,1,512,3);c.fillRect(0,29,512,3)
  c.fillStyle='#fafafa';c.fillRect(0,4,512,2)
 })
 return [0xffc369,0xd7e3df,0xf39866].map(color=>{
  const alloy={color,roughness:.34,metalness:.39}
  const front=new T.MeshStandardMaterial({...alloy,map:texture,bumpMap:texture,bumpScale:.022})
  const side=new T.MeshStandardMaterial({...alloy,map:ribs,bumpMap:ribs,bumpScale:.004})
  return [side,front,front]
 })
}
function meter(scene,geometry,material,i,glass,foot){
 const root=group(scene),h=2.28
 const tube=mesh(root,new T.CylinderGeometry(.513,.513,h,44,1,true),glass,0,h/2,0)
 tube.castShadow=tube.receiveShadow=false;tube.rotation.y=PI
 const rim=new T.TorusGeometry(.51,.022,6,48)
 for(const y of [.04,h])mesh(root,rim,foot,0,y,0).rotation.x=PI/2
 mesh(root,new T.CylinderGeometry(.54,.54,.084,48),foot,0,.024,0)
 const total=[13,18,15][i]
 const coins=new T.InstancedMesh(geometry,material,total)
 coins.castShadow=true;coins.receiveShadow=true;coins.frustumCulled=false;root.add(coins)
 const dummy=new T.Object3D()
 function fill(ratio){
  const n=ratio*total
  coins.count=Math.ceil(n)
  for(let j=0;j<coins.count;j++){
   const t=min(1,n-j)
   dummy.position.set(.012*sin(j*9),.13+j*.091+(1-t)**2*(h-j*.09+.55),.009*cos(j*4))
   dummy.rotation.set((1-t)*.5,j*.056+(1-t)*2,-.4*(1-t))
   dummy.scale.setScalar(.92*min(1,t*3))
   dummy.updateMatrix()
   coins.setMatrixAt(j,dummy.matrix)
  }
  coins.instanceMatrix.needsUpdate=true
 }
 return {root,fill}
}
function makeDial(scene,geometry,material){
 const dial=group(scene)
 const green=new T.MeshStandardMaterial({color:0x123e34,roughness:.4,metalness:.26})
 const gold=new T.MeshStandardMaterial({color:0xffcf80,roughness:.33,metalness:.36})
 const base=mesh(dial,new T.CylinderGeometry(.625,.625,.095,80),green)
 base.rotation.x=PI/2
 mesh(dial,new T.TorusGeometry(.62,.015,8,80),gold,0,0,.048)
 const center=mesh(dial,geometry,material,0,0,.089)
 center.rotation.x=PI/2;center.scale.setScalar(.83)
 const ticks=new T.InstancedMesh(new T.BoxGeometry(.009,.052,.016),gold,60)
 const dummy=new T.Object3D()
 for(let i=0;i<60;i++){
  const a=tau*i/60
  dummy.position.set(.568*sin(a),.568*cos(a),.058)
  dummy.rotation.z=-a;dummy.scale.y=i%5===0?1:.46;dummy.updateMatrix()
  ticks.setMatrixAt(i,dummy.matrix)
 }
 dial.add(ticks)
 const geo=new T.TorusGeometry(.485,.035,10,100)
 // Arrange tube slices along the sweep, so a changing draw range fills the dial.
 const index=[]
 for(let j=0;j<100;j++)for(let i=0;i<10;i++){
  const a=i*101+j,b=a+101
  index.push(b,a,b+1,a,a+1,b+1)
 }
 geo.setIndex(index)
 const amber=mesh(dial,geo,new T.MeshStandardMaterial({color:0xff8a3f,emissive:0xcc3308,emissiveIntensity:.34,roughness:.38}),0,0,.074)
 amber.rotation.set(PI,0,-PI/2)
 const tip=new T.SphereGeometry(.035,14,8)
 const start=mesh(dial,tip,amber.material,0,.485,.074)
 const end=mesh(dial,tip,amber.material)
 return {dial,show(amount){
  const n=Math.round(80*amount)
  geo.setDrawRange(0,60*n)
  start.visible=end.visible=n>0
  end.position.set(.485*sin(tau*n/100),.485*cos(tau*n/100),.074)
  center.rotation.y=(1-amount)*.94
 }}
}
export function coinStory(scene,shadowPlane){
 const materials=mint(),geometry=new T.CylinderGeometry(.5,.5,.098,56)
 const loose=Array.from({length:8},(_,i)=>mesh(scene,geometry,materials[i%3]))
 const shade=loose.map(()=>shadowPlane())
 const glassMap=canvas(512,256,c=>{
  const g=c.createLinearGradient(0,0,512,0)
  ;[[0,'#fff1'],[.242,'#fff1'],[.276,'#ffffffe8'],[.319,'#ffffff10'],[.35,'#fff9'],[.39,'#fff1'],[.53,'#20423e18'],[.655,'#fffa'],[.693,'#fff1'],[.736,'#fff9'],[.76,'#fff1'],[1,'#fff1']].forEach(([p,s])=>g.addColorStop(p,s))
  c.fillStyle=g;c.fillRect(0,0,512,256)
  for(let i=1;i<20;i++){
   c.fillStyle='#123832aa';c.fillRect(217,i*12.8,i%5?11:24,1.9)
   c.fillStyle='#fff';c.fillRect(217,i*12.8-1,i%5?11:24,1.2)
  }
 })
 const glass=new T.MeshBasicMaterial({transparent:true,map:glassMap,depthWrite:false,opacity:.82})
 const foot=new T.MeshStandardMaterial({color:0xc9e2dd,roughness:.17,metalness:.52})
 const meters=materials.map((mat,i)=>meter(scene,geometry,mat,i,glass,foot))
 const floors=meters.map(()=>shadowPlane())
 const {dial,show}=makeDial(scene,geometry,materials[0])
 const dialShadow=shadowPlane()
 return function compose({q,m,vw,vh,view,still,stacks,meter,alert,rise,ax,ay,ease,mix,path}){
  const width=min(vw*(m?.241:.142),vh*(m?.117:.232))
  const filling=ease((q-2.05)/.89)*(1-ease((q-3.06)/.53))
  for(let i=0;i<3;i++){
   const {root,fill}=meters[i],f=floors[i]
   root.visible=f.visible=meter>.002
   if(!root.visible)continue
   const x=(m?.5:.314)+(i-1)*(m?.303:.165),y=(m?.412:.735)+(1-meter)*.6
   root.position.copy(view(x,y))
   root.rotation.set(.345+.07*ax,.1*(i-1)+ax*.2,(i-1)*-.01+ay*.05)
   root.scale.setScalar(width*min(1,meter*2.1))
   fill(ease((filling-.093*i)/.797))
   f.position.copy(view(x+.019,y+.011,-1));f.scale.set(width*2.1,width*.66,1);f.material.opacity=.43*meter
  }
  const centerX=m?.50:.718,centerY=m?.257:.49
  const size=min(vw*(m?.565:.326),vh*(m?.292:.546))
  dial.visible=dialShadow.visible=alert>.002
  if(dial.visible){
   dial.position.copy(view(centerX,centerY+(1-alert)*.68))
   dial.rotation.set(-.20+ay*.4,-.29+ax*.8+(1-alert)*1.22,-.095)
   dial.scale.setScalar(size*(.25+.75*alert))
   show(ease((q-4.19)/.81)*(1-ease((q-5.11)/.6)))
   dialShadow.position.copy(view(centerX+.028,centerY+.066+(1-alert)*.68,-2))
   dialShadow.scale.set(size*1.99,size*1.99,1);dialShadow.material.opacity=alert*.5
  }
  for(let i=0;i<loose.length;i++){
   const o=loose[i],g=shade[i],dir=i%3-1,level=Math.floor(i/3)
   const scatter=ease((q-.31-.056*i)/.73)
   const separate=ease((q-1.1)/.88)
   const returnToWallet=ease((q-5.09-.028*i)/.94)
   const tucked=ease((q-6.03-.025*i)/.79)
   const flow=scatter*(1-separate)+returnToWallet*(1-tucked)
   const front=i===0||i===3
   const atCover=front?1-ease(q/.68):0
   const pour=ease((q-2-.019*i)/.31)*(1-ease((q-2.68-.014*i)/.227))
   const release=ease((q-3.06-.018*i)/.29)*(1-ease((q-3.61-.019*i)/.248))
   const amount=max(atCover,flow,pour,release,(1-meter)*(1-alert)*separate*(1-returnToWallet))
   o.visible=amount>.035;g.visible=atCover>.03
   if(!o.visible)continue
   const scale=min(vw*(m?.107:.065),vh*(m?.064:.115))*(1+.21*cos(i*5.9))
   const a=(i+.25)*2.4+q*.8
   const walletCenter=still.localToWorld(new T.Vector3(.5,2.5,.18))
   const air=view((m?.50:mix(.306,.684,returnToWallet))+sin(a)*(m?.378:.239),
     (m?.195:.314)+cos(a)*(m?.137:.206),1.6+(i%4)*.61)
   const placement=stacks[i%3].localToWorld(new T.Vector3(-.32+level*.29,
    [.13,.22,.165][i%3]+rise*[.36,.92,.54][i%3]+.054+level*.013,.093*sin(i*9)))
   o.position.copy(placement).lerp(walletCenter,1-separate+separate*returnToWallet).lerp(air,flow)
   // Carry the top layer along a parabolic arc into the matching sleeve.
   if(pour>0){
    const u=ease((q-2.03-.019*i)/.72)
    const targetX=(m?.50:.314)+dir*(m?.303:.165)
    const arc=view(mix((m?.5:.5)+dir*(m?.309:.246),targetX,u)+.026*sin(PI*u)*sin(i*3),
     mix(m?.49:.51,m?.26:.54,u)-sin(PI*u)*(m?.295:.364)+.047*level,1+level*.4)
    o.position.lerp(arc,pour)
   }
   if(release>0){
    const u=ease((q-3.1-.015*i)/.674)
    const column=(m?.5:.314)+dir*(m?.303:.165)
    const target=(m?.5:.683)+dir*(m?.309:.177)
    const flight=view(mix(column,target,u)+sin(PI*u)*.055*cos(i*2.6),
     (m?.327:.505)-sin(PI*u)*(m?.204:.335)+.063*level,2+level*.8)
    o.position.lerp(flight,release)
   }
   const flip=sin(q*PI*2+i)*.45
   o.rotation.set(mix(.65,PI*.5+flip+sin(q*PI)*2.4,flow)+(pour+release)*(1.3+sin(6*q+i)),flow*sin(a*3)*.56,flow*cos(i+q*2)*1.17,'ZXY')
   if(atCover){
    const first=i===0
    const x=m?(first?.817:.152):(first?.35:.558)
    const y=m?(first?.651:.324):(first?.782:.237)
    const home=view(x,y,2)
    o.position.lerp(home,atCover)
    o.rotation.x=mix(o.rotation.x,first?1.17:1.98,atCover)
    o.rotation.y=mix(o.rotation.y,(first?-.48:.55)+ax,atCover)
    o.rotation.z=mix(o.rotation.z,(first?-.58:.33)+ay,atCover)
    g.position.copy(view(x+.016,y+.021,-3))
    g.scale.set(scale*1.83,scale*1.43,1);g.material.opacity=atCover*.37
   }
   o.scale.setScalar(scale*amount*(1-.32*separate*(1-returnToWallet)))
  }
 }
}
