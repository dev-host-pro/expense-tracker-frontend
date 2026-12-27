import * as T from '/shared/vendor/three/three.module.js'

const {PI,sin,cos,sqrt,exp,min,max}=Math
const W=10.9,H=8.35
export const group=parent=>{const o=new T.Group();parent.add(o);return o}
export function mesh(parent,geometry,material,x=0,y=0,z=0){
 const o=new T.Mesh(geometry,material)
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true
 parent.add(o);return o
}
export async function loadMaterials(){
 const loader=new T.TextureLoader(),maps={}
 await Promise.all(['albedo','rough','nor_gl','rupee-hundred','rupee-ten','rupee-two','card','brass'].map(async name=>{
  const texture=maps[name]=await loader.loadAsync('/shared/assets/studio/'+name+'.webp')
  if(!['nor_gl','rough'].includes(name))texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  texture.wrapS=texture.wrapT=T.RepeatWrapping
 }))
 const hide=(color,roughness)=>new T.MeshStandardMaterial({
  color,vertexColors:true,map:maps.albedo,normalMap:maps.nor_gl,normalScale:new T.Vector2(1.08,1.08),
  roughnessMap:maps.rough,roughness,side:T.DoubleSide
 })
 const solid=(color,roughness=.67,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
 const print=name=>new T.MeshStandardMaterial({map:maps[name],color:0xfffdf6,side:T.DoubleSide,roughness:.79})
 return {shell:hide(0x337362,.97),pocket:hide(0x276355,.94),lining:hide(0x89452d,.88),trim:solid(0x142820,.48),
  cut:solid(0x4c3022),thread:solid(0xc2a477),hole:solid(0x100f0a),foil:solid(0xf3be65,.27,.48),
  notes:['rupee-hundred','rupee-ten','rupee-two'].map(print),card:print('card'),brass:print('brass')}
}
function geometry(p,uv,idx,color){
 const g=new T.BufferGeometry()
 g.setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(color)g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.computeVertexNormals()
 return g
}
function strip(g,a,b,c,d){g.push(a,b,c,b,d,c)}
// The perimeter is offset inward for each successive strip. This keeps the
// rolled rim, stitching groove and convex padded field continuous at corners.
function panel(parent,mat,{x=.08,y=0,w=W,h=H,z=.7,thick=.13,r=.48,skin=mat.shell,cut=0,thread=true,inside=false,stamp=false}={}){
 const body=group(parent);body.position.set(x,y,z)
 const N=7,L=12
 function point(u,v,d=0){
  const X=w/2+(u-.5)*(w-2*d),Y=(v-.5)*(h-2*d)
  const slope=cut*(.5+.5*cos(PI*u))*(.84+.16*cos(PI*2*u))
  return [X,Y-v*slope]
 }
 function perimeter(d){
  const pts=[]
  const corners=[[w-r,-h/2+r],[w-r,h/2-r],[r,h/2-r],[r,-h/2+r]]
  const radius=max(.005,r-d)
  for(let k=0;k<4;k++){
   const corner=corners[k],next=corners[(k+1)%4],a=k*PI/2
   for(let j=0;j<N+L;j++){
    const angle=a-PI/2+min(1,j/N)*PI/2,f=max(0,(j-N)/L)
    let X=corner[0]+(next[0]-corner[0])*f+cos(angle)*radius
    let Y=corner[1]+(next[1]-corner[1])*f+sin(angle)*radius
    const u=(X-d)/(w-2*d),v=(Y+h/2-d)/(h-2*d)
    pts.push(point(u,v,d))
   }
  }
  return pts
 }
 function crown(X,Y){
  const a=sin(PI*X/w),b=cos(PI*Y/h)
  return (inside?.039:.081)*a*b+.016*sin(X*1.6+.9*Y)*a*b+.011*sin(Y*2.1+X*.7)*b+.04*exp(-X*X/1.2)
 }
 const p=[],uv=[],idx=[],colors=[]
 const ring=(points,high,tone)=>{
  const start=p.length/3
  points.forEach(([X,Y],k)=>{
   const n=start+k,j=start+(k+1)%points.length
   p.push(X,Y,crown(X,Y)+high)
   uv.push(X/10.45+.05,Y/10.45+.4)
   const v=tone*(.91+.17*cos(.35*X+.41*Y)+.056*sin(2*X+Y)*sin(X*.32-Y*1.1))
   colors.push(v,v,v)
   if(start)strip(idx,n-points.length,j-points.length,n,j)
  })
 }
 const radius=min(.055,thick*.43)
 for(const [d,b,shade] of [[.07,-thick,.14],[.01,-thick*.85,.32],[0,-radius,.49],[.008,-radius*.45,.68],[.027,-.004,.88],[.056,.005,1],[.09,.006,.75],[.11,.002,.56],[.135,.009,.95],[.205,.01,1],[.235,-.006,.57],[.26,-.011,.44],[.296,.001,.84],[.34,.013,1],[.395,.017,1]]){
  ring(perimeter(d),b,shade)
 }
 // Concentric inner loops follow the hand-cut lip even where its height varies.
 for(let j=1;j<=9;j++){
  const f=j/9
  ring(perimeter(.395).map(([X,Y])=>[X*(1-f)+w*.5*f,Y*(1-f)-cut*.28*f]),.017+sin(PI*f)*.007,1)
 }
 mesh(body,geometry(p,uv,idx,colors),skin)
 const edge=(d,off,rad,material)=>{
  const path=new T.CatmullRomCurve3(perimeter(d).map(([X,Y])=>new T.Vector3(X,Y,crown(X,Y)+off)),true)
  mesh(body,new T.TubeGeometry(path,148,rad,5,true),material)
 }
 edge(.013,-thick*.64,.022,mat.trim)
 if(!inside)edge(.075,.005,.012,mat.cut)
 if(thread){
  const path=new T.CatmullRomCurve3(perimeter(.254).map(([X,Y])=>new T.Vector3(X,Y,crown(X,Y)+.007)),true)
  const count=Math.floor(path.getLength()/.293),dummy=new T.Object3D()
  const stitches=new T.InstancedMesh(new T.SphereGeometry(1,7,5),mat.thread,count)
  const holes=new T.InstancedMesh(new T.SphereGeometry(1,6,4),mat.hole,count)
  const axis=new T.Vector3(1,0,0)
  for(let j=0;j<count;j++){
   const a=path.getPointAt(j/count),b=path.getPointAt((j+.94)/count),t=b.clone().sub(a)
   dummy.position.copy(a);dummy.scale.set(.047,.033,.016)
   dummy.quaternion.setFromUnitVectors(axis,t.clone().normalize())
   dummy.updateMatrix();holes.setMatrixAt(j,dummy.matrix)
   dummy.position.lerp(b,.5);dummy.position.z+=.011
   dummy.rotateZ(.065+.03*sin(j*3.4));dummy.scale.set(t.length()*.49,.023,.021)
   dummy.updateMatrix();stitches.setMatrixAt(j,dummy.matrix)
  }
  body.add(holes,stitches)
 }
 if(stamp){
  // A gold-foil impression of the three folded leaves in the masthead.
  for(let i=0;i<3;i++){
   const dx=w-2.07+i*.225,dy=-h/2+1.17+i*.073
   const shape=new T.Shape()
   shape.moveTo(-.074,-.27);shape.lineTo(.074,-.27);shape.lineTo(.074,.26);shape.lineTo(-.074,.14);shape.closePath()
   const mark=mesh(body,new T.ExtrudeGeometry(shape,{depth:.009,bevelEnabled:false}),mat.foil,dx,dy,crown(dx,dy)+.04)
   mark.rotation.z=-.26
  }
 }
 return body
}
function card(parent,m,x,y,z,w=8.75,mirror=false){
 const h=w*.624,r=.26,s=new T.Shape()
 s.moveTo(r,0);s.lineTo(w-r,0);s.quadraticCurveTo(w,0,w,r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(r,h);s.quadraticCurveTo(0,h,0,h-r);s.lineTo(0,r);s.quadraticCurveTo(0,0,r,0)
 const g=new T.ExtrudeGeometry(s,{depth:.043,bevelEnabled:false,curveSegments:6})
 const pos=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i)/w,v=pos.getY(i)/h
  uv.setXY(i,mirror?1-u:u,v);pos.setZ(i,pos.getZ(i)+sin(PI*u)*.055)
 }
 g.computeVertexNormals()
 return mesh(parent,g,m,x,y-h,z)
}
export function makeWallet(parent,mat){
 const book=group(parent),left=group(book),right=group(book)
 left.scale.x=-1
 for(const [leaf,i] of [[left,0],[right,1]]){
  const outer=group(leaf);outer.scale.z=-1
  const inner=group(leaf)
  leaf.userData.inner=inner;leaf.userData.outer=outer
  panel(outer,mat,{z:.795})
  const edgePath=new T.CatmullRomCurve3([
   [.21,-3.98],[.59,-4.04],[1.65,-4.07],[5,-4.07],[9.6,-4.07],[10.4,-4.04],[10.77,-3.92],[10.88,-3.52],[10.9,-2.7],[10.9,2.7],[10.85,3.68],[10.66,3.99]
  ].map(([X,Y])=>new T.Vector3(X,Y,-.39)))
  const edge=mesh(leaf,new T.TubeGeometry(edgePath,80,.109,10),mat.trim)
  edge.scale.z=2.64;edge.position.z=.64
  panel(inner,mat,{z:-.61,inside:true,skin:mat.lining})
  panel(inner,mat,{x:.62,z:-.463,w:10.31,h:8.25,r:.46,inside:true,skin:mat.pocket})
  for(let j=0;j<3;j++){
   const h=6.94-j*1.37
   if(j!==1 && !(i===0&&j===2))card(inner,j===0&&i===1?mat.brass:mat.card,1.45,h-3.09,-.39+j*.154,8.28,!i)
   panel(inner,mat,{x:.89,y:-4.08+h/2,z:-.29+j*.145,w:9.95,h,thick:.092,inside:true,skin:j===2?mat.shell:mat.pocket,cut:.57,stamp:j===2&&i===1})
  }
  if(!i){
   card(outer,mat.card,1.3,3.71,.91,8.66)
   panel(outer,mat,{x:.12,y:-.897,z:1.086,w:10.81,h:6.44,thick:.147,cut:1.45,stamp:true})
  }
 }
 const rows=22,cols=26,p=[],idx=[],uv=[],colors=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const a=j*(cols+1)+i
  p.push(0,0,0);uv.push(i/cols*.16,j/rows*.59)
  const c=.77+.18*cos(i*1.63)*.33;colors.push(c,c,c)
  if(j&&i)strip(idx,a-cols-2,a-cols-1,a-1,a)
 }
 const spine=mesh(book,geometry(p,uv,idx,colors),mat.shell)
 spine.frustumCulled=false
 let previous
 function fold(amount){
  if(previous===amount)return
  previous=amount
  left.userData.inner.visible=amount>.015
  right.userData.inner.visible=amount>.015
  left.userData.outer.visible=amount<.97
  right.userData.outer.visible=amount<.97
  const angle=PI-.062-amount*(PI-.4)
  left.rotation.y=angle
  const pos=spine.geometry.attributes.position
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,t=angle*u
   const r=.79+.04*sin(PI*v)-.061*Math.pow(2*v-1,16)+.014*sin(16*v)*sin(PI*u)
   const shift=.15*(1-2*u)
   pos.setXYZ(j*(cols+1)+i,-r*sin(t)+shift*cos(t),(H-.11)*(v-.5),-r*cos(t)-shift*sin(t))
  }
  spine.geometry.computeVertexNormals();pos.needsUpdate=true
  book.position.set(-W*(1-cos(angle))*.25,0,-sin(angle)*W*.25)
 }
 fold(0)
 return {book,fold}
}
