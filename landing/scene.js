import * as T from '/shared/vendor/three/three.module.js'
import {coinStory} from './coins.js'
import {group,mesh,loadMaterials,makeWallet} from './wallet.js'

const {min,max,abs,sin,cos,exp,PI}=Math
const clamp=x=>max(0,min(1,x))
const ease=x=>(x=clamp(x),x*x*(3-2*x))
const mix=(a,b,t)=>a+(b-a)*t
const path=(p,...v)=>{
 const i=max(0,min(v.length-2,Math.floor(p)))
 return mix(v[i],v[i+1],ease(p-i))
}
function softShape(width,height,blur){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const c=canvas.getContext('2d')
 c.filter='blur('+blur+'px)'
 c.fillStyle='black';c.beginPath()
 c.roundRect(128-width/2,128-height/2,width,height,16);c.fill()
 return new T.CanvasTexture(canvas)
}
function shadow(scene,map){
 const o=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,map,depthWrite:false,toneMapped:false}))
 o.castShadow=o.receiveShadow=false
 return o
}
// Proportions of the historic printed sheets, converted to local width units.
const ratios=[.6325,.559,.545]
function makeNote(scene,mat,i){
 const g=new T.PlaneGeometry(1,1,28,6),o=mesh(scene,g,mat)
 const pos=g.attributes.position
 o.frustumCulled=false
 // Integrate tangent angles along the bill. Arc length is kept constant,
 // so a bent sheet shortens in projection instead of stretching its print.
 o.bend=(curl,twist,phase)=>{
  for(let j=0;j<7;j++){
   const v=.5-j/6
   let x=0,z=0,mid=0
   for(let k=0;k<=28;k++){
    const u=k/28-.5
    const a=curl*(sin(u*5.9+phase)*.75+u*.72)+twist*v
    if(k){x+=cos(a)/28;z+=sin(a)/28}
    if(k===14)mid=z
    pos.setXYZ(j*29+k,x,v*ratios[i%3]+twist*u*u*.076,z)
   }
   for(let k=0;k<=28;k++){
    const n=j*29+k
    pos.setX(n,pos.getX(n)-x/2);pos.setZ(n,pos.getZ(n)-mid)
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
 o.bend(.28,.16,i)
 return o
}
function bundle(scene,m,i){
 const stack=group(scene)
 const sides=new T.BoxGeometry(1,1,ratios[i])
 const c=document.createElement('canvas')
 c.width=256;c.height=30
 const ctx=c.getContext('2d')
 const palettes=[['#828898','#f6edda'],['#95818c','#f0e3da'],['#b0887a','#faead0']]
 for(let y=0;y<30;y++){
  ctx.fillStyle=palettes[i][y%4===0?0:1];ctx.fillRect(0,y,256,1)
  ctx.fillStyle='rgba(30,24,15,'+(.12+.085*cos(y*753.7+i))+')';ctx.fillRect(0,y,256,1)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const cut=new T.MeshStandardMaterial({map,roughness:.95,color:0xe6decd})
 const mass=Array.from({length:13},(_,j)=>{
  const o=mesh(stack,sides,cut)
  o.rotation.y=.043*sin(j*2+i);o.position.x=.012*cos(j*3.2);o.position.z=.007*sin(j*2.6)
  o.scale.x=.995+.008*cos(j*5)
  return o
 })
 const top=mesh(stack,new T.PlaneGeometry(1,ratios[i]),m.notes[i])
 top.rotation.x=-PI/2
 stack.update=h=>{mass.forEach((o,j)=>{o.scale.y=h/13;o.position.y=h*(j+.5)/13});top.position.y=h+.003}
 return stack
}
export async function mount(host,read){
 const mat=await loadMaterials()
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const economy=document.documentElement.hasAttribute('data-economy')
 const renderer=new T.WebGLRenderer({antialias:!economy,alpha:true,powerPreference:economy?'low-power':'default'})
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const software=ext&&/llvmpipe|swiftshader/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 // Software rasterizers pay for every ambient repaint of the glass.
 if(software)document.documentElement.setAttribute('data-software','')
 const canvas=renderer.domElement
 canvas.setAttribute('aria-hidden','true')
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,180)
 const sky=new T.HemisphereLight(0xfff7ec,0xc8b399,1.21)
 scene.add(sky)
 const lamp=(hex,gain,x,y,z)=>{
  const l=new T.DirectionalLight(hex,gain)
  l.position.set(x,y,z);scene.add(l);return l
 }
 const key=lamp(0xfff5e6,2.55,-8,14,11)
 key.castShadow=true
 key.shadow.mapSize.setScalar(economy?512:innerWidth<700||software?1024:2048)
 Object.assign(key.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:.1,far:70})
 key.shadow.normalBias=.023;key.shadow.bias=-.00024
 const rim=lamp(0xfbf6dc,2.65,4,7,-5)
 lamp(0xe0ecff,.79,7,-3,7)
 const still=group(scene)
 const {fold}=makeWallet(still,mat)
 const bills=Array.from({length:9},(_,i)=>makeNote(scene,mat.notes[i%3],i))
 const stacks=[0,1,2].map(i=>bundle(scene,mat,i))
 const broad=shadow(scene,softShape(135,130,21))
 const tight=shadow(scene,softShape(154,132,10))
 const paperShade=shadow(scene,softShape(130,90,20))
 const grounds=stacks.map(()=>shadow(scene,softShape(153,134,16)))
 const coinShadow=softShape(123,123,19)
 const coins=coinStory(scene,()=>shadow(scene,coinShadow))
 let inView=true
 let active=true,width,height,mobile,p=read(),goal=p,frame,previous=0,rx=0,ry=0,ax=0,ay=0,press=null,drag=0
 const view=(x,y,z=0)=>{
  const h=(camera.position.z-z)*2*Math.tan(camera.fov*PI/360)
  return new T.Vector3((x-.5)*h*camera.aspect,(.5-y)*h,z)
 }
 function draw(){render(p)}
 function render(q){
  // The table and wallet follow six poses. Two camera detours visit the
  // coin meters and the alert dial while the paper stays on the table.
  const p=q<2?q:q<3?2:q<4?q-1:q<5?3:q-2
  const meter=ease((q-2.035)/.74)*(1-ease((q-3.02)/.515))
  const alert=ease((q-4.045)/.74)*(1-ease((q-5.03)/.49))
  const m=mobile,aspect=width/height
  const dark=document.documentElement.dataset.theme==='dark'
  sky.intensity=dark?1.49:1.12;key.intensity=dark?2.75:2.45;rim.intensity=dark?3.6:2.6
  camera.position.z=path(q,42,52,51,40,49,36,49,43)
  camera.position.x=.42*sin(q*PI)*sin(q*1.4)
  camera.position.y=.29*sin(q*PI)*cos(q*1.25)
  camera.rotation.z=.037*sin(q*PI)*cos(q*1.7)
  camera.rotation.y=.007*sin(q*PI)
  camera.fov=path(q,29,33,37,33,31,29,34,30)
  camera.aspect=aspect;camera.updateProjectionMatrix()
  const vh=camera.position.z*2*Math.tan(camera.fov*PI/360),vw=vh*aspect
  const unfold=ease((p-.04)/.97)*(1-ease((p-4.02)/.94))
  fold(unfold)
  const sx=m?path(p,.49,.5,.5,.5,.5,.5):path(p,.754,.308,.695,.683,.719,.708)
  // Let the camera leave the wallet on the table as it follows the paper.
  // Cull it only after its silhouette has gone below the frame.
  const depart=ease((p-1.2)/.63)*(1-ease((p-3.34)/.67))
  const sy=(m?path(p,height<700?.526:.516,.333,.36,.39,.305,.354):path(p,.567,.58,.79,.97,.58,.545))+depart*(m?1.01:.81)
  const size=m?min(vw*.727/11,vh*(height<700?.25:.262)/8.5)
   :min(vw*.357/11,vh*.486/8.35)*(height<=520?.9:1)
  const scale=size*path(p,1,.62,.555,.56,.63,.94)*(1+.088*sin(p*PI)**2)
  const fade=1-ease((p-1.65)/.26)+ease((p-3.25)/.26)
  still.scale.setScalar(scale*max(.001,fade));still.visible=fade>.015
  still.position.copy(view(sx,sy))
  still.rotation.set(path(p,-.39,-.52,-.8,-.7,-.48,-.32)+ay,
   path(p,-.475,.13,.22,-.4,-.29,.27)+ax,path(p,.178,-.14,-.09,.1,.17,-.19)+ax*.18,'ZXY')
  still.updateMatrixWorld(true)
  for(const [s,k,opacity] of [[broad,1,.27],[tight,.55,.32]]){
   s.position.copy(view(sx+.045*k,sy+.079*k,-5))
   s.scale.set(scale*20*(1+unfold*.69)*(.81+k*.32),scale*15*(.7+k*.6),1)
   s.rotation.z=still.rotation.z
   s.material.opacity=opacity*fade*(dark?1.8:1)
  }
  const sort=ease((p-1.12)/.85)*(1-ease((p-3.17)/.7))
  const rise=ease(p-2)*(1-ease((p-3.08)/.65))
  const unitWidth=m?min(vw*.28,vh*.16):min(vw*mix(.209,.153,rise),vh*.31)
  const planeCenter=m?.5:mix(.5,.683,rise)
  const baseline=(m?.531-rise*.175:.541+rise*.098)+max(meter,alert)*1.29
  const spread=m?.309:mix(.246,.177,rise)
  for(let i=0;i<3;i++){
   const stack=stacks[i]
   stack.visible=sort>.025
   const h=sort*([.13,.22,.165][i]+rise*[.36,.92,.54][i])
   stack.update(h);stack.scale.setScalar(unitWidth)
   stack.position.copy(view(planeCenter+spread*(i-1),baseline))
   stack.rotation.set(mix(.91,.56,rise),-.09+(i-1)*.145*(1-rise),.012)
   const g=grounds[i]
   g.scale.set(unitWidth*1.85,unitWidth*.65,1)
   g.position.copy(view(planeCenter+spread*(i-1)+.014,baseline+.012,-1))
   g.material.opacity=sort*(dark?.56:.22)
  }
  for(let i=0;i<bills.length;i++){
   const bill=bills[i],k=i%3,tier=Math.floor(i/3),dir=k-1
   const flow=ease((p-.15-.068*i)/1.05)*(1-ease((p-3.35-.05*i)/1.16))
   const wave=sin(PI*flow)
   // The last few leaves settle flush on the tilted pile beneath them.
   const top=stacks[k].localToWorld(new T.Vector3(.008*cos(i),[.13,.22,.165][k]+rise*[.36,.92,.54][k]+.006+tier*.005,0))
   const base=new T.Vector3(1.06+.16*i,1.29+.22*i,-.57+.026*i)
   if(i===0)base.set(.16,3.13,-.59)
   if(i===1)base.set(-.15,3.04,-.55)
   if(i===2)base.set(-.38,2.81,-.49)
   base.applyMatrix4(still.matrixWorld)
   const air=view(m?.5+dir*.286+sin(i*9+p)*.05:path(p,.319,.319,.5,.685,.694,.694)+dir*.168+sin(i*3.2+p)*.04,
    (m?.19:.285)+.046*(tier-1)+.049*sin(i*4.2+p*2.1),1.25+tier*.45)
   const drift=flow*(1-sort)
   bill.position.copy(base).lerp(air,flow).lerp(top,sort)
   bill.position.y+=wave*vh*(.055+.01*i)
   bill.position.x+=wave*vw*.027*cos(3*i+flow*3)
   const bscale=mix(scale*9.45,unitWidth*(1.16-.11*tier),flow)
   bill.scale.setScalar(mix(bscale,unitWidth,sort))
   bill.rotation.set(mix(still.rotation.x-.055,dir*.38+sin(i+flow*5)*.38,flow),mix(still.rotation.y,.85*sin(i*4.7+p),flow),
    mix(still.rotation.z+[.17,-.065,-.18][k],dir*.5+.5*cos(i+p*1.3),flow),'ZXY')
   if(sort){
    const flat=stacks[k].quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-PI/2,0,.052*sin(i*2.2))))
    bill.quaternion.slerp(flat,sort)
   }
   bill.visible=i<3||sort>.012
   if(i>=3)bill.scale.multiplyScalar(ease(sort/.42))
   if(bill.visible)bill.bend((.082+drift*.62+wave*.32)*(1-sort),(.04+wave*.47+drift*.42)*(1-sort),i*1.68+flow*7+p)
  }
  const loose=bills[8]
  if(p<.93){
   const t=1-ease((p-.02)/.91)
   loose.visible=t>.02
   loose.position.copy(bills[2].position).lerp(view(m?.942:height<=520?.538:.453,m?.407:.92,4.4),t)
   loose.rotation.z=mix(bills[2].rotation.z,(m?-.47:.49)+ax*.53,t)
   loose.rotation.x=mix(bills[2].rotation.x,(m?-.37:.36)+ay,t)
   loose.rotation.y=mix(bills[2].rotation.y,.22,t)
   loose.scale.setScalar(mix(bills[2].scale.x,size*(m?6.4:8.24),t))
   loose.bend(.75,.56,(m?1.7:3.3)+p*7+ax)
   if(t<.27){
    const a=ease(t/.27)
    const dest=bills[2].geometry.attributes.position,src=loose.geometry.attributes.position
    for(let j=0;j<src.array.length;j++)src.array[j]=mix(dest.array[j],src.array[j],a)
    loose.geometry.computeVertexNormals()
   }
  }
  paperShade.material.opacity=.22*(1-ease(p/.76))
  paperShade.position.copy(view(m?.94:.484,m?.445:.968,-6))
  paperShade.scale.set(16*size,10*size,1);paperShade.rotation.z=m?-.58:.44
  coins({q,m,vw,vh,view,still,stacks,meter,alert,rise,ax,ay,ease,mix,path})
  renderer.render(scene,camera)
 }
 function update(t){
  frame=0
  if(!active||!inView||document.hidden||reduced.matches)return
  const dt=max(1,min(96,t-previous));previous=t
  const blend=software?1:1-exp(-dt/(economy?54:79))
  p=mix(p,goal,blend);ax=mix(ax,rx+drag,blend);ay=mix(ay,ry,blend)
  if(abs(goal-p)<.0008)p=goal
  draw()
  if(p!==goal||abs(ax-rx-drag)>.0008||abs(ay-ry)>.0008)queue()
 }
 function queue(){if(active&&inView&&!document.hidden&&!reduced.matches&&!frame)frame=requestAnimationFrame(update)}
 function resize(){
  width=host.clientWidth;height=host.clientHeight;mobile=width/height<1.02
  renderer.setPixelRatio(min(devicePixelRatio,mobile?1.4:1.35,software||economy?1:2))
  renderer.setSize(width,height,false);goal=p=read();queue()
 }
 function onMove(e){
  if(!inView||!active||document.hidden||reduced.matches)return
  if(press){
   drag=max(-1.25,min(1.25,press.start+(e.clientX-press.x)/width*3.5))
   ry=max(-.35,min(.35,(e.clientY-press.y)/height))
  }else if(e.pointerType==='mouse'){
   rx=(e.clientX/width-.5)*.32;ry=(e.clientY/height-.5)*.24
  }else return
  queue()
 }
 addEventListener('pointermove',onMove,{passive:true})
 addEventListener('pointerdown',e=>{
  if(e.target.closest('a,button,details')||e.button!==0)return
  press={x:e.clientX,y:e.clientY,start:drag}
 },{passive:true})
 for(const event of ['pointerup','pointercancel'])addEventListener(event,()=>{press=null;drag=rx=ry=0;queue()})
 addEventListener('scroll',()=>{goal=read();if(goal!==p)queue()},{passive:true})
 const awake=()=>{
  if(inView&&!document.hidden&&!reduced.matches){goal=p=read();queue()}
  else{cancelAnimationFrame(frame);frame=0;press=null}
 }
 reduced.addEventListener('change',awake)
 document.addEventListener('visibilitychange',awake)
 new IntersectionObserver(([entry])=>{
  if(inView!==entry.isIntersecting){inView=entry.isIntersecting;awake()}
 }).observe(host)
 new MutationObserver(queue).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 new ResizeObserver(resize).observe(host)
 host.append(canvas)
 resize();if(!reduced.matches)draw()
 canvas.addEventListener('webglcontextlost',()=>{active=false;canvas.hidden=true;document.body.classList.remove('live')})
}
