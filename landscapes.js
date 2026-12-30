/* Hand-set sprays of bamboo at the near edge of the courtyard. */
function makeBamboo(THREE) {
  const group = new THREE.Group(), branches = [];
  group.name = 'Courtyard bamboo';
  const mat = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  mat.name = 'Bamboo · transmitted light';
  const V = THREE.Vector3, C = THREE.Color, tau = Math.PI*2;
  let seed=631736;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const vec=([x,y,z])=>new V(x,y,z);
  let verts,colors,tris,origin;
  function begin(x,y,z) {origin=new V(x,y,z);verts=[];colors=[];tris=[]}
  function vert(p,c) {verts.push(p.x-origin.x,p.y-origin.y,p.z-origin.z);colors.push(c.r,c.g,c.b)}
  function quad(i,j,k,l) {tris.push(i,j,l, j,k,l)}
  function end(name) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(tris);
    g.computeVertexNormals();
    const m=new THREE.Mesh(g,mat);m.position.copy(origin);m.name=name;
    group.add(m);branches.push(m);
  }
  function twig(points,r,taper=.78) {
    const list=points.map(vec);
    for(let i=1;i<list.length;i++) {
      const a=list[i-1],b=list[i],d=b.clone().sub(a),size=d.length();
      const u=new V(-d.y,d.x,0).normalize(),v=d.clone().normalize().cross(u);
      const ra=r*(1-taper*(i-1)/(list.length-1)),rb=r*(1-taper*i/(list.length-1));
      const arch=(rand()-.3)*size*.045;
      let last;
      for(const [s,w,h] of [[-.4*ra/size,1,.8],[.55,1,1],[1-1.6*rb/size,.96,1],[1-rb/size,1.38,1.35],[1,1.24,.65],[1+rb*.45/size,1.01,.47]]) {
        const p=a.clone().addScaledVector(d,s).addScaledVector(u,4*s*(1-s)*arch);
        const now=verts.length/3;
        for(let j=0;j<6;j++) {
          const ang=tau*j/6,x=Math.cos(ang),y=Math.sin(ang);
          const n=u.clone().multiplyScalar(x).addScaledVector(v,y);
          const key=Math.min(1,Math.max(0,-n.x*.44+n.y*.68+n.z*.56));
          const c=new C(0x303627).lerp(new C(0x91844d),key*key*.8).multiplyScalar(h);
          vert(p.clone().addScaledVector(n,(ra+(rb-ra)*s)*w),c);
          if(last!==undefined) {
            const k=(j+1)%6;
            quad(last+j,last+k,now+k,now+j);
          }
        }
        last=now;
      }
    }
    return points;
  }
  // Each blade bends under its own weight. Its folded cross section catches
  // the sun along the outer edge and the raised vein.
  function leaf(base,dx,dy,bend,width,lit=.5,dz=(rand()-.5)*2.4) {
    const p=vec(base), dir=new V(dx,dy,dz);
    const u=new V(-dy,dx,0).normalize(),v=dir.clone().normalize().cross(u);
    const roll=(rand()-.5)*1.94, twist=(rand()-.5)*1.65, bow=(rand()-.5)*1.35;
    const col=new C(0x123628).lerp(new C(0x3c5027),rand()*.68)
      .lerp(new C(0x9d9d45),lit*lit*.72);
    const hue=new C(0xb7b263), count=11;
    const strips=[-1,-.935,-.55,-.06,0,.06,.55,.935,1];
    for(let l=0;l<=count;l++) {
      const t=l/count, s=Math.sin(Math.PI*t);
      const center=p.clone().addScaledVector(dir,t).addScaledVector(u,bend*(1-.19*t)*s)
        .addScaledVector(v,bow*s);
      const angle=roll+twist*(t-.42);
      const cross=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
      const normal=v.clone().multiplyScalar(Math.cos(angle)).addScaledVector(u,-Math.sin(angle));
      const w=width*.5*(Math.pow(s,.87)*(1.32-.78*t)+.011);
      const light=(.65+.36*s+.31*t)*(.91+.19*Math.cos(3.1*t+twist+dy));
      for(let j=0;j<strips.length;j++) {
        const q=strips[j], f=Math.abs(q);
        const pos=center.clone().addScaledVector(cross,w*q).addScaledVector(normal,
          w*(.20*Math.pow(1-f,1.15)+.075*(q===0)+.04*Math.sin(q*5+t*5)));
        const c=col.clone().multiplyScalar(light*(q<0?.82:1.08)*(.94+.10*Math.sin(t*4.8+q)));
        if(f===1)c.lerp(hue,.07+.17*lit);
        if(q===0)c.lerp(hue,(1-t*.82)*(.15+.17*lit));
        if(l===count)c.lerp(hue,.14);
        const k=verts.length/3,m=strips.length;
        vert(pos,c);
        if(j && l)quad(k-1-m,k-m,k,k-1);
      }
    }
  }
  function spray(p,...blades) {for(const args of blades)leaf(p,...args)}
  begin(68,41,10.7);
  const a=twig([[68,41,10.7],[61,35.9,11.4],[55,30.4,11.6],[51,25.4,11.3],[47.8,21.1,11.6],[45.9,18.0,12.3],[44.7,14.8,12.5]],.33);
  const b=twig([a[2],[50,29.4,11.8],[45.2,27.7,12.1],[41.7,25.8,12.5],[39.8,24.1,12.7]],.14);
  spray(b[1],[-6.4,2.2,-.6,1.34,.56],[-3.9,-4.6,-1.31,1.48,.15]);
  spray(b[2],[-6.9,.3,-.3,1.31,.42],[-5.1,-4.5,-1.6,1.5,.6]);
  spray(b[3],[-8.9,-1.5,-.95,1.24,.33],[-2.9,-5.2,.65,1.1,.74]);
  spray(b[4],[-6.1,-3.5,-.66,1.25,.37],[-4.8,-6.4,-1,1.64,.77],[-.9,-5.7,1,1.13,.15]);
  const c=twig([a[3],[48.1,24.8,10.7],[45.1,23.4,10.5],[42.6,20.6,10.1]],.113);
  spray(c[1],[-4.7,1,.6,1,.23],[-2.7,-6.1,.87,1.3,.23]);
  spray(c[2],[-5.6,-4.2,-1.31,1.63,.25]);
  spray(c[3],[-6.5,-6.8,-.75,1.36,.32],[-3.8,-9.2,-1.1,1.7,.55],[-.4,-5.1,.77,1.25,.51]);
  spray(a[4],[2.2,-8.1,1.1,1.62,.53],[-4.1,-3.2,-.66,1.04,.71]);
  spray(a[5],[-4.6,-6.9,-1.8,1.8,.28],[2,-5.9,.56,1.4,.18]);
  spray(a[6],[-4.9,-9,-1.14,1.71,.71],[-1.4,-10.9,.35,1.27,.23],[2.4,-8.4,1.33,1.56,.45]);
  const d=twig([a[2],[54.2,26,12.1],[54.5,21.6,12.7],[54.1,17.3,12.5],[52.7,13.1,12.6],[51.9,10.1,12.8]],.19);
  spray(d[1],[-3.6,-8.1,-.45,1.8,.47],[4.6,-7.8,1.34,1.72,.54]);
  spray(d[2],[-3.1,-7.4,-.88,1.49,.1],[5.2,-5.8,.57,1.32,.35]);
  spray(d[3],[-6.3,-8.6,-1.5,1.9,.54],[4.4,-8.8,1.64,1.7,.8]);
  spray(d[4],[2.2,-10.2,.83,1.41,.32],[-4.4,-6.9,-.8,1.39,.43]);
  spray(d[5],[-4.7,-10.8,-1.5,1.73,.48],[-.9,-11.6,.67,1.4,.59],[3.4,-6.1,.65,1.23,.26]);
  const e=twig([a[1],[55.1,34.6,10.2],[48.7,34.1,10.5],[43.1,32.9,10.2]],.16);
  spray(e[1],[-3.8,-6.3,-.6,1.43,.44]);
  spray(e[2],[-7.9,-4.4,-.8,1.54,.3],[-8,1,-1.46,1.86,.58]);
  spray(e[3],[-9.8,-4.9,-1.55,1.69,.5],[-6.4,-5.2,-1.24,1.36,.72],[-6.3,-.35,-.89,1.26,.3]);
  twig([[96,62,11.4],[81,50,11.7],a[0]],.49,.34);
  end('Bamboo · long spray');
  begin(73,32,9.8);
  const f=twig([[73,32,9.8],[66,28.4,10.3],[62,25.8,10.5],[59.4,22.3,10.4],[58.2,19.5,10.8],[57.6,16.1,10.3]],.22);
  spray(f[2],[-8.9,.1,-1.2,1.65,.36],[-7.3,-5.6,-2.3,1.82,.66]);
  spray(f[3],[-7.4,-9.6,-1.2,1.74,.15],[4.3,-9.6,1.65,1.3,.59]);
  spray(f[4],[2.1,-8.5,.83,1.33,.56],[-6,-7.8,-1.6,1.52,.22]);
  spray(f[5],[-3.3,-11.6,-1,1.7,.44],[1.2,-10.5,.78,1.63,.12]);
  twig([[105,52,9.7],[87,39,9.8],f[0]],.4,.45);
  end('Bamboo · receding spray');
  begin(-72,-33,11.3);
  const g=twig([[-72,-33,11.3],[-63,-24.2,11.9],[-58,-20.9,12.3],[-54,-19.4,12.2],[-50.8,-18.7,12.5]],.21);
  spray(g[2],[.8,8.1,1,1.07,.34],[5.3,7.4,.7,1.41,.5]);
  spray(g[3],[5.7,4.1,1.27,1.29,.63],[3.9,-5.4,1.37,1.3,.4]);
  spray(g[4],[7.9,1.4,.73,1.28,.33],[6.9,-2.1,1.26,1.39,.53],[5.4,-6.7,1.08,1.48,.28]);
  const h=twig([g[1],[-58,-23.5,11.4],[-54.4,-24.5,11.6]],.11);
  spray(h[2],[6.7,-4.5,1.15,1.55,.2],[1.6,-7.8,.87,1.23,.21]);
  twig([[-98,-62,11.1],[-85,-47,11.1],g[0]],.39,.46);
  end('Bamboo · foot of wall');
  function update(t) {
    const a=t*tau/30;
    branches.forEach((m,i)=>{
      const k=i*1.63;
      m.rotation.z=.012*Math.sin(a*4+k)+.005*Math.sin(a*7+k*.74)+.003*Math.sin(a*12+k);
      m.rotation.x=.011*Math.sin(3*a+.78+k)+.004*Math.sin(8*a+k);
    });
  }
  update(0);
  return {group,update};
}

// Jiangnan water pavilion, stone arch bridge and moored wupeng.
// Distances in metres. Parts are tessellated directly into material batches.
function makeArchitecture(T,group){
 const pi=Math.PI,S=Math.sin,C=Math.cos,Q=Math.sqrt,
     mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t), add=(a,b)=>a.map((x,i)=>x+b[i]), mul=(a,t)=>a.map(x=>x*t),
     sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],
     unit=a=>mul(a,1/(Math.hypot(...a)||1)),Y=[0,1,0],X=[1,0,0],Z=[0,0,1];
 let seed=71827;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const palette=new Map();
 function pigment(hex){
  if(!palette.has(hex))palette.set(hex,new T.Color(hex).toArray());
  return palette.get(hex)
 }
 function hue(hex,t=1){return mul(typeof hex==='number'?pigment(hex):hex,t)}
 function marble(isWood){
  const c=document.createElement('canvas');c.width=c.height=256;
  const ctx=c.getContext('2d'),img=ctx.createImageData(256,256),arr=img.data;
  const n=Array.from({length:65536},()=>r()-.5);
  function noise(x,y,u,v){
   const i=Math.floor(x/u),j=Math.floor(y/v),dx=x/u-i,dy=y/v-j;
   const f=(a,b)=>n[(a&(256/u-1))+256*(b&(256/v-1))];
   return (1-dy)*((1-dx)*f(i,j)+dx*f(i+1,j))+dy*((1-dx)*f(i,j+1)+dx*f(i+1,j+1))
  }
  for(let i=0;i<65536;i++){
   let x=i%256,y=i>>8;
   let f=isWood?noise(x+4*S(y*.074+x*.029),y,4,128)*54+noise(x,y,1,16)*23:noise(x,y,32,32)*29+noise(x,y,8,8)*26+noise(x,y,2,2)*25;
   const stain=noise(x,y,32,64),v=noise(x,y,16,8);
   let lum=217+f*1.26+32*n[i]+32*stain;
   if(!isWood)lum+=Math.min(0,v+.24)*84;
   else lum+=Math.min(0,noise(x,y,1,32)+.27)*130;
   arr[4*i]=lum;arr[4*i+1]=lum+stain*7;arr[4*i+2]=lum+stain*18;arr[4*i+3]=255;
  }
  ctx.putImageData(img,0,0);
  let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
 }
 const mats=[marble(false),marble(true),null,null].map((map,i)=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map,emissive:i===3?0xa1430c:0}));
 let packets=[],k=0; const batch=()=>packets[k]??={pos:[],uv:[],tint:[],idx:[]};
 function quad(a,b,c,d,color){
  const g=batch(),i=g.pos.length/3,[rr,gg,bb]=typeof color==='number'?pigment(color):color;
  const A=sub(b,a),B=sub(c,a),N=cross(A,B).map(Math.abs),side=N[1]>.00000001&&N[1]===Math.max(...N);
  for(const p of d?[a,b,c,d]:[a,b,c]){
   g.pos.push(p[0],p[1],p[2]);
   let x=p[0],y=p[1],z=p[2];
   g.uv.push((side?x:N[0]>N[2]?z:x)*.85,(side?z:y)*.85);
   if(k===0){
    const wet=Math.max(0,Math.min(1,(.39-y+.065*S(6*x)+.036*S(15*x)+.023*S(34*x))*3.3));
    const ao=1-.12*Math.max(0,Math.min(1,(-11-z)*2.7))*Math.max(0,1-1.6*y);
    g.tint.push(rr*ao*(1-wet*.69),gg*ao*(1-wet*.54),bb*ao*(1-wet*.64))
   }else if(k===1){
    let fade=.99-.26*Math.max(0,1-2.1*Math.abs(y-2.86))-.31*Math.max(0,1-3.3*Math.abs(y-.56));
    if(y>1.3&&y<2.69)fade+=.16;
    g.tint.push(rr*fade,gg*fade,bb*fade)
   }else g.tint.push(rr,gg,bb)
  }
  g.idx.push(i,i+1,i+2);if(d)g.idx.push(i,i+2,i+3);
 }
 function flush(parent,name,moving=false){
  packets.forEach((g,i)=>{
   let geo=new T.BufferGeometry;
   for(const [id,arr,n] of [['position',g.pos,3],['color',g.tint,3],['uv',g.uv,2]])geo.setAttribute(id,new T.Float32BufferAttribute(arr,n));
   geo.setIndex(g.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
   const item=new T.Mesh(geo,mats[i]);item.castShadow=!moving;item.receiveShadow=true;item.name=name+' · '+['granite','lacquer','glazed tile','silk'][i];
   parent.add(item);
  });packets=[];
 }
 function loft(a,b,color,closed=true){
  for(let i=0;i<a.length;i++){const j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i],color)}
  if(closed)for(let i=1;i<a.length-1;i++){
   quad(a[0],a[i+1],a[i],null,color);quad(b[0],b[i],b[i+1],null,color)
  }
 }
 function beam(a,b,w,h,col,up=Y,caps=true){
  const line=unit(sub(b,a)),right=unit(cross(line,Math.abs(line[1])>.999?X:up)),hi=unit(cross(right,line));
  let points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>add(mul(right,u*w*.5),mul(hi,v*h*.5)));
  loft(points.map(p=>add(p,a)),points.map(p=>add(p,b)),col,caps)
 }
 function box(x,y,z,w,h,d,col){beam([x-w/2,y,z],[x+w/2,y,z],d,h,col)}
 function rod(a,b,r1,r2,color,n=8,caps=true){
  const line=unit(sub(b,a)),right=unit(cross(line,Math.abs(line[1])>.999?X:Y)),hi=unit(cross(right,line));
  const points=Array.from({length:n},(_,i)=>add(mul(right,C(i*pi*2/n)),mul(hi,S(i*pi*2/n))));
  loft(points.map(p=>add(mul(p,r1),a)),points.map(p=>add(mul(p,r2),b)),color,caps)
 }
 function lathe(x,z,seq,n=12){
  for(let i=1;i<seq.length;i++){
   const a=seq[i-1],b=seq[i];rod([x,a[0],z],[x,b[0],z],a[1],b[1],b[2],n,i===1||i===seq.length-1)
  }
 }
 const metal=0xd5a459,tarnish=0x92643b,wood=0x9b3f26,edge=0x642a1d,dark=0x311d14,russet=0xb45c39,lac=0x23574e, cel=0x69918a;
 const gilt=0xe0b872;
 const point=(a,r,y)=>[4+r*C(a),y,-13.25+r*S(a)];
 const pavilion=new T.Group;pavilion.name='水榭 · Octagonal pavilion';group.add(pavilion);
 // Slender round posts on lotus-shaped bases, facing bench bays, fretwork and brackets.
 for(let b=0;b<8;b++){
  const a=(b+.5)*pi/4,aa=a+pi/4,A=point(a,2.1,0),B=point(aa,2.1,0),D=unit(sub(B,A)),O=unit(cross(D,Y)).map(x=>-x);
  function p(u,y,v=0){return add(add(mix(A,B,u),[0,y,0]),mul(O,v))}
  const line=(u,v,y,d,w,h,c)=>beam(p(u,y,d),p(v,y,d),w,h,c);
  k=0;lathe(A[0],A[2],[[.32,.219],[.38,.219,0xa69f88],[.409,.174,0x8a8778],[.44,.184,0xb5ad95],[.52,.159,0xc9bea6],[.553,.14,0xb8af95],[.57,.147,0x837d68]],12);
  k=1;lathe(A[0],A[2],[[.57,.132],[.65,.131,dark],[.667,.133,tarnish],[.69,.13,edge],[.714,.134,metal],[.776,.127,edge],[1.2,.123,wood],[2.18,.114,wood],[2.25,.116,edge],[2.267,.121,tarnish],[2.324,.12,lac],[2.337,.123,metal],[2.72,.115,edge],[2.743,.12,tarnish],[2.79,.122,lac],[2.82,.123,metal],[2.945,.122,edge]],20);
  line(-.06,1.06,2.98,0,.222,.215,edge);
  line(-.03,1.03,2.872,0,.239,.035,tarnish);
  line(-.05,1.05,3.12,0,.24,.082,wood);
  line(.08,.92,2.715,0,.078,.057,wood);
  for(let i=0;i<7;i++){
    let f=.086+.118*i,m=f+.059;
    beam(p(f,2.88),p(f,2.71),.032,.032,russet);
    beam(p(f,2.804),p(m,2.743),.024,.023,wood);
    beam(p(m,2.743),p(f+.118,2.804),.024,.023,wood);
    beam(p(f,2.804),p(m,2.866),.024,.023,wood);
    beam(p(m,2.866),p(f+.118,2.804),.024,.023,wood);
  }
  line(.09,.91,2.685,0,.083,.011,tarnish);
  for(let i=0;i<2;i++){
   const side=i?1:-1;
   line(.08,.92,2.987,.116*side,.018,.119,lac);
   line(.08,.92,3.035,.127*side,.015,.012,metal);
   line(.08,.92,2.941,.127*side,.015,.012,metal);
   for(let j=0;j<9;j++){
     let u=.5+j*.092-.368;
     beam(p(u-.025,2.994,.131*side),p(u,2.956,.131*side),.014,.012,cel);
     beam(p(u,2.956,.131*side),p(u+.025,2.994,.131*side),.014,.012,metal)
   }
   const m=(u,v)=>p(i?1-u:u,v);
   beam(m(.03,2.27),m(.325,2.726),.095,.084,wood);
   beam(m(.048,2.39),m(.211,2.73),.085,.078,edge);
   beam(m(.045,2.3),m(.126,2.3),.076,.068,edge);
   beam(m(.126,2.3),m(.126,2.46),.076,.055,wood)
   const curl=[[.055,2.19],[.098,2.205],[.106,2.265],[.165,2.275],[.198,2.405],[.265,2.445],[.297,2.575],[.377,2.606],[.413,2.697]];
   for(let n=1;n<curl.length;n++){
    let a=m(...curl[n-1]),b=m(...curl[n]);beam(a,b,.064,.036,edge,Y,false);
    beam(add(a,mul(O,.035)),add(b,mul(O,.035)),.01,.008,metal,Y,false)
   }
   beam(m(.19,2.407),m(.191,2.54),.044,.048,wood);
   beam(m(.296,2.56),m(.291,2.706),.044,.048,wood);
   beam(m(.077,2.42),m(.382,2.692),.052,.035,lac)
  }
  for(let j=0;j<3;j++){
    const d=.12+.069*j,y=3.152+j*.076;
    line(-d,d,y,.054*j,.126,.07,j===1?lac:edge);
    for(let side of [-1,1])line(d*side-.033,d*side+.033,y+.041,.054*j,.146,.042,j===1?russet:tarnish);
    beam(p(0,y+.026,-.16),p(0,y+.026,.2+.108*j),.121,.074,j===1?wood:lac)
  }
  if(b%2===0){
    line(.045,.955,.759,0,.422,.081,wood);
    line(.055,.945,.692,0,.261,.084,edge);
    line(.037,.963,1.204,.243,.103,.079,wood);
    line(.037,.963,1.15,.229,.077,.028,metal);
    for(let side of [.055,.945]){
      beam(p(side,1.204,.025),p(side,1.204,.275),.093,.079,wood);
      beam(p(side,.84,.077),p(side,1.19,.23),.042,.059,edge);
    }
    line(.066,.934,1.015,.227,.04,.03,edge);
    for(let i=1;i<8;i++){
      let f=i/8;
      beam(p(f,.77,.133),p(f,.964,.223),.051,.044,edge);
      beam(p(f,.964,.223),p(f,1.205,.238),.041,.041,wood);
      if(i<7){
       beam(p(f,1.024,.227),p(f+.0625,1.139,.233),.026,.025,wood);
       beam(p(f+.0625,1.139,.233),p(f+.125,1.024,.227),.026,.025,wood);
       beam(p(f,.96,.213),p(f+.125,.96,.213),.039,.026,tarnish)
      }
      if(i===1||i===7){let e=i===1?.19:.81;beam(p(e,.32),p(e,.747),.087,.088,dark)}
    }
  }
  if(b===1){
   k=1;
   line(.119,.881,2.928,.155,.056,.456,edge);
   line(.134,.866,2.928,.189,.025,.415,0x142b28);
   for(const y of [2.72,3.135])line(.119,.881,y,.206,.027,.026,metal);
   for(const side of [.127,.873])beam(p(side,2.72,.206),p(side,3.135,.206),.026,.026,metal);
   const c=document.createElement('canvas');c.width=768;c.height=256;
   const g=c.getContext('2d');g.fillStyle='#162a27';g.fillRect(0,0,768,256);
   g.strokeStyle='#d5ac64';g.lineWidth=4;g.strokeRect(9,8,750,240);
   g.lineWidth=3;
   for(const x of [16,752])for(const y of [15,241]){
    g.save();g.translate(x,y);g.scale(x<24?1:-1,y<24?1:-1);
    g.beginPath();g.moveTo(0,70);g.lineTo(0,23);g.lineTo(28,23);g.lineTo(28,0);g.lineTo(71,0);g.stroke();
    g.fillStyle='#d5ac64';g.fillRect(4,3,13,13);g.restore()
   }
   for(let j=0;j<1600;j++){
     let u=r()*746+10,v=r()*232+12;
     g.fillStyle=r()>.5?'#86684314':'#01010724';g.fillRect(u,v,1+r()*27,1+r()*2)
   }
   g.font='bold 186px KaiTi, STKaiti, SimSun, serif';g.textAlign='center';
   const gold=g.createLinearGradient(0,43,0,214);
   gold.addColorStop(0,'#ebca85');gold.addColorStop(.37,'#f7d999');gold.addColorStop(1,'#c69245');
   for(const [j,word] of [...'亭風聽'].entries()){
    g.fillStyle='#6e3d1b';g.fillText(word,161+j*225,198);g.fillStyle=gold;g.fillText(word,159+j*225,195)
   }
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
   const sign=new T.Mesh(new T.PlaneGeometry(1.157,.388),new T.MeshBasicMaterial({map:tex}));
   sign.name='听风亭 · 楹额';sign.position.set(...p(.5,2.928,.211));pavilion.add(sign);
  }
 }
 // A flush octagonal stone mat mirrors the caisson without creating a step.
 k=0;
 for(let i=0;i<8;i++){
   const a=pi*(i+.5)/4,b=a+pi/4;
   const f=(u,d,y=.331)=>mix(point(a,d,y),point(b,d,y),u);
   // Stone bed closes the joints even when the whole pavilion is lifted.
   quad([4,.325,-13.25],f(0,2.412,.325),f(1,2.412,.325),null,0x4c4e41);
   quad([4,.299,-13.25],f(1,2.43,.299),f(0,2.43,.299),null,0x565348);
   quad(f(0,2.43,.299),f(1,2.43,.299),f(1,2.43,.312),f(0,2.43,.312),0x635f53);
   for(const [d,D,c] of [[.14,.62,0xa9a18e],[.62,.68,0x64665a],[.68,.714,0xd3cbb5],[.714,.78,0x79786b],[.78,1.51,0xaaa493],[1.51,1.57,0x65675c],[1.57,1.63,0xb0a894],[1.63,1.72,0x797669],[1.72,2.38,0xa09c8d],[2.38,2.413,0x756d60]]){
    for(let j=0;j<(d>1.7?3:1);j++){
     const count=d>1.7?3:1,u=j/count+.003,v=(j+1)/count-.003;
     quad(f(u,d),f(v,d),f(v,D-.004),f(u,D-.004),hue(c,.94+.1*r()))
    }
   }
   quad(f(0,2.413),f(1,2.413),f(1,2.43,.312),f(0,2.43,.312),0x807764);
   quad(f(.5,.147,.334),f(.89,.362,.334),f(.5,.56,.334),f(.11,.362,.334),0x595e54);
   quad(f(.5,.249,.335),f(.69,.356,.335),f(.5,.454,.335),f(.31,.356,.335),0xc8b892);
   for(let s=0;s<2;s++){
     const t=.25+s*.5;
     quad(f(t,.836,.334),f(t+.181,1.086,.334),f(t,1.41,.334),f(t-.181,1.086,.334),0x878475);
     quad(f(t,.937,.335),f(t+.109,1.087,.335),f(t,1.292,.335),f(t-.109,1.087,.335),0xaaa493)
   }
 }
 lathe(4,-13.25,[[.321,.132],[.334,.137,0x666553]],8);
 flush(pavilion,'柱网与斗拱');
 const canopy=new T.Group;canopy.name='攒尖屋面 · Hip roof';pavilion.add(canopy);
 Object.defineProperty(group.userData,'roof',{value:canopy,configurable:true});
 k=1;lathe(4,-13.25,[[3.29,.134],[3.43,.223,wood],[3.55,.372,lac],[3.619,.451,metal],[3.86,.408,edge],[4.997,.154,dark]],16);
 // Recessed octagonal caisson. The inlaid lotus relief can be seen from below.
 k=2;lathe(4,-13.25,[[3.253,.028],[3.283,.098,gilt],[3.292,.124,tarnish],[3.317,.163,metal],[3.355,.204,lac],[3.379,.216,metal]],16);
 for(let n=0;n<16;n++){
   const a=pi*n/8,tip=point(a,.397,3.545),q=point(a,.123,3.291);
   const L=point(a-.16,.275,3.408),R=point(a+.16,.275,3.408),mid=point(a,.282,3.379);
   quad(q,L,mid,null,n%2?metal:cel);quad(mid,L,tip,null,n%2?gilt:lac);
   quad(mid,R,q,null,n%2?tarnish:lac);quad(tip,R,mid,null,n%2?metal:cel)
 }
 for(let i=0;i<8;i++){
    let a=(i+.5)*pi/4;
    for(const [d,y,w,h,c] of [[.95,3.808,.036,.028,metal],[1.31,3.61,.045,.023,lac],[1.26,3.665,.066,.02,gilt]]){
     beam(point(a-.011,d,y),point(a+.802,d,y),w,h,c,Y,false);
    }
    for(const offset of [-.24,0,.24]){
     let b=a+pi/8+offset;
     beam(point(b-.085,.965,3.81),point(b,1.19,3.686),.023,.021,metal);
     beam(point(b+.085,.965,3.81),point(b,1.19,3.686),.023,.021,metal)
    }
    for(let [d,y,h,w,color] of [[.562,3.77,.084,.091,lac],[.583,3.73,.016,.084,metal],[.886,3.86,.09,.089,wood],[.94,3.87,.044,.053,tarnish],[1.38,3.64,.081,.091,edge],[1.37,3.6,.023,.082,metal]]){
       beam(point(a-.016,d,y),point(a+pi/4+.016,d,y),w,h,color,Y,false)
    }
    beam(point(a,.284,3.62),point(a,.919,3.88),.113,.064,wood);
    beam(point(a,.913,3.89),point(a,1.417,3.64),.084,.064,lac);
 }
 // Eaves. The hips and the curved tile courses follow the same swept surface.
 function roof(b,u,t,offset=0){
   const a=(b+.5)*pi/4;let d=Math.abs(2*u-1);
   const y=3.31+1.77*Math.max(0,1-t)**2.35+.52*(d**3.8)*t**3+.07*t**8+offset;
   return mix(point(a,t*3.54,y),point(a+pi/4,t*3.54,y),u)
 }
 const tile=0x2a393b, tileHi=0x5b6b6c, tileLow=0x172129;
 for(let b=0;b<8;b++){
  const R=(u,t,y)=>roof(b,u,t,y);
  for(let i=0;i<19;i++){
   let l=i/19,h=(i+1)/19;
   let c=hue(tile,.77+r()*.4);
   for(let j=0;j<12;j++){
     const t=j/12,m=(j+1)/12;
     k=2;quad(R(l,t),R(l,m),R(h,m),R(h,t),hue(c,.91+r()*.18));
     if(j>3){
      quad(R(l,m-.024,.011),R(l,m,.009),R(h,m,.009),R(h,m-.024,.011),hue(tileHi,.42+.38*r()));
      quad(R(l,m,.009),R(l,m),R(h,m),R(h,m,.009),tileLow)
     }
     k=1;quad(R(l,t,-.116),R(h,t,-.116),R(h,m,-.116),R(l,m,-.116),dark);
     if(j>=2 && i>0){
       k=2;
       const away=unit(sub(R(h,m),R(l,m)));
       function crest(v){
          let q=.022+.019*v,P=R(l,v,-.005);
          return [[-1,0],[-.52,.94],[.52,.94],[1,0]].map(([x,y])=>add(add(P,mul(away,x*q)),[0,q*y,0]))
       }
       let A=crest(t),B=crest(m);
       for(let s=0;s<3;s++)quad(A[s],B[s],B[s+1],A[s+1],s===1?tileHi:0x414d52);
     }
   }
   k=1;
   beam(R(l,1,-.09),R(h,1,-.09),.096,.118,wood);
   beam(R(l,1,-.133),R(h,1,-.133),.098,.027,tarnish);
   beam(R(l,1,-.154),R(h,1,-.154),.102,.026,lac);
   beam(R(l,1.014,-.17),R(h,1.014,-.17),.018,.015,gilt,Y,false);
   if(i%2===0){
      let sections=[.039,.23,.395,.56,.68,.87,1];
      for(let q=1;q<sections.length;q++){
         beam(R(l,sections[q-1]-.004,-.152),R(l,sections[q]+.004,-.151),.066,.079,q<5?wood:edge,Y,q===6)
      }
   }else beam(R(l,.71,-.162),R(l,1,-.153),.055,.073,edge);
   k=2;
   beam(R(l,1,-.024),R(h,1,-.024),.123,.057,tile);
   rod(R(l,.976),R(l,1.025),.051,.05,tile,8,false);
   let cap=R(l,1.025),axis=unit(sub(cap,R(l,.976))),u=unit(cross(axis,Y)),v=unit(cross(u,axis));
   const disc=(a,m)=>add(cap,add(mul(u,C(a)*m),mul(v,S(a)*m)));
   for(let q=0;q<8;q++){
      let a=q*pi/4,b=(q+1)*pi/4;
      quad(disc(a,.05),disc(b,.05),disc(b,.031),disc(a,.031),tileLow);
      quad(disc(a,.031),disc(b,.031),add(cap,mul(axis,.012)),null,tileHi)
   }
  }
  for(let j=0;j<20;j++){
   let t=j/20,m=(j+1)/20;
   k=2;beam(R(0,t,.044),R(0,m,.044),.148,.1,tile,Y,j===19);
   rod(R(0,t,.118),R(0,m,.118),.05,.05,tileHi,6,false);
   k=1;
   beam(R(0,t,-.163),R(0,m,-.163),.155,.155,j<14?dark:edge,Y,j===19)
  }
  k=2;
  let seq=[[.835,0,.045],[.927,.237,.108],[.981,.265,.069],[1.034,.267,.051],[1.068,.343,.013]];
  for(let i=1;i<seq.length;i++){
   let [t,y,r]=seq[i-1],[t1,y1,r1]=seq[i];rod(R(0,t,y),R(0,t1,y1),r,r1,tile,8)
  }
  let P=R(0,.938,.293);lathe(P[0],P[2],[[P[1]-.049,.056],[P[1]+.044,.065,tileHi],[P[1]+.107,.026,tile]],7)
  // Hand-formed ridge ends and suspended brass wind bells.
  for(let side of [-1,1]){
   let axis=unit(sub(R(1,1),R(0,1)));
   for(let n=0;n<4;n++){
    let t=.903+n*.027;
    let a=add(R(0,t,.17),mul(axis,.062*side)),b=add(R(0,t+.034,.22),mul(axis,.073*side));
    rod(a,b,.035,.007,n%2?tileHi:tile,6);
   }
  }
  let [x,y,z]=R(0,.991,-.235);
  lathe(x,z,[[y,.009],[y-.124,.008,tarnish],[y-.145,.029,metal],[y-.18,.035,tarnish],[y-.231,.049,metal],[y-.246,.072,tarnish],[y-.257,.071,gilt],[y-.264,.009,edge],[y-.35,.006,tarnish],[y-.39,.023,metal],[y-.424,.003,tarnish]],10)
 }
 k=2;lathe(4,-13.25,[[4.992,.296],[5.121,.34,tile],[5.18,.242,tileHi],[5.232,.13,tile],[5.317,.206,tarnish],[5.388,.214,metal],[5.458,.149,tarnish],[5.518,.074,metal],[5.583,.101,tarnish],[5.658,.06,metal],[5.82,.004,tarnish]],16);
 flush(canopy,'攒尖水亭');
 const hanging=[];
 for(const b of [0,2,4,6]){
  let hit=roof(b,.5,.84,-.146),obj=new T.Group;obj.position.set(...hit);obj.name='纱灯';canopy.add(obj);hanging.push(obj);
  k=2;lathe(0,0,[[0,.012],[-.175,.011,edge],[-.187,.084,metal],[-.233,.086,dark],[-.251,.137,metal]],12);
  const seq=[[-.24,.11],[-.28,.164],[-.359,.192],[-.487,.19],[-.556,.16],[-.6,.107]];
  for(let i=0;i<18;i++){
   const a=i*2*pi/18,z=(i+1)*2*pi/18;
   let pts=(j,t)=>[C(t)*seq[j][1],seq[j][0],S(t)*seq[j][1]];
   for(let j=0;j<seq.length-1;j++){
    k=3;quad(pts(j,a),pts(j+1,a),pts(j+1,z),pts(j,z),j===2?0xff8428:j===0||j===4?0xc0200b:0xf04b15);
    k=1;
    let A=pts(j,a),B=pts(j+1,a);
    const rib=(p)=>[p[0]*1.012,p[1],p[2]*1.012];
    quad(rib(A),rib(B),rib(pts(j+1,a+.031)),rib(pts(j,a+.031)),0x981e0e);
    if(j===1||j===3){
     k=2;
     beam(rib(pts(j===1?1:4,a)),rib(pts(j===1?1:4,z)),.009,.011,gilt,Y,false)
    }
    if(j===2&&i%3===0){
     k=2;const l=(v,y)=>[.193*C(v),y,.193*S(v)];
     for(let side of [-1,1])for(let d of [-1,1])
       beam(l(a,-.421+d*.041),l(a+side*.17,-.421),.008,.009,metal,Y,false)
    }
   }
  }
  k=2;lathe(0,0,[[-.594,.129],[-.616,.129,metal],[-.659,.073,edge],[-.687,.041,metal],[-.713,.03,edge],[-.728,.038,metal],[-.885,.02,0xc82714]],12);
  for(let i=0;i<12;i++){
   const a=i*pi/6;
   rod([.023*C(a),-.723,.023*S(a)],[.044*C(a),-.893+.012*C(a*3),.044*S(a)],.012,.007,i%2?0xb7190b:0xe5441b,4,false)
  }
  flush(obj,'穹灯',true)
 }

 // Arched stone span. Outer edge stones are offset from the darker joint bed.
 const bridge=new T.Group;bridge.name='石拱桥 · Moon bridge';group.add(bridge);
 const bridgeH=d=>.32+1.32*C(pi*d/8),bp=(d,y,n)=>[d-4.7,y,-12.2+n],deck=(d,y,n)=>bp(d,bridgeH(d)+y,n);
 const slate=0x928f82,ash=0xc3bda9,light=0xdad4c0,shadow=0x716f62;
 k=0;
 function archSection(d,y,h,w){
   return [bp(d,h,-w),bp(d,h,w),bp(d,y,w),bp(d,y,-w)]
 }
 function fill(d){return archSection(d,-.28+1.657*Q(Math.max(0,1-(d/3.07)**2))-.02,bridgeH(d)-.12,.949)}
 let stations=Array.from({length:49},(_,i)=>3.07*C(pi*i/48));
 stations.unshift(4,3.51);stations.push(-3.51,-4);
 for(let i=1;i<stations.length;i++)loft(fill(stations[i]),fill(stations[i-1]),shadow,false);
 // The flanks are laid in individual courses cut to the arch rather than
 // texturing over the outline. Alternate the joints and darken the water line.
 const rise=d=>-.28+1.657*Q(Math.max(0,1-(d/3.07)**2));
 for(let sign of [-1,1])for(let side of [-1,1]){
  for(let j=0;j<4;j++){
    const v=.957+r()*.012;
    const curve=(d,t)=>{
      const y=bridgeH(d)-.147-t*.239;
      return bp(d*sign,Math.max(rise(d),y),side*v)
    };
    for(let u=-j%2*.31;u<4;u+=.62){
      const q=Math.max(u,0),end=Math.min(u+.61,4),color=hue(0xb0a998,.78+.32*r());
      for(let m=0;m<9;m++){
        let a=q+(end-q)*m/9,b=q+(end-q)*(m+1)/9;
        let A=curve(a,j),B=curve(b,j),L=curve(a,j+.945),R=curve(b,j+.945);
        if(A[1]===L[1]&&B[1]===R[1])continue;
        quad(A,B,R,L,color)
      }
    }
  }
 }
 function voussoir(a,v,g=0){
   return [bp((2.82+g)*C(a),-.28+(1.42+g)*S(a),v),bp((3.07-g)*C(a),-.28+(1.657-g)*S(a),v),
           bp((3.07-g)*C(a),-.28+(1.657-g)*S(a),-v),bp((2.82+g)*C(a),-.28+(1.42+g)*S(a),-v)]
 }
 for(let i=0;i<35;i++){
    let a=pi*i/35,b=pi*(i+1)/35;
    loft(voussoir(a,.993,.016),voussoir(b,.993,.016),shadow,false);
    let v=i===17?1.032:1.013;
    loft(voussoir(a+.0018,v),voussoir(b-.0018,v),hue(i===17?light:ash,.84+r()*.19))
 }
 for(let i=0;i<32;i++){
   const a=-4+i/4,b=a+.25;
   let s=d=>archSection(d,bridgeH(d)-.15,bridgeH(d)-.018,1.024);
   loft(s(a),s(b),shadow,false);
   let slab=(d,u,v)=>[deck(d,0,u),deck(d,0,v),deck(d,-.153,v),deck(d,-.153,u)];
   let middle=i%2?.305:-.305;
   for(let [u,v] of [[-1.056,middle-.003],[middle+.003,1.056]])loft(slab(a+.004,u,v),slab(b-.004,u,v),hue(ash,.85+r()*.2))
 }
 for(let side of [-1,1]){
    for(let a of [0,.047,.102]){
      const y=1.274;
      rod(bp(0,y,side*(1.03+a*.48)),bp(0,y,side*(1.05+a*.48)),.121-a*.84,.109-a*.8,a===0?slate:a>.05?shadow:light,8)
    }
    for(let j=0;j<8;j++){
      let angle=(j+.5)*pi/4;
      rod(bp(.032*C(angle),1.274+.032*S(angle),side*1.08),bp(.069*C(angle),1.274+.069*S(angle),side*1.083),.011,.005,ash,5,false);
    }
    let off=side*.914;
    let post=(d,y)=>deck(d,y,off);
    for(let j=0;j<=10;j++){
      let d=-3.899+.7798*j,[x,y,z]=post(d,0);
      box(x,y+.368,z,.169,.778,.169,hue(ash,.91+r()*.13));
      box(x,y+.096,z,.209,.222,.202,slate);
      box(x,y+.698,z,.18,.038,.18,slate);
      box(x,y+.772,z,.208,.063,.208,light);
      lathe(x,z,[[y+.8,.083],[y+.823,.073,slate],[y+.838,.087,light],[y+.853,.061,slate],[y+.89,.064,ash],[y+.957,.047,ash],[y+.995,.012,light]],12);
      for(let i=0;i<8;i++){
        const a=i*pi/4,loc=(t,d,h)=>[x+d*C(t),y+h,z+d*S(t)];
        const A=loc(a,.057,.846),B=loc(a-.393,.082,.901),E=loc(a+.393,.082,.901),H=loc(a,.052,.964),M=loc(a,.094,.91);
        quad(A,E,M,null,slate);quad(A,M,B,null,ash);
        quad(M,E,H,null,light);quad(B,M,H,null,ash);
        quad(A,H,E,null,slate);quad(A,B,H,null,slate)
      }
      for(const s of [-1,1]){
        box(x,y+.447,z+s*.085,.097,.356,.008,slate);
        box(x,y+.45,z+s*.092,.074,.321,.008,ash);
        rod([x,y+.527,z+s*.095],[x,y+.527,z+s*.104],.034,.028,light,4)
      }
      if(j<10){
        for(let [h,w,l,c] of [[.091,.157,.154,slate],[.27,.084,.075,ash],[.613,.124,.092,ash],[.656,.114,.029,light]]){
          beam(post(d,h),post(d+.7798,h),w,l,c)
        }
        for(let q of [.23,.5,.77]){
          const p=d+.7798*q;
          beam(post(p,.28),post(p,.604),.063,.065,ash);
          if(q===.5){
            let [x,y,z]=post(p,.435);
            box(x,y,z,.105,.136,.098,slate);
            rod([x,y,z-.055],[x,y,z+.055],.05,.05,light,4);
            rod([x,y,z-.056],[x,y,z+.056],.025,.025,slate,4);
            for(const s of [-1,1]){
             const p1=d+.7798*(.5+s*.235);
             beam(post(p,.33),post(p1,.438),.045,.035,slate);
             beam(post(p,.549),post(p1,.438),.045,.035,ash);
            }
          }
        }
      }
    }
 }
 flush(bridge,'拱券与石栏');
 // A tethered skiff with split bamboo hoops and a woven awning.
 const boat=new T.Group;group.add(boat);boat.name='乌篷船 · Covered skiff';
 boat.position.set(6.5,0,-9);boat.rotation.y=-.22;
 k=1;
 const keel=(u,h,side)=>[u*2.09,h+.196*u**4,side*(.166+.386*(1-u*u))];
 let bark=0x513321,umber=0x382821;
 for(let j=0;j<24;j++){
   let a=j/12-1,b=a+1/12;
   function rib(u){return [keel(u,-.17,-.667),keel(u,.208,-1),keel(u,.208,1),keel(u,-.17,.667)]}
   loft(rib(a),rib(b),hue(bark,.84+r()*.4),j===0||j===23);
   for(let s of [-1,1]){
     beam(keel(a,.237,s),keel(b,.237,s),.068,.074,umber);
     beam(keel(a,.145,s*.953),keel(b,.145,s*.953),.036,.023,tarnish)
   }
   beam(keel(a,.218,0),keel(b,.218,0),keel((a+b)/2,0,1)[2]*1.81,.023,hue(wood,.55+r()*.18))
 }
 for(let u of [-.77,.84])beam(keel(u,.29,-1),keel(u,.29,1),.17,.061,bark);
 const cover=(u,a,h=0)=>[u,.271+(.543+h)*S(a),(.49+h)*C(a)];
 for(let j=0;j<16;j++){
   let a=j*pi/16,b=(j+1)*pi/16;
   for(let [u,v] of [[-.76,-.256],[-.256,.232],[.232,.836]]){
      quad(cover(u,a),cover(u,b),cover(v,b),cover(v,a),hue(0x333737,.82+r()*.33));
   }
   for(let u of [-.76,-.69,-.257,.232,.76,.836])beam(cover(u,a,.008),cover(u,b,.008),.025,.03,0x906541)
 }
 for(let s of [-1,1])beam([-.77,.271,.49*s],[.85,.271,.49*s],.063,.057,bark);
 // Woven bamboo cover. Thin horizontal canes give the dark canopy a fine sheen.
 for(let i=1;i<32;i++)beam(cover(-.749,i*pi/32,.003),cover(.82,i*pi/32,.003),.009,.009,i%2?0x644839:0x47372f,Y,false);
 for(let i=0;i<3;i++)for(let j=0;j<14;j++){
   let a=j*pi/7,b=a+pi/7,d=.095+.023*i;
   const knot=t=>[-1.23+d*C(t),.242+.196*((-1.23+d*C(t))/2.09)**4,.051+d*S(t)];
   rod(knot(a),knot(b),.013,.013,0x97754d,6,false)
 }
 rod([.891,.622,.086],[1.867,-.012,.897],.023,.022,tarnish);
 beam([1.766,.055,.811],[2.13,-.183,1.139],.127,.039,bark);
 lathe(1.28,.415,[[.24,.039],[.342,.027,bark],[.359,.035,tarnish]],8);
 for(let x of [1.251,1.31])rod([x,.328,.415],[x,.423,.415],.014,.014,bark,6);
 flush(boat,'船身与篷',true);
 return function updateArchitecture(t){
    hanging.forEach((l,i)=>{l.rotation.z=.035*S(t*1.3+i);l.rotation.x=.02*C(t*.8+i)});
    boat.position.y=.008*S(t*1.14);
    boat.rotation.x=.015*C(t*.876);
    boat.rotation.z=.009*S(t*.678);
 }
}

/* Botanical study · red maple, willow, Chinese pine, limestone and sedges.
   Coordinates are in metres. All brushes are painted in memory; no external assets. */
function makePlants(T, near, far) {
  let seed=103721;
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),
   u=(a=0,b=1)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)],
   V=T.Vector3, C=T.Color, p=(x,y,z)=>new V(x,y,z), sin=Math.sin,cos=Math.cos, TAU=Math.PI*2,
   vec=(o,a,len,h)=>p(o.x+cos(a)*len,o.y+h,o.z+sin(a)*len),
   tint=(c,k)=>new C(c).multiplyScalar(k);
  const clock={value:0}, M=new Map();
  function brush(name,w,h,fn,wrap=false){
    const can=document.createElement('canvas');can.width=w;can.height=h;
    const ctx=can.getContext('2d');fn(ctx,w,h);
    const tx=new T.CanvasTexture(can);tx.name=name;
    if(wrap)tx.wrapS=tx.wrapT=T.RepeatWrapping;
    tx.anisotropy=2;
    M.set(name,tx);
  }
  function grey(n,a=1){n=Math.min(255,Math.max(0,n|0));return 'rgba('+n+','+n+','+n+','+a+')'}
  function stem(c,x,y,X,Y,d,b){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=grey(b);c.lineWidth=d;c.stroke()}
  function leaf(c,x,y,l,w,a,b,acer=false){
    c.save();c.translate(x,y);c.rotate(a);c.fillStyle=grey(b);c.beginPath();c.moveTo(0,0);
    if(acer){
      for(let i=-3;i<=3;i++){
        const an=i*.49, sl=l*(i===0?1:1-Math.abs(i)*.143);
        for(const [f,j] of [[.29,-.22],[.58,-.15],[.72,-.09],[1,0],[.57,.16],[.31,.23]])
          c.lineTo(cos(an+j)*sl*f,sin(an+j)*sl*f);
      }
    }else{c.quadraticCurveTo(.42*l,-w,l,-w*.15);c.quadraticCurveTo(.38*l,w,0,0)}
    c.fill();
    if(acer){
      c.strokeStyle=grey(b*1.33,.8);c.lineWidth=.83;
      for(let i=-2;i<=2;i++){
        c.beginPath();c.moveTo(0,0);
        c.lineTo(cos(i*.49)*l*(.78-Math.abs(i)*.15),sin(i*.49)*l*(.78-Math.abs(i)*.15));c.stroke()
      }
    }
    c.restore()
  }
  brush('maple',512,512,(c,w)=>{
    for(let i=0;i<14;i++){
      let a=i*TAU/14+u(-.28,.28),l=u(83,177);
      let x=256,y=256;
      for(let j=0;j<6;j++){
        a+=u(-.28,.28);let X=x+cos(a)*l/6,Y=y+sin(a)*l/6;
        stem(c,x,y,X,Y,2.7-j*.33,88);x=X;y=Y;
        for(const side of [-1,1]){
          const ang=a+u(.4,1.45)*side,ll=u(7,31);
          const b=x+ll*cos(ang),d=y+ll*sin(ang);
          stem(c,x,y,b,d,1.6,114);
          const size=u(21,43),face=ang+u(-.65,.65),light=u(109,212)+j*8;
          if(i%3!==2&&j>=1)leaf(c,b,d,size,27,face,light,true);
        }
      }
    }
  });
  brush('pine',512,384,(c,w,h)=>{
    for(let j=0;j<34;j++){
      const a=u(-1.39,1.39)-1.57,L=u(19,164);
      const x=256+cos(a)*L*1.23,y=315+sin(a)*L*1.45;
      stem(c,256,356,x,y,3.5,102);
      for(let i=0;i<6;i++){
        const b=a+u(-1.1,1.1),l=u(7,39),X=x+l*cos(b),Y=y+l*sin(b);
        stem(c,x,y,X,Y,2.7,95);
        for(let k=0;k<22;k++){const angle=b+u(-1.1,1.1);
          leaf(c,X,Y,u(16,46),u(1.6,3.7),angle,u(103,229)-.13*Y+14)}
      }
    }
  });
  brush('willow',192,1024,(c,w,h)=>{
    for(let k=0;k<4;k++){
      let x=96,y=0,dx=u(-62,62),L=k===0?945:u(512,886);
      for(let i=1;i<=45;i++){
        const t=i/45,X=96+dx*sin(2*t)+sin(11*t+k)*7,Y=L*t;
        c.strokeStyle=grey(128);c.lineWidth=3.4-1.72*t;
        if(k!==3){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
        const length=u(35,74),br=u(6,12),lean=1.57+Math.pow(-1,i)*u(.18,.87),lit=u(141,249);
        if(k!==3){
          c.save();c.translate(X,Y);c.rotate(lean);
          const hook=(i%2===0?1:-1)*br;
          c.fillStyle=grey(lit);c.beginPath();c.moveTo(0,0);
          c.bezierCurveTo(.42*length,-br,.65*length,-br,length,hook*1.24);
          c.bezierCurveTo(.62*length,br,.39*length,br,0,0);c.fill();
          stem(c,0,0,length*.8,hook*.25,.87,lit*1.21);c.restore()
        }
        x=X;y=Y;
      }
    }
  });
  brush('shrub',256,256,(c,w,h)=>{
    for(let j=0;j<34;j++){
      const a=u(-3.04,-.18),l=u(34,108);
      const X=128+l*cos(a),Y=214+sin(a)*l*1.56;
      stem(c,128,244,X,Y,3,100);
      for(let i=0;i<15;i++){
        const m=u(.18,1);
        leaf(c,128+(X-128)*m,244+(Y-244)*m,u(15,34),u(10,18),a+u(-1.52,1.52),u(83,183)+m*71)
      }
    }
  });
  brush('stone',512,512,(c,w,h)=>{
    c.fillStyle='#d3d3d3';c.fillRect(0,0,w,h);
    for(let j=0;j<2200;j++){
      const x=u(-36,w),y=u(-70,h);
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+u(-14,20),y+u(23,47),x+u(-9,40),y+u(12,42),x+u(10,38),y+u(18,122));
      c.strokeStyle=grey(u(28,255),u(.02,.13));c.lineWidth=u(.39,8);c.stroke();
    }
    for(let i=0;i<26000;i++){c.fillStyle=grey(u(55,250),u(.15,.6));c.fillRect(r()*w,r()*h,u(.6,2.3),u(1.3,3.1))}
    const saved=seed;
    for(let i=0;i<47;i++){
      let x=u(-35,514),y=u(-89,436),dx=u(-10,10);
      for(let j=0;j<9;j++){
        const x2=x+u(-13,14)+dx,y2=y+u(5,19);
        stem(c,x,y,x2,y2,u(.5,2.3),u(90,179));stem(c,x+2,y,x2+2,y2,u(.7,2.8),u(192,226));
        x=x2;y=y2;
      }
    }
    seed=saved;
  },true);
  brush('wood',256,512,(c,w,h)=>{
    c.fillStyle='#c8c8c8';c.fillRect(0,0,w,h);
    for(let j=0;j<1250;j++){
      const x=r()*w,y=u(-104,h),a=u(-6,6);
      stem(c,x,y,x+a,y+u(10,143),u(1,5),u(73,227))
    }
  },true);
  const batches=new Map();
  let group=near,back=false;
  function batch(key){
    let id=(near===group?'fore/':'bank/')+key;
    if(!batches.has(id))batches.set(id,{id,key,group,xyz:[],rgb:[],uv:[],tri:[],n:[]});
    return batches.get(id)
  }
  function put(B,pt,col,tx=0,ty=0,nrm){
    // Prune low foliage along the outside of the paths, leaving the canopy free above.
    let {x,y,z}=pt;
    if(group===far&&y<3.35){
      const w=Math.min(1,(3.35-y)/.95),dist=back?-z:Math.abs(x),edge=back?18.62:11.53;
      const diff=edge-dist;
      if(diff>0){
        const offset=w*(diff-.77*(1-Math.exp(-diff/.77)));
        if(back)z-=offset;else x+=Math.sign(x)*offset;
      }
    }
    if(group===near&&B.key==='wood'&&z> -3.81&&y<2.8){
      z-=Math.min(1,(2.8-y)/.53)*(z+3.81-.33*(1-Math.exp(-(z+3.81)/.33)));
    }
    if(group===near&&(B.key==='maple'||B.key==='willow')&&z> -3.92&&y<2.42)y=2.42-.11*(2.42-y);
    B.xyz.push(x,y,z);B.rgb.push(col.r,col.g,col.b);B.uv.push(tx,ty);
    if(nrm)B.n.push(nrm.x,nrm.y,nrm.z)
  }
  function card(key,c,w,h,a,tilt,col,turn=0){
    const B=batch(key),n=B.xyz.length/3;
    let dx=p(cos(a),0,sin(a)),dy=p(-sin(a)*sin(tilt),cos(tilt),cos(a)*sin(tilt));
    let X=dx.clone().multiplyScalar(cos(turn)).addScaledVector(dy,sin(turn)),
        Y=dy.multiplyScalar(cos(turn)).addScaledVector(dx,-sin(turn));
    let norm=p(-sin(a)*u(.05,.85),1,cos(a)*u(.07,.66)).normalize();
    let hi=col.clone().multiplyScalar(key==='maple'?1.32:1.18),lo=col.clone().multiplyScalar(key==='willow'?1.07:.63);
    if(key==='willow'){
      // Branchlets are articulated along their length. Shade the tip golden green.
      const strips=group===near?8:5;
      lo.lerp(tint(0xbfd779,.84),.31);
      for(let j=0;j<=strips;j++){
        const t=j/strips,belly=sin(Math.PI*t), twist=.54*sin(4.4*t+a);
        const pt=c.clone().addScaledVector(Y,h*(.5-t)).addScaledVector(X,.064*h*belly);
        pt.x+=.107*t+.018*sin(t*6+a)*belly;
        pt.z+=h*(.019*sin(t*5+a)*belly);
        const side=X.clone().applyAxisAngle(Y,twist).multiplyScalar(.5*w);
        let k=B.xyz.length/3;
        const tone=hi.clone().lerp(lo,t);
        put(B,pt.clone().sub(side),tone,0,1-t,norm);
        put(B,pt.clone().add(side),tone,1,1-t,norm);
        if(j)B.tri.push(k-2,k,k+1,k-2,k+1,k-1)
      }
      return
    }
    for(let i=0;i<4;i++){
      const x=i===1||i===2?1:0,y=i>1?1:0;
      const pt=c.clone().addScaledVector(X,(x-.5)*w).addScaledVector(Y,(y-.5)*h);
      if(key==='maple'||key==='pine'){
        // Bow the tips around the central vein, rather than a flat spray.
        const k=key==='pine'?-.077:-.123;
        pt.y+=k*w*(.95+.4*sin(i*2.13+turn*14.2));
        pt.z+=k*w*.61*sin(a*1.8+i*1.6);
      }
      put(B,pt,y?hi:lo,x,y,norm)
    }
    if(key==='maple'){
      put(B,c,col,.5,.5,norm);
      B.tri.push(n,n+1,n+4,n+1,n+2,n+4,n+2,n+3,n+4,n+3,n,n+4)
    } else B.tri.push(n,n+1,n+2,n+2,n+3,n);
  }
  // Tapered branches with parallel-transported cross sections and flared roots.
  function limb(points,radii,sides=6,col=0x5c5142){
    const B=batch('wood');let normal=null,off=u(0,1),v=u(0,1),rib=[];
    if(points.length>3&&(group===near?radii[0]>.019:radii[0]>.113)){
      points=new T.CatmullRomCurve3(points).getPoints((points.length-1)*3);
      radii=points.map((_,i)=>i===points.length-1?radii.at(-1):radii[Math.floor(i/3)]*(1-i%3/3)+radii[Math.floor(i/3)+1]*(i%3/3));
    }
    for(let i=0;i<=sides;i++)rib.push(u(.81,1.11));
    for(let j=0;j<points.length;j++){
      const c=points[j],p0=points[Math.max(0,j-1)],p1=points[Math.min(points.length-1,j+1)],dir=p1.clone().sub(p0).normalize();
      if(!normal)normal=Math.abs(dir.z)<.85?p(0,0,1):p(1,0,0);
      normal.addScaledVector(dir,-dir.dot(normal)).normalize();
      const other=dir.clone().cross(normal);let k=B.xyz.length/3;
      v+=p0.distanceTo(c)*.69;
      for(let i=0;i<=sides;i++){
        let t=i*TAU/sides,rad=radii[j]*rib[i%sides];
        let pt=c.clone().addScaledVector(normal,rad*cos(t)).addScaledVector(other,rad*sin(t));
        put(B,pt,tint(col,rib[i%sides]*(j?1:.74)),off+i/sides,v);
        if(i&&j){let n=k+i;B.tri.push(n-sides-2,n-sides-1,n,n,n-1,n-sides-2)}
      }
    }
  }
  function small(a,b,k,width,col,seg=5){
    const points=[],radii=[];const norm=b.clone().sub(a).normalize();
    for(let i=0;i<=seg;i++){
      const f=i/seg, jitter=k*sin(Math.PI*f);
      let pt=a.clone().lerp(b,f);pt.x+=u(-jitter,jitter);pt.z+=u(-jitter,jitter);
      pt.y+=u(-jitter*.62,jitter*.5)-jitter*.66;points.push(pt);radii.push(width*(1-.91*f));
    }
    if(seg>=4){
      const copy=points.map(q=>q.clone());
      for(let i=1;i<seg;i++){
        points[i].lerp(copy[i-1].lerp(copy[i+1],.5),.34)
      }
    }
    limb(points,radii,width>.08?7:4,col);return points
  }
  function shrub(x,y,z,h,dark=false){
    let base=p(x,y,z),color=pick(dark?[0x566849,0x556b56,0x435d4f]:[0x7b854d,0x718748,0x526742,0x6a794c,0x536946,0x859258]);
    for(let i=0;i<11;i++){
      let a=i*2.4,L=h*u(.18,.48),w=h*u(.91,1.37),H=u(.75,1.3)*h;
      card('shrub',vec(base,a,L,.46*H),w,H,a+1.57+u(-.65,.65),u(-.56,-.05),tint(color,u(.74,1.22)),u(-.29,.29))
    }
  }
  function tuft(x,y,z,h){
    const B=batch('grass'),color=pick([0x829651,0x74894a,0x6f7f41,0xb2a765,0x607848]);
    for(let i=0;i<13;i++){
      const k=B.xyz.length/3,a=u(0,TAU),w=h*u(.017,.055),base=vec(p(x,y,z),a,u(0,.16*h),0);
      const b=vec(base,a,u(.25,.65)*h,h*u(.34,.98));let mid=base.clone().lerp(b,.46);mid.y+=h*.31;
      for(let j=0;j<2;j++){
        const pt=j===0?base:mid,d=j?w*.73:w;
        for(const f of [-1,1])put(B,vec(pt,a+1.571,d*f,0),tint(color,j===0?.29:u(.72,1.08)))
      }
      put(B,b,tint(color,1.41));B.tri.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
    }
  }
  function rock(x,y,z,w,h,d,big=false){
    const B=batch('stone'),n=big?12:8,ns=big?10:5;
    const angle=u(0,TAU),tiltX=u(-.23,.23)*w,tiltZ=u(-.18,.18)*d;
    let ribs=Array.from({length:n},()=>u(.68,1.25)),origin=B.xyz.length/3,phase=u(.1,5);
    const stoneColor=pick([0x989885,0x93938b,0xa9a497,0x838881,0x8f9385,0x838885]);
    for(let j=0;j<=ns;j++){
      let t=j/ns,k=B.xyz.length/3,m=.7+.18*sin(t*3.14)+.21*sin(t*10+phase);
      if(j===ns)m=.31;else if(j===ns-1)m=.65;
      for(let i=0;i<n;i++){
        let a=i*TAU/n,dr=ribs[i]*m*u(.79,1.17),ax=cos(a+.12*sin(j+phase)),az=sin(a);
        const peak=sin(a*2+phase)*.051+ax*.048;
        const yy=t+peak*t+u(-.023,.023);
        const xx=ax*dr*w+tiltX*t,zz=az*dr*d+tiltZ*t;
        const pt=p(x+xx,y+yy*h,z+zz);
        let moss=j>=ns-1&&r()<.68;
        const col=tint(moss?0x74804c:stoneColor,(.53+.52*t)*ribs[i]*u(.7,1.31));
        put(B,pt,col,(xx+.71*zz)*.79+phase,yy*h*.62);
      }
      if(j)for(let i=0;i<n;i++){
        const a=k+i,b=k+(i+1)%n;
        B.tri.push(a-n,a,b,b,b-n,a-n);
        if(j===ns)B.tri.push(a,k+n,b)
      }
    }
    put(B,p(x+tiltX,y+h*1.03,z+tiltZ),tint(0x81904f,1),phase,.62*h)
  }
  // Eroded openwork limestone. A varying oval throat and a fluted back spine.
  function lingbi(x,y,z,size,a){
    const B=batch('stone');
    function local(s,t,d){return p(x+size*(cos(a)*s-sin(a)*d),y+size*t,z+size*(sin(a)*s+cos(a)*d))}
    function hole(X,Y,Z,rx,ry,rw,rh){
      let K=B.xyz.length/3,n=26,m=14,phase=u(-3,3);
      for(let j=0;j<n;j++){
        const v=j*TAU/n,fold=1+.25*sin(3*v+phase)+.17*sin(7*v);
        for(let i=0;i<m;i++){
          const w=i*TAU/m,sculpt=fold*(.92+.18*sin(5*w+phase)+.21*sin(w*3+v*6)+u(-.09,.08));
          let ls=X+cos(v)*(rx+cos(w)*rw*sculpt)+.14*ry*sin(v);
          let h=Y+sin(v)*(ry+cos(w)*rw*sculpt);
          let d=Z+rh*(sin(w)*sculpt+.37*sin(v*3));
          const moss=h>Y+ry*.97&&sin(w)>-.4;
          put(B,local(ls,h,d),tint(moss?0x83864a:0x9a9990,(.79+.23*cos(w)+.08*h)*u(.64,1.28)),ls+d*.62,h);
          const o=K+j*m+i,b=K+j*m+(i+1)%m,c=K+((j+1)%n)*m+i,e=K+((j+1)%n)*m+(i+1)%m;
          B.tri.push(o,c,b,c,e,b)
        }
      }
    }
    hole(0,.86,0,.31,.52,.165,.245);
    hole(-.28,1.48,-.041,.222,.219,.123,.202);
    let d=local(-.4,0,-.048);
    rock(d.x,y,d.z,.248*size,1.49*size,.21*size,true);
    rock(x,y,z,.54*size,.69*size,.42*size,true);
    d=local(.26,.1,.04);rock(d.x,y,d.z,.29*size,.91*size,.24*size,true);
    d=local(.3,1.06,-.033);rock(d.x,d.y,d.z,.238*size,.52*size,.227*size,true)
  }
  function litter(){
    const B=batch('grass');
    for(let i=0;i<119;i++){
      let x=u(-6.8,-1.85),z=u(-3.03,-1.2)-.35*sin(x);
      const k=B.xyz.length/3,rot=r()*TAU,L=u(.037,.081),t=pick([0xc2461b,0xcf571e,0xe89d34,0x993b27]),root=p(x,.324+u(0,.0035),z);
      put(B,root,tint(t,.76));
      for(let j=0;j<11;j++){
        let q=j*.32-1.6;
        put(B,vec(root,rot+q,L*(j%2?.39:1)*(.78+.23*cos(q)),u(0,.011)),tint(t,u(.87,1.36)));
        if(j)B.tri.push(k,k+j+1,k+j)
      }
    }
  }
  function grove(kind,x,z,h,spread,lean,depth,detail=false){
    let col=kind==='pine'?0x66523f:kind==='maple'?0x56493e:0x645b45;
    const pine=kind==='pine',willow=kind==='willow',maple=kind==='maple',boughs=detail?11:pine?7:6;
    const root=p(x,.295,z),pts=[],rads=[],rad=h*(pine?.041:.031);
    const steps=detail?13:9,sign=lean>0?1:-1,phase=u(0,6);
    for(let j=0;j<=steps;j++){
      const t=j/steps,scale=(j===0?1.5:1)*(.98-.919*t);
      let P=p(x+lean*t*t +sign*h*t*(.075*sin(8*t+phase)+.022*sin(29*t)),
        (detail?.275:.215)+h*t*.93,z+depth*t*t+h*.051*sin(t*12)*t);
      pts.push(P);rads.push(scale*rad)
    }
    limb(pts,rads,detail?12:7,col);
    if(detail)for(let i=0;i<6;i++){
      const a=i*2.4;
      limb([pts[1],vec(root,a,rad*1.38,.08),vec(root,a,rad*3.2,-.022)],[rad*.76,rad*.41,.01],7,col)
    }
    const palette=maple?[0x9d2922,0xd6391c,0xe46122,0xc7411d,0xf28d2a,0xcb4719,0xa6321f]:
      willow?[0x8ca75f,0x739961,0xb8c867,0x5e854e,0x729f4d]:
      [0x406650,0x64815f,0x59704e,0x3e684e,0x5d7e5c,0x3b6254];
    for(let j=0;j<boughs;j++){
      const f=j/(boughs-1),a=j*2.40+phase;
      const base=pts[Math.round((.34+f*.66)*steps)],len=spread*(1-f*.49)*u(.72,1.16);
      let end=vec(base,a,len,(pine?.045:willow?.22:.183)*(1-.4*f)*h);
      if(detail)end.y=Math.max(end.y,willow?3.61:2.72);
      const pp=small(base,end,len*(pine?.136:.095),rad*(1-f*.58)*.53,col,detail?7:5);
      const twigs=detail?6:4;
      const basecolor=pick(palette);
      for(let k=0;k<twigs;k++){
        let begin=pp[Math.round((pp.length-1)*(.47+.53*k/(twigs-1)))];
        let theta=a+Math.pow(-1,k)*u(.44,1.48),length=u(.27,.64)*spread;
        let tip=vec(begin,theta,length,(pine?u(.12,.44):u(.18,.55))*spread);
        if(detail&&tip.y<2.65)tip.y=2.65;
        const sub=small(begin,tip,length*.125,h*(detail?.005:.0047),col,detail?4:3);
        const color=r()>.28?basecolor:pick(palette),size=spread*(detail?.48:.62);
        const count=maple?(detail?18:12):pine?(detail?18:9):7;
        for(let m=0;m<count;m++){
          const direction=m*2.398, q=u(.06,pine?.43:.63)*size, s=1-q/size;
          const center=vec(tip,direction,q,(u(-.18,.28)*s+.12*s)*size);
          const W=u(.53,1.04)*size;
          const lit=(.73+.47*f)*u(.71,1.23);
          if(pine){
            const saved=seed;
            limb([tip,center],[.018,.009],3,col);
            seed=saved;
            card('pine',center,W*1.05,W*u(.42,.64),direction+1.57+u(-.59,.59),u(-1.25,.06),tint(color,lit),u(-.23,.23))
          }else if(maple){
            const saved=seed;
            if(q>.23*size){
              // Fine laterals divide gradually, with irregular spacing along the last twig.
              const start=sub[m%3===1?sub.length-2:sub.length-1].clone().lerp(sub[sub.length-2],.35+.29*sin(m*3.18+a));
              const knot=start.clone().lerp(center,.56);
              knot.y+=.03*cos(phase+direction);
              knot.x+=.04*sin(direction+phase);
              limb([start,knot,center],[.0072,.004,.0015],3,col);
            }
            seed=saved;
            card('maple',center,W,W*u(.72,1.03),direction+u(-.69,.69),u(-1.67,1.48),tint(color,lit).lerp(tint(m%4?0xf39521:0x991323,lit),m%5===0?.52:.08),u(-.64,.64))
          }else{
            card('shrub',center,W,W*.54,direction+1.57,u(-1.4,.06),tint(color,lit));
            if(m<6){
              let H=spread*u(.63,1.36),angle=u(-.21,.21);
              if(detail&&center.z>-3.93&&Math.abs(center.x)<6.9)H=Math.max(.58,Math.min(H,center.y-2.35));
              center.y-=H*.47;
              const save=seed;
              if(q>.2*size)limb([tip,p(center.x,center.y+H*.49,center.z)],[.01,.002],3,col);
              seed=save;
              card('willow',center,H*u(.14,.24),H,direction,angle,tint(color,lit),u(-.10,.1))
            }
          }
        }
      }
    }
  }

  grove('maple',-5,-3.80,5.1,1.92,1.04,-.62,true);
  grove('willow',5.5,-3.8,5.29,1.78,-.54,-.9,true);
  for(const side of [-1,1]){
    for(let i=0;i<19;i++){
      const x=3.86+i*.226,z=u(-4.53,-4.03),k=.87+.26*sin(i*.65+side)+.13*sin(i*1.45);
      rock(side*x,-.18,z,u(.19,.54)*k,u(.29,1.07)*k,u(.23,.5)*k,true);
      if(i%2===0)shrub(side*x,.27,u(-4.01,-3.75),u(.33,.87)*k);
      for(let j=0;j<5;j++)tuft(side*(x+u(-.18,.17)),.305,u(-3.97,-3.50),u(.08,.51)*k)
    }
    for(let i=0;i<13;i++)rock(side*u(4.1,8.3),-.18,u(-5.23,-4.48),u(.19,.43),u(.26,.57),u(.18,.35));
  }
  group=far;back=true;
  for(const data of [
    [-8.4,-18.81,5.1,1.75,-.96,.52],[-6.8,-18.18,6.05,2.23,1.13,.7],
    [-10.7,-18.72,3.05,1.43,.6,-.25],[-4.94,-18.42,2.4,1.06,-.2,.7],
    [2.69,-18.81,3.31,1.65,-.47,.92],[6.92,-18.75,5.39,2.15,1.5,.25],
    [11.7,-18.55,4.87,1.85,1.13,.61]
  ])grove('pine',...data);
  grove('maple',9.49,-18.52,4.81,2.08,-.68,.95);
  back=false;
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      let x=side*u(11.38,14.61),z=-2-i*1.86;
      const h=u(3.33,6.18);
      grove(i===5?'willow':'pine',x,z,h,h*u(.29,.47),-side*u(-.69,1.17),u(-.66,.29))
    }
  }
  for(let i=0;i<150;i++){
    const axis=i<80,sign=i<40?-1:1;
    back=!axis;
    const a=axis?sign*u(11.57,13.29):u(-14.42,14.42),b=axis?u(-18.4,-.96):u(-19.35,-18.51);
    const peak=axis?1+sin(b*1.12)*.54:Math.abs(a+1.57)<2.61?.32:1+sin(a*1.13)*.41;
    rock(a,.15,b,u(.44,1.04),u(.61,1.93)*peak,u(.45,1.04),peak>1.38);
    shrub(axis?a-sign*.32:a,.235,axis?b:b+.37,u(.57,1.49)*peak,r()<.64);
    for(let j=0;j<2;j++)tuft(axis?sign*u(10.94,11.68):a+u(-.7,.7),.247,axis?b+u(-.7,.7):u(-18.34,-17.89),u(.17,.64));
  }
  back=false;
  lingbi(-11.45,.21,-6.73,1.65,1.13);
  lingbi(11.43,.21,-13.82,1.82,-1.43);
  back=true;
  lingbi(-4.34,.21,-18.37,1.24,.58);
  group=near;
  lingbi(-6.28,-.21,-4.72,1.18,-.65);
  litter();
  for(const B of batches.values()){
    const key=B.key,geo=new T.BufferGeometry(),foliage=!!B.n.length;
    for(const [name,data,k] of [['position',B.xyz,3],['color',B.rgb,3],['uv',B.uv,2]])
      geo.setAttribute(name,new T.Float32BufferAttribute(data,k));
    geo.setIndex(B.tri);
    if(foliage)geo.setAttribute('normal',new T.Float32BufferAttribute(B.n,3));
    else geo.computeVertexNormals();
    const mat=new T.MeshLambertMaterial({vertexColors:true,map:M.get(key)||null,side:T.DoubleSide,alphaTest:foliage?.32:0});
    if(key!=='stone'){
      const meta=key==='willow'?1:key==='maple'?2:key==='pine'?3:key==='wood'?4:key==='grass'?5:6;
      mat.onBeforeCompile=shader=>{
        shader.uniforms.windClock=clock;
        shader.vertexShader='uniform float windClock;\nvarying float vTurn;\n#define PLANT '+meta+'\n'+shader.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
        float t=windClock;
        float layer=position.y;
        float wind=t*.83+position.x*.18+position.z*.11;
        float gust=.5+.5*sin(wind);
        float flex=smoothstep(.35,6.3,layer);
        float wave=wind-.115*layer;
        float response=t*1.54+.32*position.z-.29*position.x-.52*layer;
        float micro=position.x*2.38+position.y*2.15+position.z*.72;
        float vibration=sin(micro+3.75*t)*.56+.44*sin(micro*1.88-2.41*t);
        vec3 delta=flex*vec3(.094*sin(wave)+.042*sin(response),-.017*cos(wave*1.7),.032*cos(response*.72));
        vTurn=0.;
        #if PLANT == 1
          float trail=1.-uv.y;
          float radius=smoothstep(0.,1.,trail);
          float arc=t*1.77+position.x*.98+position.z*.58-1.57*trail;
          float push=(.035+.285*sin(wind-.71*trail)+.103*sin(arc)+.053*sin(micro*.59+1.77*t));
          delta.x+=radius*push;
          delta.z+=radius*.097*sin(arc*.75);
          delta.y+=radius*push*push*.31;
          delta+=radius*.014*vibration*vec3(1.,.33,-1.);
          vTurn=.32*sin(arc)+.22*vibration;
        #elif PLANT == 2 || PLANT == 3
          vec2 axis=uv-.5;
          float motion=sin(micro*.54+1.62*t);
          float tip=dot(axis,axis);
          float flexLeaf=.65+.35*gust;
          #if PLANT == 3
            flexLeaf*=.54;
          #endif
          delta+=flexLeaf*vec3(.043*motion+tip*.024*vibration, .058*axis.x*vibration+.034*motion, .065*axis.y*motion);
          vTurn=flexLeaf*(.45*motion+.29*vibration);
        #elif PLANT == 5 || PLANT == 6
          float shear=smoothstep(.36,1.22,layer);
          delta+=shear*vec3(.052*sin(wave)+.038*vibration,.009*sin(response),.016*cos(response));
          vTurn=shear*.32*vibration;
        #endif
        // Buffer branches along the walking clearances, including the windward side.
        float freeHeight=smoothstep(2.18,2.88,layer);
        if(layer<2.88){
          if(position.x>10.50)delta.x=max(delta.x,mix(10.50-position.x,-.75,freeHeight));
          if(position.x< -10.50)delta.x=min(delta.x,mix(-10.50-position.x,.75,freeHeight));
          if(position.z< -17.50)delta.z=min(delta.z,mix(-17.50-position.z,.75,freeHeight));
        }
        transformed+=delta;
        `);
        if(foliage){
          shader.fragmentShader='varying float vTurn;\n#define PLANT '+meta+'\n'+shader.fragmentShader
          .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
            normal=normalize(normal*faceDirection+vTurn*vec3(.32,.18,-.36));
          `).replace('#include <color_fragment>',`#include <color_fragment>
            float flip=.5+.5*vTurn;
            float sunlit=smoothstep(.35,.94,flip);
            #if PLANT == 2
              diffuseColor.rgb*=mix(vec3(.84,.77,.83),vec3(1.35,1.64,1.13),flip);
              diffuseColor.rgb+=vec3(.083,.037,.001)*sunlit;
            #elif PLANT == 1
              diffuseColor.rgb*=mix(vec3(.83,.89,.84),vec3(1.23,1.28,1.27),flip);
              diffuseColor.rgb+=vec3(.036,.055,.012)*sunlit;
            #else
              diffuseColor.rgb*=1.+.21*vTurn;
            #endif
          `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
            #if PLANT == 2
              totalEmissiveRadiance+=vec3(1.,.73,.28)*diffuseColor.rgb*(.17+.22*sunlit);
            #elif PLANT == 1
              totalEmissiveRadiance+=vec3(.88,1.,.67)*diffuseColor.rgb*(.13+.14*sunlit);
            #endif
          `)
        }
      };
      mat.customProgramCacheKey=()=> 'gardenLeaf21'+key
    }
    const ob=new T.Mesh(geo,mat);ob.name=B.id;
    ob.castShadow=key!=='grass';ob.receiveShadow=true;B.group.add(ob);
  }
  return t=>{clock.value=t};
}

// Palettes of the eight apertures. Colours are independent of the sky direction.
//   fog, density, sun colour/strength, hemisphere/ground/strength, hill scale,
//   disc direction, sky zenith/horizon, water, solar key X and Z
const palettes=[
 [0xf1dfbb,.020,0xffdfac,2.27,0xfff6e9,0xa6b49e,1.52,1.31,[-.10,.205,-1],0x87b1ae,0xf7e1b9,0x316957,-14,6],
 [0xe2d7b6,.0235,0xffd28f,2.48,0xffedd6,0x91aca1,1.63,2.02,[-.267,.61,-1],0x4c878b,0xffd899,0x21625f,-15,5],
 [0xf8e6bd,.028,0xffdf9a,2.56,0xfff8d9,0x99ad87,1.48,1.10,[.50,.72,-1],0x809e94,0xfff3cc,0x4c6b38,13,1],
 [0xefe6cf,.026,0xffebc5,2.0,0xfff7e3,0xa9bbb4,1.57,1.04,[-.4,.74,-1],0x90aeb4,0xffedd1,0x346451,-15,7],
 [0xf6cbaa,.025,0xffc18b,2.09,0xffe2d4,0xb2ae96,1.43,1.55,[-.166,.272,-1],0xbf8b91,0xffdbab,0x4f6c63,-18,-6],
 [0xf2bd9a,.018,0xffbc71,2.29,0xffe0d6,0xc4ac95,1.35,1.22,[.535,.385,-1],0x716d82,0xffc387,0x67473b,16,1],
 [0x517895,.030,0xc4eafa,1.51,0x8fb9d6,0x63716a,.91,1.03,[.339,.335,-1],0x112b46,0x6491ac,0x184356,15,-15],
 [0x729aaf,.022,0xfff2d8,1.27,0xa1c5dc,0x525c6b,1.17,.84,[.083,.316,-1],0x1c3c63,0x96b4bb,0x194e5d,11,-14]
];

// Layered mineral washes, rising sun and a seven-storey pagoda. All geometry is local.
function makeDistance(T,skyGroup,hillGroup,pack){
 const pi=Math.PI, tau=2*pi, sin=Math.sin,cos=Math.cos, min=Math.min,max=Math.max;
 let seed=10409;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Value noise with a toroidal seam, plus paper fibre at the finest octave.
 const size=512, n=size*size, table=new Float32Array(n), bytes=new Uint8Array(n*4);
 const smooth=u=>u*u*(3-2*u);
 const noise=Float32Array.from({length:n},()=>rnd()-.5);
 for(let step=64;step>=1;step>>=1){
  const k=.53*Math.pow(step/64,.61);
  for(let y=0;y<size;y++){
   const y0=y-y%step, i=y0*size, j=((y0+step)&511)*size,b=smooth((y-y0)/step);
   for(let x=0;x<size;x++){
    const l=x-x%step,r=(l+step)&511,a=smooth((x-l)/step);
    const p=noise[i+l]*(1-a)+noise[i+r]*a,q=noise[j+l]*(1-a)+noise[j+r]*a;
    table[y*size+x]+=k*((1-b)*p+b*q)
   }
  }
 }
 for(let i=0;i<n;i++){
  bytes[4*i]=min(255,max(0,128+table[i]*300));
  bytes[4*i+1]=rnd()*255;bytes[4*i+2]=noise[i]*255+128;bytes[4*i+3]=255;
 }
 const paper=new T.DataTexture(bytes,size,size,T.RGBAFormat);
 paper.wrapS=paper.wrapT=T.RepeatWrapping;paper.generateMipmaps=true;
 paper.minFilter=T.LinearMipmapLinearFilter;paper.magFilter=T.LinearFilter;paper.needsUpdate=true;
 const uniforms={
  zenith:{value:new T.Vector3()},edgeSky:{value:new T.Vector3()},discPos:{value:new T.Vector3()},skyID:{value:0},mist:{value:paper},clockSky:{value:0},studySky:{value:0}};
 const groundSky=new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
   }
  `,
  fragmentShader:`
   varying vec3 ray;uniform sampler2D mist;uniform float clockSky,skyID;uniform vec3 zenith,edgeSky,discPos;
   void main(){
    vec3 d=normalize(ray);
    vec3 sunDir=normalize(discPos);
    float r=length(d-sunDir);
    float h=max(0.,d.y),t=clockSky;
    vec2 u=d.xz/(1.+h);
    vec2 x=u*1.17+vec2(.001*t,0.);
    float cloud=texture2D(mist,x).r;
    float haze=texture2D(mist,.65*u+vec2(t*.0019,h*4.1)+.09*cloud).r;
    float wash=texture2D(mist,u*1.8+vec2(t*.0025,h*10.)+.165*cloud).r;
    float vein=texture2D(mist,u*5.5+vec2(t*.003,h*32.)+.37*cloud).r;
    float g=texture2D(mist,u*7.).g;
    float wisps=smoothstep(.36,.79,haze*.56+wash*.30+vein*.14);
    vec3 sky=mix(vec3(.967,.881,.727),vec3(.53,.695,.682),smoothstep(.03,.71,h+.16*(cloud-.5)));
    sky=mix(sky,vec3(.35,.544,.58),smoothstep(.62,1.,h)*.64);
    sky=mix(sky,vec3(1.,.966,.841),.56*wisps+.09*wash);
    sky+=vec3(.044,.005,-.028)*exp(-r*2.3);
    sky=mix(sky,vec3(1.,.924,.725),exp(-r*6.)*.68);
    sky+=vec3(.035,.019,.002)*exp(-r*15.);
    float disc=1.-smoothstep(.0391,.0411,r);
    vec3 red=mix(vec3(.982,.55,.248),vec3(.868,.255,.12),smoothstep(.157,.228,h));
    red=mix(red,vec3(1.,.90,.67),.28*wisps+.063*vein);
    sky=mix(sky,red,disc);
    if(skyID>.5){
      float night=step(5.5,skyID),eve=step(3.5,skyID)*(1.-night),br=skyID<1.5?1.:0.;
      float px=clamp(h+.15*(cloud-.5),0.,1.);
      vec3 s=mix(edgeSky,zenith,smoothstep(-.03,.68,pow(px,.73)));
      s=mix(s,zenith*.73,smoothstep(.48,1.,h)*.74);
      float fil=texture2D(mist,u*vec2(3.7,1.4)+vec2(.002*t,h*12.7+.4*cloud)).r;
      float veil=smoothstep(.26,.79,haze*.45+wash*.28+vein*.15+fil*.12);
      vec3 silver=mix(vec3(1.,.984,.861),vec3(.98,.66,.55),eve);
      silver=mix(silver,vec3(.69,.81,.90),night);
      s=mix(s,silver,((.57-.28*night)*veil+.08*fil)*(.55+.45*exp(-h*3.)));
      vec3 glow=mix(vec3(1.,.869,.608),vec3(.828,.96,1.),night);
      s=mix(s,glow,exp(-r*3.)*(.55-.19*night));
      s+=exp(-r*13.)*vec3(.096,.064,.015);
      float sz=mix(.051,.042,night);
      if(skyID>6.5)sz=.052;
      float circle=1.-smoothstep(sz-.001,sz+.0012,r);
      vec3 lamp=mix(vec3(1.,.963,.722),vec3(.95,.281,.133),br);
      vec3 moon=vec3(1.,.99,.853)-.055*pow(clamp(r/sz,0.,1.),2.)-.04*smoothstep(.5,.6,texture2D(mist,d.xy*3.).r);
      lamp=mix(lamp,moon,night);
      if(night>.5){
       vec2 cell=floor(u*151.);
       vec2 p=fract(u*151.)-.5;
       vec3 keys=texture2D(mist,(cell+.5)/512.).rgb;
       p+=(keys.rb-.5)*.76;
       float star=(1.-smoothstep(.005,.122,length(p)))*smoothstep(.945,.995,keys.g);
       s+=star*vec3(.67,.79,.91)*smoothstep(.09,.39,h)*(.63+.28*cos(t*1.3+keys.b*400.));
      }
      sky=mix(s,lamp,circle*(1.-.12*veil));
    }
    sky+=.025*(g-.50)+.011*(vein-.5);
    gl_FragColor=linearToOutputTexel(sRGBTransferEOTF(vec4(clamp(sky,0.,1.),1.)));
   }
  `});
 const dome=new T.Mesh(new T.SphereGeometry(156,36,18),groundSky);dome.name='朱日与流云';
 dome.frustumCulled=false;dome.renderOrder=-250;skyGroup.add(dome);
 // Four rings use independent knolls, spurs, eroded ridge profiles and foot slopes.
 const ridges=new T.Group(), back=new T.Group();hillGroup.add(ridges,back);
 ridges.name='重山 · North';back.name='环山 · Rest';
 hillGroup.userData.front=ridges;hillGroup.userData.back=back;
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms,
  vertexShader:`
   attribute vec3 wash;
   varying vec3 P,N,W;
   void main(){P=position;N=normal;W=wash;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
   varying vec3 P,N,W;uniform sampler2D mist;uniform float clockSky,studySky,skyID;uniform vec3 zenith,edgeSky,discPos;
   void main(){
     vec3 n=normalize(N);
     float layer=W.x, y=W.y, form=W.z;
     float s=length(P.xz);
     // Integer repeats preserve the wash around the complete horizon.
     float a=atan(P.x,-P.z)/6.283185307;
     float v=(P.y-.16*P.x)/36.;
     float cloud=texture2D(mist,P.xz*.042).r;
     float light=texture2D(mist,vec2(a*3.+.09*cloud,v*.53)).r;
     float chisel=texture2D(mist,vec2(a*8.,v*1.5)+vec2(light*.16)).r;
     float veins=texture2D(mist,vec2(a*19.,v*3.)+vec2(chisel*.14)).r;
     vec3 grain=texture2D(mist,vec2(a*22.,v*6.3)).rgb;
     float late=clockSky*.001;
     float m=texture2D(mist,vec2(a*7.-late,P.y*.24+.05*cloud)).r;
     float plume=texture2D(mist,vec2(a*3.-late*2.,P.y*.051)).r;
     float forest=texture2D(mist,vec2(a*25.,P.y*.29)+light*.24).r;
     vec3 base=vec3(.135,.282,.277);
     float value=dot(n,normalize(vec3(-.67,.48,.4)));
     float tone=clamp(.24*value+.54*light+.28*chisel+.25*veins+.16*grain.x+.1*cloud-.18,0.,1.);
     base=mix(base,vec3(.632,.717,.542),tone*.90);
     base=mix(base,vec3(.212,.41,.44),layer*.70);
     base-=vec3(.082,.066,.052)*smoothstep(.57,.75,forest);
     base+=(grain.g-.5)*.066;
     if(form<.5){
       float contour=smoothstep(.87,.995,y)*smoothstep(.27,.6,chisel);
       float folds=texture2D(mist,vec2(a*34.+P.y*.036,v*.64)+.25*light+.042*chisel).r;
       base-=.076*contour;
       base-=(.12+.07*contour)*smoothstep(.42,.8,folds);
       base+=vec3(.19,.134,.061)*smoothstep(.61,.85,light+.38*(veins-.48));
     }else{
       base=mix(vec3(.105,.218,.19),vec3(.208,.327,.265),tone);
       if(form>1.5)base=mix(base,vec3(.912,.78,.60),min(1.,form-2.));
     }
     vec3 cream=vec3(.954,.905,.78), ash=vec3(.788,.849,.765);
     float height=P.y/max(s,30.);
     float veil=(.17+.57*layer+.11*layer*layer);
     float valley=(1.-smoothstep(-.02,.18,height+.032*(plume-.5)))*(.58+.23*plume);
     float lowFog=(1.-smoothstep(.03,.16,height))*(.5*m+.5*plume);
     float ribbons=smoothstep(.40,.79,lowFog)*.61;
     float f=1.-(1.-veil)*(1.-valley)*(1.-ribbons);
     if(form>1.5)f*=.73;
     vec3 col=mix(base,mix(ash,cream,layer*.75+.12),f);
     col=mix(col,cream,.36*ribbons);
     if(skyID>.5){
       vec3 cold=vec3(.127,.316,.315);
       vec3 warmth=vec3(.369,.361,.359);
       float evening=step(3.5,skyID)*(1.-step(5.5,skyID));
       float night=step(5.5,skyID);
       vec3 mcol=mix(base,vec3(dot(base,vec3(.31,.55,.14))),.71*evening);
       mcol=mix(mcol,mcol*vec3(.876,.775,.79)+vec3(.061,.033,.057),evening);
       mcol=mix(mcol,vec3(.02,.073,.136)+vec3(.123,.26,.33)*dot(base,vec3(.26,.6,.14)),night);
       vec3 veilCol=mix(mix(zenith,edgeSky,.43),edgeSky,layer*.72+.11);
       col=mix(mcol,veilCol,clamp(f*.95-.075*night,0.,1.));
       col=mix(col,edgeSky,ribbons*.40);
     }
     col+=.016*(grain.b-.5);
     gl_FragColor=linearToOutputTexel(sRGBTransferEOTF(vec4(clamp(col,0.,1.),1.)));
   }
  `});
 function batch(g){
  const pos=[],attr=[],idx=[];
  function add(p,layer,y,form=0){pos.push(...p);attr.push(layer,y,form);return pos.length/3-1}
  function tri(a,b,c){idx.push(a,b,c)}
  function flush(){
   const m=new T.BufferGeometry();
   m.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   m.setAttribute('wash',new T.Float32BufferAttribute(attr,3));m.setIndex(idx);m.computeVertexNormals();
   const obj=new T.Mesh(m,mat);obj.name='青绿皴染';g.add(obj)
  }
  return {add,tri,flush}
 }
 const A=batch(ridges),B=batch(back);
 const polar=(a,r,y)=>[r*sin(a),y,-r*cos(a)];
 function pine(batch,a,r,y,H,layer){
  const {add,tri}=batch, origin=polar(a,r,y);
  const pt=(l,h)=>add([origin[0]+l*H*cos(a),origin[1]+H*h,origin[2]+l*H*sin(a)],layer,1,1);
  const lean=rnd()*.29-.145;
  tri(pt(-.047,-.48),pt(.047,-.48),pt(lean,.94));
  const w=.14+rnd()*.17;
  for(let k=0;k<3;k++){
   const ht=.16+k*.252,off=lean*ht;
   const spread=w*(1.-.245*k);
   const left=pt(off-spread*(.42+rnd()*.94),ht-.06),tip=pt(off+.3*lean,ht+.31+rnd()*.113);
   const right=pt(off+spread*(.53+rnd()*.75),ht+rnd()*.121-.05);
   tri(left,right,tip);tri(left,pt(off,ht-.069),right)
  }
 }
 function pagoda(batch,a,r,y,layer){
  const {add,tri}=batch;
  const [x,,z]=polar(a,r,y);
  function band(h0,h1,r0,r1,c,uplift=0){
   let a0,a1;
   for(let i=0;i<=18;i++){
    const k=i*pi/9, w=i%3===0?uplift:0, q=cos(k),s=sin(k);
    const b0=add([x+q*r0,y+h0+w,z+s*r0],layer,1,2+c);
    const b1=add([x+q*r1,y+h1,z+s*r1],layer,1,2+c);
    if(i){tri(a0,b0,b1);tri(a0,b1,a1)}
    a0=b0;a1=b1
   }
  }
  band(-1.4,.09,.72,.54,.24);
  band(.09,.19,.60,.61,.10);
  let base=.17;
  for(let j=0;j<7;j++){
   const w=1-j*.06;
   band(base,base+.33*w,.39*w,.36*w,.66);
   band(base+.14*w,base+.285*w,.407*w,.403*w,.06);
   band(base+.295*w,base+.55*w,.75*w,.29*w,.05,.125*w);
   band(base+.288*w,base+.328*w,.756*w,.749*w,.01,.105*w);
   base+=.53*w
  }
  band(base-.07,base+.29,.38,.023,.05);band(base+.24,base+.88,.04,.008,.02);
  for(let l=0;l<3;l++)band(base+.29+.12*l,base+.39+.12*l,.089-.012*l,.013,.055)
 }
 const rings=[39,55,74,96],steps=768,rows=14;
 for(let l=0;l<rings.length;l++){
  const radius=rings[l],layer=l/3;
  const bumps=Array.from({length:45},()=>[rnd()*tau-pi,.05+rnd()*.2,.038+.19*rnd()]);
  const profiles=[
   [[-.71,.23,.095],[-.47,.162,.13],[-.30,.078,.045],[.34,.19,.15],[.71,.14,.125]],
   [[-.60,.22,.115],[-.39,.196,.085],[-.257,.109,.041],[.083,.111,.077],[.22,.272,.071],[.67,.23,.083]],
   [[-.85,.33,.097],[-.52,.30,.094],[-.221,.152,.066],[.015,.096,.057],[.12,.221,.064],[.44,.316,.101]],
   [[-.82,.33,.16],[-.54,.29,.137],[-.309,.21,.053],[-.014,.072,.075],[.161,.28,.091],[.55,.356,.121]]
  ][l];
  // Explicit valley around the sunrise axis avoids an occluded disc.
  const fields=[10,26,61,130,313,592].map(n=>Array.from({length:n},()=>rnd()-.5));
  const nm=(j,a)=>{const map=fields[j],s=(a/tau+1.5)*map.length,k=Math.floor(s);return map[k%map.length]*(1-smooth(s-k))+map[(k+1)%map.length]*smooth(s-k)};
  function profile(a){
   const extents=(peaks)=>{let h=0;for(const [p,v,w] of peaks){let d=Math.abs(p-a);d=min(d,tau-d);h=max(h,v*Math.exp(-.49*d*d/(w*w)))}return h};
   const blend=smooth(min(1,max(0,(Math.abs(a)-.52)/.41)));
   let h=extents(profiles)*(1-blend)+extents(bumps)*blend;
   const swell=nm(1,a)*.04+nm(0,a)*.03;
   h=max(.036+l*.018,h+.039+swell);
   const gap=smooth(min(1,Math.abs(a+.102)/.148));
   h=min(h,.057+.027*l+.4*gap);
   const edge=(nm(2,a)*.066+nm(3,a)*.035+nm(4,a)*.023+nm(5,a)*.012);
   return radius*(h+edge*(.46+.68*gap))+1.1
  }
  let tower=[0,-1,0];
  for(const [b,start,end] of [[A,-120,120],[B,120,steps-120]]){
   const {add,tri}=b;
   let prev=null;
   for(let i=start;i<=end;i++){
    const theta=i*tau/steps,a=theta>pi?theta-tau:theta;
    const high=profile(a), crest=radius+2.6*nm(0,a)+2.4*nm(1,a)+2.4*nm(2,a);
    let row=[];
    for(let j=0;j<=rows;j++){
     const u=j/rows, v=1-Math.abs(2*u-1);
     const scale=1-Math.pow(1-v,1.14);
     const r=crest+(2*u-1)*(7.2+l*1.8)+sin(v*pi)*nm(3,a)*1.29;
     const y=-2.8+(high+2.8)*scale+(nm(2,a+u*.09)+nm(3,a+u*.025))*sin(v*pi)*1.43;
     row.push(add(polar(a,r,y),layer,v));
     if(prev&&j>0){tri(prev[j-1],row[j],prev[j]);tri(prev[j-1],row[j-1],row[j])}
    }
    prev=row;
    if(l===1&&a>-.44&&a<-.33&&high>tower[1])tower=[a,high,crest];
    if(i<end&&l<3){
     const trees=l===0?2:l===1?1:(rnd()>.52?1:0);
     for(let k=0;k<trees;k++){
      const shift=(rnd()-.5)*.004;
      const extentT=Math.max(.1,.78+.94*nm(2,a)+.55*nm(3,a));
      const ht=(l===0?.59:l===1?.48:.38)*(.39+1.05*rnd())*extentT;
      const stem=Math.min(high,profile(a+shift));
      pine(b,a+shift,crest,stem-.1,ht,layer)
     }
    }
   }
  }
  if(l===1)pagoda(A,tower[0],tower[2],tower[1],layer)
 }
 A.flush();B.flush();
 let style=-1;
 return function updateDistance(t,study=0,id=0){
  uniforms.clockSky.value=t;uniforms.studySky.value=study;
  if(id!==style){
   const preset=palettes[id];style=id;
   uniforms.skyID.value=id;
   for(const [k,i] of [['zenith',9],['edgeSky',10]])uniforms[k].value.fromArray(new T.Color(preset[i]).convertLinearToSRGB().toArray());
   uniforms.discPos.value.fromArray(preset[8])
  }
 }
}

// Pond banks. The paving and map share the walkable footprint, in metres.
function makeBanks(T,ground,pond,small,wallLayer){
 const PI=Math.PI,tau=2*PI;
 let seed=645732;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const boxData=[],maps=[];
 function flagstones(earth){
  const c=document.createElement('canvas');c.width=c.height=1024;
  const g=c.getContext('2d');
  g.fillStyle=earth?'#718052':'#585948';g.fillRect(0,0,1024,1024);
  if(!earth)for(let i=0;i<10;i++)for(let j=-1;j<5;j++){
   const x=j*204.8+102.4*(i%2),y=i*102.4,s=rand()*11;
   g.fillStyle='hsl('+(42+rand()*9)+',9%,'+(58+s)+'%)';
   g.fillRect(x+.7,y+.7,203.5,101.2);
   g.fillStyle='rgba(255,245,203,.42)';g.fillRect(x+2,y+1,201,1.4);
   g.fillStyle='rgba(40,36,31,.18)';g.fillRect(x+2,y+100,202,1.7);
   for(let k=0;k<6;k++){
    g.beginPath();let u=x+rand()*204,v=y+(rand()<.5?0:102);g.moveTo(u,v);
    for(let h=0;h<6;h++)g.lineTo(u+=rand()*12-4,v+=(y+50>v?1:-1)*rand()*4);
    g.strokeStyle='rgba(20,35,34,'+rand()*.17+')';g.lineWidth=rand()*1+.3;g.stroke()
   }
  }
  for(let k=0;k<7900;k++){
   const x=rand()*1024,y=rand()*1024;
   g.fillStyle=rand()<.54?'rgba(14,31,29,.033)':'rgba(227,203,163,.047)';
   g.beginPath();g.ellipse(x,y,rand()**3*43+2,rand()**3*10+1,-.22,0,tau);g.fill()
  }
  const m=g.getImageData(0,0,1024,1024);
  for(let i=0;i<m.data.length;i+=4){
   const d=((rand()+rand())-1)*(earth?58:28);
   for(let j=0;j<3;j++)m.data[i+j]+=d
  }
  g.putImageData(m,0,0);const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
  return tex
 }
 const slab=new T.BoxGeometry(),pave=[false,true].map(earth=>new T.MeshLambertMaterial({map:flagstones(earth)}));
 function block(x,y,z,w,h,d,color){boxData.push([x,y,z,w,h,d,color])}
 function bank(x1,x2,z1,z2,earth=0){
  const x=(x1+x2)/2,z=(z1+z2)/2,y=earth?.265:.32;
  block(x,(y-.03-.48)/2,z,x2-x1,y-.03+.48,z2-z1,earth?0x535637:0x666657);
  const geom=new T.PlaneGeometry(x2-x1,z2-z1);geom.rotateX(-PI/2);
  const p=geom.attributes.position,uv=geom.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(x+p.getX(i))/4.6,(z+p.getZ(i))/4.6);
  const m=new T.Mesh(geom,pave[earth]);m.receiveShadow=true;m.position.set(x,y,z);ground.add(m)
 }
 bank(-10.8,10.8,-4,.14);bank(-10.8,-8.7,-16,-4);bank(8.7,10.8,-16,-4);
 bank(-.7,8.7,-16,-10.8);bank(-10.8,10.8,-17.9,-16);
 bank(-16,16,-20.8,-17.9,1);bank(-16,-10.8,-17.9,.14,1);bank(10.8,16,-17.9,.14,1);
 // Slight overhangs create thin horizontal occlusion lines at the water's edge.
 function edge(x1,z1,x2,z2){
  const len=Math.hypot(x2-x1,z2-z1),n=Math.ceil(len/1.08),dx=(x2-x1)/n,dz=(z2-z1)/n;
  for(let i=0;i<n;i++){
   let x=x1+dx*(i+.5),z=z1+dz*(i+.5);
   block(x,.125,z,Math.abs(dx) || .07,.25,Math.abs(dz)||.07,new T.Color(0x656550).multiplyScalar(.84+rand()*.36));
   block(x,.286,z,dx?Math.abs(dx)-.009:.23,.092,dz?Math.abs(dz)-.009:.23,new T.Color(0xafa98e).multiplyScalar(.78+rand()*.32));
   block(x,.03,z,Math.abs(dx)||.074,.06+rand()*.028,Math.abs(dz)||.074,0x373e2f)
  }
 }
 edge(-8.7,-4,8.7,-4);edge(-8.7,-4,-8.7,-16);edge(8.7,-4,8.7,-10.8);
 edge(-8.7,-16,-.7,-16);edge(-.7,-16,-.7,-10.8);edge(-.7,-10.8,8.7,-10.8);
 // Dark layered tray, visible in the cutaway.
 block(0,-.55,-10.33,32.05,.155,20.99,0x403e33);
 block(0,-.69,-10.33,31.85,.13,20.79,0x9a7036);
 block(0,-.818,-10.33,32.05,.155,20.99,0x484339);
 function batch(data,parent){
  const mesh=new T.InstancedMesh(slab,new T.MeshLambertMaterial(),data.length),m=new T.Matrix4();
  data.forEach(([x,y,z,w,h,d,col],i)=>{mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,new T.Color(col))});
  mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh)
 }
 batch(boxData,ground);
 batch([[0,.33,0,35,.21,.48,0x635f51]],wallLayer);
 wallLayer.userData.foot=wallLayer.children.at(-1);
}

// Planar reflection. Render the same garden from beneath the waterline.
// Oblique clipping follows the reflector technique by M. Lengyel / Three.js.
function makePool(T,container,world,renderer,grain,phase){
 const rt=new T.WebGLRenderTarget(100,100,{type:T.UnsignedByteType,depthBuffer:true});
 const mirror=new T.PerspectiveCamera(),up=new T.Vector3(),look=new T.Vector3();
 const plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4(),bias=new T.Matrix4();
 const shocks=Array.from({length:4},()=>new T.Vector3(0,-7,-1e4));let cursor=0;
 const impacts=Array.from({length:8},()=>new T.Vector3(0,-7,-1e4));
 const shore=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1,T.RGBAFormat);shore.needsUpdate=true;
 const uniforms={sceneID:{value:0},bank:{value:shore},tint:{value:new T.Color(0x316957)},lightDir:{value:new T.Vector3(0,1,0)},reflected:{value:rt.texture},clock:phase,mat:{value:bias},study:{value:0},drops:{value:shocks},impacts:{value:impacts}};
 const shader=new T.ShaderMaterial({
  uniforms,
  vertexShader:`
  varying vec4 coord; varying vec3 world; uniform mat4 mat;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    coord=mat*p; world=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`,
  fragmentShader:`
  varying vec4 coord; varying vec3 world;
  uniform float clock,study,sceneID;uniform vec3 tint,lightDir;uniform sampler2D bank;uniform sampler2D reflected;uniform vec3 drops[4],impacts[8];
  float hash(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.1099,.11369,.13787));
   p3+=dot(p3,p3.yzx+19.19);return fract((p3.x+p3.y)*p3.z);
  }
  float valueN(vec2 x){
    vec2 a=floor(x),b=fract(x);b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),b.x),b.y);
  }
  float ring(vec2 p,float age){
    if(age<0.||age>3.36)return 0.;
    float d=length(p)-age*.79;
    return (1.-smoothstep(.04,3.36,age))*smoothstep(0.,.11,age)*exp(-d*d*17.)*sin(51.*d);
  }
  void main(){
    vec2 p=world.xz;
    float t=clock;
    bool lake=sceneID>.5||p.y < -19.0 || abs(p.x)>13.;
    float breeze=.5+.5*sin(.83*t+.18*p.x+.11*p.y);
    vec2 st=p*vec2(1.29,4.35);
    float u=valueN(st+vec2(-t*.39,-t*.19))-.5;
    float v=valueN(st*2.7+vec2(-t*.54,t*.27)+u*.92)-.5;
    float h=valueN(st*vec2(3.1,6.2)+vec2(-t*.78,t*.37)+u+v*.72)-.5;
    float w=sin(p.y*12.+u*5.4+p.x*2.-t*1.85);
    vec2 wave=vec2(u*.41+v*.42+h*.19,w*.21+v+u*.44+h*.38)*(.68+.38*breeze);
    float ripple=0.;
    for(int i=0;i<4;i++)ripple+=ring(p-drops[i].xy,t-drops[i].z);
    for(int i=0;i<8;i++)ripple+=ring((p-impacts[i].xy)*1.34,t-impacts[i].z)*.55;
    vec3 eye=normalize(cameraPosition-world);
    float graze=pow(1.-clamp(eye.y,0.,1.),2.);
    float edge=min(min(8.7-abs(p.x),-4.-p.y),min(p.y+16.,max(-.7-p.x,p.y+10.8)));
    float ao=lake?1.:.52+.48*smoothstep(0.,.72,edge+.04*u);
    if(!lake){
     ao*=1.-.36*exp(-.197*(p.x+4.6)*(p.x+4.6)-1.1*(p.y+5.66)*(p.y+5.66));
     ao*=1.-.25*exp(-.48*(p.x-4.3)*(p.x-4.3)-.96*(p.y+5.44)*(p.y+5.44));
    }
    float slow=valueN(p*.85+.18*v-t*.018);
    vec3 body=mix(vec3(.014,.070,.067),vec3(.070,.242,.208),.16+.55*slow+.14*u+.21*v);
    float light=1.-smoothstep(.00,.055,abs(slow+.19*u+.1*v-.56));
    body+=light*.031*vec3(.77,1.,.63);
    float night=step(5.5,sceneID);
    if(sceneID>.5){
      vec2 zone=vec2((p.x+18.)/36.,(p.y+27.)/27.);
      ao=mix(1.,.53+.47*texture2D(bank,zone).r,step(0.,min(min(zone.x,1.-zone.x),min(zone.y,1.-zone.y))));
      body=tint*(.48+slow*.74+v*.24+light*.186);
      body*=1.-.31*night;
      wave*=mix(1.,.58,night);
    }
    vec3 color;
    if(study>.5){
     if(sceneID>.5){
       vec2 uvSurvey=vec2((p.x+18.)/36.,(p.y+27.)/27.);
       float bankHeight=texture2D(bank,uvSurvey).g;
       if(bankHeight>.504)discard;
     }
     color=mix(vec3(.065,.231,.209),vec3(.245,.41,.336),.5+.44*wave.y)*ao;
    }else{
     vec2 uv=coord.xy/coord.w;
     vec2 distortion=wave*vec2(.0052,.014)+ripple*vec2(.006,.021);
     distortion*=lake?.76:1.;
     vec3 sky=texture2D(reflected,clamp(uv+distortion,.002,.998)).rgb;
     float f=.475+.466*graze-.195*smoothstep(.54,.99,eye.y);
     color=mix(body,sky*vec3(.85,.952,.948),f)*ao;
     if(lake&&sceneID<.5)color=mix(color,vec3(.52,.606,.489),smoothstep(10.,48.,length(cameraPosition-world))*.68);
     float run=dot(normalize(-eye.xz+vec2(.00001)),normalize(vec2(-.1,-1.)));
     float gold=smoothstep(.95,1.,run-.016*u);
     float glaze=smoothstep(.812,.966,h*.56+v*.42+.55+w*.09+abs(ripple)*.22)*(.019+gold*.69);
     color+=vec3(1.,.675,.295)*glaze*ao*(.2+.8*smoothstep(.1,.6,1.-eye.y));
     if(sceneID>.5){
       vec2 a=normalize(-eye.xz+vec2(.00001)),b=normalize(lightDir.xz);
       float bearing=abs(a.y*b.x-a.x*b.y);
       float glimmer=1.-smoothstep(.007,.095+abs(v)*.029,bearing);
       glimmer*=smoothstep(.0,.52,dot(a,b))*smoothstep(.02,.19,eye.y)*(1.-smoothstep(.29,.89,eye.y));
       glimmer*=pow(max(0.,.37+h*.86+v*.77+.19*w+.19*abs(ripple)),4.);
       vec3 silver=mix(vec3(.991,.57,.169),vec3(.63,.817,.962),night);
       color=mix(body,sky*mix(vec3(.844,.955,.90),vec3(.72,.919,1.),night),f+.048)*ao;
       color+=silver*.86*glimmer*ao;
       color+=silver*glaze*.115*ao;
       color=mix(color,sky*.81,smoothstep(26.,74.,length(cameraPosition-world))*.72);
     }
     color+=mix(vec3(.35,.34,.21),vec3(.21,.37,.45),night)*max(ripple,0.)*.54;
    }
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`
 });
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute([-8.7,0,6,8.7,0,6,8.7,0,-.8,-.7,0,-.8,-.7,0,-6,-8.7,0,-6],3));
 geom.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);
 const surface=new T.Mesh(geom,shader);surface.position.z=-10;container.add(surface);
 const river=new T.Mesh(new T.PlaneGeometry(142,76),shader);
 river.rotation.x=-Math.PI*.5;river.position.z=-58.75;container.add(river);
 const sides=[-1,1].map(s=>{
  const bank=new T.Mesh(new T.PlaneGeometry(53,22),shader);
  bank.rotation.x=-Math.PI*.5;bank.position.set(s*42.45,0,-9.75);container.add(bank);return bank
 });
 const back=new T.Mesh(geom,new T.MeshBasicMaterial({color:0x508477,side:T.BackSide}));back.position.set(0,-.005,-10);container.add(back);
 const sea=new T.Mesh(new T.PlaneGeometry(164,144),shader);
 sea.position.z=-30;sea.name='水域';sea.rotation.x=-Math.PI/2;container.add(sea);
 const studyWater=new T.Mesh(new T.BoxGeometry(36,.08,27),shader);
 studyWater.position.set(0,-.041,-13.5);studyWater.name='水层';container.add(studyWater);
 function reset(){
   cursor=0;
   for(const a of [...shocks,...impacts])a.set(0,-7,-1e4)
 }
 function reflect(camera,study,id=0,contact=null){
  uniforms.study.value=study?1:0;
  uniforms.sceneID.value=id;uniforms.bank.value=contact||shore;
  uniforms.tint.value.setHex(palettes[id][11]);
  uniforms.lightDir.value.fromArray(palettes[id][8]);
  river.visible=surface.visible=back.visible=sea.visible=false;sides.forEach(o=>o.visible=false);
  studyWater.visible=study&&!!id;
  if(study){surface.visible=back.visible=!id;return}
  const w=renderer.domElement.width,h=renderer.domElement.height;
  const s=Math.min(.82,1472/Math.max(w,h));
  rt.setSize(Math.max(32,Math.round(w*s)),Math.max(32,Math.round(h*s)));
  camera.updateMatrixWorld(true);
  mirror.position.copy(camera.position);mirror.position.y*=-1;
  camera.getWorldDirection(look);look.y*=-1;
  up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1;mirror.up.copy(up);
  mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld();
  mirror.projectionMatrix.copy(camera.projectionMatrix);
  bias.set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
  bias.multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
  plane.setComponents(0,1,0,-.002);plane.applyMatrix4(mirror.matrixWorldInverse);
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  const m=mirror.projectionMatrix.elements;
  q.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
  clip.multiplyScalar(2/clip.dot(q));m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
  surface.visible=back.visible=false;
  renderer.setRenderTarget(rt);renderer.render(world,mirror);renderer.setRenderTarget(null);
  surface.visible=back.visible=river.visible=!id;sides.forEach(o=>o.visible=!id);sea.visible=!!id
 }
 return {reflect,reset,drop(x,z,t){shocks[cursor++%4].set(x,z,t)},shocks,impacts}
}

// Independent root anchors for leaf flex, rain rings and the breeze.
function lakeLife(T,lotus,pond,phase){
 const S=Math.sin,C=Math.cos,pi=Math.PI,tau=2*pi;
 let seed=17092;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=sat(x),x*x*(3-2*x));
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function color(hex,s=1){return new T.Color(hex).multiplyScalar(s)}
 const pos=[],rgb=[],anchors=[],faces=[];
 let px=0,pz=0,stiff=1;
 function vert(x,y,z,c){
  pos.push(px+x,y,pz+z);rgb.push(c.r,c.g,c.b);anchors.push(px,pz,stiff);return pos.length/3-1
 }
 function grid(n,m,sample){
  const first=pos.length/3;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   sample(i/n,j/m,i,j);
   if(i*j){let a=first+(m+1)*i+j;faces.push(a-1,a-m-2,a-m-1,a-1,a-m-1,a)}
  }
 }
 function stick(a,b,w,v,c,d=c,sections=5){
  const H=b.clone().sub(a).normalize(),U=V(0,0,1).cross(H);if(U.lengthSq()<.0001)U.set(1,0,0);U.normalize();
  const W=H.clone().cross(U);
  grid(1,sections,(s,t)=>{const p=(s?b:a).clone(),q=s?v:w;p.addScaledVector(U,C(tau*t)*q).addScaledVector(W,S(tau*t)*q);vert(p.x,p.y,p.z,s?d:c)})
 }
 function seedhead(h,scale,dx,dz,spent=false){
  const k=scale,heart=spent?0x98a04c:0xffad38;
  grid(2,10,(u,v,i)=>{let w=[.009,.032,.029][i]*k;vert(dx+w*C(tau*v),h+(.039*u)*k,dz+w*S(tau*v),color(heart,.72+u*.56))});
  grid(1,10,(u,v)=>vert(dx+.029*k*u*C(tau*v),h+k*.04,dz+.029*k*u*S(tau*v),color(spent?0xb3be62:0xffcf45)));
  for(let j=0;j<7;j++){
   const a=j*tau/7,xa=dx+.02*k*C(a),za=dz+.02*k*S(a);
   stick(V(xa,h+.04*k,za),V(xa,h+.043*k,za),.004*k,.003*k,color(spent?0x464a28:0xd28a28),undefined,4)
  }
  if(spent)return;
  for(let i=0;i<28;i++){
   let a=i*tau/28,w=(.043+.014*r())*k,h2=h+(.047+.02*r())*k;
   const top=V(dx+w*C(a),h2,dz+w*S(a));
   stick(V(dx+.022*k*C(a),h,dz+.022*k*S(a)),top,.0021*k,.0035*k,color(0xd58721),color(0xffdc66,1.44),3)
  }
 }
 let perch;
 function flower(x,z,scale,kind=0){
  const bud=kind===1,spent=kind===2;
  px=x;pz=z;stiff=.9;
  const dir=r()*tau,h=scale*(.238+r()*.108),dx=.081*scale*C(dir),dz=.081*scale*S(dir);
  const base=color(0x446134),top=color(0x798639);
  stick(V(0,-.017,0),V(dx,h+.01,dz),.0075*scale,.005*scale,base,top,7);
  if(!bud)seedhead(h+(spent?0:.036),scale,dx,dz,spent);
  const sBottom=color(0x648443),sTip=color(0xb38c4a);
  if(!spent)grid(4,24,(u,v)=>{
   const a=tau*v,w=(.006+.03*Math.sin(u*pi*.67))*scale;
   vert(dx+w*C(a),h-.021+u*(.04+.011*C(6*a)),dz+w*S(a),sBottom.clone().lerp(sTip,u))
  });
  if(spent)return;
  const tint=r(),pale=color(tint>.7?0xfff9dc:0xffe7db,1.25);
  const pink=color(tint>.7?0xf8889a:tint>.35?0xd53568:0xe95475,1.16);
  const deep=color(0xbd2244),green=color(0x647531);
  if(bud){
   grid(14,28,(u,v)=>{
    const a=tau*v+u*.22,w=.039*scale*Math.pow(S(pi*u),.78)*(1.17-.48*u)*(1+.055*C(a*7));
    const col=color(0x66944a).lerp(color(0xffd2ce),smooth((u+.04*C(a*7))/.74)).lerp(pink,u*u*u).multiplyScalar(.85+.17*S(a*7+u));
    vert(dx+w*C(a),h+.173*scale*u,dz+w*S(a),col)
   });
   if(x===-2.2)perch={x,z,dx,dz,h:h+.173*scale};
   return
  }
  for(let row=0;row<(bud?2:3);row++){
   const count=bud?6:[9,8,7][row],twist=r()*.41;
   for(let i=0;i<count;i++){
    const a=i*tau/count+row*.52+twist+.123*r(),ca=C(a),sa=S(a);
    const bent=.93+.12*C(x*63+z*5.2);
    const bend=1+r()*.18,dist=[.142,.11,.067][row]*bend;
    const tall=[.053,.100,.138][row]*(.86+.29*r())*bent;
    const opacity=.82+.19*r(),tag=bud&&row===0;
    grid(11,8,(u,v)=>{
     let co=v*2-1;
     const o=Math.pow(Math.max(0,S(pi*u)),.72);
     const width=(.062-.009*row)*o*co*(1.04-.24*u);
     const rad=.004+dist*(u+.12*S(1.39*pi*u)+.108*u*u)-.011*co*co*o;
     const y=tall*u-.016*S(pi*u)+.018*co*co*o+.007*C(5*a)*u+.006*u*u*co+.012*o*u;
     let clr=pale.clone().lerp(pink,Math.min(1,.055+.87*u**3+.1*co**2)).multiplyScalar(opacity*(.965+.053*C(v*37+u*.8)+.032*S(v*97+u)));
     if(tag)clr.lerp(green,.86-.77*u);
     if(u<.25)clr.lerp(row===0?deep:color(0xfbb65d),(.25-u)*1.34);
     vert(dx+scale*(ca*rad-sa*width),h+scale*(y+.006*row+.01),dz+scale*(sa*rad+ca*width),clr)
    })
   }
  }
 }
 
 function pad(x,z,rad){
  px=x;pz=z;stiff=.74+r()*.5;
  const turn=r()*tau,raised=r()>.69,h=.034+r()*.036+(raised?.09*r():0),lean=r()*.14;
  const pigment=color([0x437452,0x477953,0x558544,0x679445,0x507b40][Math.floor(r()*5)],.88+r()*.22);
  const veins=pigment.clone().lerp(color(0xc8d87b),.36),lime=color(0xc6c75a);
  const position=(u,a)=>{
   let edge=rad*(.982+.027*C(7*a)+.026*S(12*a+1.8)+.058*S(3*a+.8));
   let y=h+rad*(u*(.088+lean*C(a-turn))+.08*u*u*u+.055*S(a*5+turn)*u+.041*C(a*8)*u*u);
   return V(edge*u*C(a),y,edge*u*S(a))
  };
  if(raised)stick(V(.032,-.012,.021),V(0,h+.008,0),.006,.004,color(0x506b37));
  const arc=6.08+r()*.16;
  grid(5,40,(u,v)=>{
   const a=turn+v*arc,p=position(u,a);
   const hue=pigment.clone().multiplyScalar((.79+.32*u)*(.97+.06*S(a*5+turn))).lerp(lime,Math.max(0,.55-2.16*u)+.081*u**6);
   vert(...p.toArray(),hue)
  });
  for(let i=0;i<=10;i++){
   const a=turn+i*arc/10;
   grid(4,1,(u,v)=>{
    let q=position(u*.88,a+(.027-.017*u)*v*(i===10?-1:1));q.y+=.00086;
    vert(...q.toArray(),veins.clone().lerp(pigment,.73*u))
   })
  }
  if(r()>.58){
   const a=position(.26+r()*.35,r()*tau),size=.006+r()*.011;
   grid(4,6,(u,v)=>{let q=pi*u,b=tau*v;vert(a.x+size*C(b)*S(q),a.y+.005+size*.86*C(q),a.z+size*S(b)*S(q),color(0xc2e4be,.86+.67*C(q)))})
  }
 }
 // Keep the individual silhouettes readable at both eye level and water level.
 const blossoms=[[-2.67,-5.32,1.24],[-3.43,-5.8,1.04],[-2.2,-5.55,.98,1],[-2.99,-5.01,.91,2],[-4.29,-6.58,1.29],[-4.72,-5.29,1,1],[-5.24,-5.63,1.07],[-6.08,-6.41,1.19],[-6.6,-6.94,.89,2],[-7.31,-7.62,1.11],[-7.25,-8.13,1,1],[2.96,-5.83,1.34],[3.54,-5.05,1.06,1],[4.06,-5.39,1.26],[5.92,-6.02,1.08],[6.66,-5.69,.96,2],[7.28,-6.7,1.03,1],[7.52,-7.12,1.2],[.93,-9.81,1.23],[1.62,-9.63,.97,1],[2.36,-10.01,1.25],[-6.42,-15.16,1.2],[-5.52,-15.3,.94,1],[-1.5,-14.97,1.22],[-2.67,-14.76,.9,1]];
 const slots=[];
 for(const [x,z,rx,rz,n] of [[-5.02,-5.8,2.38,1.25,48],[-7.6,-7.76,.8,1.24,15],[4.61,-5.9,2.1,1.28,38],[1.68,-9.94,1.52,.63,19],[-6.56,-15.09,1.55,.67,18],[7.78,-6.46,.68,1.22,15],[-2.1,-14.95,1.27,.75,14],[-2.48,-5.62,1.16,.8,13]]){
  for(let i=0;i<n;i++)for(let attempt=0;attempt<10;attempt++){
   const a=r()*tau,d=Math.sqrt(r()),u=x+rx*d*C(a),v=z+rz*d*S(a),w=.122+.211*r();
   if(blossoms.some(([ox,oz])=>Math.hypot(u-ox,v-oz)<w+.076))continue;
   if(slots.some(([ox,oz,ow])=>Math.hypot(u-ox,v-oz)<(w+ow)*.77))continue;
   slots.push([u,v,w]);pad(u,v,w);break
  }
 }
 for(const data of blossoms)flower(...data);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.setAttribute('anchor',new T.Float32BufferAttribute(anchors,3));
 geo.setIndex(faces);geo.computeVertexNormals();
 const petals=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x2e281c,shininess:25});
 petals.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * (.054+.21*smoothstep(.23,.75,diffuseColor.r));\n#include <opaque_fragment>');
  sh.uniforms.breezeClock=phase;sh.uniforms.waveOrigins={value:pond.shocks};
  sh.vertexShader='attribute vec3 anchor;uniform float breezeClock;uniform vec3 waveOrigins[4];\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float t=breezeClock;
   vec2 stem=anchor.xy;
   float gust=.5+.5*sin(.83*t+dot(stem,vec2(.18,.11)));
   float sway=sin(t*1.35+stem.x*1.6+stem.y*2.3);
   float height=max(0.,position.y);
   float tilt=dot(position.xz-stem,vec2(.08*sway,.093*cos(t*1.86+stem.x*5.1)));
   float surge=0.;
   for(int j=0;j<4;j++){
    float age=t-waveOrigins[j].z;
    if(age>.0&&age<3.36){
      float side=distance(stem,waveOrigins[j].xy)-.79*age;
      surge+=sin(side*24.)*exp(-side*side*6.)*.032*(1.-smoothstep(.2,3.36,age));
    }
   }
   float power=smoothstep(-.01,.058,height);
   transformed.y+=power*(.009*sin(t*2.1+position.z*3.7+stem.x)+.009*sway+tilt+surge);
   transformed.x+=anchor.z*(power*.022*sway+height*height*(.19+.155*sway)*gust);
   transformed.z+=anchor.z*(power*.012*sin(t*1.6+stem.x*3.2)+height*.045*sin(t*1.33+position.z));
  `)
 };
 const beds=new T.Mesh(geo,petals);beds.name='荷塘 · 披露';beds.receiveShadow=true;lotus.add(beds);
 // One trajectory for release, contact and drift. Ripple time comes from the same hit event.
 const leaf=new T.BufferGeometry(),vp=[],cols=[],indices=[];
 const poly=[[0,.15],[-.27,.2],[-.25,.02],[-.86,.21],[-.73,-.05],[-1.,-.17],[-.5,-.31],[-.67,-.8],[-.3,-.57],[-.16,-.67],[0,-1.25],[.14,-.76],[.28,-.52],[.68,-.85],[.49,-.33],[.98,-.17],[.7,-.05],[.82,.27],[.27,.05],[.29,.2]];
 vp.push(0,.12,0);cols.push(1,.96,.54);
 for(let i=0;i<poly.length;i++){
  const [a,b]=poly[i];vp.push(a,.06*S(i*4),b);cols.push(.52+.31*r(),.40+.48*r(),.61);indices.push(0,1+i,1+(i+1)%poly.length)
 }
 vp.push(-.026,.055,0,.026,.055,0,.11,.0,.91);cols.push(.7,.58,.35,.7,.58,.35,.7,.58,.35);
 indices.push(21,22,23);
 // Delicate primary veins catch the sun on upturned lobes.
 for(const i of [3,5,7,10,13,15,17]){
  const [x,z]=poly[i],base=vp.length/3;
  vp.push(-.017*z,.144,.017*x,.017*z,.144,-.017*x,x,.008+.06*S(i*4),z);
  cols.push(1.35,1.62,1,1.28,1.44,1,.87,1.12,1);indices.push(base,base+1,base+2)
 }
 leaf.setAttribute('position',new T.Float32BufferAttribute(vp,3));leaf.setAttribute('color',new T.Float32BufferAttribute(cols,3));leaf.setIndex(indices);leaf.computeVertexNormals();
 const count=24,drift=105;
 const fleet=new T.InstancedMesh(leaf,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),count+drift);fleet.name='枫落 · 漂叶';fleet.frustumCulled=false;lotus.add(fleet);
 const seedLeaves=[];
 for(let i=0;i<count+drift;i++){
  const isAir=i<count;
  const x=isAir?-5.6+4.7*r():-8.25+16.03*r(),z=isAir?-5.25-3.73*r():-4.43-r()**1.32*5.95;
  seedLeaves.push({x,z,life:20.8+4.3*r(),height:3.47+1.62*r(),shift:i*.876+1.33*r(),size:isAir?.047+.031*r():.025+.039*r(),seed:r()*50});
  fleet.setColorAt(i,color([0xffad40,0xe9521b,0xb8320e,0xd54013,0xd99120,0xf97b20][i%6],.78+.21*r()))
 }
 // The nearest leaf drifts into open water past a blossom every twenty-four seconds.
 seedLeaves[0]={x:-1.87,z:-5.045,height:3.58,life:24,shift:13.93,size:.069,seed:26};
 const unit=new T.Object3D();const visit=makeVisitor(T,lotus,perch);
 function animate(t){visit(t,pond.shocks);
  let hits=0;
  for(let i=0;i<seedLeaves.length;i++){
   const {x,z,height,life,shift,size,seed}=seedLeaves[i];
   const air=i<count,age=air?(t+shift)%life-6.25:1;
   const gust=.5+.5*S(t*.83+x*.18+z*.11),sway=S(t*1.36-x*2.1+seed);
   let X=x,Y=.012+.004*C(x*2+t*2),Z=z,pitch=.06*sway,yaw=seed,roll=.064*C(t+seed),scale=size;
   if(air){
    if(age<0){
     const a=-age/6.25;
     X+=a*(-2.0+.77*sway+gust*.41);Z+=a*(1.66+.71*C(t*1.33+seed));
     Y+=height*a+.18*S(t*2.9+seed)*a;
     scale*=smooth((1-a)*6);
     const bend=smooth(-age/.55);
     pitch+=bend*1.24*C(t*2.6+seed);yaw+=age*1.61;roll+=bend*(.15+1.21*sway)
    }else{
     X+=.096*age+.028*(sway-S((t-age)*1.36-x*2.1+seed));
     Z+=.172*(C(age*.41+seed)-C(seed))+.074*S(age*1.16);
     scale*=smooth((life-6.25-age)/2.3);yaw+=age*.22+.12*S(age*1.7);
     if(age<3.36&&hits<8)pond.impacts[hits++].set(x,z,t-age)
    }
   }else{
    X+=.164*sway+.026*S(t*1.8+seed);Z+=.127*C(t*.49+seed);yaw+=.51*S(t*.32+seed)
   }
   for(const wave of pond.shocks){
    const k=t-wave.z;
    if(k>0&&k<3.36&&age>=0){
     const dx=X-wave.x,dz=Z-wave.y,L=Math.hypot(dx,dz),dist=L-k*.79;
     const push=.089*Math.exp(-dist*dist*8)*(1-smooth(k/3.36))/Math.max(.02,L);
     X+=dx*push;Z+=dz*push;roll+=push*.72
    }
   }
   unit.position.set(X,Y,Z);unit.rotation.set(pitch,yaw,roll);unit.scale.setScalar(scale);unit.updateMatrix();fleet.setMatrixAt(i,unit.matrix)
  }
  while(hits<8)pond.impacts[hits++].z=-1e4;
  fleet.instanceMatrix.needsUpdate=true
 }
 return animate
}

// A red darter finds the bud at the water's edge. Four independent wings,
// translucent membranes, veins and a dark pterostigma near each tip.
function makeVisitor(T,group,perch){
 const rig=new T.Group();rig.name='红蜻蜓';group.add(rig);
 const C=Math.cos,S=Math.sin,tau=Math.PI*2,smooth=q=>(q=Math.max(0,Math.min(1,q)),q*q*(3-2*q));
 const paint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:46,specular:0x4d412e});
 const v=[],c=[];
 function tri(a,b,d,t){v.push(...a,...b,...d);let k=new T.Color(t).toArray();c.push(...k,...k,...k)}
 function segment(a,b,r,s,color){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),N=B.clone().sub(A).normalize();
  const side=N.clone().cross(new T.Vector3(0,1,0)).normalize(),top=N.clone().cross(side);
  function edge(i,F,w){return F.clone().addScaledVector(side,w*S(i*tau/8)).addScaledVector(top,w*C(i*tau/8)).toArray()}
  for(let i=0;i<8;i++){
   const x=edge(i,A,r),y=edge(i+1,A,r),z=edge(i,B,s),w=edge(i+1,B,s);
   tri(x,y,z,color);tri(z,y,w,color)
  }
 }
 for(let i=0;i<9;i++){
  const x=.008+i*.0083,y=.005+i*.0015;
  segment([x,y,0],[x+.0074,y+.0014,0],.0039-.00016*i,.0037-.00016*i,0xe4481c);
  segment([x+.0074,y+.0014,0],[x+.0084,y+.0015,0],.00345-.00016*i,.0034-.00016*i,0x5e220c)
 }
 segment([-.013,.008,0],[.003,.006,0],.0072,.0082,0xb62a0f);
 segment([.003,.006,0],[.009,.005,0],.0081,.0039,0xf36013);
 for(let side of [-1,1]){
  const z=.0048*side;
  segment([-.024,.009,z],[-.019,.01,z],.001,.0061,0x2b2619);
  segment([-.019,.01,z],[-.012,.009,z],.0061,.0041,0x823315);
  for(let i=0;i<3;i++){
   const x=(i-1)*.005;
   segment([x-.005,.005,0],[2*x-.007,.0002,z*2.3],.0012,.0007,0x512615);
   segment([2*x-.007,.0002,z*2.3],[x-.006,-.007,z*.44],.0008,.00043,0x512615)
  }
 }
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.setAttribute('color',new T.Float32BufferAttribute(c,3));b.computeVertexNormals();rig.add(new T.Mesh(b,paint));
 const wings=[];
 const translucent=new T.MeshBasicMaterial({color:0xe5f9dc,side:T.DoubleSide,transparent:true,opacity:.43,depthWrite:false});
 const bone=new T.LineBasicMaterial({color:0x633a1c,transparent:true,opacity:.64,depthWrite:false});
 for(let side of [-1,1])for(let back=0;back<2;back++){
  const piece=new T.Group();rig.add(piece);wings.push(piece);
  const vp=[],lines=[],ix=[];
  function xy(u,a){
   const x=(back?.034:-.014)*u+(back?.004:-.006),s=.073*u*side;
   const w=(back?.013:.009)*Math.pow(Math.max(0,S(u*Math.PI)),.64)*(1.14-.34*u);
   return [x+a*w,.005*S(Math.PI*u),s]
  }
  for(let i=0;i<=15;i++){
   const u=i/15;
   vp.push(...xy(u,-1),...xy(u,1));
   if(i>0){
    ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1);
    lines.push(...xy(u-1/15,-1),...xy(u,-1),...xy(u-1/15,1),...xy(u,1));
    if(i%3===1)lines.push(...xy(u-1/15,-1),...xy(u,1))
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vp,3));g.setIndex(ix);
  const veins=new T.BufferGeometry();veins.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  piece.add(new T.Mesh(g,translucent),new T.LineSegments(veins,bone));
  piece.position.set(0,.012,0);
  piece.userData={side,back}
 }
 const {x,z,dx,dz,h}=perch;
 return (t,shocks)=>{
  const cycle=(t+2.8)%16;
  let air=smooth((cycle-5.1)/2.85)*(1-smooth((cycle-12.5)/3.5));
  for(const q of shocks)if(Math.hypot(x-q.x,z-q.y)<2.8)air=Math.max(air,smooth((t-q.z)*1.6)*(1-smooth((t-q.z-1.3)/1.7)));
  const gust=.5+.5*S(.83*t+.18*x+.11*z),sway=S(t*1.35+x*1.6+z*2.3);
  const X=x+dx+.9*(.022*sway+h*h*(.19+.155*sway)*gust);
  const Z=z+dz+.9*(.012*S(t*1.6+x*3.2)+h*.045*S(t*1.33+z+dz));
  const Y=h+.009*S(t*2.1+(z+dz)*3.7+x)+.009*sway+dx*.08*sway+dz*.093*C(t*1.86+x*5.1);
  rig.position.set(X+.006+air*(.53*C(.86*t)-.31),Y+.007+air*(.235+.09*S(t*2.5)+.05*S(t*4)),Z+air*(.32*S(.7*t)-.39));
  rig.rotation.set(.12*S(t*2.3),-.38+.18*S(t*1.27)+air*1.35*C(t*.86),.081*S(t*2.1));
  wings.forEach(p=>{const {side,back}=p.userData;p.rotation.x=side*(.115*S(t*4.6+back*.41)-.09+air*.83*S(t*53+back*1.1))})
 }
}
// Uneven, wet shoreline: sedges, several reed beds, fine ivory panicles.
function makeReeds(T,parent,phase){
 let seed=62141;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const c=[],v=[],w=[],C=Math.cos,S=Math.sin,edge=0x405230;
 const point=(x,y,z,str,k)=>{v.push(x,y,z);w.push(str);c.push(...k.toArray())};
 const hue=(h,k=1)=>new T.Color(h).multiplyScalar(k);
 for(let i=0;i<358;i++){
  const x=(r()-.5)*13,z=-18.04-2.56*r(),q=(.5+.5*S(x*2.4+z*.73))**2;
  const H=.076+q*(.33+r()*.31)+r()*.16;
  const col=hue(r()>.7?0x96a052:0x748940,.64+r()*.64);
  for(let j=0;j<14;j++){
   const a=r()*6.28,h=H*(.32+.81*r()),len=h*(.43+r()*.64),wd=.018+r()*.027;
   const ox=x+.14*C(a),oz=z+.14*S(a);
   function p(u,s){
    const k=len*(.55*u+.45*u*u),l=wd*(1-u)*s;
    point(ox+C(a)*k+S(a)*l,.235+h*(1.73*u-u*u),oz+S(a)*k-C(a)*l,u*u*h,col.clone().multiplyScalar(.3+u*1.12))
   }
   p(0,-1);p(0,1);p(.55,-1);p(.55,-1);p(0,1);p(.55,1);p(.55,-1);p(.55,1);p(1,0)
  }
  if(q>.52&&r()>.29){
   let a=r()*6.28,y=.24,h=H*(.87+.64*r()),o=x+.07*C(a),p=z+.07*S(a),s=h*.12;
   point(o-.006,y,p,0,col);point(o+.006,y,p,0,col);point(o+s,y+h,p,h,col);
   for(let j=0;j<15;j++){
    const f=j/15,l=.057*(1-.72*f),d=j%2===1?1:-1;
    const tone=hue(0xe3c990,.72+r()*.43);
    point(o+s+.025*f,y+h+.154*f,p,h,tone);point(o+s+.025*f+.015*d,y+h+.154*f,p+.009,h,tone);
    point(o+s+.025*f+l*d,y+h+.154*f+.056,p+.016*C(j),h,tone)
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setAttribute('wave',new T.Float32BufferAttribute(w,1));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{s.uniforms.tReed=phase;s.vertexShader='uniform float tReed;attribute float wave;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  transformed.x+=wave*(.085+.087*sin(.83*tReed+position.x*.18+position.z*.11)+.048*sin(tReed*2.05+position.z*3.));
 `)};
 const herb=new T.Mesh(geo,mat);herb.name='芦岸';parent.add(herb)
}

// Late sun on the opposite quay. All dimensions are metres.
function makeVillage(T,group){
 const PI=Math.PI,S=Math.sin,C=Math.cos,p=[],colors=[],uv=[],fi=[];
 let seed=20387393;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const palate=new Map(),hue=(h,t=1)=>{
   if(!palate.has(h))palate.set(h,new T.Color(h).toArray());
   return palate.get(h).map(v=>v*t)
 };
 const wood=0x653b27,post=0x512e20,tile=0x313d3b,white=0xfff9e8,shade=0x313027,granite=0x817e68;
 let ox=0,oz=0,theta=0;
 function origin(x=0,z=0,a=0){ox=x;oz=z;theta=a}
 function v(point,col,t=1){
   if(!point.every(Number.isFinite))throw Error('bad point: '+point);
   const [x,y,z]=point,pos=[ox+x*C(theta)-z*S(theta),y,oz+x*S(theta)+z*C(theta)];
   p.push(...pos);uv.push((x+z)*.52, (y-z*.32)*.56);
   for(const c of (typeof col==='number'?hue(col):col))colors.push(c*t)
 }
 function q(a,b,c,d,col,top=1,bot=1){
  const k=p.length/3;v(a,col,bot);v(b,col,bot);v(c,col,top);fi.push(k,k+1,k+2);
  if(d){v(d,col,top);fi.push(k,k+2,k+3)}
 }
 function box(x,y,z,w,h,d,col,bottom=1,top=1){
  const A=x-w/2,B=x+w/2,F=z+d/2,R=z-d/2,M=y-h/2,H=y+h/2;
  const corners=[[A,M,F],[B,M,F],[B,M,R],[A,M,R]],heads=corners.map(([x,y,z])=>[x,H,z]);
  for(let i=0;i<4;i++)q(corners[i],corners[(i+1)%4],heads[(i+1)%4],heads[i],col,top,bottom);
  q(...heads,col,top,top);q(...corners.reverse(),col,bottom*.71,bottom*.71)
 }
 function beam(a,b,w,col,height=w){
   const diff=(v,u)=>v.map((x,i)=>x-u[i]),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
   const norm=(v,w)=>v.map(x=>x*w*.5/(Math.hypot(...v)||1));
   const d=diff(b,a),l=norm(cross(d,Math.abs(d[0])+Math.abs(d[2])<.001?[1,0,0]:[0,1,0]),w),u=norm(cross(l,d),height);
   const ring=x=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,t])=>x.map((k,i)=>k+l[i]*s+u[i]*t));
   const r=ring(a),s=ring(b);for(let i=0;i<4;i++)q(r[i],r[(i+1)%4],s[(i+1)%4],s[i],col);
   q(...r,col);q(...s,col)
 }
 function lathe(x,y,z,col,steps,n=8){
  const ring=(r,h)=>Array.from({length:n},(_,i)=>[x+r*C(i*2*PI/n),y+h,z+r*S(i*2*PI/n)]);
  let last;for(const [r,h] of steps){let a=ring(r,h);
   if(last)for(let i=0;i<n;i++)q(last[i],last[(i+1)%n],a[(i+1)%n],a[i],col,1,.83);last=a}
 }
 function lamp(x,y,z){
  lathe(x,y,z,0xed5422,[[.06,-.44],[.136,-.37],[.151,-.21],[.126,-.08],[.06,-.02]],10);
  for(let j=0;j<2;j++)box(x,y-j*.45,z,.13,.06,.13,0xab782e);
  box(x,y-.574,z,.036,.2,.036,0xaf3211);
  box(x,y+.107,z,.022,.25,.022,0x4b372a);
  for(let j=0;j<3;j++)lathe(x,y-.18-.06*j,z,0xc24813,[[.151,0],[.153,.015]],10)
 }
 // Clay pantiles, concave roof planes, exposed rafter tails, stone-capped ridges.
 function roof(x,y,z,w,d,rise,flare,detail=1){
   const apex=y+rise;
   for(const sign of [-1,1]){
    function pt(u,t,bias=0){
      return [x+(u-.5)*w,y+rise*Math.max(0,1-t)**1.47+flare*Math.abs(2*u-1)**4*(.24+.76*t*t)+bias,z+sign*t*d*.5]
    }
    const N=Math.ceil(w/(detail?.17:.32)),L=detail?6:3;
    for(let i=0;i<N;i++){
     const a=i/N,b=(i+1)/N,U=hue(tile,.85+.49*rng());
     for(let j=0;j<L;j++){
      const t=j/L,s=(j+1)/L;
      q(pt(a,t),pt(b,t),pt(b,s),pt(a,s),U);
      if(detail){
       const g=.026/w;
       q(pt(a-g,t),pt(a,t,.036),pt(a,s,.036),pt(a-g,s),0x57605b);
       q(pt(a,t,.036),pt(a+g,t),pt(a+g,s),pt(a,s,.036),0x404843)
      }
     }
     q(pt(a,1,-.11),pt(b,1,-.11),pt(b,1),pt(a,1),0x313633);
     if(i%2===0&&detail)beam(pt(a,.72,-.13),pt(a,1,-.13),.069,wood);
     q(pt(a,1,-.112),pt(b,1,-.112),pt(b,.4,-.24),pt(a,.4,-.24),hue(0x3b3024,.94+rng()*.23));
     if(i%2===0)q(pt(a,1.018,-.06),pt(b,1.018,-.06),pt(b,1,.013),pt(a,1,.013),0x474f49)
    }
    for(const u of [0,1])for(let j=0;j<L;j++)beam(pt(u,j/L),pt(u,(j+1)/L),.115,0x364440);
    for(let i=0;i<6;i++)beam(pt(i/6,0,.045),pt((i+1)/6,0,.045),.17,0x4d5147,.16);
   }
   for(const s of [-1,1])beam([x+s*.48*w,apex+.07+flare*.20,z],[x+s*(.5*w+.09),apex+.175+flare*.32,z],.133,tile)
 }
 function grille(x,y,z,w,h,dense=false){
   box(x,y,z,w,.99*h,.079,rng()>.84?0x746244:shade);
   const n=dense?7:4;
   for(let j=0;j<=n;j++)box(x+w*(j/n-.5),y,z+.049,j===0||j===n?.066:.026,h,.052,wood);
   for(const f of [-.48,-.21,.21,.48])box(x,y+h*f,z+.055,w,.043,.07,wood);
   for(let i=0;i<n;i++){
    const k=x+w*((i+.5)/n-.5);
    for(let j=0;j<2;j++){
      const f=j===0?.2:-.2;
      box(k,y+f*h,z+.088,.047,.042,.029,0xad8044)
    }
   }
   if(dense)for(const s of [-1,1])for(const j of [-.28,0,.28])beam([x+w*j-.091,y+s*h*.2,z+.066],[x+w*j+.091,y+s*h*.46,z+.066],.032,0x996644);
   box(x,y-h*.5,z+.038,w+.1,.055,.175,0x4d4034)
 }
 function horseWall(x,z,w,base,h,d,rise,round){
   const face=x<0?-1:1;
   for(let j=-2;j<=2;j++){
    const yy=base+h+rise+.37-Math.abs(j)*(.35*rise+.04);
    const f=z+d*j/5;
    box(x,(base+yy)/2,f,.19,yy-base,d/5,white,.61,1.13);
    box(x,yy-.038,f,.233,.11,d/5+.046,0x8c8e80);
    box(x,yy+.048,f,.305,.092,d/5+.106,0x384440);
    if(j!==0){
      box(x,yy+.11,f+Math.sign(j)*d*.097,.30,.117,.108,0x384440);
      box(x,yy-.201,f+Math.sign(j)*d*.085,.235,.216,.128,0x8e917f);
      box(x,yy-.24,f+Math.sign(j)*d*.085,.248,.061,.083,0x545d53)
    }
    for(const side of [-1,1])for(let row=0;row<4;row++){
     const part=.2*d/(row%2===0?2:3);
     for(let n=0;n<(row%2===0?2:3);n++)box(x+side*.095,base+.063+row*.128,f-.1*d+(n+.5)*part,.032,.123,part-.01,hue(0x747266,.84+rng()*.24))
    }
   }
   if(round){
    const xx=x+face*.114,cy=base+h*.805;
    for(let j=0;j<24;j++){
     const p=k=>[xx,cy+.537*S(k*PI/12),z+.537*C(k*PI/12)];
     q([xx,cy,z],p(j),p(j+1),null,0x151a17);beam(p(j),p(j+1),.076,0x4b5148);
     if(j%3===0){
      const frame=k=>[xx+face*.03,cy+.33*S(k*PI/12),z+.33*C(k*PI/12)];
      beam(frame(j),p(j),.048,0x6a4b2b);beam(frame(j),frame(j+3),.048,0x89623e)
     }
    }
    for(let f=-2;f<=2;f++){
     const l=.61*Math.sqrt(1-(f*.32)**2);box(xx+face*.014,cy,z+.105*f,.033,l,.022,wood)
    }
    box(xx+face*.014,cy,z,.045,.05,.64,wood)
    for(let i=-1;i<=1;i++)box(xx,base+1.19,z+i*.17,.035,.44,.073,shade);
    box(xx,base+.814,z,.078,.051,.553,0x908675);
    box(xx,base+.505,z,.087,.069,d,0xa39e93);
   }
 }
 function hall(x,z,angle,w,d,h,options={}){
   origin(x,z,angle);
   const {upper=false,horses=false,rich=true,rise=.93,lampCount=0,balcony=false}=options;
   const base=.26,f=d/2,a=base+h;
   box(0,.21,0,w+.18,.24,d+.18,0x736b5d);
   box(0,base+h/2,0,w,h,d,hue(white,.93+rng()*.15),.65,1.1);
   box(0,base+.16,0,w+.04,.29,d+.04,0x827e6b);
   const n=Math.max(2,Math.round(w/1.42)),bw=(w-.13)/n;
   for(const zSide of [f,-f]){
    if(zSide<0)theta+=PI;
    if(zSide>0||rich)for(let s=0;s<(upper?2:1);s++){
      const yy=base+s*h/2,H=h/(upper?2:1);
      box(0,yy+H-.15,f+.006,w,.3,.03,0x938874,1,.33);
      box(0,yy+H-.138,f+.05,w+.025,.143,.12,post);
      for(let i=0;i<n;i++){
       const xx=(i-(n-1)/2)*bw;
       const door=(i===Math.floor(n/2)&&s===0);
       if(door){
        box(xx,yy+H*.395,f+.019,bw*.72,H*.77,.059,0x432c21);
        for(const p of [-1,1])box(xx+p*.18*bw,yy+H*.34,f+.053,bw*.308,H*.55,.023,wood);
        grille(xx,yy+H*.703,f+.059,bw*.7,H*.226,false)
        for(const side of [-1,1]){
         const u=xx+side*bw*.18;
         for(const j of [yy+H*.19,yy+H*.43]){
          box(u,j,f+.066,bw*.272,H*.21,.025,0x4d3126);
          box(u,j,f+.085,bw*.226,H*.168,.018,0x744633)
         }
         box(xx+side*.083,yy+.867,f+.137,.043,.115,.04,0xd9b562)
        }
       }else if(zSide>0)grille(xx,yy+H*.554,f+.038,bw*(upper?.83:.75),H*.481,rich&&s!==0);
       else box(xx,yy+H*.552,f+.037,bw*.54,H*.44,.08,0x4e4436);
      }
      if(upper||rich)for(let i=0;i<=n;i++)box((i-n/2)*bw,yy+H/2,f+.066,.109,H,.12,post)
    }
    if(zSide<0)theta-=PI;
   }
   if(upper&&balcony){
     const B=base+h/2;
     box(0,B,f+.32,w+.3,.17,.94,post);box(0,B+.71,f+.766,w+.12,.068,.08,wood);
     for(let j=0;j<=n*5;j++)box((j/(n*5)-.5)*w,B+.376,f+.76,.043,.65,.052,wood);
     for(let j=0;j<=n;j++){
      let u=(j/n-.5)*w;
      box(u,B,f+.674,.118,h,.109,post);
      beam([u,B-.5,f+.09],[u,B-.09,f+.64],.104,post);
      beam([u,a-.38,f+.65],[u+(j<n?.21:-.21),a-.19,f+.65],.087,wood)
     }
     box(0,a-.172,f+.659,w+.28,.17,.17,post);
   }
   if(upper&&!balcony)roof(0,a-h*.5-.077,0,w+.56,d+1.37,.82,.336,0);
   for(const s of [-1,1]){
    if(horses)horseWall(s*(w/2+.04),0,w,base,h,d+.54,rise,(angle!==0||x<0));
    else{
     const x=s*w/2;
     q([x,a-.225,-d/2],[x,a-.225,d/2],[x,a+rise,0],null,hue(white,.82));
     if(w>3)for(let j=0;j<(upper?2:1);j++)box(x+s*.01,base+h/(upper?2:1)*(.64+j),0,.048,.53,.62,post)
    }
   }
   roof(0,a,balcony?.235:0,w+(horses?-.05:.79),d+(balcony?1.87:horses?.46:1.17),rise,horses?.092:upper?.43:.21,rich?1:0);
   for(let i=0;i<lampCount;i++)lamp((i-(lampCount-1)/2)*bw,a-.226,f+(balcony?.82:.38));
   origin()
 }
 // Low open arcade over the landing.
 function gallery(x,z,w,n){
  origin(x,z);box(0,.22,0,w+.22,.19,1.43,granite);
  for(let i=0;i<=n;i++){
    const xx=w*(i/n-.5);
    for(const k of [-.61,.61]){
      box(xx,1.479,k,.132,2.32,.132,post);
      box(xx,.437,k,.195,.238,.19,granite);
      box(xx,2.512,k,.295,.131,.17,wood);
      for(let s of [-1,1])beam([xx,2.205,k],[xx+s*.365,2.558,k],.081,wood)
    }
    if(i<n){
      if(i%2===0)lamp(xx+w/n*.5,2.515,.682);
      if(i!==Math.floor(n/2)){
       box(xx+w/n*.5,.763,.61,w/n,.088,.111,wood);
       box(xx+w/n*.5,.434,.61,w/n,.248,.083,wood);
       for(let s of [-.3,0,.3])box(xx+w/n*(s+.5),.586,.61,.058,.31,.069,wood)
      }
    }
  }
  for(let k of [-.61,.61])box(0,2.612,k,w+.37,.207,.169,wood);
  roof(0,2.75,0,w+.72,2.16,.643,.21);origin()
 }
 // Cut stone revetments with water staining and projecting stone steps.
 function quay(l,r,z){
   const w=r-l,x=(l+r)/2;
   box(x,-.26,(z-36)*.5,w,.909,z+36,0x837b66,.39,1);
   const n=Math.ceil(w/1.135);
   for(let i=0;i<n;i++){
    const xx=l+w/n*(i+.5);
    box(xx,.14,z,w/n-.007,.145,.3,hue(0x918977,.81+rng()*.28));
    box(xx,-.154,z-.011,w/n-.012,.445,.225,hue(0x747669,.75+rng()*.37),.44,1);
    box(xx,-.302,z+.003,w/n-.015,.127+rng()*.06,.232,hue(0x4e553b,.76+rng()*.33),.64,1)
   }
 }
 function stairs(x,z){
  for(let j=0;j<5;j++)box(x,-.214-.0599*j,z+.175+j*.312,1.88,.82-.12*j,.334,hue(0x9b9483,.78+rng()*.37));
  for(let s of [-1,1]){
   box(x+s*1.105,-.256,z+.71,.245,.919,1.79,granite,.55,1);
   box(x+s*1.105,.288,z+1.44,.184,.36,.18,0x746951);
   box(x+s*1.105,.475,z+1.44,.208,.092,.208,0x887862)
  }
 }
 quay(-24,-11.3,-28.3);quay(-11.3,-6.2,-26.97);quay(-6.2,-.64,-28.55);quay(-.64,5.9,-27.18);quay(5.9,14,-29);quay(14,23,-27.65);
 stairs(-3.45,-28.55);stairs(10,-29);stairs(-16.5,-28.3);stairs(3.1,-27.18);
 hall(-20.5,-32.3,-.097,5,4.42,4.14,{upper:true,rich:false,rise:1.25,lampCount:3});
 hall(-15.15,-31.65,0,4.55,4,2.88,{horses:true});hall(-12.11,-34.14,.125,2.14,2.75,3.86,{rich:false});
 hall(-8.77,-30.31,0,4.58,3.69,5.34,{upper:true,lampCount:3,rise:1.34});
 hall(-4.8,-33.32,0,3.06,3.55,2.57,{horses:true,rise:.826});
 gallery(-4.31,-29.69,4.24,3);
 hall(-1.0,-32.69,PI/2,4.18,3.27,3.72,{horses:true,rise:.91});
 hall(2.77,-30.55,-.033,4.08,3.74,5.01,{upper:true,lampCount:2,balcony:true,rise:1.19});
 hall(6.67,-33.72,0,3.93,3.25,2.7,{horses:true,rich:false});
 gallery(10,-30.47,6.05,4);
 hall(11.393,-33.65,-.034,4.28,3.29,4.26,{upper:true,rich:false,rise:1.21,lampCount:1});
 hall(16.55,-31.82,PI/2,4.29,4.26,3.48,{horses:true});
 hall(20.6,-30.61,0,3.15,3.15,2.66,{rich:false,lampCount:1});
 // Wind-pruned trees, willow threads, potted shrubs, and the damp edge of each landing.
 const fronds=[];
 function crown(x,y,z,w,h,d,col,n=8){
   const start=p.length;
   let ring;
   for(const f of [-.95,-.46,.21,.72,.98]){
    const k=Math.sqrt(1-f*f);
    const points=Array.from({length:n},(_,i)=>{
     const a=2*PI*i/n+f*.49,r=k*(.56+rng()*.38);
     return [x+w*C(a)*r,y+.78*h*(f+(rng()-.5)*.16),z+d*S(a)*r]
    });
    if(ring)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      const color=hue(col,.60+.21*rng()+f*.35);
      q(ring[i],points[i],points[j],null,color,1,.84);
      q(ring[i],points[j],ring[j],null,color,.91,1)
    }else for(let i=0;i<n;i++)q([x,y-h,z],points[i],points[(i+1)%n],null,col);
    ring=points
   }
   for(let i=0;i<n;i++)q([x,y+h,z],ring[i],ring[(i+1)%n],null,col);
   fronds.push([start,p.length,x,y,z,w,h,d,col]);
 }
 function trunk(a,b,r,tip){
   for(let i=0;i<7;i++){
     const at=(k,p,v)=>[p[0]+C(k*PI/3.5)*v,p[1],p[2]+S(k*PI/3.5)*v];
     q(at(i,a,r),at(i+1,a,r),at(i+1,b,tip),at(i,b,tip),hue(0x503e29,.61+.057*i+.16*C(i*1.31)),1,.65)
   }
 }
 function tree(x,z,H,willow=false,copper=false){
   const base=[x,.18,z],fork=[x-.27,H*.48,z+.14];
   const p1=[x+.034,.48,z-.032],p2=[x-.153,H*.26,z-.021],p3=[x-.11,H*.33,z+.11];
   trunk(base,p1,.193,.112);trunk(p1,p2,.112,.098);trunk(p2,p3,.098,.095);trunk(p3,fork,.095,.081);
   for(let j=0;j<6;j++){
    const a=j*2.4,r=H*(.105+.16*rng());
    const end=[x+C(a)*r-.15,H*(.69+rng()*.26),z+S(a)*r];
    const mid=[end[0]-.11,end[1]-.95,end[2]+.19];
    trunk(fork,mid,.061,.048);trunk(mid,end,.048,.019);
    for(let i=0;i<6;i++){
     const u=i*2.84,g=H*rng()*.144;
     const l=end[0]+C(u)*g,t=end[2]+S(u)*g,h=end[1]+rng()*.6-.17;
     const col=copper?[0xaa4518,0x933322,0xc76621][i%3]:willow?[0x6f883c,0x859a43,0x586c2b][i%3]:[0x40582e,0x364c32,0x5d753a][i%3];
     crown(l,h,t,.29+H*.063,willow?.48:.625,.34+H*.061,col,7);
     if(willow)for(let a=0;a<9;a++){
      const xx=l+rng()-.5,zz=t+rng()-.5,b=h-(.48+rng()*2.22);
      let last=[xx,h,zz];
      for(let k=1;k<=7;k++){
       const next=[xx+.115*S(k*.43+xx),h+(b-h)*k/7,zz+.24*S(k*.34+zz)];
       const span=.028+rng()*.053;
       q(last,[next[0]-span,next[1],next[2]],next,[last[0]+span,last[1]+.05,last[2]],hue(col,.68+rng()*.63));
       q(next,[next[0]+.11,next[1]-.14,next[2]-.042],[next[0]-.05,next[1]-.08,next[2]],null,hue(col,.7+rng()*.45));
       last=next
      }
     }
    }
   }
 }
 tree(-6.048,-28.74,4.0,true);tree(-12.74,-29.4,5.26,false,true);
 tree(5.59,-28.11,5.14,true);tree(13.8,-29.64,4.64,false,true);tree(-18.24,-29.12,4.63);tree(19.43,-28.14,4.02);
 for(const [x,z] of [[-22,-28.6],[-17.94,-28.73],[-12.2,-29.3],[-6.77,-27.63],[-5.7,-28.74],[-1.41,-29.44],[.09,-27.64],[5.27,-27.8],[6.9,-29.43],[13.4,-29.55],[15.72,-28.31],[19.34,-28.1],[22.1,-28.3]]){
   for(let i=0;i<7;i++){
    const r=.15+rng()*.34;
    crown(x+rng()*1.11-.55,.19+r*.38,z-.29+.22*rng(),r,r*(.64+rng()*.47),r*.93,[0x5b6f2d,0x677845,0x62644a][i%3],6)
   }
 }
 for(const [x,z] of [[-9.67,-27.49],[1.74,-27.9],[4.42,-27.86],[8.5,-29.49],[20.84,-28.17]]){
  lathe(x,.2,z,0x74432e,[[.13,0],[.211,.036],[.231,.29],[.259,.34],[.164,.35]],12);
  for(let i=0;i<6;i++)crown(x+.185*C(i*2.37),.584+rng()*.34,z+.144*S(i*2.37),.207,.20,.199,0x486530,6)
 }
 // A single locally painted twig atlas is cut into the silhouette of each crown.
 const leafMap=document.createElement('canvas');leafMap.width=leafMap.height=256;
 const brush=leafMap.getContext('2d');brush.lineCap='round';
 function sprig(x,y,a,len,j){
  const dx=C(a)*len,dy=S(a)*len;
  brush.strokeStyle='#818181';brush.lineWidth=j*1.1+.57;
  brush.beginPath();brush.moveTo(x,y);brush.lineTo(x+dx,y+dy);brush.stroke();
  if(j>0){
    for(let k=0;k<4;k++){
     const u=.32+k*.225;
     sprig(x+u*dx,y+u*dy,a+(k%2===0?1:-1)*(.44+rng()*.97),len*(.41+.21*rng()),j-1)
    }
  }else{
   for(let k=1;k<=6;k++){
    const u=k*.155,dir=a+(k%2===0?1:-1)*(.51+rng()*.63),l=4.29+5.21*rng();
    const n=Math.round(148+105*rng());
    brush.fillStyle='rgb('+n+','+n+','+n+')';brush.beginPath();
    brush.ellipse(x+dx*u+l*.69*C(dir),y+dy*u+l*.69*S(dir),l,1.34+1.93*rng(),dir,0,PI*2);
    brush.fill()
   }
  }
 }
 for(let i=0;i<11;i++)sprig(128,128,i*2.399,46+16*rng(),2);
 const im=brush.getImageData(0,0,256,256);
 for(let i=0;i<im.data.length;i+=4)if(!im.data[i+3])im.data[i]=im.data[i+1]=im.data[i+2]=209;
 brush.putImageData(im,0,0);
 const L=[],U=[],F=[],V=[];
 for(let [start,finish,x,y,z,w,h,d,col] of fronds){
   for(let i=0;i<15;i++){
    const a=i*2.399,b=Math.asin(-.94+1.88*i/14);
    const r=.71+rng()*.20,tx=x+C(a)*C(b)*w*r,ty=y+S(b)*h*r,tz=z+S(a)*C(b)*d*r;
    const sx=w*(.57+rng()*.56),sy=h*(.62+rng()*.47);
    const c=hue(col,1.05+.55*rng()+S(b)*.39),id=L.length/3;
    for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     L.push(tx-s*sx*S(a)-t*sy*S(b)*C(a),ty+t*sy*C(b),tz+s*sx*C(a)-t*sy*S(b)*S(a));
     U.push((s+1)*.5,(t+1)*.5);
     V.push(...c.map(k=>k*(.866+t*.135)))
    }
    F.push(id,id+2,id+1,id,id+3,id+2)
   }
 }
 const leafTex=new T.CanvasTexture(leafMap);leafTex.anisotropy=4;
 const lg=new T.BufferGeometry();lg.setIndex(F);
 for(const [name,arr,m] of [['position',L,3],['color',V,3],['uv',U,2]])lg.setAttribute(name,new T.Float32BufferAttribute(arr,m));
 lg.computeVertexNormals();
 const lm=new T.Mesh(lg,new T.MeshLambertMaterial({map:leafTex,vertexColors:true,side:T.DoubleSide,alphaTest:.3}));
 lm.name='叶映廊墙';lm.receiveShadow=true;group.add(lm);
 const geo=new T.BufferGeometry();
 for(const [name,arr,m] of [['position',p,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,m));
 geo.setIndex(fi);geo.computeVertexNormals();
 const normals=geo.attributes.normal;
 for(let [start,finish,x,y,z,w,h,d] of fronds)for(let j=start;j<finish;j+=3){
    let u=(p[j]-x)/w,r=(p[j+1]-y)/h,t=(p[j+2]-z)/d;
    const n=Math.hypot(u,r,t)||1,k=j/3;
    const sign=(u*normals.getX(k)+r*normals.getY(k)+t*normals.getZ(k))<0?-1:1;
    normals.setXYZ(k,u*sign/n,r*sign/n,t*sign/n)
 }
 const ca=document.createElement('canvas');ca.width=ca.height=256;
 const ctx=ca.getContext('2d'),img=ctx.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const k=4*(y*256+x),l=228+23*(rng()-.5)+6*S(x*PI/16+.69*C(y*PI/64))+6*C(y*PI/32+x*PI/32)+3*C(x*.564+y*.049);
  img.data[k]=img.data[k+1]=img.data[k+2]=l;img.data[k+3]=255
 }
 ctx.putImageData(img,0,0);
 const map=new T.CanvasTexture(ca);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map}));
 mesh.receiveShadow=mesh.castShadow=true;mesh.name='乌瓦临流 · The book quay';group.add(mesh);
}

// One window, eight worlds. Destinations store a floor coordinate plus a
// viewing direction. The first one in each list is the end of the entry shot.
const atlas=[
 {
  places:[['池畔',0,-3.22,0,-.085],['桥上',-4.7,-12.2,2.7,-.17],['亭中',4,-12.73,-3.05,-.125],['赏荷',-2.43,-3.66,-.115,-.164,1],['水巷',.52,-17.36,-.174,-.045]],
  layers:['水乡远山','水亭石桥','枫柳湖石','池水荷叶','海棠漏窗','园路台基'],
  notes:['隔水的粉墙黛瓦、古塔与群峰，借到园墙之内。','桥洞与倒影合拢，亭顶可与柱网分离。','两株树在近岸，枝叶随风摆动。','池面以水线为轴，映出另一座园子。','漏窗收住远山近水，留下这一幅画。','四边园路与石桥连通，绕水成环。'],
  line:'循桥入亭，回望窗中江色。'
 },
 {
  places:[['山口',0,-3.22,.004,.226],['听瀑',-5,-12,.46,.134],['索桥',0,-12.2,-.089,.087],['塔前',3.05,-16.97,.562,.608],['回峰',2.8,-19.71,-2.859,-.23]],
  layers:['云岭山岚','索桥木塔','松崖叠石','飞瀑深潭','海棠漏窗','登山台阶'],
  notes:['层峦托出朱日，深谷里留出水路。','桥索垂入山谷。塔檐逐层收分。','崖松扎进山岩缝隙。','水从两峰之间跌入潭中。','先借一轮红日，再见全山。','循左坡拾级而上，过桥再登塔台。'],
  line:'沿左侧石阶登高，索桥中央可听瀑。',anchor:[5.8,9,-21,-8,4,-14,-1,2,-18,-3,1,-7]
 },
 {
  places:[['桂院',0,-3.22,-.054,.081],['池石',-.54,-6.21,-1.59,-.32],['月门',0,-11.15,-.2,.087],['金桂',-1.16,-14.57,-.5,.59],['曲岸',6.22,-20.33,-2.43,-.18]],
  layers:['山色林梢','月门花窗','金桂湖石','双池落英','海棠漏窗','曲径庭院'],
  notes:['庭墙之外尚有山色。','圆洞收住正景，花窗让两侧的树若隐若现。','桂花长在叶腋，风起时落在石径上。','一墙分开前后两池。','从漏窗再望月门，两重窗洞前后相借。','沿石径穿过圆门，折向水边。'],
  line:'穿过月洞门，桂树在后院。',anchor:[0,2.3,-10,-3,3.2,-17,4,.08,-16,-1,.4,-5]
 },
 {
  places:[['竹径',0,-3.22,.098,.049],['曲桥',0,-7.2,.175,.052],['叩门',1.6,-10.94,0,.07],['对坐',2.57,-14.39,1.153,-.32,.15],['借月',1.57,-15.25,0,.014]],
  layers:['竹外遥山','茶舍曲桥','修竹花木','溪水飞花','海棠漏窗','石岸台基'],
  notes:['圆窗外的山景借入茶室。','三开间茶舍，前门与后窗在同一条轴线上。','竹影里藏一株开花的树。','花瓣会顺风落到溪面。','穿过漏窗，沿小桥去访友。','茶舍架在水岸上，曲桥向东折入。'],
  line:'过曲桥，茶案旁可望见后窗。',anchor:[1.6,3.12,-15,-4,2,-7,-.12,0,-8,1,.32,-3]
 },
 {
  places:[['野渡',0,-3.22,-.036,.085],['花田',1.43,-9.2,-.45,.013],['山居',2.03,-11.61,.46,.153],['溪桥',-3.68,-11.74,-1.27,-.2],['望岫',-7.06,-18.1,.11,.065]],
  layers:['叠岭朝霞','茅舍溪桥','花田山木','山溪浅滩','海棠漏窗','坡地石径'],
  notes:['山色隔着一片晨雾渐次转淡。','山脚人家把柴垛放在檐下。','田垄顺着山势铺开。','一弯小溪汇入湖面。','窗框只收远山一角。','一径到屋，另一径跨溪登坡。'],
  line:'过左手小桥看远山，循右岸到茅舍。',anchor:[5.1,2.9,-17,-7,2,-9,-3.6,0,-10,0,.32,-6]
 },
 {
  places:[['泊舟',0,-3.22,.092,.255],['登阶',0,-9.45,.43,.34],['入楼',2.6,-14.43,.015,.118],['展卷',3.45,-18.42,.955,-.365],['凭栏',2.52,-20.33,.053,.094]],
  layers:['晚霞群峰','书楼飞檐','枫岸山林','湖面舟影','海棠漏窗','高台栈道'],
  notes:['西斜的天光托住楼影。','藏云楼立在水上，可分看屋顶和梁架。','枫叶映着夕照。','水中的晚霞随视线改变。','窗外仰望，登楼可看见窗外的天际。','沿两段台阶升高三米多。'],
  line:'循栈道上楼，尽头画案临水。',anchor:[2.6,7.5,-18.6,-6,2.7,-8,5,0,-8,0,1.4,-10]
 },
 {
  places:[['初月',0,-3.22,.025,.044],['林灯',-.83,-8.2,.55,-.004],['流萤',-4.78,-13.82,1.09,-.211],['树影',-1.26,-17.33,-.342,.363],['听风',1.93,-21.17,.34,.025]],
  layers:['夜山月色','林灯石座','疏林苇岸','临溪夜萤','海棠漏窗','林下小径'],
  notes:['一轮浅月悬在树枝之间。','石灯给夜游的人标出来路。','疏枝让出月色，留下树影。','夜萤只在临水低处发光。','从一扇窗里的两棵树走进夜色。','路在水边时近时远。'],
  line:'沿林灯绕水而行，树影下有流萤。',anchor:[-3.38,1.4,-11,1,3.7,-11,3,.8,-15,-1,.4,-7]
 },
 {
  places:[['月汀',0,-3.22,.012,.029],['汀步',.32,-7.43,-.26,-.095],['苇洲',-2.46,-12.32,.653,-.064],['河灯',1.49,-16.26,1.288,-.35],['渡头',3.33,-21.1,-.333,.069]],
  layers:['水天孤月','帆船石灯','汀石芦苇','河灯水影','海棠漏窗','浅滩汀步'],
  notes:['水天之间留出一线月色。','一片帆随夜风驶过。','白芦花低下去，好让出河上的月。','一盏盏小灯沿缓流漂远。','从漏窗看见汀石，入画便能踏过去。','汀步连接两座小洲和渡头。'],
  line:'踏汀步过苇洲，渡头可看月下行舟。',anchor:[3,1,-21,-3,2,-12,4,.1,-16,.5,.2,-8]
 }
];

// Workshop for the seven landscapes. Lengths are metres, north is -Z.
// Geometry is grouped by material; no draw call per peg, roof tile or plank.
function createCraft(T){
 const pi=Math.PI, tau=pi*2, S=Math.sin,C=Math.cos;
 const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 const random=rng(32813);
 function mineral(type){
  const w=512,c=document.createElement('canvas');c.width=c.height=w;
  const ctx=c.getContext('2d'),im=ctx.createImageData(w,w),v=new Float32Array(w*w);
  const fade=t=>t*t*(3.-2*t);
  for(let k=0;k<7;k++){
   const wx=1<<k,wy=type===1?Math.min(512,wx*16):wx,nx=w/wx,ny=w/wy;
   const n=Float32Array.from({length:nx*ny},()=>random()-.5);
   for(let y=0;y<w;y++){
    const u=y/wy,y0=Math.floor(u),y1=(y0+1)%ny,a=fade(u-y0);
    for(let x=0;x<w;x++){
     let g=x/wx;if(type===1)g+=2.6*S(y*.02454+S(x*.02454))*S(x*.01227+y*.036815)/wx;
     const j=Math.floor(g),b=fade(g-j),x0=(j+nx)%nx,x1=(x0+1)%nx;
     const up=n[y0*nx+x0]*(1-b)+n[y0*nx+x1]*b,down=n[y1*nx+x0]*(1-b)+n[y1*nx+x1]*b;
     v[y*w+x]+=(up*(1-a)+down*a)*[39,18,28,34,31,18,33][k]
    }
   }
  }
  for(let i=0;i<w*w;i++){
    const g=v[i],idx=i*4,shade=216+g;
    im.data[idx]=shade;im.data[idx+1]=shade+.11*g;im.data[idx+2]=shade+.32*g;im.data[idx+3]=255
  }
  ctx.putImageData(im,0,0);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6;return t
 }
 const stoneMat=mineral(0),oakMat=mineral(1);
 const mats=[stoneMat,oakMat,null,null].map((map,i)=>new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide,emissive:i===3?0xda6920:0}));
 const albedo=new Map(),rgb=(c,k=1)=>{
  if(typeof c==='number'){if(!albedo.has(c))albedo.set(c,new T.Color(c).toArray());c=albedo.get(c)}
  return [c[0]*k,c[1]*k,c[2]*k]
 };
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],unit=a=>mul(a,1/(Math.hypot(...a)||1)),
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul=(a,q)=>[a[0]*q,a[1]*q,a[2]*q],
  mix=(a,b,u)=>add(a,mul(sub(b,a),u)),Y=[0,1,0],X=[1,0,0];
 function batch(parent,seed=541){
  const pieces=[],rand=rng(seed);
  function face(a,b,c,d,color,m=0,grade=1){
   const dest=pieces[m]??={p:[],c:[],uv:[],ix:[]},i=dest.p.length/3;
   const n=cross(sub(b,a),sub(c,a)).map(Math.abs);
   if(n[0]+n[1]+n[2]<1e-9)return;
   const top=n[1]>Math.max(n[0],n[2]),side=n[0]>n[2],ca=rgb(color),cb=grade===1?ca:rgb(ca,grade);
   let j=0;
   for(const p of d?[a,b,c,d]:[a,b,c]){
    const [x,y,z]=p;
    dest.p.push(x,y,z);dest.c.push(...(j++<2?ca:cb));
    if(m===1&&top)dest.uv.push(z*.8,x*.8);
    else dest.uv.push((top||!side?x:z)*.73,(top?z:y)*.73)
   }
   dest.ix.push(i,i+1,i+2);if(d)dest.ix.push(i,i+2,i+3)
  }
  function loft(a,b,col,m=0,caps=true,grade=1){
   for(let i=0;i<a.length;i++){const j=(i+1)%a.length;face(a[i],a[j],b[j],b[i],col,m,grade)}
   if(caps){
    const c=rgb(col,grade);
    for(let i=1;i<a.length-1;i++){
     face(a[0],a[i+1],a[i],null,col,m);face(b[0],b[i],b[i+1],null,c,m)
    }
   }
  }
  function beam(a,b,w,h,col,m=1){
   const dir=unit(sub(b,a)),u=unit(cross(dir,Math.abs(dir[1])>.999?X:Y)),v=unit(cross(u,dir));
   const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>add(mul(u,i*w*.5),mul(v,j*h*.5)));
   loft(q.map(p=>add(a,p)),q.map(p=>add(b,p)),col,m)
  }
  function box(x,y,z,w,h,d,col,m=0){beam([x-.5*w,y,z],[x+.5*w,y,z],d,h,col,m)}
  function rod(a,b,r,s,col,m=1,n=8,caps=true){
   const dir=unit(sub(b,a)),u=unit(cross(dir,Math.abs(dir[1])>.999?X:Y)),v=unit(cross(u,dir));
   const q=Array.from({length:n},(_,j)=>add(mul(u,C(tau*j/n)),mul(v,S(tau*j/n))));
   loft(q.map(p=>add(a,mul(p,r))),q.map(p=>add(b,mul(p,s))),col,m,caps)
  }
  function lathe(x,y,z,rows,seg=8,m=0){
   let prev;
   for(const [h,r,c,i] of rows){
    const tr=Array.from({length:seg},(_,j)=>[x+C(tau*(j+.5)/seg)*r,y+h,z+S(tau*(j+.5)/seg)*r]);
    if(prev)loft(prev,tr,c,i??m,false);prev=tr
   }
   if(prev)for(let i=1;i<seg-1;i++)face(prev[0],prev[i],prev[i+1],null,rows.at(-1)[2],m)
  }
  function lantern(x,y,z,scale=1){
   const rock=0x8d9481,cap=0x59645d,lite=0xc1c5af;
   lathe(x,y,z,[[-.11,.34],[.06,.34,cap],[.1,.26,lite],[.17,.245,rock],[.2,.16,lite],[.53,.127,rock],[.6,.27,cap],[.66,.32,lite],[.705,.32,rock],[.741,.213,cap],[1.032,.199,0xffcf73,3],[1.055,.30,cap],[1.105,.445,rock],[1.153,.438,cap],[1.185,.35,lite],[1.253,.219,rock],[1.355,.094,cap],[1.392,.122,lite],[1.435,.073,cap],[1.494,.084,rock],[1.58,.009,lite]].map(([h,r,...rest])=>[h*scale,r*scale,...rest]),6);
   const p=(h,r,a)=>[x+r*scale*C(a),y+h*scale,z+r*scale*S(a)];
   for(let i=0;i<6;i++){
    const a=(i+.5)*pi/3;
    rod(p(.73,.212,a),p(1.05,.208,a),.029*scale,.029*scale,cap,0,6);
    for(const h of [.799,.972])beam(p(h,.217,a),p(h,.217,a+pi/3),.016*scale,.017*scale,cap,0)
   }
  }
  function rail(a,b,opt={}){
   const count=opt.n||Math.max(1,Math.round(Math.hypot(...sub(b,a))/1.48)),stone=opt.stone,h=opt.h||.82;
   const post=stone?0x9e9c86:opt.red?0x9b4325:0x613925,cap=stone?0xcecaac:0x382720,det=stone?0xb3aa95:0xb9773c;
   const m=stone?0:1;
   for(let j=0;j<=count;j++){
    const [x,y,z]=mix(a,b,j/count);
    if((j===0&&opt.noStart)||(j===count&&opt.noEnd))continue;
    box(x,y+.46*h,z,.121,h+.06,.121,post,m);
    box(x,y+.062,z,.176,.124,.176,cap,m);
    box(x,y+h-.046,z,.144,.053,.144,det,m);
    box(x,y+h+.031,z,.162,.069,.162,cap,m);
    if(stone||opt.red)lathe(x,y+h+.06,z,[[0,.07],[.067,.085,post],[.13,.048,det],[.15,.018,cap]],8,m)
   }
   for(const [yp,w,height,col] of [[.87,.129,.10,post],[.95,.112,.03,det],[.264,.082,.076,post]]){
    beam(add(a,[0,h*yp,0]),add(b,[0,h*yp,0]),w,height,col,m)
   }
   if(opt.lattice)for(let j=0;j<count;j++)for(let k=1;k<=3;k++){
    const [x,y,z]=mix(a,b,(j+k*.25)/count);
    box(x,y+.54*h,z,.042,.55*h,.042,post,m);
    box(x,y+.55*h,z,.068,.105,.068,det,m)
   }
  }
  function finish(name){
   pieces.forEach(({p,c,uv,ix},m)=>{
    const geo=new T.BufferGeometry();geo.setIndex(ix);
    for(const [key,arr,k] of [['position',p,3],['color',c,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,k));
    geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,mats[m]);mesh.name=name+[' · 石',' · 木',' · 彩',' · 灯'][m];
    mesh.castShadow=m!==3;mesh.receiveShadow=m!==3;parent.add(mesh)
   });
   pieces.length=0
  }
  return {face,box,rod,beam,loft,lathe,lantern,rail,finish,rand}
 }
 return {batch,rgb,rng,stoneMat,oakMat,add,mix,sub,mul}
}

// Terrain and collision share one sampled heightfield. Secondary surfaces are
// continuous footways fitted to the treads and stones, with a camera radius.
function buildLand(T,site,tools,style){
 const {id,fields,floor:holder}=site,{stoneMat,rgb}=tools;
 const pi=Math.PI, sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max;
 const nx=216,nz=162,stride=nx+1,N=(nx+1)*(nz+1);
 const p=new Float32Array(3*N),color=new Float32Array(3*N),uv=new Float32Array(2*N),ii=[],topo=new Float32Array(N);
 const sat=a=>min(1,max(0,a)),lerp=(a,b,t)=>a+(b-a)*t;
 const grain=(x,z)=>.26*sin(x*.8+z*.15)+.12*sin(x*2.713+cos(z*2.1)+z*1.85)+.081*sin(4.43*x-z*3.45)+.089*cos(z*7.43-4*x)+.31*sin(z*.72+x*.81)+.081*cos(z*2.14)+.085*cos(z*14.29-x*9.48);
 const base=style.soil||[0x545e33,0x8c9a53,0x485034,0x82745f];
 const [deep,green,slope,sand]=base.map(c=>rgb(c));
 // Grade a narrow shoulder into the bank where the waterline curves back
 // under a footpath. The protection follows the same spline as the stones.
 const shoulder=new Float32Array(N).fill(5);
 for(const [points,w] of routesBySite[id]||[]){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'catmullrom',.34);
  const count=Math.ceil(curve.getLength()/.11);
  for(let k=0;k<=count;k++){
    const {x,z}=curve.getPointAt(k/count),u=(x+18)*6,v=(z+27)*6;
    for(let j=max(0,Math.ceil(v-13));j<=min(nz,v+13);j++)
    for(let i=max(0,Math.ceil(u-13));i<=min(nx,u+13);i++){
     const key=i+j*stride;
     shoulder[key]=min(shoulder[key],Math.sqrt((u-i)**2+(v-j)**2)/6-w*.5)
    }
  }
 }
 site.inPath=(x,z,pad=.27)=>shoulder[Math.round((x+18)*6)+Math.round((z+27)*6)*stride]<pad;
 const ix=new Uint8Array(N*4);
 for(let j=0;j<=nz;j++){
  const z=j/6-27;
  for(let i=0;i<=nx;i++){
   const x=i/6-18,k=i+j*stride,noise=grain(x,z);
   const t=sat((shoulder[k]-.095)/.77),y=style.height(x,z,noise,1-t*t*(3-2*t));
   p[k*3]=x;p[k*3+1]=topo[k]=y;p[k*3+2]=z;
   uv[k*2]=x*.46;uv[k*2+1]=z*.46;
   ix[4*k]=Math.round(255*sat(-2.5*y));ix[4*k+1]=Math.round(255*sat(.5+y*.8));ix[4*k+3]=255;
   if(i&&j)ii.push(k-stride-1,k-1,k,k,k-stride,k-stride-1)
  }
 }
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const x=i/6-18,z=j/6-27,k=i+j*stride,y=topo[k],n=grain(x,z);
   const dx=(topo[k+(i<nx?1:0)]-topo[k-(i?1:0)])*3,dz=(topo[k+(j<nz?stride:0)]-topo[k-(j?stride:0)])*3;
   const grad=Math.hypot(dx,dz),hard=sat((grad-.41)*1.05),s=sat(.59+.42*n+.13*cos(x*.239+z*.418));
   const beach=sat((.29+.084*n-y)*4.8),ao=(.53+.47*sat((y+.01)*6.4))*(.93+.15*n);
   for(let c=0;c<3;c++)color[k*3+c]=lerp(lerp(lerp(deep[c],green[c],s),slope[c],hard),sand[c],beach)*ao;
 }
 const geo=new T.BufferGeometry();geo.setIndex(ii);
 for(const [key,data,w] of [['position',p,3],['color',color,3],['uv',uv,2]])geo.setAttribute(key,new T.BufferAttribute(data,w));
 geo.computeVertexNormals();
 const geom=new T.Mesh(geo,site.materialLand);
 geom.name='起伏岸线';geom.receiveShadow=geom.castShadow=true;holder.add(geom);
 const bank=new T.DataTexture(ix,stride,nz+1,T.RGBAFormat);bank.magFilter=bank.minFilter=T.LinearFilter;bank.needsUpdate=true;
 site.contact=bank;
 const h=(x,z)=>{
  if(x<=-18||x>=18||z<=-27||z>=0)return -.61;
  const fx=(x+18)*6,fz=(z+27)*6,u=fx|0,v=fz|0,k=u+v*stride,a=fx-u,b=fz-v;
  if(a>=b)return topo[k]*(1-a)+topo[k+1]*(a-b)+topo[k+stride+1]*b;
  return topo[k]*(1-b)+topo[k+stride]*(b-a)+topo[k+stride+1]*a
 };
 site.h=h;
 const edge=(a,b)=>{
  for(let i=1;i<a.length;i++){
   const v=p.slice(a[i-1]*3,a[i-1]*3+3),w=p.slice(a[i]*3,a[i]*3+3);
   fields.face([v[0],-1.01,v[2]],[w[0],-1.01,w[2]],w,v,0x514c34,0,1.19)
  }
 };
 const range=Array.from({length:nx+1},(_,i)=>i);edge(range);edge(range.map(i=>i+nz*stride));
 const ends=range.slice(0,nz+1).map(i=>i*stride);edge(ends);edge(ends.map(i=>i+nx));
 fields.box(0,-1.055,-13.5,36.09,.147,27.09,0x352c22);fields.box(0,-1.16,-13.5,35.99,.09,27,0xbb8b4e);
 fields.box(0,-1.259,-13.5,36.08,.134,27.09,0x433929);
 const walkways=[],stops=[],rails=[];
 // A capsule follows each run of a railing or stone seat, even where
 // there is a second walkable surface (a landing, shore or path) behind it.
 site.guard=(a,b,r=.27)=>{
  const dx=b[0]-a[0],dz=b[2]-a[2];
  rails.push({x:a[0],z:a[2],dx,dz,inv:1/(dx*dx+dz*dz+.000000001),sq:r*r,
   l:min(a[0],b[0])-r,u:max(a[0],b[0])+r,t:min(a[2],b[2])-r,b:max(a[2],b[2])+r})
 };
 site.surface=(x1,x2,z1,z2,y)=>walkways.push({x1,x2,z1,z2,y});
 site.block=(x,z,rx,rz=rx,round=true)=>stops.push({x,z,rx,rz,round});
 const free=(x,z)=>{
  for(const s of stops){
   let u=x-s.x,v=z-s.z;
   if(Math.abs(u)<s.rx&&Math.abs(v)<s.rz&&(!s.round||u*u/(s.rx*s.rx)+v*v/(s.rz*s.rz)<1))return false
  }
  for(const a of rails){
   if(x<a.l||x>a.u||z<a.t||z>a.b)continue;
   const dx=x-a.x,dz=z-a.z,t=sat((dx*a.dx+dz*a.dz)*a.inv);
   if((dx-t*a.dx)**2+(dz-t*a.dz)**2<a.sq)return false
  }
  return true
 };
 site.free=free;
 const special=(x,z)=>{
   for(let j=walkways.length-1;j>=0;j--){
    const r=walkways[j];if(x<r.x1||x>r.x2||z<r.z1||z>r.z2)continue;
    const v=typeof r.y==='function'?r.y(x,z):r.y;
    if(Number.isFinite(v))return v
   }
 };
 site.foot=(x,z)=>special(x,z)??h(x,z)+.027;
 site.special=special;
 site.waterOK=(x,z)=>(Math.abs(x)<66&&z<-.26&&z> -91&&h(x,z)<.003&&special(x,z)===undefined);
 site.valid=(x,z)=>{
   if(x<=-17.76||x>=17.76||z>=-.65||z<=-26.78||!free(x,z))return false;
   if(special(x,z)!==undefined)return true;
   if(!style.walk||!style.walk(x,z))return false;
   const y=h(x,z);if(y<.093)return false;
   return Math.max(Math.abs(h(x+.13,z)-h(x-.13,z)),Math.abs(h(x,z-.13)-h(x,z+.13)))<.195
 };
 site.sampled=topo;
}
// Each stone is a low, bevelled, irregular slab. The inset outline avoids
// razor-sharp highlights at eye level and leaves a fine joint between stones.
function paving(batch,tools,x,y,z,wx,wz,angle,col,depth=.11,shape=0){
 const {loft,rand}=batch,{rgb}=tools;
 const ca=Math.cos(angle),sa=Math.sin(angle);
 const outline=[];
 if(shape){
  for(let i=0;i<shape;i++){
   const a=(i+.09+rand()*.22)/shape*6.28318531,r=.84+.16*rand();
   outline.push([Math.cos(a)*r,Math.sin(a)*r])
  }
 }else for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const h=.032+rand()*.11,j=.053+rand()*.093;
   outline.push([a*(a===b?1:1-h),b*(a===b?1-j:1)],[a*(a===b?1-h:1),b*(a===b?1:1-j)])
 }
 function border(k,dy){return outline.map(([u,v])=>[x+k*(ca*wx*u+sa*wz*v),y+dy,z+k*(-sa*wx*u+ca*wz*v)])}
 const q=border(1,-.021);
 loft(border(.952,-depth),q,rgb(col,.56),0,false,1.24);loft(q,border(.963,0),col)
}
function footpath(site,tools,points,width,tint=0xb3aa94,split=2){
 const {fields,h}=site;
 const curve=new site.T.CatmullRomCurve3(points.map(([x,z])=>new site.T.Vector3(x,0,z)),false,'catmullrom',.34);
 const n=Math.max(1,Math.round(curve.getLength()/.498));
 for(let i=0;i<n;i++){
   const a=curve.getPointAt(i/n),b=curve.getPointAt((i+1)/n),t=Math.atan2(-(b.x-a.x),-(b.z-a.z));
   const span=Math.hypot(b.z-a.z,b.x-a.x);
   const div=split===1?[0,1]:split===2?[0,.34+.32*fields.rand(),1]:[0,.25+.14*fields.rand(),.6+.16*fields.rand(),1];
   for(let k=0;k<split;k++){
    const l=(div[k+1]-div[k])*width/2,u=((div[k+1]+div[k])*.5-.5)*width;
    const x=(a.x+b.x)/2+Math.cos(t)*u,z=(a.z+b.z)/2-Math.sin(t)*u;
    const y=h(x,z)+.038+fields.rand()*.012;
    paving(fields,tools,x,y,z,l-.009,span*.493,t+fields.rand()*.024-.012,tools.rgb(tint,.77+fields.rand()*.29),.145)
   }
 }
}

// Galleries, decks, bridges, stairways and the stones over shallow water.
function outfitSite(T,site,tools,halls){
 const {fields:base,joinery:B,h,surface,block,arch}=site;
 const {mix,rgb}=tools;
 const {box,beam,rod,rail,rand}=B;
 const pi=Math.PI,sin=Math.sin,cos=Math.cos;
 const lights=site.lights=[];
 const slots=site.buildings=[];
 const eps=.16;
 function hall(kind,x,y,z,rotation=0){
  const o=halls[kind]();arch.add(o);o.position.set(x,y,z);o.rotation.y=rotation;
  o.name=['山居','探桂','煮茗轩','藏云楼','浮图'][['hut','gate','tea','tower','pagoda'].indexOf(kind)];
  slots.push(o);site.cleanup.push(()=>o.userData.dispose?.());
  if(kind==='tea'||kind==='tower'){
   const tea=kind==='tea',rz=tea?2.8:3.;
   const barrier=(a,b,c,d)=>block(x+a,z+b,c+.208,d+.208,false);
   barrier(0,-rz,4.54,.14);
   for(const i of [-1,1]){
    barrier(i*4.5,0,.144,rz);barrier(i*3,rz,1.52,.15)
   }
   if(tea){
    barrier(2.45,0,.89,1.37);barrier(-4.02,0,.477,1.48)
   }else{
    barrier(-4.18,0,.34,1.71);barrier(4.18,0,.34,1.71);barrier(2.62,-2.16,1.1,.67)
   }
  }else if(kind==='hut'){
    block(x,z,3.35,2.34,false);
    block(x-2.04,z+2.19,.843,.387,false);block(x+2.21,z+2.14,.78,.465,false)
  }
  else if(kind==='pagoda'){block(x,z,2.6,2.6)}
  else if(kind==='gate'){
    for(const i of [-1,1])block(x+3.6*i,z,2.63,.43,false)
  }
  return o
 }
 function deck(x,z,w,d,y,opt={}){
  const {stone=false,post=true,flip=false,safe=.22,edge=true,landing=true}=opt;
  const mx=x-w/2,Mx=x+w/2,mz=z-d/2,Mz=z+d/2;
  const b=stone?base:B;
  const dark=stone?0x665e50:0x3e2920,normal=stone?0x8e887b:0x66412c;
  b.box(x,y-.144,z,w-.08,.145,d-.08,dark,stone?0:1);
  const count=Math.max(1,Math.round((flip?w:d)/(stone?.66:.241)));
  const length=(flip?w:d)/count;
  for(let j=0;j<count;j++){
    const cx=flip?mx+length*(j+.5):x,cz=flip?z:mz+length*(j+.5);
    const col=tools.rgb(stone?0xafa998:opt.red?0x995136:0x8c5933,.85+rand()*.23);
    if(stone){
     const n=Math.round(w/1.1)||1;
     for(let k=0;k<n;k++)paving(base,tools,mx+w/n*(k+.5),y,cz,w/(2*n)-.003,length*.5-.003,0,rgb(col,.92+.13*rand()),.128)
    }else{
     b.box(cx,y-.048,cz,flip?length-.007:w,.096,flip?d:length-.007,col,1);
     if(w*d<22)for(const i of [-1,1]){
      const px=cx+(flip?0:i*(w*.5-.205)),pz=cz+(flip?i*(d*.5-.205):0);
      b.box(px,y+.002,pz,.024,.007,.019,0x352a1e,2)
     }
    }
  }
  if(edge)for(let i of [-1,1]){
    b.box(x+i*(w*.5-.08),y-.217,z,.148,.254,d,normal,stone?0:1);
    b.box(x,y-.22,z+i*(d*.5-.084),w,.24,.152,normal,stone?0:1)
  }
  if(post&&stone){
    base.box(x,y*.5-.4,z,w-.166,y+.44,d-.166,0x646354);
    base.box(x,y-.26,z,w+.038,.045,d+.028,0x918e7b)
  }else if(post){
   const n=Math.max(1,Math.ceil(w/2.6)),m=Math.max(1,Math.ceil(d/2.6));
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const X=mx+.207+(w-.414)*i/n,Z=mz+.207+(d-.414)*j/m;
    const bottom=Math.min(h(X,Z)-.14,-.32);
    b.rod([X,bottom,Z],[X,y-.124,Z],.139,.112,0x4e3024,1,9,false);
    if(y>.7)b.rod([X,bottom,Z],[X,Math.min(.29,y-.22),Z],.188,.166,0x6a6959,0,8)
   }
  }
  if(landing)surface(mx+safe,Mx-safe,mz+safe,Mz-safe,y);
 }
 function link(a,b,width,kind='stone',sideRails=true,opt={}){
  // a & b are [x,walkY,z]. A connected collision ribbon interpolates between steps.
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),rx=-dz/len,rz=dx/len;
  const r=width/2,stone=kind==='stone',cable=kind==='rope',stairs=kind==='stairs'||kind==='stoneStairs';
  const rock=stone||kind==='stoneStairs',red=!!opt.red;
  const sag=opt.sag??(cable?-.46:0),end=t=>(opt.inset||0)+(1-2*(opt.inset||0))*t;
  const point=(t,u=0,v=0)=>[a[0]+t*dx+u*rx,a[1]+(b[1]-a[1])*t+Math.sin(t*pi)*sag+v,a[2]+t*dz+u*rz];
  const chunks=opt.n||Math.max(1,Math.round(len/(stairs?.364:rock?.585:.264)));
  const wood=red?0xa4542c:0x815132,shadow=red?0x562316:0x492e23;
  const mat=rock?0:1,baseCol=rock?0xb1ad95:wood;
  for(let j=0;j<chunks;j++){
   const p=(j+.5)/chunks,tread=stairs?(b[1]-a[1])/chunks:0;
   const depth=stairs?Math.abs(tread)+.082:.10;
   const c=tools.rgb(baseCol,.83+.26*rand());
   const half=r-(cable?.06*rand():0);
   const left=point(p,-half,-depth/2),right=point(p,half,-depth/2);
   beam(left,right,len/chunks-.008,depth,c,mat);
   if(!rock)for(const s of [-1,1]){const [x,y,z]=point(p,s*(r-.165),.002);box(x,y,z,.027,.008,.026,0x2e221a,2)}
   if(cable&&j%2===0)beam(point(p,-r-.16,-.12),point(p,r+.16,-.12),.146,.113,shadow)
   if(stairs)beam(point(p-1/(2*chunks),-r,-.033),point(p-1/(2*chunks),r,-.033),.048,.062,rock?0xc5c1b2:0xb47242,mat);
  }
  for(const s of [-1,1]){
   if(cable||sideRails===true||sideRails?.includes?.(s)){
    const lateral=s*(cable?r:r-.068);
    site.guard(point(end(0),lateral),point(end(1),lateral))
   }
   const beams=sag?chunks:1;
   for(let j=0;j<beams;j++)beam(point(j/beams,s*(r-.14),-.187),point((j+1)/beams,s*(r-.14),-.187),.14,.205,rock?0x6b6859:shadow,mat);
   if(cable){
    for(let end of [0,1]){
     rod(point(end,s*r,-1.67),point(end,s*r,1.52),.107,.09,shadow,1,9);
     for(let f=0;f<4;f++)rod(point(end,s*r,1.18+f*.068),point(end,s*r,1.21+f*.068),.104,.104,0xb7925c,1,9)
    }
    for(let j=0;j<chunks;j++){
     const guide=t=>point(t,s*r,1.32-.511*sin(pi*t));
     for(const [k,t] of [[0,.041],[1,.031],[2,.022]]){
      const fn=u=>k===0?guide(u):point(u,s*r,k===1?.12:.43);
      rod(fn(j/chunks),fn((j+1)/chunks),t,t,0xa7834a,1,7,false)
     }
     if(j%2===1){
      rod(point(j/chunks,s*r,-.115),guide(j/chunks),.018,.018,0x886433,1,6,false);
      rod(guide(j/chunks),guide(j/chunks+.0027),.055,.055,0x573819,1,6)
     }
    }
   }else if(sideRails===true||sideRails?.includes?.(s)){
    if(!sag)rail(point(0,s*(r-.068)),point(1,s*(r-.068)),{stone:rock,red,lattice:red,h:opt.height||.82});
    else for(let i=0;i<5;i++)rail(point(end(i/5),s*(r-.068)),point(end((i+1)/5),s*(r-.068)),{n:1,noStart:i>0,stone:rock})
   }
   if(cable&&s===1){for(const t of [0,1]){const [x,y,z]=point(t);box(x,y-1.43,z,.42,2.558,width+.29,0x595948,0)}}
   if(!cable&&opt.post!==false)for(let j=1;j<len/1.92;j++){
    const p=point(j/Math.ceil(len/1.92),s*(r-.24),-.15);
    rod([p[0],Math.min(-.36,h(p[0],p[2])-.1),p[2]],p,.136,.118,rock?0x6d6554:shadow,mat,8)
   }
  }
  surface(Math.min(a[0],b[0])-r,Math.max(a[0],b[0])+r,Math.min(a[2],b[2])-r,Math.max(a[2],b[2])+r,(x,z)=>{
   const u=(x-a[0])*rx+(z-a[2])*rz;
   const v=((x-a[0])*dx+(z-a[2])*dz)/len;
   if(Math.abs(u)>r-(sideRails?.length||sideRails===true?.293:.15)||v<-.29||v>len+.29)return;
   return point(Math.max(0,Math.min(1,v/len)))[1]
  })
 }
 function steps(points,radius=.72){
   let t=0;const pts=[];
   for(let i=0;i<points.length-1;i++){
     const a=points[i],b=points[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.815);
     for(let j=i===0?0:1;j<=n;j++){
      const u=j/n,x=a[0]*(1-u)+b[0]*u,z=a[1]*(1-u)+b[1]*u;
      const angle=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));
      const y=.145+rand()*.055;
      const dx=x+.069*sin(t*3.32),dz=z+.05*cos(t*2.8);
      paving(base,tools,dx,y,dz,radius*(.93+rand()*.155),.44+rand()*.062,angle+rand()*.14,tools.rgb(0x9e9c83,.78+.38*rand()),.62,9);
      pts.push([dx,y,dz]);t++
     }
   }
   for(let i=0;i<pts.length-1;i++){
    const [x,y,z]=pts[i],[X,Y,Z]=pts[i+1],dx=X-x,dz=Z-z;
    surface(x-2,x+2,z-2,z+2,(a,b)=>{
      const t=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)));
      if((a-x-dx*t)**2+(b-z-dz*t)**2<(radius-.154)**2)return y*(1-t)+Y*t
    })
   }
 }
 function gardenLight(x,z,s=1,y=h(x,z)){
  B.lantern(x,y,z,s);block(x,z,.37*s+.18);lights.push([x,y+.91*s,z,.69*s])
 }
 function seat(x,z,w,axis=0,y=h(x,z)){
   const p=(a,b,c)=>[x+cos(axis)*a+sin(axis)*c,y+b,z-sin(axis)*a+cos(axis)*c];
   for(const i of [-1,1])beam(p(i*w*.36,-.12,0),p(i*w*.36,.396,0),.32,.27,0x7d7c6b,0);
   beam(p(-w/2,.397,0),p(w/2,.397,0),.472,.105,0xbfb9a4,0);
   site.guard(p(-w/2,.39,0),p(w/2,.39,0),.439)
 }
 Object.assign(site,{deck,link,steps,hall,gardenLight,seat,path:(p,w=1.65,tint,n)=>footpath(site,tools,p,w,tint,n)})
}

// The original garden follows its masonry edges. These seven landscapes
// use their own shore envelopes, traversable land, and elevation profiles.
function makeTerrainPlan(id){
 const {sin:S,cos:C,max,min,hypot:r,abs:A,exp}=Math;
 const k=a=>min(1,max(0,a)),smooth=u=>k(u)**2*(3-2*k(u)),mix=(a,b,u)=>a+(b-a)*u;
 const oval=(x,z,cx,cz,rx,rz)=>r((x-cx)/rx,(z-cz)/rz);
 const rock=(q,y,off)=>mix(-.59,y,smooth((1.105-q)*3.85+off*.25));
 const hill=(q,h)=>h*exp(-q*q);
 // A short walk runs under the actual window wall in all scenes.
 const premise=(x,z,n)=>mix(-.65,.29+n*.025,smooth((z+3.14+.54*C(.42*x)+.35*n)*.83));
 const shallow=(x,z,n)=>max(premise(x,z,n),rock(oval(x,z,0,-1.48,5.23,3.93),.293,n));
 const rim=(x,z,n)=>min(1,smooth((17.3-A(x))*.62+n*.11),smooth((z+26.68)*.82+n*.12));
 switch(id){
 case 1:return {
  soil:[0x354634,0x586d3f,0x505745,0x686754],
  height(x,z,n,dry=0){
   const gorge=Math.min(1,max(-1,(.148*A(x+.81+S(.23*z)*.78)-.62+.09*n)));
   let y=-.74+smooth(gorge+.14)*(2.43+.81*n+1.18*C(z*.68))+
     hill(oval(x,z,11,-18,4.1,6.2),4.53)+hill(oval(x,z,-13.2,-13,3.78,7.2),5.6);
   y=max(y,rock(oval(x,z,5.65,-20.5,5.61,6.76),2.97+.24*n,n),rock(oval(x,z,-6.72,-12.2,4.2,5),1.69+.32*n,n));
   if(z> -16&&x<8.33&&x>-8.3)y=min(y,1.62+.34*C(.82*x));
   if(z>-10.66)y=min(y,.46-A(2.77+x)*.054+(-z-7)*.23);
   return max(shallow(x,z,n),mix(-.7,y,rim(x,z,n)))
  }
 };
 case 2:return {
  soil:[0x53652e,0x8e9a48,0x575832,0x7f7551],
  walk:(x,z)=>A(x)<10.25&&z>=-22.3,
  height(x,z,n,dry=0){
   const front=oval(x,z,-4.49,-6.28,3.47,2.41);
   const back=oval(x,z,4.3,-16.42,4.6,3.44);
   let y=.293+(.018+.111*smooth((A(x)-6)*.36))*n+.16*smooth((A(x)-8)*.48);
   y+=hill(oval(x,z,-5.8,-17,3.2,2.8),.356);
   if(A(z+10.1)<.85)y=.288;
   y=mix(-.54,y,max(dry,smooth((min(front,back)-.839)*3.68+.19*n)));
   const bank=max(A(x)*.071,-z*.042);
   return mix(y,-.54,smooth((bank-.984+.017*n)*8))
  }
 };
 case 3:return {
  soil:[0x445130,0x829655,0x45543f,0x645d44],
  height(x,z,n,dry=0){
   const west=rock(oval(x,z,-13,-10.91,7.51,12.57),1.51+n*.35+.67*C(z*.415),n);
   const east=rock(oval(x,z,13,-13,6.82,14.24),.94+.39*n+.37*S(z*.48),n);
   const rear=rock(oval(x,z,-3.5,-22.51,8.41,3.52),.782+n*.27,n);
   return max(shallow(x,z,n),mix(-.67,max(west,east,rear),rim(x,z,n)))
  }
 };
 case 4:return{
  soil:[0x6e7233,0xb0ac59,0x77744a,0xa19462],
  walk:(x,z)=>A(x)<13.5&&z>-22.31,
  height(x,z,n,dry=0){
   const belt=x+3.68+1.71*S(.47*(z+11.74)),north=smooth((-z-3.4)/12);
   const dx=A(belt)-1.19-.2*n;
   let y=.293+n*.057+.074*north+smooth((A(x)-6)/7)*.175*n;
   y+=.83*smooth((-z-10)/10)*smooth((x+1)/5);
   y+=1.62*smooth((-z-13)/8)*smooth((-x-3)/4);
   y+=.44*smooth((A(x)-9)/4);
   y+=hill(oval(x,z,9,-7,4,4),.605)+hill(oval(x,z,-12,-16,3.51,3),1.07);
   const slab=smooth(min((4.9-A(x-5.1))*.7,(4.-A(z+17.34))*.8));
   y=mix(y,.999,slab);
   if(x>1.08&&z< -10.58){
    const slope=smooth(((x-1.93)*.71-(z+11.59)*.69)/3.87);
    const weight=smooth(min(x-1.08,-z-10.58));
    y=mix(y,mix(.412,.999,slope),dry*weight)
   }
   if(A(z+11.74)<1.85&&x<-1&&x>-6.3)y=mix(y,.37,smooth(min(1.85-A(z+11.74),x+6.5,-x-1)*1.4));
   y=mix(-.448,y,max(dry,smooth((dx+.25)*.92)));
   y=mix(-.625,y,smooth((z+23.69+.73*S(x)+n*.22)*.58));
   return max(premise(x,z,n),mix(-.56,y,rim(x,z,n)))
  }
 };
 case 5:return {
  soil:[0x705131,0x837945,0x735449,0x967e60],
  height(x,z,n,dry=0){
   let y=rock(oval(x,z,-12.24,-10.56,6,6.8),.66+.24*n,n);
   y=max(y,rock(oval(x,z,12.88,-5,5.58,7.8),.72+.44*n,n));
   y=max(y,rock(oval(x,z,-10.57,-22.37,3.45,3.72),1.14+.65*n,n));
   return max(shallow(x,z,n),mix(-.68,y,rim(x,z,n)))
  }
 };
 case 6:return {
  soil:[0x416248,0x7f9b70,0x506141,0x928f70],
  walk:(x,z)=>x<7&&x>-12.56&&z>-23.67,
  height(x,z,n,dry=0){
   const island=oval(x,z,1.55,-10.5,1.22,1.9);
   const east=oval(x,z,11,-9.3,4.51,8.71);
   let y=.286+.043*n+.126*S(x*.64+z*.21)+.045*C(z*1.6)+.19*smooth((A(x)-4)/4);
   y+=.33*hill(oval(x,z,-6,-15,4.87,3.48),1);
   const c=x+1.92-2.75*C(.354*(z+4.29))-n*.36;
   const e=c-2.21-.62*S(.71*z),dx=Math.max(e,A(x+10.16)-5.4);
   y=mix(y,-.61,(1-dry)*smooth((e-.13)*.905));
   const pond=oval(x,z,-7.89,-8.79,4.79,3.74);
   y=mix(-.43,y,smooth((pond-.72)*4.41+n*.2));
   y=mix(-.49,y,smooth((z+23.93-.51*C(x)+n*.19)*.78));
   return max(shallow(x,z,n),mix(-.65,max(y,rock(island,.27,n),rock(east,1.03+.42*n,n)),rim(x,z,n)))
  }
 };
 case 7:return {
  soil:[0x475445,0x717e63,0x58564d,0xa9a68c],
  walk:(x,z)=>A(x)<8.43&&z>-24.34,
  height(x,z,n,dry=0){
   let y=rock(oval(x,z,-3.27,-12.11,3.27,2.49),.235+.099*n,n);
   y=max(y,rock(oval(x,z,3.77,-20.87,3.47,2.65),.265+.113*n,n));
   y=max(y,rock(oval(x,z,12.88,-11.03,4.46,4.47),.52+.44*n,n));
   y=max(y,rock(oval(x,z,-12.87,-19.36,4.96,6.72),.51+.33*n,n));
   const shore=max(shallow(x,z,n),mix(-.68,y,rim(x,z,n)));
   const nearDock=smooth((1.98-A(x-3.31))*3)*smooth((2.26-A(z+21.97))*3);
   return mix(shore,min(.184,shore),nearDock)
  }
 };
 }
}

// Five studies for the far side of the window. Local metres, y up, +z front.
// Static joinery shares a material per surface, down to the inlaid edge and roof cap.
function makeHalls(T){
 'use strict';
 const PI=Math.PI,TAU=2*PI,C=Math.cos,S=Math.sin,hyp=Math.hypot;
 const ink=0x202d31,tile=0x384a4b,smoke=0x485659,seal=0x933d25,red=0x833520,cedar=0x8d4d2d,umber=0x48281c,
       dark=0x332319,brown=0x65402b,gold=0xdcab58,ore=0x916938,chalk=0xf3ecd9,pearl=0xc9be9f,
       pine=0x194841,mina=0x377369,stone=0x838779,slate=0x626962,blue=0x264654;
 const grain=0,rock=1,smooth=2,light=3;
 const palette=new Map(), shade=(c,f=1)=>{
  let a=c;if(typeof c==='number'){if(!palette.has(c))palette.set(c,new T.Color(c).toArray());a=palette.get(c)}
  return f===1?a:[a[0]*f,a[1]*f,a[2]*f];
 };
 const lerp=(a,b,t)=>a+(b-a)*t, mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
 const vec=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]],unit=([a,b,c],s=1)=>{const k=s/(hyp(a,b,c)||1);return [a*k,b*k,c*k]};
 const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
 const sum=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
 const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function brush(w,h,paint,isColor=true){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  paint(el.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(el);
  if(isColor)tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
 }
 function texture(wood){
  const R=rng(wood?173:103),n=Float32Array.from({length:65536},()=>R()-.5);
  function noise(x,y,w,h){
   x/=w;y/=h;const i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;
   const g=(a,b)=>n[(a&(256/w-1))+256*(b&(256/h-1))];
   return lerp(lerp(g(i,j),g(i+1,j),x),lerp(g(i,j+1),g(i+1,j+1),x),y)
  }
  return brush(256,256,(cx,W,H)=>{
   const im=cx.createImageData(W,H),d=im.data;
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const k=4*(W*j+i),a=noise(i,j,32,64),b=noise(i,j,8,8);
    let l=226+31*n[k/4];
    if(wood){
     const u=i+6*a+1.3*S(TAU*(j+8*a)/64);
     l+=noise(u,j,1,32)*34+noise(u,j,8,128)*61+noise(u,j,2,64)*28+Math.min(0,noise(u,j,1,16)+.29)*134
    }else l+=noise(i,j,32,32)*32+b*21+noise(i,j,2,2)*26+Math.min(0,noise(i,j,4,4)+.26)*104;
    d[k]=l+5*a;d[k+1]=l+4*b;d[k+2]=l+15*b;d[k+3]=255
   }
   cx.putImageData(im,0,0)
  },false)
 }
 const baseTexture=[];
 function repeatMap(kind){
  const tex=baseTexture[kind]??=texture(kind===grain);return tex.clone()
 }
 // Each constructed hall gets its own material instances so it may be disposed independently.
 function build(name,seed,draw){
  const root=new T.Group(),roof=new T.Group(),r=rng(seed);
  root.name=name;roof.name=name+' · 屋盖';root.add(roof);root.userData.roof=roof;
  const kettlePivot=new T.Group();kettlePivot.name="紫砂·提壶";
  const geo=[[],[],[],[]],mats=[],pick=(a,b)=>lerp(a,b,r());
  let layer=0,slot=grain,trans=null;
  function active(k){slot=k}
  function upper(fn){const old=layer;layer=1;fn();layer=old}
  function move(x,z,angle,fn){
   const parent=trans,ca=C(angle),sa=S(angle);
   trans=([u,v,w])=>{const p=[x+ca*u+sa*w,v,z+ca*w-sa*u];return parent?parent(p):p};
   fn();trans=parent
  }
  function quad(a,b,c,d,col,f=1){
   const g=geo[layer][slot]??={p:[],c:[],t:[],i:[]},k=g.p.length/3;
   const [R,G,B]=shade(col),u=vec(a,b),v=vec(a,c),[nx,ny,nz]=cross(u,v).map(Math.abs),flat=ny>=nx&&ny>=nz;
   const long=slot===grain&&!flat&&Math.abs(u[1])+Math.abs(v[1])<.76*(Math.abs(u[0]+u[2])+Math.abs(v[0]+v[2]));
   function vertex(p){
    const q=trans?trans(p):p;
    g.p.push(q[0],q[1],q[2]);
    const x=(flat||nz>=nx?p[0]:p[2]),y=flat?p[2]:p[1];
    if(long||flat&&slot===grain)g.t.push(y*.98,x*.47);else g.t.push(x*.92,y*(slot===grain?.63:.89));
    let ao=f;
    if(slot===rock){
     if(q[1]<.49)ao*=1-.41*Math.max(0,Math.min(1,1-q[1]*2.13+.069*S(q[0]*13.8)+.043*S(q[2]*17.8)));
     if(q[1]>2.3&&q[1]<=3.1)ao*=1-.125*(q[1]-2.29)
    }else if(slot===grain)ao*=1-.2*Math.max(0,1-Math.abs(q[1])/.42)-.17*Math.max(0,1-Math.abs(q[1]-2.93)/.68);
    g.c.push(R*ao,G*ao,B*ao)
   }
   vertex(a);vertex(b);vertex(c);g.i.push(k,k+1,k+2);
   if(d){vertex(d);g.i.push(k,k+2,k+3)}
  }
  function loft(A,B,col,caps=true){
   for(let j=0;j<A.length;j++){
    const k=(j+1)%A.length;
    quad(A[j],A[k],B[k],B[j],col)
   }
   if(caps)for(let j=1;j+1<A.length;j++){
    quad(A[0],A[j+1],A[j],null,col,.86);quad(B[0],B[j],B[j+1],null,col)
   }
  }
  function box(x,y,z,w,h,d,col){
   const l=x-w*.5,b=y-h*.5,f=z+d*.5,r=x+w*.5,t=y+h*.5,s=z-d*.5;
   const a=[l,b,f],aa=[l,t,f],u=[r,b,f],uu=[r,t,f],v=[r,b,s],vv=[r,t,s],q=[l,b,s],qq=[l,t,s];
   quad(a,u,uu,aa,col);quad(u,v,vv,uu,col);quad(v,q,qq,vv,col);quad(q,a,aa,qq,col);
   quad(aa,uu,vv,qq,col);quad(q,v,u,a,col,.77)
  }
  const frame=(a,b)=>{
   const D=unit(vec(a,b)),W=unit(cross(Math.abs(D[1])>.999?[1,0,0]:[0,1,0],D));
   return [W,cross(D,W)]
  };
  function beam(A,B,w,h,col,caps=true){
   const [W,H]=frame(A,B);
   function ring(p){return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>sum(sum(p,W,s*w*.5),H,t*h*.5))}
   loft(ring(A),ring(B),col,caps)
  }
  function rod(A,B,r1,r2,col,n=10,caps=false){
   const [W,H]=frame(A,B);
   const pts=Array.from({length:n},(_,i)=>sum(unit(W,C(TAU*i/n)),H,S(TAU*i/n)));
   loft(pts.map(p=>sum(A,p,r1)),pts.map(p=>sum(B,p,r2)),col,caps)
  }
  function lathe(x,z,rows,n=12,caps=true){
   let ring=null;
   for(let j=0;j<rows.length;j++){
    const [y,R,col]=rows[j];
    const L=Array.from({length:n},(_,i)=>[x+R*S(TAU*i/n),y,z+R*C(TAU*i/n)]);
    if(ring)loft(ring,L,col,false);
    if(caps&&(j===0||j===rows.length-1))for(let i=1;i+1<n;i++)
     quad(L[0],L[j?i:i+1],L[j?i+1:i],null,col??rows[1][2]);
    ring=L
   }
  }
  function sheet(x,y,z,w,h,map,normal=0,lit=false,title='书画'){
   const plane=new T.PlaneGeometry(w,h),mat=lit?new T.MeshLambertMaterial({map}):new T.MeshBasicMaterial({map});
   const item=new T.Mesh(plane,mat);
   item.name=title;item.position.set(x,y,z);item.rotation.y=normal;item.receiveShadow=lit;
   (layer?roof:root).add(item);return item
  }
  // Keep fine contact shade even when the whole desk is under an eave.
  const softPoints=[],softInk=[],softFaces=[];
  function shadow(x,y,z,w,d,alpha=.56){
   const n=16,b=softPoints.length/3;
   for(let [k,f] of [[.004,1],[.43,.79],[.74,.31],[1,0]]){
    for(let i=0;i<n;i++){
     softPoints.push(x+C(i*TAU/n)*k*w,y,z+S(i*TAU/n)*k*d);
     softInk.push(.022,.012,.009,alpha*f)
    }
   }
   for(let i=0;i<3;i++)for(let l=0;l<n;l++){
    const p=b+n*i+l,q=b+n*i+(l+1)%n;
    softFaces.push(p,q,p+n,q,q+n,p+n)
   }
  }
  function finish(){
   if(softInk.length){
    const geom=new T.BufferGeometry();geom.setIndex(softFaces);
    geom.setAttribute('position',new T.Float32BufferAttribute(softPoints,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(softInk,4));
    const o=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true}));
    o.name='檐下阴影';o.renderOrder=1;root.add(o)
   }
   root.userData.dispose=()=>{
    const used=new Set();
    root.traverse(node=>{
     const mat=node.material;if(!mat||used.has(mat))return;
     used.add(mat);if(mat.map)mat.map.dispose();mat.dispose()
    })
   };
   for(const [k,parts] of geo.entries())parts.forEach(({p,c,t,i},j)=>{
    const geom=new T.BufferGeometry();
    geom.setIndex(i);
    for(const [name,arr,m] of [['position',p,3],['color',c,3],['uv',t,2]])geom.setAttribute(name,new T.Float32BufferAttribute(arr,m));
    geom.computeVertexNormals();geom.computeBoundingSphere();
    const opts={vertexColors:true,side:T.DoubleSide};
    const mat=mats[j]??=(j===light?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial({...opts,map:j<2?repeatMap(j):null}));
    const item=new T.Mesh(geom,mat);item.name=name+' · '+['榫卯','砖瓦','器物','灯火'][j];
    item.receiveShadow=j!==light;item.castShadow=j!==light&&k!==2;
    if(k===2){geom.translate(-2.717,-.847,0);kettlePivot.add(item)}
    else if(k===3){item.name='原卷轴';root.add(item)}else (k?roof:root).add(item)
   })
  }

  function sign(text,y,z,w,h,tone='#173d37',letter='#f8dc8e',reverse=false){
   const map=brush(864,288,(c,W,H)=>{
    c.fillStyle=tone;c.fillRect(0,0,W,H);
    for(let i=0;i<1700;i++){c.fillStyle=r()>.53?'#ffe1ad12':'#201b2219';c.fillRect(r()*W,r()*H,1+r()*24,1+r()*2.4)}
    c.lineWidth=4;c.strokeStyle=letter;c.strokeRect(12,12,W-24,H-24);
    c.lineWidth=2;c.strokeRect(21,21,W-42,H-42);
    for(let x of [25,W-25])for(let u of [25,H-25]){
     c.save();c.translate(x,u);c.scale(x===25?1:-1,u===25?1:-1);c.lineWidth=4;
     c.beginPath();c.moveTo(0,66);c.lineTo(22,66);c.lineTo(22,37);c.lineTo(55,37);c.lineTo(55,13);c.lineTo(31,13);c.lineTo(31,21);c.stroke();
     c.beginPath();c.arc(10,11,7,0,2*PI);c.fillStyle=letter;c.fill();c.restore()
    }
    c.textAlign='center';c.font='bold 205px KaiTi, STKaiti, SimSun, serif';
    const gradient=c.createLinearGradient(0,39,0,236);gradient.addColorStop(0,'#fff7b8');gradient.addColorStop(.53,letter);gradient.addColorStop(1,'#ba8d4a');
    for(let [i,char] of [...text].reverse().entries()){
     const x=W*.5+(i-(text.length-1)*.5)*(text.length===2?282:236);
     c.fillStyle='#120e0c';c.fillText(char,x+4,220);c.fillStyle=gradient;c.fillText(char,x,215)
    }
   });
   active(grain);box(0,y,z,w+.086,h+.078,.08,umber);
   for(let s of [-1,1]){box(s*(w*.5+.02),y,z+.035,.04,h+.054,.034,ore);box(0,y+s*(h*.5+.017),z+.035,w,.034,.034,ore)}
   sheet(0,y,z+.043,w,h,map,0,false,text);
   if(reverse)sheet(0,y,z-.043,w,h,map,PI,false,text)
  }
  function handscroll(W,H,mountains,side=1){
   return brush(W,H,(ctx,w,h)=>{
    ctx.fillStyle='#f0dfbd';ctx.fillRect(0,0,w,h);
    for(let i=0;i<3900;i++){
     ctx.fillStyle=r()>.5?'#ffffff16':'#684f2610';ctx.fillRect(r()*w,r()*h,2+r()*11,.5+r()*2)
    }
    ctx.fillStyle=side>0?'#b14427bf':'#faf3d8d3';ctx.beginPath();ctx.arc(w*(side>0?.69:.418),h*(side>0?.245:.367),Math.min(w,h)*.068,0,TAU);ctx.fill();
    for(let j=0;j<5;j++){
     let pts=[];
     for(let i=0;i<196;i++){
      const u=i/195,v=.41+j*.094+.061*S(u*11*side+2*j)+.048*C(u*4+1.9*j)+.023*S(u*23)+.008*S(u*138+11*j)+r()*.013;
      pts.push([u*w,v*h])
     }
     ctx.beginPath();for(let [x,y] of pts)ctx.lineTo(x,y);
     const grad=ctx.createLinearGradient(0,h*(.314+j*.094),0,h*(.60+j*.094));
     grad.addColorStop(0,['#6b736ea8','#315456c2','#355b59b4','#354842cd','#424636ed'][j]);
     grad.addColorStop(1,'#ebdbb900');ctx.fillStyle=grad;
     ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
     for(let [x,y] of pts){
      for(let i=0;i<3;i++){
       ctx.fillStyle=r()>.5?'#51473320':'#2a3b4121';ctx.beginPath();ctx.ellipse(x+r()*7,y+r()*8-2,r()*4+2,r()*5+1,pick(-1,1),0,TAU);ctx.fill()
      }
      if(r()<.25){ctx.strokeStyle='#24353326';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-r()*28,y+r()*.08*h);ctx.stroke()}
     }
    }
    function twig(x,y,a,l,n){
     const i=x+C(a)*l,j=y+S(a)*l;
     ctx.strokeStyle='#393a2bbb';ctx.lineWidth=1.2+n*1.4;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+i)*.5+5,(y+j)*.5-3,i,j);ctx.stroke();
     if(n){
      twig(i,j,a+pick(-.15,.38),l*.74,n-1);twig((x+2*i)/3,(y+2*j)/3,a-pick(.4,1.26),l*.65,n-1)
     }else for(let k=0;k<23;k++){
      ctx.fillStyle=r()>.58?'#253c37a6':'#1f2c277a';ctx.beginPath();ctx.ellipse(i+pick(-19,19),j+pick(-8,8),pick(3,9),pick(1,4),r()*.45,0,TAU);ctx.fill()
     }
    }
    twig((side>0?.29:.707)*w,.96*h,-1.5,(side>0?.142:.193)*h,4);twig((side>0?.77:.301)*w,.91*h,-1.23,.089*h,4);
    ctx.textAlign='center';ctx.font='28px KaiTi, STKaiti, SimSun, serif';
    if(mountains)for(let [i,char] of [...(side>0?'雲山入卷':'江月照心')].entries()){ctx.fillStyle='#2f372d';ctx.fillText(char,w*.12,h*.083+32*i)}
    ctx.fillStyle='#a53725';ctx.fillRect(.12*w-9,mountains?h*.083+112:h*.15,18,19)
   })
  }
  function panel(x,y,z,w,h,n,base=umber){
   // The upper half of a lattice leaf is actually open on both faces.
   active(grain);
   const top=y+h*.5,low=y-h*.5;
   for(let s of [-1,1]){
    box(x+s*(w*.5-.032),y,z,.065,h,.084,base);
    box(x,y+s*(h*.5-.034),z,w,.068,.084,base)
   }
   const u=(w-.132)/n,v=low+.24,o=top-.235;
   for(let j=0;j<n;j++){
    const l=x-w*.5+.066+u*j,b=l+u*.5;
    if(j)box(l,y,z,.024,h-.13,.045,brown);
    for(let s of [low+.16,top-.16]){
     const a=Math.min(.088,u*.48);
     for(let t of [-1,1])for(let i of [-1,1])beam([b-a*t,s,z],[b,s+.088*i,z],.024,.018,cedar,false)
    }
    box(b,.5*(o+v),z,.018,o-v,.041,brown)
   }
   for(let i of [v,o,low+.36,top-.36])box(x,i,z,w-.13,.023,.045,brown);
   for(let s of [-1,1])for(let j of [low+.056,top-.056])box(x,j,z+s*.043,w-.11,.009,.01,ore)
  }
  function post(x,z,height,base=red){
   active(rock);
   lathe(x,z,[[.009,.201],[.073,.204,stone],[.102,.178,slate],[.127,.195,pearl],[.206,.163,0xb7ac92],[.239,.153,stone]],16);
   active(grain);
   lathe(x,z,[[.239,.141],[.283,.139,dark],[.301,.144,ore],[.32,.14,base],[height-.67,.124,base],[height-.65,.13,ore],[height-.575,.128,pine],[height-.56,.132,gold],[height,.125,base]],16)
  }
  function silk(x,y,z,type=0){
   const rich=type===0,c=rich?0xf87731:0xfdd284,d=rich?0xe74f25:0xe5a354;
   active(grain);
   rod([x,y+.24,z],[x,y,z],.012,.012,ore,6);
   lathe(x,z,[[y-.72,.058],[y-.58,.041,0xb73419],[y-.56,.032,gold],[y-.51,.018,red],[y-.502,.084,ore],[y-.475,.118,umber],[y-.459,.12,gold]],12);
   const rows=[[y-.46,.11],[y-.391,.189,d],[y-.3,.218,c],[y-.167,.219,c],[y-.068,.188,c],[y,.11,d]];
   active(light);lathe(x,z,rows,16);
   active(smooth);
   for(let j=0;j<16;j++){
    const px=(u)=>[x+S(TAU*j/16)*(u[1]+.002),u[0],z+C(TAU*j/16)*(u[1]+.002)];
    for(let n=1;n<rows.length;n++)beam(px(rows[n-1]),px(rows[n]),.009,.009,rich?red:ore,false)
   }
   lathe(x,z,[[y,.119],[y+.015,.116,gold],[y+.051,.106,umber],[y+.065,.069,ore]],12);
   for(const v of [-.4,-.06])lathe(x,z,[[y+v-.009,.196],[y+v+.009,.196,gold]],16,false);
   active(grain)
  }
  function border(x,y,z,w,h,col){
   for(let s of [-1,1]){
    box(x+s*w*.5,y,z,.024,h+.02,.024,col);box(x,y+s*h*.5,z,w,.025,.024,col)
   }
  }
  function planks(W,D){
   active(grain);
   box(0,-.042,0,W,.082,D,dark);
   const N=Math.ceil(D/.32);
   for(let j=0;j<N;j++)box(0,.003,D*((j+.5)/N-.5),W-.006,.016,D/N-.005,shade(0x946445,pick(.75,1.09)));
   for(let s of [-1,1])box(s*(W*.5-.08),.006,0,.15,.023,D,umber)
  }
  function rimbeam(w,y,z,embellish=true){
   active(grain);
   box(0,y,z,w,.208,.26,umber);
   box(0,y+.136,z,w+.12,.098,.29,cedar);
   box(0,y+.194,z,w+.18,.03,.31,ore);
   for(let s of [-1,1]){
    box(0,y,z+s*.135,w-.02,.132,.018,pine);
    for(let h of [-.067,.067])box(0,y+h,z+s*.148,w-.016,.014,.013,gold);
    if(embellish)for(let i=-4;i<=4;i++){
     const u=i*w/10;
     for(let d of [-1,1])for(let k of [-1,1])
      beam([u-d*.214,y,z+s*.152],[u,y+k*.055,z+s*.152],.012,.019,k>0?ore:mina,false)
    }
   }
  }
  function brace(x,y,z,d,col=red,k=1){
   active(grain);
   beam([x,y-.58*k,z],[x+d*.69,y,z],.13,.099,col);
   beam([x,y-.27*k,z],[x+d*.49,y,z],.09,.066,umber);
   const points=[[.092,-.69],[.194,-.64],[.205,-.537],[.331,-.512],[.369,-.396],[.482,-.382],[.544,-.253],[.696,-.243],[.722,-.171],[.853,-.149],[.919,0]];
   for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],p=[x+d*a[0],y+a[1]*k,z],q=[x+d*b[0],y+b[1]*k,z];
    beam(p,q,.085,.048,col,false);beam(sum(p,[0,0,.045]),sum(q,[0,0,.045]),.009,.012,ore,false)
   }
   for(let s of [.23,.41,.56])box(x+d*s,y-.19*k,z,.053,(.49-.44*s)*k,.071,cedar)
  }
  function brackets(x,y,z,s){
   for(let n=0;n<3;n++){
    const u=y+n*.096,v=z+s*.106*n,b=.21+.081*n;
    box(x,u,v,.14,.09,.49+n*.22,n===1?pine:cedar);
    box(x,u+.039,v+s*.12,b*2,.081,.12,n===1?red:pine);
    for(let h of [-1,1])box(x+(b-.045)*h,u+.079,v+s*.12,.108,.066,.156,n===2?ore:cedar)
   }
  }

  // One bay of the roof has ceramic pans, rounded cover ribs and a timber soffit.
  // t=0 is the drip edge, t=1 is the ridge.
  function tiles(pt,N,L,detail=1){
   const rim=detail===2?.066:detail===1?.109:.087;
   const g=.153/N,h=detail===2?.025:.044;
   active(rock);
   for(let i=0;i<N;i++){
    const u=i/N,v=(i+1)/N;
    const base=shade(ink,pick(.84,1.37));
    for(let j=0;j<L;j++){
     const a=j/L,b=(j+1)/L,k=pick(.82,1.07);
     quad(pt(u,a),pt(v,a),pt(v,b),pt(u,b),base,k);
     quad(pt(u-g,a),pt(u,a,h),pt(u,b,h),pt(u-g,b),tile,k);
     quad(pt(u,a,h),pt(u+g,a),pt(u+g,b),pt(u,b,h),smoke,k)
    }
    quad(pt(u,0,-rim),pt(v,0,-rim),pt(v,0),pt(u,0),ink);
    if(detail===1){
     const A=pt(u,-.003,-.013),B=pt(u,.021,-.013);
     rod(A,B,.057,.057,tile,8,true);
     const l=pt(u,-.005,-.013);rod(l,A,.025,.025,0x8f937b,6,true)
    }
   }
   active(grain);
   const J=Math.min(L,4);
   for(let i=0;i<N;i++){
    const u=i/N,v=(i+1)/N;
    for(let j=0;j<J;j++){
     const a=j/J,b=(j+1)/J;
     quad(pt(u,a,-rim),pt(v,a,-rim),pt(v,b,-rim),pt(u,b,-rim),shadowWood,pick(.86,1.16))
    }
    if(i%2===0&&detail!==2){
     const a=pt(u,.007,-rim-.033),b=pt(u,Math.min(.43,2/J),-rim-.041);
     beam(a,b,.097,.079,cedar);
     if(detail)beam(pt(u,.002,-rim-.033),a,.076,.061,pearl)
    }
    const a=pt(u,0,-rim-.042),b=pt(v,0,-rim-.042);
    beam(a,b,.078,.087,brown,false)
   }
  }
  const shadowWood=0x573529;
  function ridge(w,y,rise=.17){
   active(rock);
   const sample=(u,h=0)=>[w*u,y+rise*u**6+h,0];
   for(let i=-8;i<8;i++){
    beam(sample(i/8,.038),sample((i+1)/8,.038),.22,.19,ink,false);
    beam(sample(i/8,.17),sample((i+1)/8,.17),.137,.09,smoke,false)
   }
   for(let s of [-1,1]){
    const p=(u,v)=>[s*(w+u),y+rise+v,0];
    beam(p(-.34,.14),p(.19,.32),.188,.24,tile);
    beam(p(.196,.31),p(.354,.52),.14,.12,tile);
    beam(p(-.17,.16),p(.18,.41),.17,.161,ink);
    rod(p(.211,.4),p(.394,.601),.084,.005,ink,8);
    rod(p(-.15,.17),p(-.11,.365),.07,.02,tile,8)
   }
  }
  function hiproof(w,d,y,topW,topD,rise,flare,high){
   const edge=(u,t)=>y+rise*Math.max(0,t)**1.59+flare*Math.abs(u*2-1)**3.38*(1-t)**2.1;
   for(let side=0;side<4;side++){
    const xo=side%2?d:w,xi=side%2?topD:topW,zo=side%2?w:d,zi=side%2?topW:topD;
    move(0,0,side*PI*.5,()=>{
     const p=(u,t,a=0)=>[(u*2-1)*lerp(xo,xi,t),edge(u,t)+a,lerp(zo,zi,t)];
     tiles(p,Math.ceil(2*xo/.19),5,1);
     active(rock);
     for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8;
      beam(p(0,a,.025),p(0,b,.025),.18,.16,ink,false);
      beam(p(0,a,.123),p(0,b,.123),.115,.074,smoke,false)
     }
     const a=p(0,0,.04),h=p(0,.1,.04),dir=unit(vec(h,a));
     const b=sum(sum(a,dir,.36),[0,.19,0]),c=sum(sum(a,dir,.24),[0,.27,0]);
     rod(a,b,.135,.021,ink,9);rod(a,c,.073,.027,tile,8);
     for(let i=0;i<3;i++){
      const t=.09+i*.039,u=p(0,t,.139);
      rod(u,sum(u,[.04,.146-i*.025,-.021]),.051,.019,tile,6)
     }
     const chain=p(0,.058,-.127);
     active(smooth);rod(chain,sum(chain,[0,-.226,0]),.007,.007,ore,6);
     lathe(chain[0],chain[2],[[chain[1]-.32,.079],[chain[1]-.298,.079,gold],[chain[1]-.24,.052,ore],[chain[1]-.207,.021,gold]],9);
     rod(sum(chain,[0,-.316,0]),sum(chain,[0,-.477,0]),.014,.008,ore,6)
    })
   }
   if(high)ridge(topW,y+rise,.06)
  }
  function moon(x,cy,z,span,height,rad,depth,base=chalk,trim=tile,sill=0){
   // A true circular opening through both plaster faces. The garden continues behind it.
   active(rock);
   const n=64,lo=Math.asin(Math.max(-1,(sill-cy)/rad)),hi=PI-lo;
   const p=(a,R,v)=>[x+R*C(a),cy+R*S(a),z+v];
   function bound(a){
    const c=C(a),s=S(a);
    return Math.min(span*.5/Math.max(.00001,Math.abs(c)),(s>=0?height-cy:cy-sill)/Math.max(.00001,Math.abs(s)))
   }
   const breaks=[Math.atan2(height-cy,span*.5),Math.atan2(height-cy,-span*.5),Math.atan2(sill-cy,span*.5),TAU+Math.atan2(sill-cy,-span*.5)];
   const angles=[...Array.from({length:n+1},(_,i)=>lerp(lo,hi,i/n)),...breaks.filter(a=>a>lo+.0001&&a<hi-.0001)].sort((a,b)=>a-b);
   for(let j=1;j<angles.length;j++){
    const a=angles[j-1],b=angles[j];
    if(b-a<.00001)continue;
    for(let s of [-1,1]){
     const Z=depth*.5*s;
     quad(p(a,rad,Z),p(b,rad,Z),p(b,bound(b),Z),p(a,bound(a),Z),base);
     for(let [u,v,t,col] of [[0,.024,.052,ink],[.024,.121,.042,trim],[.121,.139,.051,slate],[.139,.172,.014,trim]]){
      const E=s*(depth*.5+t);
      const q=(a,d,e=E)=>p(a,Math.min(rad+d,bound(a)),e);
      quad(q(a,u),q(b,u),q(b,v),q(a,v),col,j%3?.96:1.07);
      quad(q(a,v),q(b,v),q(b,v,Z),q(a,v,Z),col,.87);
      quad(q(a,u),q(b,u),q(b,u,Z),q(a,u,Z),col,.91)
     }
    }
    quad(p(a,rad,-depth*.5),p(b,rad,-depth*.5),p(b,rad,depth*.5),p(a,rad,depth*.5),trim,j%2?1:.92)
   }
  }

  function table(x,z,w,d,H,top,bottom=umber){
   active(grain);
   box(x,H-.048,z,w+.036,.066,d+.028,bottom);
   box(x,H-.018,z,w,.036,d,top);
   for(let s of [-1,1]){
    box(x,H-.109,z+s*(d*.5-.085),w-.119,.089,.077,bottom);
    box(x,H-.089,z+s*(d*.5-.046),w-.111,.013,.012,ore);
    box(x+s*(w*.5-.08),H-.11,z,.075,.092,d-.12,bottom);
    box(x+s*(w*.5-.08),.156,z,.053,.054,d-.13,bottom);
    for(let t of [-1,1]){
     const u=x+s*(w*.5-.08),v=z+t*(d*.5-.083);
     box(u,H*.5-.015,v,.087,H-.036,.087,bottom);
     box(u,.064,v,.097,.088,.096,top);
     beam([u,H-.286,v],[u-s*.17,H-.124,v],.057,.044,top);
     beam([u,H-.229,v],[u,H-.13,v-t*.106],.052,.043,bottom)
    }
   }
  }
  function wine(x,z,y,k=1,col=0x527868){
   active(smooth);
   lathe(x,z,[[0,.082],[.016,.094,ink],[.024,.095,stone],[.044,.084,col],[.087,.117,col],[.131,.136,col],[.183,.144,col],[.221,.14,col],[.24,.134,pearl],[.249,.131,col],[.266,.118,col],[.28,.102,pearl],[.298,.071,col],[.318,.055,col],[.354,.041,col],[.427,.034,col],[.444,.048,stone],[.458,.05,pearl],[.458,.033,umber],[.429,.027,ink]].map(([a,h,c])=>[y+a*k,h*k,c]),20);
   const mark=(a,b,t)=>[x+k*b*C(a),y+t*k,z+k*b*S(a)];
   for(let i=0;i<12;i++){
    const a=i*PI/6;
    quad(mark(a,.12,.088),mark(a+.132,.142,.134),mark(a,.147,.176),mark(a-.14,.142,.134),i%2?blue:pearl,.94);
    quad(mark(a,.13,.106),mark(a+.061,.145,.134),mark(a,.147,.159),mark(a-.061,.145,.134),col)
   }
  }
  function plum(x,z,y,k=1){
   active(grain);
   for(let j=0;j<3;j++){
    const a=j*TAU/3,dx=C(a),dz=S(a);
    let p=[x,y,z];
    for(let i=1;i<=8;i++){
     const b=[x+k*(i*dx*.037+pick(-.032,.032)),y+k*i*.073*(1+j*.18),z+k*(i*dz*.044+pick(-.046,.046))];
     rod(p,b,k*(.017-i*.0016),k*(.015-i*.0016),dark,6);
     if(i>=3){
      const d=[b[0]+k*pick(-.173,.171),b[1]+k*pick(.069,.162),b[2]+k*pick(-.123,.121)];
      rod(p,d,k*.005,k*.002,umber,5);
      for(let n=0;n<3;n++){
       const u=mix(p,d,.6+n*.2);
       for(let s=0;s<5;s++){
        const A=s*TAU/5+i*.71,P=k*pick(.016,.029);
        const tint=s===2?0xeaa19a:[0xc44438,0xd75241,0xef8774][n];
        const p=(a,b)=>sum(u,[P*(C(A)*a-S(A)*b),P*(S(A)*a+C(A)*b),P*(S(A+i)*.31+a*.36)]);
        quad(p(.04,0),p(.47,.333),p(.978,.412),p(1.216,0),tint);
        quad(p(.04,0),p(1.216,0),p(.978,-.412),p(.47,-.333),tint,.87);
        if(s===1)quad(p(-.193,0),p(0,.137),p(.196,0),p(0,-.132),gold);
       }
      }
     }
     p=b
    }
   }
  }
  function teaCeremony(){
   const x=2.4,z=0,y=.814;
   shadow(x,.014,z,1.151,.832,.57);shadow(-4.024,.014,0,.54,1.451,.58);
   table(x,z,1.578,.923,y,0x895032);
   for(const s of [-1,1]){
    shadow(x,.014,z+s*1.002,.521,.412,.46);
    table(x,z+s*1.002,.647,.472,.419,brown);
    active(smooth);
    box(x,.444,z+s*1.002,.562,.053,.39,0x374f44);
    for(const u of [-1,1])box(x+.24*u,.472,z+s*1.002,.019,.004,.388,gold)
   }
   active(grain);box(x,y+.012,z,1.32,.018,.828,0x592e16);
   for(let i=-11;i<=11;i++)box(x+i*.054,y+.027,z,.05,.012,.81,i%3===0?0x98593a:0xa76740);
   for(let s of [-1,1])box(x+s*.642,y+.026,z,.044,.026,.832,red);
   const f=y+.033,porcelain=0xb6d1c4;
   const vapor={value:0},delay={value:.68};
   const steam=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{steamTime:vapor},
    vertexShader:`varying vec2 v;void main(){v=uv;vec4 a=modelViewMatrix*vec4(0.,0.,0.,1.);a.xy+=position.xy;gl_Position=projectionMatrix*a;}`,
    fragmentShader:`varying vec2 v;uniform float steamTime;
    void main(){
      float y=v.y,x=v.x-.5,t=steamTime,cloud=0.;
      for(int i=0;i<3;i++){
       float p=6.*y-1.77*t+float(i)*2.1;
       float q=x-(.029+.105*y)*sin(p)-y*.092*sin(y*12.-t*2.9);
       cloud+=exp(-q*q/(.0016+.014*y*y))*smoothstep(-.78,.85,sin(p*.71+y*7.-.56*t));
      }
      float a=smoothstep(.0,.12,y)*(1.-smoothstep(.25,.95,y))*cloud*.18;
      gl_FragColor=vec4(.95,.91,.79,a);
      #include <colorspace_fragment>
    }`});
   for(let s of [-1,1]){
    const b=z+s*.26;
    shadow(x,f+.0032,b,.146,.146,.69);shadow(x,f+.027,b,.091,.09,.61);
    active(smooth);
    lathe(x,b,[[f,.063],[f+.011,.103,porcelain],[f+.021,.12,porcelain],[f+.026,.12,ore],[f+.028,.116,porcelain],[f+.026,.101,blue],[f+.024,.084,porcelain],[f+.024,.065,porcelain]],20);
    lathe(x,b,[[f+.023,.038],[f+.036,.043,stone],[f+.049,.057,porcelain],[f+.058,.064,porcelain],[f+.068,.069,porcelain],[f+.075,.071,blue],[f+.081,.072,porcelain],[f+.091,.075,porcelain],[f+.098,.076,blue],[f+.104,.076,porcelain],[f+.105,.07,pearl],[f+.09,.068,porcelain],[f+.056,.054,porcelain],[f+.045,.039,porcelain]],22,false);
    const teaSurface=new T.Mesh(new T.CylinderGeometry(.067,.064,.004,26),new T.MeshLambertMaterial({color:0xe39a35,emissive:0x441300}));
    teaSurface.position.set(x,f+.09,b);teaSurface.name=s<0?'杯中茶·主':'杯中茶·客';root.add(teaSurface);
    const activeSteam=s<0?steam:steam.clone();if(s>0)activeSteam.uniforms.steamTime=delay;
    const wisp=new T.Mesh(new T.PlaneGeometry(.415,.369),activeSteam);wisp.name='热茶 · ' + (s<0?'主':'客');
    wisp.position.set(x,f+.274,b);wisp.renderOrder=4;root.add(wisp)
   }
   root.userData.update=t=>{vapor.value=t;delay.value=t+.73};
   const u=x+.317;kettlePivot.position.set(u,f,z);root.add(kettlePivot);layer=2;
   shadow(u,f+.0028,z,.18,.179,.69);shadow(x-.471,f+.0028,z-.203,.121,.121,.76);shadow(x-.352,f+.003,z+.222,.128,.123,.68);
   active(smooth);
   lathe(u,z,[[f,.082],[f+.023,.102,umber],[f+.061,.124,0x853f28],[f+.094,.132,0x8d422b],[f+.127,.13,0x964931],[f+.155,.118,0x984b35],[f+.176,.102,0x914b33],[f+.188,.083,brown],[f+.194,.11,red],[f+.207,.092,0xaa5434],[f+.219,.069,0x9e472a],[f+.223,.024,red],[f+.238,.021,umber],[f+.25,.026,red]],20);
   move(u,z,-1.061,()=>{
   const u=0,z=0;
   rod([u-.072,f+.073,z],[u-.167,f+.141,z],.051,.033,red,11);
   rod([u-.163,f+.138,z],[u-.195,f+.203,z],.033,.024,red,11);
   rod([u-.192,f+.195,z],[u-.197,f+.204,z],.022,.024,dark,10,true);
   const arc=a=>[u+.088+.104*C(a),f+.11+.068*S(a),z];
   for(let j=0;j<10;j++)rod(arc((j/10-.5)*3.39),arc(((j+1)/10-.5)*3.39),.014,.015,red,7);
   });
   layer=0;
   wine(x-.471,z-.203,f,.71,0x507a75);
   plum(x-.471,z-.203,f+.30,.63);
   lathe(x-.352,z+.222,[[f,.065],[f+.114,.066,0x373d37],[f+.125,.071,gold],[f+.15,.067,0x434834],[f+.151,.055,ore]],12)
  }

  function tea(){
   planks(9.21,5.82);
   for(let s of [-1,1]){
    active(grain);rimbeam(8.91,2.94,s*2.785,false);
    box(0,3.203,s*2.79,8.931,.16,.145,umber);
    box(0,2.65,s*2.79,3.36,.079,.122,umber);
    box(0,2.694,s*2.79,3.47,.023,.146,ore);
    for(const u of [-4.309,-1.69,1.69,4.309]){
     post(u,s*2.786,3.072,0x733720);brackets(u,3.105,s*2.75,s);
     if(Math.abs(u)<2)brace(u,2.653,s*2.786,-Math.sign(u),brown,.507);
     if(s===1)brace(u,2.658,s*2.78,(Math.abs(u)<2?1:-1)*Math.sign(u),cedar)
    }
    for(let i=-8;i<=8;i++)box(i*.172,2.775,s*2.812,.033,.141,.046,ore);
    for(let i=0;i<3;i++){
     const x=s*(2.2+i*.807);
     panel(x,1.735,2.779,.82,1.824,4,brown);
     active(grain);box(x,.438,2.786,.806,.821,.082,umber);
     for(let u of [-1,1]){
      box(x,.408,2.786+u*.046,.661,.583,.016,brown);
      border(x,.408,2.786+u*.061,.582,.512,cedar);
      for(let j of [-1,1]){
       beam([x+j*.148,.411,2.786+u*.064],[x,.574,2.786+u*.064],.024,.02,ore);
       beam([x+j*.148,.411,2.786+u*.064],[x,.247,2.786+u*.064],.024,.02,ore)
      }
     }
    }
    active(grain);
    for(let i of [.062,.778,.829,2.659,2.807])box(s*3.023,i,2.788,2.49,.08,.157,brown);
    box(s*1.772,1.344,2.781,.156,2.607,.167,umber);
    box(s*4.389,1.362,2.783,.135,2.669,.128,umber);
    box(s*3,2.761,2.78,2.45,.107,.125,pine);
    silk(s*2.061,2.964,3.237,1);
    beam([s*2.061,3.168,2.7],[s*2.061,3.168,3.36],.083,.075,umber);
    active(rock);
    box(s*3.04,1.425,-2.804,2.95,2.85,.169,chalk);
    active(grain);
    box(s*3.04,.167,-2.708,2.806,.31,.061,umber);
    box(s*3.04,.354,-2.703,2.806,.062,.095,cedar);
    const p=s*2.511;
    sheet(p,1.622,-2.711,.68,1.614,handscroll(352,832,true,s),0,true,'远山小幅');
    for(let u of [-1,1])rod([p-.416,1.62+u*.81,-2.69],[p+.413,1.62+u*.81,-2.69],.023,.023,brown,8,true);
    // Stepped gables, dark coping and recessed lattice openings.
    move(s*4.497,0,s*PI*.5,()=>{
     active(rock);
     box(0,.399,0,5.795,.798,.17,chalk);box(0,2.836,0,5.795,.644,.17,chalk);
     for(let u of [-1,1]){
      box(u*2.392,1.649,0,1.01,1.728,.17,chalk);
      box(0,.171,u*.079,5.78,.341,.089,slate);
      box(0,.381,u*.091,5.78,.071,.107,stone);
      box(0,.805,u*.076,3.997,.078,.162,stone)
     }
     for(let j=0;j<4;j++)panel((j-1.5)*.94,1.667,0,.945,1.719,4,brown);
     for(let j=-2;j<=2;j++){
      const z=j*1.17,top=[5.075,4.543,4.016][Math.abs(j)];
      active(rock);box(z,(top+3.157)*.5,0,1.17,top-3.157,.17,chalk);
      box(z,top-.188,0,1.18,.083,.225,stone);
      box(z,top-.108,0,1.233,.095,.279,slate);
      box(z,top-.021,0,1.28,.112,.354,ink);
      box(z,top+.054,0,1.31,.072,.283,tile);
      for(let u of [-1,1]){
       box(z+u*.59,top+.116,0,.132,.188,.31,ink);
       box(z+u*.549,top-.229,0,.096,.202,.251,slate)
      }
     }
    })
   }
   sign('煮茗軒',2.91,3.033,1.77,.559);
   moon(0,1.516,-2.8,3.135,2.857,1.087,.174,chalk,brown);
   teaCeremony();
   move(-4.001,0,PI*.5,()=>{
    table(0,0,2.347,.632,.694,brown);
    for(let i=0;i<3;i++)wine(-.631+i*.666,0,.694,[1.19,.79,.96][i],[0x6f8e78,0x407773,0x506d6f][i]);
    plum(-.631,0,1.207,.86)
   });
   upper(()=>{
    const W=4.411,R=3.699,edge=(t)=>3.441+1.258*Math.max(0,t)**1.49;
    for(let s of [-1,1]){
     const h=(u,t,a=0)=>[(u*2-1)*W,edge(t)+a,s*(1-t)*R];
     tiles(h,53,6);
     for(let j=0;j<4;j++)rod(h(0,j/4,-.176),h(1,j/4,-.176),.087,.087,0x62311d,9);
     for(let x of [-1.69,1.69]){
      for(let i=0;i<3;i++)beam([x,edge(i/3)-.258,s*R*(1-i/3)],[x,edge((i+1)/3)-.258,s*R*(1-(i+1)/3)],.148,.148,brown);
      if(s>0)box(x,3.127,0,.192,.196,5.84,umber);
      if(s>0)box(x,3.864,0,.133,1.48,.18,cedar)
     }
    }
    ridge(4.46,4.699,.048)
   })
  }

  function balustrade(w,y,z,ornament=true){
   const n=Math.ceil(w/.439);
   active(grain);
   for(let [h,b,d,u] of [[.072,.119,.149,brown],[.141,.034,.118,ore],[.61,.075,.107,red],[.659,.019,.116,ore],[.859,.065,.109,umber],[.944,.099,.153,red],[.998,.015,.162,cedar]])
    box(0,y+h,z,w,b,d,u);
   for(let i=0;i<=n;i++){
    const x=w*(i/n-.5);
    box(x,y+.49,z,.069,.743,.066,brown);
    for(let t of [.199,.54,.809])box(x,y+t,z,.084,.043,.081,t===.809?ore:cedar);
    if(i===n)continue;
    const h=w/n*.5;
    box(x+h,y+.756,z,.036,.198,.042,ornament?pine:brown);
    if(!ornament)continue;
    for(let s of [-1,1])for(let t of [-1,1])beam([x+h+s*h,y+.369,z],[x+h,y+.369+t*.178,z],.04,.033,cedar,false)
   }
  }
  function casework(side){
   move(side*4.094,0,-side*PI*.5,()=>{
    active(grain);box(0,1.186,-.218,3.067,2.357,.093,umber);
    const d=3.04/3;
    for(let j=0;j<4;j++)box(d*(j-1.5),1.21,0,.075,2.423,.459,brown);
    for(let y of [.052,.414,.896,1.372,1.852,2.329]){
     box(0,y,0,3.123,.058,.504,brown);
     box(0,y+.014,.257,3.138,.026,.034,cedar)
    }
    box(0,2.424,0,3.263,.084,.571,umber);
    for(let j=-1;j<=1;j++){
     const x=d*j;
     for(let s of [-1,1]){
      box(x+s*d*.223,.222,.179,d*.441,.332,.045,cedar);
      border(x+s*d*.223,.232,.214,d*.38,.265,umber);
      box(x+s*d*.103,.23,.223,.037,.089,.033,gold)
     }
     const covers=[0x4b5961,0x3b4a55,0x214b49,0x815544,0x978969,0x824030];
     for(let k=0;k<4;k++){
      const v=.445+.48*k;
      if(k===2&&j===side){wine(x,.058,v,.864,0x81a89c);continue}
      for(let g of [-1,1]){
       const u=x+g*.218;
       if((j+k+side+g)%4===0){
        active(smooth);
        for(let q=0;q<5;q++){
         const U=u+((q%3)-1)*.107+(q>2?.057:0),V=v+.058+.093*(q>2);
         rod([U,V,-.136],[U,V,.153],.055,.055,shade(pearl,pick(.86,1)),9,true);
         rod([U,V,.137],[U,V,.161],.056,.056,0xbdb18b,9,true);
         rod([U,V,.158],[U,V,.18],.021,.021,red,7,true)
        }
        continue
       }
       const count=2+Math.floor(r()*4);
       for(let q=0;q<count;q++){
        const cover=covers[Math.floor(r()*covers.length)],U=u+pick(-.024,.024),V=v+.031+.071*q,Z=pick(.028,.082);
        active(smooth);box(U,V,Z,.34,.068,.285,shade(cover,pick(.96,1.25)));
        box(U,V,Z+.143,.327,.044,.013,shade(pearl,pick(.71,1.09)));
        box(U+.101,V,Z+.159,.058,.062,.015,cover);box(U-.117,V,Z+.159,.018,.067,.014,ore);
        for(let line of [-.009,.009])quad([U-.101,V+line,Z+.15],[U+.068,V+line,Z+.15],[U+.068,V+line+.003,Z+.15],[U-.101,V+line+.003,Z+.15],0xa58e62)
       }
      }
     }
    }
   })
  }
  function desk(){
   const x=2.633,z=-2.18,y=.837;
   shadow(x,.014,z,1.382,.711,.54);
   shadow(x-.489,y+.012,z-.365,.123,.115,.56);
   shadow(x+.816,y+.012,z-.306,.123,.115,.56);
   active(grain);table(x,z,1.928,.922,y,0x77442d);
   active(smooth);box(x,y+.005,z,1.51,.008,.684,0xc49d63);
   sheet(x,y+.012,z,1.328,.557,handscroll(768,320,false),0,true,'手卷').rotation.x=-PI*.5;
   for(let s of [-1,1]){
    const u=x+s*.723;layer=3;
    rod([u,y+.052,z-.365],[u,y+.052,z+.364],.051,.051,0xdfcc99,16,true);
    rod([u,y+.052,z-.423],[u,y+.052,z+.421],.018,.018,brown,10,true);layer=0
   }
   lathe(x-.489,z-.365,[[y,.092],[y+.023,.092,dark],[y+.042,.079,ink],[y+.049,.059,0x202723]],16);
   lathe(x+.816,z-.306,[[y,.062],[y+.024,.074,brown],[y+.191,.083,cedar],[y+.201,.082,ore],[y+.202,.071,dark]],14);
   for(let j=0;j<6;j++){
    const p=[x+.816,y+.038,z-.306],q=[p[0]+S(j*2.4)*.114,y+pick(.321,.539),p[2]+C(j*2.4)*.112];
    rod(p,q,.01,.01,j%3?ore:umber,8);const b=sum(q,unit(vec(p,q),.069));
    rod(q,b,.017,.002,j%3?dark:pearl,8)
   }
   rod([x-.51,y+.051,z-.36],[x-.337,y+.042,z-.263],.014,.017,dark,8);
   rod([x-.337,y+.042,z-.263],[x-.13,y+.023,z-.153],.011,.011,ore,7)
  }
  function tower(){
   planks(9.224,6.215);
   for(let s of [-1,1]){
    active(grain);
    move(s*4.374,0,s*PI*.5,()=>{
     balustrade(5.88,0,0);
     rimbeam(6.317,2.967,0);
     for(let t of [-1,1])brace(t*2.88,2.901,0,-t)
    });
    rimbeam(9.33,2.967,s*2.901);
    box(0,-.131,s*2.904,9.416,.264,.341,red);
    box(0,-.261,s*2.904,9.446,.065,.364,ore);
    for(let x of [-4.383,-1.692,1.692,4.383]){
     post(x,s*2.896,3.247,seal);
     brackets(x,3.148,s*2.89,s);
     if(Math.abs(x)<2)brace(x,2.902,s*2.876,-Math.sign(x));
     brace(x,2.902,s*2.876,(Math.abs(x)<2?1:-1)*Math.sign(x));
     // Thread the floor bearing onto the same posts that support the upper roof.
     active(rock);lathe(x,s*2.896,[[-4.6,.326],[-3.69,.319,slate],[-3.623,.34,stone],[-3.53,.251,pearl],[-3.343,.209,stone]],10);
     active(grain);lathe(x,s*2.896,[[-3.38,.213],[-3.183,.213,umber],[-3.148,.214,ore],[-.981,.174,red],[-.893,.181,ore],[-.235,.165,red]],12);
     if(s>0)box(x,-.264,0,.233,.256,6.499,umber);
     beam([x,-1.253,s*2.896],[x,-.347,s*1.896],.181,.173,brown);
     beam([x,-.92,s*2.896],[x,-.283,s*3.24],.151,.146,cedar);
     for(let d of [-1,1])if(Math.abs(x+d*.848)<4.44)beam([x,-1.123,s*2.897],[x+d*.916,-.263,s*2.897],.15,.151,cedar)
    }
    active(grain);
    move(3.02,0,0,()=>balustrade(2.549,0,s*2.913));move(-3.02,0,0,()=>balustrade(2.549,0,s*2.913));
    if(s<0)balustrade(3.312,0,s*2.913);
    move(s*4.378,0,s*PI*.5,()=>{
     box(0,-.213,0,6.22,.271,.33,red);
     box(0,-.327,0,6.272,.056,.36,ore)
    });
    for(let z of [3.384,-3.376]){
     beam([s*3.012,3.193,z*.79],[s*3.012,3.193,z*1.044],.089,.1,red);
     silk(s*3.012,2.955,z,0)
    }
    shadow(s*4.088,.014,0,.56,1.96,.62);casework(s)
   }
   desk();
   sign('藏雲樓',2.972,3.13,2.084,.684);
   upper(()=>{
    hiproof(5.62,4.151,3.432,3.875,2.195,.852,.589,false);
    const width=3.819,depth=2.145;
    for(let b=0;b<4;b++)move(0,0,b*PI*.5,()=>{
     const x=b%2?depth:width,z=b%2?width:depth,n=b%2?5:9;
     active(grain);
     box(0,4.665,z,2*x,.836,.146,0xbaa77a);
     for(let i=0;i<=n;i++){
      const u=x*(2*i/n-1);
      box(u,4.709,z,.088,.973,.188,red);
      if(i<n)for(let c of [1/4,.5,3/4])box(u+c*2*x/n,4.62,z,.029,.772,.157,brown)
     }
     for(let h of [4.488,4.803,4.904])box(0,h,z,2*x,.038,.163,cedar);
     rimbeam(2*x+.267,5.074,z,false);
     box(0,5.264,z,2*x,.196,.175,brown)
    });
    hiproof(4.921,3.339,5.356,2.128,.022,1.394,.836,true);
    active(grain);
    for(let x of [-1.689,1.689])box(x,3.258,0,.195,.237,6.24,umber);
    for(let s of [-1,1])box(0,4.119,s*2.105,7.845,.186,.229,brown);
    box(0,4.19,0,7.8,.077,4.359,0x512b18);
    for(let n=-8;n<=8;n++)box(n*.445,4.123,0,.097,.095,4.337,cedar)
   })
  }

  function pagoda(){
   const B=PI/8,tan=Math.tan(B),R=2.395;
   active(rock);
   // The first edge faces the mountain path.
   move(0,0,B,()=>{
    lathe(0,0,[[0,R],[.115,R,slate],[.156,2.33,pearl],[.287,2.27,stone],[.344,2.31,0xcdbf9f],[.393,2.32,slate],[.451,2.181,pearl],[.516,2.173,0xa4a290]],8)
   });
   let base=.509;
   for(let j=0;j<5;j++){
    const k=1-.091*j,x=1.527*k,w=x*tan,H=j?1.207*k:2.052,y=base+H;
    const out=x+.686*k,span=out*tan,top=j===4?.058:x-.153,delta=j===4?1.01:.61*k,flare=.33*k;
    const cap=y+delta;
    for(let i=0;i<8;i++)move(0,0,i*PI/4,()=>{
     active(rock);box(0,base+H*.5,x-.089,2*w,H,.18,j?0xe3d6ba:chalk);
     active(grain);
     const h=.5*H+base;
     box(0,base+.047,x,w*2+.035,.113,.117,red);
     box(0,y-.101*k,x,2*w+.076,.197*k,.177,red);
     box(0,y-.129*k,x+.086*k,2*w+.079,.076*k,.033,pine);
     box(0,y-.069*k,x+.088*k,2*w+.084,.018,.036,gold);
     box(-w,h,x,.136*k,H,.139*k,red);
     box(-w,y-.085*k,x,.226*k,.184*k,.253*k,red);
     box(-w,y-.182*k,x,.168*k,.03,.182*k,ore);
     box(-w,y-.033*k,x+.036*k,.309*k,.056*k,.236*k,pine);
     if(!j&&i%2===0){
      box(0,h-.091,x+.009,w*1.454,H-.209,.063,umber);
      for(let d of [-1,1]){
       const U=d*w*.339;
       box(U,h-.11,x+.043,w*.617,H-.316,.041,brown);
       for(let v of [base+.39,base+.989]){
        box(U,v,x+.065,w*.474,.491,.019,red);
        border(U,v,x+.072,w*.42,.426,cedar)
       }
       box(U,base+1.522,x+.056,.314,.36,.032,ink);
       for(let t of [-1,0,1])box(U+t*.091,base+1.522,x+.077,.027,.373,.021,ore);
       rod([d*.085,h-.045,x+.087],[d*.085,h-.045,x+.129],.038,.036,gold,7,true)
      }
     }else{
      const a=j?.459*k:.674,b=j?h-.015:h+.06;
      box(0,b,x+.014,1.21*w,a,.066,0x222524);
      for(let u of [-1,1])box(0,b+u*a*.5,x+.071,w*1.34,.044*k,.095*k,cedar);
      for(let f=-2;f<=2;f++)box(f*w*.24,b,x+.066,.03*k,a,.046,ore);
      if(j){
       box(0,base+.151*k,x+.139*k,2.14*w,.056*k,.056*k,red);
       for(let f of [-1,0,1])box(f*w*.84,base+.091*k,x+.139*k,.046*k,.237*k,.046*k,brown)
      }
     }
     for(let s of [-1,1])beam([s*w,y-.302*k,x],[s*(w-.166*k),y-.173*k,x],.05,.043,cedar,false);
     const lift=j===4?upper:(fn=>fn());
     lift(()=>{
      const p=(u,t,b=0)=>[(2*u-1)*lerp(span,top*tan,t),y+delta*t**1.42+flare*Math.abs(u*2-1)**2.97*(1-t)**1.8+b,lerp(out,top,t)];
      tiles(p,Math.ceil(2*span/.215),3,2);
      active(rock);
      for(let m=0;m<4;m++)beam(p(0,m*.25,.044),p(0,(m+1)*.25,.044),.105*k,.081*k,tile,false);
      const u=p(0,0,.045);
      rod(u,sum(u,[-.046*k,.193*k,.166*k]),.074*k,.01,ink,7);
      active(smooth);const a=p(0,.052,-.061);
      rod(a,sum(a,[0,-.121*k,0]),.008,.008,ore,5);
      lathe(a[0],a[2],[[a[1]-.215*k,.072*k],[a[1]-.181*k,.069*k,gold],[a[1]-.121*k,.03*k,ore]],7)
     })
    });
    if(j<4){
     active(rock);move(0,0,B,()=>{
      const width=(top+.179*k)/C(B);
      lathe(0,0,[[cap-.09,width],[cap-.033,width,ink],[cap+.009,width+.047,tile],[cap+.061,width+.031,pearl],[cap+.139,width,red]],8)
     });
     base=cap+.115
    }else base=cap
   }
   upper(()=>{
    active(smooth);const b=base;
    lathe(0,0,[[b-.211,.364],[b-.082,.356,tile],[b-.031,.261,ore],[b+.044,.317,gold],[b+.139,.211,ore],[b+.177,.117,gold],[b+.36,.192,ore],[b+.469,.103,ore],[b+1.65,.017,ore]],12);
    for(let i=0;i<7;i++){
     const w=.236-.018*i,y=base+.489+i*.122;
     lathe(0,0,[[y,w],[y+.033,w,gold],[y+.072,w*.51,ore]],11)
    }
    lathe(0,0,[[b+1.32,.068],[b+1.412,.093,gold],[b+1.506,.048,ore],[b+1.751,.007,gold]],10)
   })
  }

  function screen(x){
   const v=1.562,h=.847,w=.964,slab=.382;
   active(rock);
   for(let s of [-1,1]){
    const y=s>0?(v+h+3.153)*.5:(v-h)*.5;
    box(x,y,0,2*w,s>0?3.153-v-h:v-h,slab,chalk);
    box(x+s*(w-.066),v,0,.134,2*h,.421,slate);
    box(x,v+s*(h-.068),0,2*w,.136,.416,slate);
    box(x+s*(w-.133),v,0,.044,2*h-.24,.336,0x394842);
    box(x,v+s*(h-.132),0,1.737,.047,.336,tile);
    border(x,v,s*.219,2*w-.1,2*h-.089,stone)
   }
   // A low-relief fret with four petal-shaped returns, open between the bars.
   const k=0x5f655b;
   const xy=(a,t)=>[x+C(a)*t,v+S(a)*t,0];
   for(let j=0;j<8;j++){
    let a=(j-.5)*PI/4,b=a+PI/4;
    beam(xy(a,.338),xy(b,.338),.114,.049,k);
    beam(xy(a,.253),xy(b,.253),.106,.039,slate);
    beam(xy(a,.337),xy(a,.248),.112,.038,k);
    const pts=[[-.217,.70],[-.217,.576],[-.066,.576],[-.066,.449],[-.208,.449],[-.208,.366],[0,.321],[.208,.366],[.208,.449],[.066,.449],[.066,.576],[.217,.576],[.217,.70]];
    if(j%2)continue;
    const c=C((a+b)*.5),s=S((a+b)*.5),p=(i)=>{
     const [u,t]=pts[i],h=j%4===0?1:1.15;
     return [x+c*u-s*t*h,v+s*u+c*t*h,0]
    };
    for(let i=1;i<pts.length;i++)beam(p(i-1),p(i),.107,.044,k)
   }
   for(let s of [-1,1])for(let t of [-1,1]){
    const pts=[[.32,.695],[.32,.53],[.478,.53],[.478,.638],[.639,.638],[.639,.47],[.515,.47],[.515,.32],[.819,.32]];
    const pt=([a,b])=>[x+s*a,v+t*b,0];
    for(let j=1;j<pts.length;j++)beam(pt(pts[j-1]),pt(pts[j]),.122,.043,k);
    beam(pt([.819,.69]),pt([.229,.215]),.148,.041,k)
   }
  }
  function gate(){
   // A moon gate cuts into the ground plane, leaving a broad opening at eye height.
   moon(0,1.075,0,3.542,3.153,1.381,.382,chalk,0x48534f);
   active(rock);
   for(let s of [-1,1]){
    const center=s*3.841;
    screen(center);
    box(s*(1.771+2.877)*.5,1.5765,0,2.877-1.771,3.153,.382,chalk);
    box(s*(4.805+6)*.5,1.5765,0,6-4.805,3.153,.382,chalk);
    box(s*5.891,1.574,0,.219,3.151,.42,pearl);
    for(let j=0;j<3;j++){
     const inset=[1.238,1.357,1.437][j];
     const cnt=j===1?11:10;
     const dx=(6-inset)/cnt;
     for(let n=0;n<cnt;n++){
      const x=s*(inset+(n+.5)*dx);
      box(x,j*.125+.067,0,dx-.005,.121,.422,shade(0x747b71,pick(.84,1.12)))
     }
    }
    box(s*3.748,.397,0,4.51,.066,.44,0x939684);
    box(s*3.757,.441,0,4.482,.028,.428,slate);
    box(s*5.864,2.988,0,.281,.254,.464,0xb1b19e)
   }
   active(rock);
   quad([-1.771,3.153,.191],[1.771,3.153,.191],[1.771,3.153,-.191],[-1.771,3.153,-.191],chalk);
   box(0,2.853,.215,1.127,.383,.086,slate);
   sign('留香',2.857,.256,.921,.286,'#303f3a','#e9d7a7');
   upper(()=>{
    active(rock);
    box(0,3.092,0,12.087,.124,.432,0xb5b197);
    box(0,3.16,0,12.151,.057,.487,slate);
    box(0,3.216,0,12.247,.072,.562,tile);
    for(let s of [-1,1]){
     quad([6.135*s,3.198,-.365],[6.135*s,3.198,.365],[6.135*s,3.522,0],null,ink)
    }
    for(let s of [-1,1]){
     const p=(i,u,h=0)=>[(i*2-1)*6.157,3.289+.215*u*hyp(.981,u*.221)+h+.041*Math.abs(i*2-1)**10,s*(1-u)*.377];
     tiles(p,71,2,2)
    }
    ridge(5.989,3.466,.031)
   })
  }

  function hut(){
   // Split pine uprights, earthen infill, one shaded porch, reeds with uneven drip edges.
   active(rock);
   box(0,1.182,0,5.82,2.364,3.726,0xdec498);
   for(let s of [-1,1]){
    move(0,0,s===1?0:PI,()=>{
     active(rock);box(0,.17,1.878,5.84,.334,.082,0x8f8469);
     for(let j=0;j<2;j++)for(let k=0;k<13;k++)
      box((k-6)*.446,.081+j*.162,1.919,.431,.15,.071,shade(0x807965,pick(.74,1.27)));
     active(grain);
     for(let x of [-2.848,-1.013,.786,2.848]){
      rod([x+.026,.022,1.886],[x,2.529,1.885],.096,.084,brown,10);
      beam([x,1.819,1.92],[x,2.353,2.345],.091,.078,0x694029);
      box(x,2.347,2.01,.134,.115,.804,umber)
     }
     box(0,2.276,1.902,5.967,.145,.133,0x542e1e);
     box(0,2.081,1.901,5.777,.057,.1,brown);
     if(s===1){
      box(-.13,1.027,1.914,1.561,2.056,.095,dark);
      for(let t of [-1,1]){
       const x=-.13+t*.367;
       box(x,1.031,1.958,.682,1.942,.067,brown);
       for(let j=-1;j<=1;j++)box(x+.219*j,.998,1.998,.21,1.865,.037,shade(0x89573a,pick(.73,1.11)));
       for(let u of [.372,1.562])box(x,u,2.026,.721,.082,.043,0x65412b);
       box(-.13+t*.098,.984,2.048,.057,.112,.05,0x493829);
       box(-.13+t*.099,.931,2.089,.037,.082,.029,0xaf8f46)
      }
     }
     for(let x of [-1.859,1.818]){
      box(x,1.393,1.902,1.213,1.026,.082,dark);
      active(grain);
      for(let k=-4;k<=4;k++)box(x+k*.14,1.39,1.966,.053,1.034,.055,shade(cedar,pick(.71,1.13)));
      for(let y of [.882,1.183,1.913])box(x,y,1.962,1.309,.081,.097,brown);
      if(s===1)for(let j=0;j<13;j++){
       const y=1.936-.022*j;
       box(x,y,1.998,1.189,.018,.023,shade(0xc1904f,pick(.73,1.24)))
      }
     }
    });
    move(s*2.894,0,s*PI*.5,()=>{
     active(rock);box(0,.173,0,3.803,.341,.156,stone);
     for(let j=0;j<18;j++){
      const f=(i,b=false)=>{const x=3.777*(i/18-.5),u=1-Math.abs(x)/2.581;return [x,b?2.354:2.274+u*1.68+.137*S(PI*u),.001]};
      quad(f(j,true),f(j+1,true),f(j+1),f(j),0xb78b56)
     }
     active(grain);
     for(let j of [-1,0,1])box(1.826*j,1.227,.038,.14,2.42,.121,brown);
     box(0,2.3,.037,3.942,.146,.135,umber);
     for(let j=-7;j<=7;j++){
      const k=1.553-.141*Math.abs(j);
      box(j*.219,2.357+k*.5,.037,.131,k,.096,shade(0x8d5936,pick(.69,1.13)))
     }
     for(let t of [-1,1])beam([0,3.903,.07],[t*2.157,2.499,.07],.133,.098,brown)
    })
   }
   active(grain);
   for(let j=0;j<4;j++)for(let i=0;i<8-j;i++){
    const x=-2.585+(i+.5*j)*.15,y=.107+.129*j,z=pick(2.226,2.343);
    rod([x,y,1.97],[x+.024,y,z],.077,.078,shade(brown,pick(.66,1.07)),8);
    rod([x+.023,y,z-.003],[x+.024,y,z+.014],.058,.059,shade(0xc89251,pick(.78,1.2)),8,true)
   }
   for(let [x,z,k] of [[2.412,2.136,.91],[1.917,2.116,.657]]){
    active(rock);
    lathe(x,z,[[0,.162],[.087,.218,0x5d4735],[.35,.279,0x79614b],[.5,.242,0x71533a],[.604,.171,0x684a31],[.639,.194,0x392d24],[.668,.194,0x9d6a3e],[.682,.15,0x594737],[.613,.142,0x221d17]].map(([a,b,c])=>[a*k,b*k,c]),14)
   }
   upper(()=>{
    active(grain);
    const W=3.442,D=2.581;
    for(let s of [-1,1]){
     const pt=(u,t,h=0)=>[W*u,2.334+1.68*t+.137*S(PI*t)+.055*u**4+h,s*(1-t)*D];
     for(let i=0;i<86;i++){
      const a=-1+i/43,b=a+1/43,k=pick(.91,1.07);
      for(let j=0;j<5;j++){
       const u=j/5,v=(j+1)/5;
       quad(pt(a,u),pt(a,v),pt(b,v),pt(b,u),0xb18553,k);
       quad(pt(a,u,-.18),pt(a,v,-.18),pt(b,v,-.18),pt(b,u,-.18),0x69462b,k)
      }
      const f=pick(-.032,.018),h=pick(-.233,-.172);
      quad(pt(a,0),pt(a,f,h),pt(b,f,h),pt(b,0),0x895f38,k);
      for(let q=0;q<7;q++){
       const u=lerp(a,b,q/7),m=pick(-.03,.069);
       quad(pt(u,.095,.018),pt(u,m,-.161),pt(u+.002,m,-.209),pt(u+.003,.096,.018),0xad7e42,pick(.68,1.27))
      }
     }
     for(let i=0;i<1660;i++){
      const u=pick(-.999,.986),y=pick(-.015,.922),v=Math.min(1,y+pick(.127,.291)),w=pick(.002,.0091),h=pick(.003,.035);
      quad(pt(u,y,h-.023),pt(u+w,y,h-.031),pt(u+w-.002,v,h),pt(u-.002,v,h),[0x916337,0xedbf65,0xe1ae64,0x916e3c,0xac833f,0x714f2e][i%6],pick(.64,1.21))
     }
     for(let t of [-1,1])for(let j=0;j<10;j++){
      const a=j/10,b=(j+1)/10;
      quad(pt(t,a),pt(t,b),pt(t,b,-.18),pt(t,a,-.18),shade(0x81603a,pick(.72,1.26)))
     }
     for(let i=-6;i<=6;i++){
      let u=i/6.3;
      for(let j=0;j<5;j++)rod(pt(u,j/5,.058),pt(u,(j+1)/5,.058),.016,.017,0x71542f,7);
      beam(pt(u,.022,-.207),pt(u,.437,-.141),.074,.092,brown)
     }
     for(let j=0;j<3;j++)rod(pt(-1,.223+j*.301,.078),pt(1,.223+j*.301,.078),.022,.023,0x8d6f3b,7,true)
    }
    // A small brick flue on the rear slope holds the smoke to its source.
    active(rock);
    const U=2.25,Z=-.66;
    box(U,3.746,Z,.359,.865,.359,0x8a7a65);
    for(let n=0;n<5;n++){
     const v=3.688+n*.111;
     for(let f of [-1,1])for(let a of [-1,1]){
      box(U+f*.095,v,Z+a*.185,.183,.102,.041,shade(0x79614b,pick(.77,1.13)));
      box(U+a*.185,v,Z+f*.092,.041,.102,.183,shade(0x7a6251,pick(.71,1.1)))
     }
    }
    for(let f of [-1,1]){
     box(U+f*.191,4.209,Z,.094,.058,.464,slate);
     box(U,4.21,Z+f*.191,.301,.06,.092,slate)
    }
    box(U,4.161,Z,.328,.049,.331,0x281f17);
    active(grain);
    rod([-3.54,3.995,0],[3.54,3.995,0],.125,.124,0x764c27,12,true);
    for(let i=-8;i<=8;i++){
     const x=i*.4;
     rod([x,3.993,.149],[x,3.993,-.149],.089,.09,0x7c5a32,7,true)
    }
   })
  }

  ({tea,tower,pagoda,gate,hut})[draw]();finish();return root
 }
 return {
  tea:()=>build('煮茗軒',34811,'tea'),
  tower:()=>build('藏雲樓',216012,'tower'),
  pagoda:()=>build('五層浮圖',4419,'pagoda'),
  gate:()=>build('留香門',82645,'gate'),
  hut:()=>build('茅舍',9117,'hut')
 }
}

/* One Window · plant library. Y points up; all coordinates and heights in metres.
   Brushes and materials are shared. Each plot owns its compact, independent geometry. */
function createGrove(T,phase){
 'use strict';
 const PI=Math.PI, TAU=PI*2, sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max,pow=Math.pow;
 const vec=(x,y,z)=>new T.Vector3(x,y,z),offset=(o,a,l,h=0)=>vec(o.x+l*cos(a),o.y+h,o.z+l*sin(a));
 const pal=new Map(),color=(c,k=1)=>{if(typeof c==='number'){if(!pal.has(c))pal.set(c,new T.Color(c));c=pal.get(c)}return c.clone().multiplyScalar(k)};
 const paint=new Map(),materials=new Map();
 function dice(seed){
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  return [rnd,(lo,hi)=>lo+(hi-lo)*rnd(),arr=>arr[Math.floor(rnd()*arr.length)]]
 }
 const [R,U,choose]=dice(218875);
 const gray=n=>{n=Math.min(255,Math.max(0,n|0));return 'rgb('+n+','+n+','+n+')'};
 function brush(name,w,h,art,repeat=false){
  const can=document.createElement('canvas');can.width=w;can.height=h;
  const c=can.getContext('2d',{willReadFrequently:name==='wood'||name==='culm'});c.lineCap='round';c.lineJoin='round';art(c,w,h);
  const im=new T.CanvasTexture(can);im.anisotropy=4;im.name='借景 · '+name;
  if(repeat)im.wrapS=im.wrapT=T.RepeatWrapping;
  paint.set(name,im)
 }
 function line(c,x,y,X,Y,w,b){
  c.strokeStyle=typeof b==='number'?gray(b):b;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function blade(c,x,y,a,l,w,b,shape='leaf'){
  c.save();c.translate(x,y);c.rotate(a);
  c.fillStyle=gray(b);c.beginPath();c.moveTo(0,0);
  if(shape==='maple'){
   for(let i=-3;i<=3;i++){
    const dir=.49*i,sz=l*(1-Math.abs(i)*.146);
    for(const [m,s] of [[.29,-.23],[.57,-.16],[.53,-.11],[.74,-.11],[.68,-.066],[1,0],[.6,.13],[.66,.18],[.32,.21]])
     c.lineTo(cos(dir+s)*m*sz,sin(dir+s)*m*sz)
   }
   c.fill();for(let i=-3;i<=3;i++)line(c,0,0,cos(i*.49)*l*(.81-.14*Math.abs(i)),sin(i*.49)*l*(.81-.14*Math.abs(i)),.84,b*1.31)
  }else{
   const curve=w*U(-.74,.72);
   c.bezierCurveTo(l*.35,-w*.48,l*.62,-w*.98,l,curve);
   c.bezierCurveTo(l*.64,w*.50,l*.46,w*.97,0,0);c.fill();
   c.fillStyle=gray(b*.79);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.36,-w*.43,l*.62,-w*.97,l,curve);
   c.quadraticCurveTo(l*.61,w*.07,0,0);c.fill();
   c.strokeStyle=gray(b*1.37);c.lineWidth=max(.64,w*.047);c.beginPath();c.moveTo(0,0);
   c.quadraticCurveTo(l*.37,-w*.09,l*.89,curve*.73);c.stroke()
  }
  c.restore()
 }
 function rosette(c,x,y,size,pal,osmanthus=false){
  c.save();c.translate(x,y);c.rotate(U(0,TAU));c.scale(1,U(.58,1));
  const count=osmanthus?4:5;
  for(let i=0;i<count;i++){
   c.rotate(TAU/count);c.fillStyle=choose(pal);c.beginPath();
   c.moveTo(0,0);c.bezierCurveTo(size*.22,-size*.52,size*1.09,-size*.73,size*.883,-size*.03);
   c.bezierCurveTo(size*1.21,size*.48,size*.34,size*.61,0,0);c.fill()
  }
  c.fillStyle=osmanthus?'#da6209':'#f49a49';c.beginPath();c.arc(0,0,size*.24,0,TAU);c.fill();
  c.restore()
 }
 for(const name of ['maple','cassia','cherry','shrub','bamboo']){
  const lacy=name==='maple',sweet=name==='cassia',pink=name==='cherry',bamboo=name==='bamboo';
  brush(name,512,448,c=>{
   const blooms=[],N=bamboo?7:10;
   for(let i=0;i<N;i++){
    const a=((i+.5)/N-.5)*2.36-PI*.5+U(-.144,.141);
    const sinA=sin(a),length=U(105,182)*(1+sinA*sinA*.94)*(bamboo?.83:1);
    let x=256,y=446;
    for(let j=1;j<=6;j++){
     const q=a+U(-.35,.35),X=x+cos(q)*length/6,Y=y+sin(q)*length/6;
     line(c,x,y,X,Y,4.3-j*.56,95);x=X;y=Y;
     if(j<2)continue;
     const lit=U(112,192)+j*8;
     for(const side of [-1,1]){
      const theta=q+side*U(.32,1.03),b=theta+U(-.47,.31),d=U(9,30);
      const x1=x+cos(theta)*d,y1=y+sin(theta)*d;
      line(c,x,y,x1,y1,1.7,134);
      if(bamboo){
       if((j+i)%3!==1)blade(c,x1,y1,b,U(62,117),U(8,14),lit)
      }else if(lacy){
       blade(c,x1,y1,b,U(27,49),16,lit,'maple')
      }else{
       if(!pink||R()<.39)blade(c,x1,y1,b,U(27,63),U(12,25),lit);
       if(sweet&&R()<.34||pink)blooms.push([x1,y1])
      }
     }
    }
   }
   for(const [x,y] of blooms){
    const n=pink?3:5;
    for(let i=0;i<n;i++){
     let a=i*2.38,L=U(3,pink?26:14),X=x+cos(a)*L,Y=y+sin(a)*L;
     line(c,x,y,X,Y,1.2,pink?'#864940':'#d4a728');
     if(pink)rosette(c,X,Y,U(7,17),['#ffd7cb','#f3b0b1','#ffd9cc','#eda9b0','#e07d8d','#f19399']);
     else rosette(c,X,Y,U(3.1,6.35),['#ffe156','#ff9d16','#e67907','#ff9714','#ffbe25'],true)
    }
   }
  })
 }
 brush('pine',448,320,c=>{
  for(let j=0;j<29;j++){
   const a=U(-1.3,1.3)-1.57,L=U(37,172),X=224+cos(a)*L,Y=299+sin(a)*L*1.24;
   line(c,224,315,X,Y,3,77);
   for(let i=0;i<6;i++){
    const b=a+U(-1.1,1.1),l=U(11,38),x=X+l*cos(b),y=Y+l*sin(b);
    line(c,X,Y,x,y,2.1,103);
    const lit=U(125,195)+.16*(170-y);
    for(let k=0;k<18;k++){
     const q=b+U(-1.15,1.15),m=U(13,37);
     line(c,x,y,x+m*cos(q),y+m*sin(q),U(1.31,2.71),lit+U(-40,58))
    }
   }
  }
 });
 brush('willow',160,896,c=>{
  for(let j=0;j<3;j++){
   const L=j===0?835:U(507,800),a=(j-1)*U(27,59);
   let x=80,y=0;
   for(let i=1;i<=38;i++){
    const t=i/38,X=80+a*sin(1.91*t)+sin(t*10+j)*6,Y=L*t;
    line(c,x,y,X,Y,3.1-1.91*t,119);x=X;y=Y;
    blade(c,x,y,PI*.5+(i%2?1:-1)*U(.2,.91),U(31,67),U(6,11),U(124,227)+21*t)
   }
  }
 });
 brush('reed',160,448,c=>{
  for(let i=0;i<240;i++){
   const t=U(.061,.91),x=80+12*t,y=429-403*t;
   const side=i%2?1:-1,X=x+side*U(5,69)*sin(PI*t),Y=y-U(38,102);
   line(c,x,y,X,Y,1.8,U(93,196));
   for(let j=0;j<5;j++){
    const f=j*.15+.21,xx=x+f*(X-x),yy=y+f*(Y-y);
    line(c,xx,yy,xx+side*U(-5,12),yy-U(21,42),U(.68,2.53),U(181,255))
   }
  }
  line(c,80,448,92,23,2.4,143)
 });
 brush('petal',128,128,c=>{
  rosette(c,64,64,63,['#fff','#eee','#fdfeff','#ccc'])
 });
 // Blend opposite borders on bark and fibre maps before wrapping.
 function seam(c,w,h){
  const src=c.getImageData(0,0,w,h),d=src.data;
  const blend=(i,j,m)=>{
   const a=d[i],b=d[j];
   for(let q=0;q<3;q++){d[i+q]=a+(b-a)*m;d[j+q]=b+(a-b)*m}
  };
  for(let s=0;s<13;s++){
   const k=.5*pow(1-s/13,2);
   for(let i=0;i<w;i++)blend((i+w*s)*4,(i+w*(h-1-s))*4,k);
   for(let j=0;j<h;j++)blend((s+w*j)*4,(w-1-s+w*j)*4,k)
  }
  c.putImageData(src,0,0)
 }
 brush('culm',128,384,(c,w,h)=>{
  c.fillStyle='#f1f1f1';c.fillRect(0,0,w,h);
  c.globalAlpha=.23;
  for(let j=0;j<620;j++){
   let x=R()*w,y=U(-100,h);line(c,x,y,x+U(-2,2),y+U(21,161),U(.49,2.19),U(145,254))
  }
  for(let j=0;j<160;j++){
   const x=R()*w,y=R()*h;c.beginPath();c.fillStyle=gray(U(143,255));
   c.ellipse(x,y,U(.4,1.8),U(.5,3.2),U(-.33,.27),0,TAU);c.fill()
  }
  seam(c,w,h)
 },true);
 brush('wood',256,512,(c,w,h)=>{
  c.fillStyle='#c4c4c4';c.fillRect(0,0,w,h);
  for(let i=0;i<1270;i++){
   let x=R()*w,y=U(-103,h),v=U(-6,6),length=U(18,182)/6;
   const tone=U(75,245),d=U(1.2,5.4);
   for(let j=0;j<6;j++){
    let X=x+v*U(.05,.42)+U(-2,2),Y=y+length;
    line(c,x,y,X,Y,d,tone);line(c,x+d*.5,y,X+d*.5,Y,d*.19,tone*1.28);x=X;y=Y
   }
  }
  for(let i=0;i<2100;i++){
   const x=R()*w,y=R()*h;
   line(c,x,y,x+U(-4,4),y+U(-2,13),U(.67,2.41),U(61,224))
  }
  for(let j=0;j<19;j++){
   const x=R()*w,y=R()*h,d=U(4,16);
   c.globalAlpha=.27;
   for(let i=0;i<28;i++){
    c.fillStyle=gray(U(176,255));c.beginPath();c.ellipse(x+U(-d,d),y+U(-d,d),U(.61,2.3),U(.85,3.18),0,0,TAU);c.fill()
   }
  }
  seam(c,w,h)
 },true);
 brush('stone',512,512,(c,w,h)=>{
  c.fillStyle='#d1d1d1';c.fillRect(0,0,w,h);
  for(let i=0;i<1520;i++){
   c.fillStyle=gray(U(62,248));c.globalAlpha=U(.01,.24);
   c.beginPath();c.ellipse(U(-10,w+10),U(-10,h+10),U(1,28),U(3,13),U(-.7,.01),0,TAU);c.fill()
  }
  c.globalAlpha=1;
  for(let i=0;i<186;i++){
   let x=U(-54,w),y=U(-41,h),d=U(-11,8);
   c.globalAlpha=U(.19,.91);
   for(let j=0;j<8;j++){
    const X=x+d+U(-8,18),Y=y+U(-4,17);
    line(c,x,y,X,Y,U(.4,2.58),U(71,156));line(c,x+2,y,X+2,Y,U(.6,2.3),U(185,255));x=X;y=Y
   }
  }
  c.globalAlpha=.61;
  for(let i=0;i<19000;i++){
   c.fillStyle=gray(U(72,255));c.fillRect(R()*w,R()*h,U(.8,2.8),U(.6,2.65))
  }
 },true);
 function material(key){
  if(materials.has(key))return materials.get(key);
  const map=paint.get(key),leaf=!!map&&key!=='wood'&&key!=='stone'&&key!=='culm';
  const mat=new T.MeshLambertMaterial({vertexColors:true,map:map||null,side:T.DoubleSide,alphaTest:leaf?.29:0});
  mat.name='园植 · '+key;
  if(key!=='stone'){
   mat.onBeforeCompile=shader=>{
    shader.uniforms.groveTime=phase;
    shader.vertexShader='attribute vec3 spring; uniform float groveTime; varying float vGlint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float t=groveTime;
     float wind=t*.83+dot(position.xz,vec2(.18,.11));
     float gust=.5+.5*sin(wind);
     float wave=wind-.115*position.y;
     float trail=t*1.54+dot(position,vec3(-.29,-.52,.32));
     float micro=dot(position,vec3(2.38,2.15,.72));
     float ripple=.54*sin(micro+3.75*t)+.46*sin(micro*1.88-2.41*t);
     vec3 push=spring.x*vec3(.094*sin(wave)+.042*sin(trail),-.017*cos(wave*1.7),.035*cos(trail*.72));
     float tip=sin(micro*.54+1.62*t);
     float flex=spring.y*(.5+.50*gust);
     push+=flex*vec3(.047*tip+.025*ripple,.021*ripple,.026*tip);
     vGlint=flex*(.43*tip+.34*ripple);
     float drape=spring.z,arc=t*1.77+dot(position.xz,vec2(.98,.58))-1.41*drape;
     float force=.038+.277*sin(wind-.6*drape)+.083*sin(arc)+.048*sin(micro*.59+1.77*t);
     push+=drape*vec3(force,.31*force*force,.11*sin(arc*.81));
     vGlint+=drape*(.27*sin(arc)+.21*ripple);
     transformed+=push;
    `);
    if(leaf)shader.fragmentShader='varying float vGlint;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      float blossom=smoothstep(.08,.255,sampledDiffuseColor.r-sampledDiffuseColor.b);
      float value=clamp(.52+.43*sqrt(vColor.r)+.21*vColor.g,.53,1.01);
      diffuseColor.rgb=mix(diffuseColor.rgb,sampledDiffuseColor.rgb*value,blossom);
      diffuseColor.rgb*=1.+vGlint*vec3(.29,.34,.16);
      totalEmissiveRadiance+=diffuseColor.rgb*(.054+.06*vGlint+.082*blossom);
     `)
     .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
      normal=normalize(normal*faceDirection+vGlint*vec3(.24,.13,-.32));
     `)
   };
   mat.customProgramCacheKey=()=>leaf?'grove3-canopy':'grove3-spring'
  }
  if(key==='stone'){
   mat.onBeforeCompile=shader=>{
    const local='varying vec3 mineralCoord, mineralN;\n';
    shader.vertexShader=local+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      mineralCoord=position*vec3(.75,.91,.75);
      mineralN=normal;
    `);
    shader.fragmentShader=local+shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 weight=pow(abs(mineralN),vec3(4.));
     weight/=max(dot(weight,vec3(1.)),.00001);
     vec3 p=mineralCoord;
     float patina=texture2D(map,p.zy).r*weight.x+texture2D(map,p.xz).r*weight.y+texture2D(map,p.xy).r*weight.z;
     float chisel=texture2D(map,p.xy*.53+vec2(.31*p.z,-.23*p.x)).r;
     float vein=texture2D(map,p.zy*1.71+vec2(-.45*p.x,.15*p.x)).r;
     float cut=smoothstep(.67,.91,.62*patina+.22*chisel+.16*vein);
     float lichen=smoothstep(.65,.91,.71*chisel+.29*patina)*smoothstep(-.12,.64,mineralN.y);
     diffuseColor.rgb=mix(vec3(1.),vec3(.74,.857,.44),.44*lichen);
     diffuseColor.rgb*=.45*patina+.27*chisel+.14*vein+.37*(cut-.36);
    `)
   };mat.customProgramCacheKey=()=> 'grove3-ink'
  }
  materials.set(key,mat);return mat
 }
 return function grow(parent,seed,plot,heightAt=null){
  // Follow the local grade at footprint contacts, preserving the height chosen
  // at the tree centre. A high deck remains level, even above a sloping bank.
  function foot(o,q,weight=1){
   if(typeof heightAt!=='function')return q;
   const y=heightAt(o.x,o.z),h=heightAt(q.x,q.z);
   if(!Number.isFinite(h-y)||Math.abs(o.y-y)>.44)return q;
   q.y+=Math.max(-2.4,Math.min(2.4,h-y))*weight;return q
  }
  const [rnd,u,pick]=dice(seed>>>0),batches=new Map();
  let grade=0,stiff=1;
  const flex=y=>min(1.13,pow(max(0,y-grade)/6,1.52))*stiff;
  const stats={triangles:0,vertices:0,draws:0,trees:0,stones:0,shrubs:0,grasses:0};
  function batch(k){
   let b=batches.get(k);
   if(!b)batches.set(k,b={key:k,P:[],C:[],N:[],U:[],I:[],W:[],seams:[]});return b
  }
  function put(B,v,c,s=0,t=0,n=null,m=0,d=0,f=null){
   B.P.push(v.x,v.y,v.z);B.C.push(c.r,c.g,c.b);B.U.push(s,t);
   if(n)B.N.push(n.x,n.y,n.z);
   if(B.key!=='stone')B.W.push(f===null?flex(v.y):f,m,d)
  }
  // A small leaning fan, fixed at the centre of its bottom edge. A shallow fold
  // and a separate normal give each branchlet volume at grazing angles.
  function fan(k,o,a,e,w,h,col,roll=0,bend=.08,flutter=1,fold=false){
   const b=batch(k),f=b.P.length/3,dir=vec(cos(a),0,sin(a));
   const axis=vec(dir.x*cos(e),sin(e),dir.z*cos(e)),side=vec(-dir.z,0,dir.x).applyAxisAngle(axis,roll);
   const n=vec(dir.x*u(.11,.72),u(.59,1),dir.z*u(.16,.77)).normalize();
   const shade=color(col,.67),light=color(col,1.29);
   const p=(x,y)=>o.clone().addScaledVector(side,x*w).addScaledVector(axis,y*h);
   for(let j=0;j<4;j++){
    const s=j===1||j===2?1:0,t=j>=2?1:0,v=p(s-.5,t);
    if(t)v.y-=bend*h;
    put(b,v,t?light:shade,s,t,n,t*flutter)
   }
   if(fold){
    const q=p(0,.48);q.y+=bend*h*.76;
    put(b,q,col,.5,.48,n,.34*flutter);
    b.I.push(f,f+1,f+4, f+1,f+2,f+4, f+2,f+3,f+4, f+3,f,f+4)
   }else b.I.push(f,f+1,f+2,f,f+2,f+3)
  }
  function tassel(o,a,h,w,col,detail){
   const b=batch('willow'),norm=vec(cos(a)*.42,.82,sin(a)*.42).normalize();
   const strips=detail?7:5,A=u(-.43,.51),B=u(-.11,.11);
   const tipColor=color(0xc5cf72,.98),start=color(col,.71),end=color(col,1.34).lerp(tipColor,.35);
   for(let j=0;j<=strips;j++){
    const t=j/strips,bow=sin(PI*t);
    const c=offset(o,a,h*(.071*bow+B*t),-h*t),alpha=a+1.57+.6*sin(4*t+a)+A;
    const tint=start.clone().lerp(end,t),f=b.P.length/3;
    for(const v of [-1,1])put(b,offset(c,alpha,w*.5*v),tint,(v+1)/2,1-t,norm,t*.29,t*t*min(1.14,h*.61),flex(o.y));
    if(j)b.I.push(f-2,f-1,f,f-1,f+1,f)
   }
  }
  // Transport a bark seam along a bent, tapering spine. Each end is buried in its parent or ends in a fine tip.
  function stem(points,radii,sides,col,k='wood',rings=null){
   const b=batch(k),offset=u(0,1),flutes=[];
   for(let i=0;i<sides;i++)flutes.push(k==='wood'?u(.897,1.11):1);
   let xaxis=null,v=u(0,1);
   for(let j=0;j<points.length;j++){
    const o=points[j],p0=points[max(j-1,0)],p1=points[min(j+1,points.length-1)],dir=p1.clone().sub(p0).normalize();
    if(!xaxis||Math.abs(xaxis.dot(dir))>.976)xaxis=Math.abs(dir.z)<.86?vec(0,0,1):vec(1,0,0);
    xaxis.addScaledVector(dir,-xaxis.dot(dir)).normalize();
    const yaxis=dir.clone().cross(xaxis);
    v+=p0.distanceTo(o)*.82;
    b.seams.push(b.P.length/3,b.P.length/3+sides);
    for(let i=0;i<=sides;i++){
     const a=i*TAU/sides,rib=flutes[i%sides],radius=radii[j]*rib;
     const q=o.clone().addScaledVector(xaxis,cos(a)*radius).addScaledVector(yaxis,sin(a)*radius);
     const c=color(col,rib*(rings?rings[j]:j===0?.82:1));
     put(b,q,c,offset+i/sides,v);
     if(i&&j){const n=b.P.length/3-1;b.I.push(n-sides-2,n-sides-1,n,n,n-1,n-sides-2)}
    }
   }
   if(radii[radii.length-1]>.008){
    const last=b.P.length/3-sides-1;
    for(let i=1;i<sides-1;i++)b.I.push(last,last+i,last+i+1)
   }
  }
  function fork(a,b,jitter,width,tip,col,div=3,sides=4,bow=0){
   const pts=[a],rads=[width];
   for(let j=1;j<div;j++){
    const t=j/div,s=sin(t*PI),m=jitter*s,v=a.clone().lerp(b,t);
    v.x+=u(-m,m);v.z+=u(-m,m);v.y+=u(-m*.63,m*.63)+bow*s;
    pts.push(v);rads.push(tip+(width-tip)*(1-t))
   }
   pts.push(b);rads.push(tip);
   if(div>=4&&width>.012){
    const curved=new T.CatmullRomCurve3(pts).getPoints(div*2);
    stem(curved,curved.map((_,i)=>width+(tip-width)*i/(div*2)),sides,col)
   }else stem(pts,rads,sides,col);
   return pts
  }
 const hues={
   pine:[0x335744,0x547354,0x506b48,0x305d4f,0x586d4f,0x355948],
   maple:[0xa12c17,0xd84318,0xe05218,0xcd391a,0xf28c2b,0xd34c1c,0x9f2f1d],
   willow:[0x8bae67,0x68904c,0xa7c05e,0x5c8843,0x7ba155,0x568040],
   cassia:[0x456135,0x3f6536,0x5d793b,0x628441,0x49652f,0x2f5838],
   cherry:[0x994631,0xa94137,0xbd7160,0xa15c46,0xc76348,0xd97964],
   bamboo:[0x3d693e,0x4f7438,0x47714c,0x73924d,0x74904d,0x385b41]
  };
  function bamboo(o,H,w,lean,leanZ,detail){
   const count=detail?13:8,a0=u(0,TAU);
   for(let j=0;j<count;j++){
    const a=a0+j*2.397,rad=w*Math.sqrt(j/count),root=foot(o,offset(o,a,rad*.42,-.052));
    const length=H*(1-.21*j/count)*u(.89,1.04),reach=rad*u(.26,.68),bend=u(-.14,.17);
    const width=min(.071,H*u(.0051,.0098)),n=max(8,min(19,Math.round(length/.34)));
    const culm=pick([0x547144,0x809649,0x637a38,0x3f6a43,0x476343]);
    const nodes=[],rs=[],rings=[];
    function path(t){
     const r=t*(.52+.48*t),q=t*t*t;
     return vec(root.x+r*(lean+cos(a)*reach)+bend*w*q,root.y+length*t,root.z+r*(leanZ+sin(a)*reach)-bend*w*q)
    }
    for(let k=0;k<n;k++){
     const f=k/n,t=f+.044*sin(PI*f),size=width*(1-.76*f*f);
     for(const [dy,scale,bright] of [[0,1,.69],[.0019,1.16,1.79],[.0035,1.013,.99]]){
      nodes.push(path(t+dy));rs.push(size*scale);rings.push(bright)
     }
     if(t<.21||rnd()>.8&&t<.64)continue;
     const p=path(t+.002),angle=a+k*2.36+u(-.5,.5),L=w*u(.27,.51)*(1.13-.66*t),target=offset(p,angle,L,L*u(.49,.91));
     const elbow=p.clone().lerp(target,.4);elbow.y+=L*.16;
     stem([p,elbow,target],[size*.35,size*.176,.003],3,culm,'culm');
     const color0=pick(hues.bamboo),sprays=detail?5:4;
     for(let b=0;b<sprays;b++){
      const point=b===0?elbow:target,theta=angle+(b%2?1:-1)*u(.25,1.5),S=w*u(.28,.54);
      fan('bamboo',point,theta,u(-.24,1.06),S*1.3,S,color(color0,u(.69,1.19)+.22*f),u(-1.4,1.4),.26,1.23,detail)
     }
    }
    nodes.push(path(1));rs.push(.001);rings.push(1.13);
    stem(nodes,rs,detail?9:6,culm,'culm',rings)
   }
  }
  function tree(kind,x,y,z,H,w,lean=0,leanZ=0,detail=false){
   if(!hues[kind]&&kind!=='bare')throw Error('Unknown tree '+kind);
   stats.trees++;grade=y;stiff=kind==='bamboo'?1.41:kind==='pine'?.66:kind==='bare'?.56:1;
   const o=vec(x,y,z);
   if(kind==='bamboo'){bamboo(o,H,w,lean,leanZ,detail);return}
   const pine=kind==='pine',maple=kind==='maple',willow=kind==='willow',bare=kind==='bare',sweet=kind==='cassia',pink=kind==='cherry';
   const bark=pick(pine?[0x725742,0x584638,0x715442]:pink?[0x543d38,0x65443b]:bare?[0x635850,0x64584a,0x514842]:sweet?[0x73614d,0x705d49]:[0x635746,0x5c5246]);
   const t0=u(0,TAU),H0=H*(bare?.915:pine?.91:willow?.878:.866),trunkRadius=H*u(.89,1.13)*(pine?.038:bare?.024:.033);
   const N=detail?16:10,axis=[],radii=[],side=bark%2===1?1:-1;
   const wobble=pine?.106:bare?.074:sweet?.047:.065;
   for(let i=0;i<=N;i++){
    const t=i/N,f=pow(t,pine?1.28:1.46);
    const s=t*(1.16-.16*t),v=vec(x+lean*f+H*s*wobble*(sin(t*9+t0)+.29*sin(t*23+.7*t0)),
       i===0?y-.049:y+H0*t,z+leanZ*f+H*s*wobble*(.63*sin(t*13+side*t0)+.18*sin(t*26)));
    axis.push(v);radii.push(trunkRadius*(i===0?1.47:1)*(1-.955*t)*u(.95,1.09))
   }
   if(detail){
    const smooth=new T.CatmullRomCurve3(axis).getPoints(N*2);
    stem(smooth,smooth.map((_,i)=>i%2?(radii[(i-1)/2]+radii[(i+1)/2])*.5:radii[i/2]),11,bark)
   }else stem(axis,radii,8,bark);
   const roots=detail?7:4;
   for(let j=0;j<roots;j++){
    const a=j*2.436+t0,r=trunkRadius;
    const end=foot(o,offset(o,a+.19*sin(j*3.56+t0),r*u(1.64,3.88),-.068));
    const arm=axis[1].clone().lerp(o,.31),knuckle=foot(o,offset(o,a+.19,r*1.06,r*.48));
    const bend=offset(knuckle.clone().lerp(end,.59),a+PI*.5,r*.33*sin(j+.37*t0),r*.028);
    const control=[arm,knuckle,bend,end];
    if(detail)stem(new T.CatmullRomCurve3(control).getPoints(6),
       [.53,.54,.43,.30,.196,.108,.036].map(k=>r*k),7,bark);
    else stem(control,[r*.51,r*.405,r*.21,.009],4,bark)
   }
   if(bare){
    // A twig renews at the last fork, usually on the outer side of the bend.
    function branch(pt,a,e,len,r,level){
     const end=offset(pt,a,len*cos(e),len*sin(e));
     const parts=fork(pt,end,.058*len,r,max(.00196,r*.52),bark,level>1?4:level===1?2:1,level>1?5:3,-len*.063);
     if(level===0)return;
     const sign=rnd()<.5?-1:1,turn=u(.37,1.44)*sign;
     const joint=parts[level>1?2:1];
     branch(end,a-.44*turn,min(1.5,e+u(-.21,.52)),len*u(.51,.89),max(.0038,r*.53),level-1);
     branch(joint,a+turn,min(1.46,e+u(-.35,.66)),len*u(.46,.84),max(.0038,r*.52),level-1);
     if(detail&&level>=2&&rnd()<.74)branch(parts[3],a+u(1.38,2.43)*sign,u(.24,1.51),len*u(.41,.75),max(.0038,r*.42),level-2)
    }
    const num=detail?12:9;
    for(let j=0;j<num;j++){
     const f=j/(num-1),n=Math.round(N*(.28+.65*f)),a=t0+j*2.4+u(-.55,.55);
     const length=min(w*.485,H*.225)*(1-.72*f)*u(.63,1.22);
     branch(axis[n],a,u(.19,.79)+.45*f,length,radii[n]*u(.34,.67),detail?4:3)
    }
    const fin=axis[N],spine=axis[N-1];
    branch(fin,t0+.41,1.02,min(.29,w*.12),trunkRadius*.063,2);
    branch(spine,t0+2.68,1.19,min(.51,w*.18),trunkRadius*.074,2);
    return
   }
   const K=detail?(pine?12:14):sweet?11:9;
   for(let j=0;j<K;j++){
    let f=j/(K-1),a=t0+j*2.38+u(-.36,.36);
    const t=(pine?.31:sweet?.275:.32)+f*(pine?.62:.59),n=Math.round(N*t),root=axis[n];
    const reach=w*u(.48,.819)*(pine?1-.65*f:.83+.18*sin(PI*f)-.47*f*f);
    const top=vec(root.x+(lean*(.76*f+.24)-root.x+x)*.27,
      y+H*(pine?.397+.494*f:willow?.563+.31*f:sweet?.436+.402*f:.495+.368*f)+u(-.034,.029)*H,
      root.z+(leanZ*(.76*f+.24)-root.z+z)*.27);
    const end=offset(top,a,reach);
    const rb=max(.0044,radii[n]*u(.46,.69)),points=fork(root,end,reach*(pine?.16:.087),rb,rb*.174,bark,detail?6:4,detail?6:4,reach*(pine?-.136:-.036));
    const tips=detail?6:4,shade=pick(hues[kind]);
    for(let k=0;k<tips;k++){
     const factor=k/(tips-1),q=.31+.69*factor;
     const pos=points[Math.round((points.length-1)*q)],theta=a+(k%2?1:-1)*u(.57,1.46);
     const len=w*u(.19,.34)*(1-.35*f),height=min(H*.12,w*(pine?u(.055,.156):u(.09,.205)));
     const twig=offset(pos,theta,len,height);
     const side=fork(pos,twig,len*.148,rb*(.52-.36*factor),.0034,bark,detail?4:2,4,-len*.079);
     const c=rnd()<.29?pick(hues[kind]):shade,base=color(c,u(.81,1.22)*(.77+.53*f));
     const width=w*(pine?.352:willow?.292:pink?.278:sweet?.293:.312)*(detail?.797:1.08);
     const leafs=detail?(willow?6:13):willow?5:9;
     for(let m=0;m<leafs;m++){
      const ang=theta+m*2.399+u(-.45,.45),orig=m%3?twig:side[side.length-2],size=width*u(.73,1.21);
      const tint=color(base,u(.74,1.24));
      if(pine){
       fan('pine',orig,ang,u(.04,1.36),size*1.25,size*u(.46,.77),tint,u(-.34,.34),.066,.46,detail&&m%2===0)
      }else if(willow){
       const joint=offset(orig,ang,.49*size,.17*size);
       stem([orig,joint],[.009,.002],3,bark);
       fan('shrub',orig,ang,u(-.25,1.08),size*1.14,size,tint,u(-.56,.56),.14,.85);
       if(m%2===0){
        const L=min(w*u(.46,1.33),max(.21,joint.y-y-H*u(.119,.288)));
        tassel(joint,ang,L,L*u(.119,.181),tint,detail)
       }
      }else{
       const brushColor=maple&&m%4===0?color(0xe79027,u(.74,1.37)):tint;
       const roll=u(-1.41,1.41);
       fan(kind,orig,ang,u(-.6,1.29),size*1.22,size,brushColor,roll,.14,maple?1.09:.92,detail||m%3===0)
      }
     }
    }
   }
  }
 // Perforated limestone. A single continuous surface is drawn through a
  // warped field with a hollow centre and smaller wind-scoured passages.
  function limestone(x,y,z,rx,H,rz){
   const b=batch('stone'),X=19,Y=33,Z=17,L=X+1,R=L*(Y+1),M=R*(Z+1);
   const val=new Float32Array(M),cells=new Int32Array(M).fill(-1);
   const seed=u(0,TAU),mirror=rnd()<.5?-1:1,tilt=u(-.21,.21),yaw=u(-.62,.62);
   const hint=pick([0x9f9d93,0x9f9f99,0x8e9591,0x888c82]),bias=u(-.055,.08),off=u(-.047,.043);
   const soft=(a,b,k)=>min(a,b)-pow(max(k-Math.abs(a-b),0),2)*.25/k;
   const q0=-1.31,q1=-.238,D=2.62/X,E=1.46/Y,F=2.62/Z;
   function field(a,t,d){
    const s=mirror*(a+tilt*(t-.44))+.095*sin(19*t+d+seed)+.036*sin(7*d+2*a+19*t);
    const h=t+.023*sin(8*s+seed+6*d)+.012*sin(18*d+6*t);
    const w=d+.13*sin(6*s+9*h)+.09*sin(15*h-seed);
    const oval=(xc,yc,zc,l,m,n)=>Math.sqrt(((s-xc)/l)**2+((h-yc)/m)**2+((w-zc)/n)**2)-1;
    let f=soft(oval(-.064,.157,0,.89,.221,.84),oval(.055,.48,0,.63,.304,.62),.245);
    f=soft(f,oval(-.325,.717,.045,.451,.286,.53),.192);
    f=soft(f,oval(.329,.698,-.18,.47,.136,.47),.19);
    f=soft(f,oval(.602,.337,.14,.286,.193,.479),.275);
    f=soft(f,oval(-.68,.354,-.07,.22,.255,.363),.235);
    const opening=(cx,cy,dx,dy,ax,az)=>Math.sqrt(((s-cx+ax*w+.4*(h-cy))/dx)**2+((h-cy+az*w)/dy)**2)-1;
    const cut=opening(.051+bias,.461+off,.299,.142,.081,.028);
    const top=opening(-.28,.775+off*.3,.178,.078,-.197,.031);
    const side=opening(.466,.636,.134,.051,-.13,-.043);
    const veins=.064*sin(15*s+2.7*d+12*h)+.039*sin(27*d-12*h-seed)*cos(20*s+22*h);
    return max(f,-cut*.66,-top*.58,-side*.53)+veins*1.28
   }
   for(let k=0;k<=Z;k++)for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){
    val[i+j*L+k*R]=field(q0+i*D,q1+j*E,q0+k*F)
   }
   const S=[1,L,R],corners=[0,1,L,L+1,R,R+1,R+L,R+L+1];
   // A checkerboard of signs on a voxel face makes two limestone sheets
   // touch at a single edge. Join the nearer shoulder before triangulation.
   for(let pass=0;pass<8;pass++){
    let changed=false;
    for(let axis=0;axis<3;axis++){
     const u=S[axis],v=S[(axis+1)%3];
     for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
      const a=i+j*L+k*R,b=a+u,c=b+v,d=a+v,inside=val[a]<0;
      if((val[b]<0)===inside||(val[c]<0)!==inside||(val[d]<0)===inside)continue;
      const l=inside?b:a,r=inside?d:c;
      val[val[l]<val[r]?l:r]=-.018;changed=true
     }
    }
    if(!changed)break
   }
   for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
    const id=i+j*L+k*R;
    let mask=0;
    for(let a=0;a<8;a++)if(val[id+corners[a]]<0)mask|=1<<a;
    if(!mask||mask===255)continue;
    let Vx=0,Vy=0,Vz=0,count=0;
    for(let a=0;a<8;a++)for(let axis=0;axis<3;axis++){
     if(a&(1<<axis))continue;
     const sa=val[id+corners[a]],sb=val[id+corners[a]+S[axis]];
     if((sa<0)===(sb<0))continue;
     const t=sa/(sa-sb);
     Vx+=axis===0?t:a&1;Vy+=axis===1?t:(a>>1)&1;Vz+=axis===2?t:(a>>2)&1;count++
    }
    const a=q0+(i+Vx/count)*D,h=q1+(j+Vy/count)*E,d=q0+(k+Vz/count)*F;
    const point=vec(x+rx*(a*cos(yaw)-d*sin(yaw)),y+h*H,z+rz*(a*sin(yaw)+d*cos(yaw)));
    const moss=val[id+1+L]-val[id+1]>.09&&h>.11&&sin(7*h+3*a+2*d)<.39;
    const value=.63+.47*h+.16*sin(9*a+11*d)*sin(8*d+h*5);
    const c=color(moss?0x848a52:hint,value*u(.72,1.34));
    const A=b.P.length/3;cells[id]=A;
    put(b,point,c,a*.81+d*.54,h*1.65-d*.26);
    for(let axis=0;axis<3;axis++){
     if((val[id]<0)===(val[id+S[axis]]<0))continue;
     const U=S[(axis+1)%3],V=S[(axis+2)%3],B=cells[id-U],C=cells[id-U-V],D=cells[id-V];
     if(B<0||C<0||D<0)continue;
     if(val[id]<0)b.I.push(A,B,C,A,C,D);else b.I.push(A,D,C,A,C,B)
    }
   }
  }
  function stone(x,y,z,rx,h,rz,style=0){
   stats.stones++;
   if(style===1){limestone(x,y,z,rx,h,rz);return}
   const b=batch('stone'),large=max(rx,h,rz)>1.25,n=large?11:8,m=large?8:5;
   const hint=pick([0x8b8e88,0x868a7f,0x7b827b,0x9a968a,0x8b8f87,0x939384]);
   const moss=pick([0x737d47,0x788449,0x7c8541,0x606e38]);
   const t0=u(0,TAU),t1=u(0,TAU),sx=u(-.18,.18),sz=u(-.16,.16);
   const ribs=Array.from({length:n},()=>u(.81,1.11));
   const idx=b.P.length/3,o=vec(x,y,z);
   for(let j=0;j<=m;j++){
    const t=j/m,shape=style===2?.41+.59*sin((t*.86+.13)*PI)**.64:.69+.21*sin(PI*t)+.129*sin(10*t+t0);
    const radius=j===m?.36:shape;
    for(let i=0;i<n;i++){
     const a=i*TAU/n+t0+.12*sin(5*t+t1),r=ribs[i]*radius*u(.84,1.11);
     const q=cos(a)*r+sx*t,d=sin(a)*r+sz*t;
     const crest=.059*sin(a*2+t1)+.046*cos(a-t0),f=t*(1+crest)+u(-.024,.024);
     const pt=vec(x+q*rx,y+h*f-.036*(1-t),z+d*rz);
     if(t<.39&&heightAt){
      const low=foot(o,pt.clone(),1-t/.39);
      pt.y=min(pt.y,low.y)
     }
     const green=style===2?t>.58+.16*sin(2*a+t0):t>.78&&sin(a*2+t0)>.47;
     const tint=color(green?moss:hint,(.41+t*.76)*ribs[i]*u(.72,1.24));
     put(b,pt,tint,t0+q*rx*.79+d*rz*.46,f*h*.81+q*rx*.31);
     if(j){
      const A=idx+n*j+i,C=idx+n*j+(i+1)%n;
      b.I.push(A-n,A,C,C,C-n,A-n)
     }
    }
   }
   const base=b.P.length/3,top=base+1;
   put(b,vec(x,y-.035,z),color(hint,.4),t0,0);
   put(b,vec(x+sx*rx,y+h*1.028,z+sz*rz),color(style===2?moss:hint,1.03),t0+.71*sx*rx+.59*sz*rz,.81*h+.31*sx*rx);
   for(let i=0;i<n;i++){
    const a=idx+i,b0=idx+(i+1)%n;
    b.I.push(base,a,b0,top,b0+n*m,a+n*m)
   }
  }
 // Open cups and visible stamens stand clear of the leaves on the nearer bank.
  function flower(o,a,s,hue,tilt,detail=false){
   const b=batch('petal'),n=vec(cos(a)*sin(tilt),cos(tilt),sin(a)*sin(tilt));
   const I=vec(-sin(a),0,cos(a)),J=n.clone().cross(I);
   const col=color(hue,u(.87,1.34)),C=b.P.length/3;
   for(let i=0;i<4;i++){
    const x=i===1||i===2?1:0,y=i>1?1:0;
    const p=o.clone().addScaledVector(I,(x-.5)*s*2).addScaledVector(J,(y-.5)*s*2).addScaledVector(n,.44*s);
    put(b,p,color(col,1.16),x,y,n,.56)
   }
   put(b,o,color(col,.77),.5,.5,n,.42);
   b.I.push(C,C+1,C+4,C+1,C+2,C+4,C+2,C+3,C+4,C+3,C,C+4);
   if(detail){
    const r=batch('grass'),k=r.P.length/3,tone=color(0xfabf43,1.17);
    put(r,o.clone().addScaledVector(n,s*.34),tone,0,0,null,.42);
    for(let i=0;i<5;i++){
     const angle=i*TAU/5;
     const pt=o.clone().addScaledVector(I,s*.238*cos(angle)).addScaledVector(J,s*.238*sin(angle)).addScaledVector(n,s*.07);
     put(r,pt,tone,0,0,null,.42);
     r.I.push(k,k+i+1,k+(i+1)%5+1)
    }
   }
  }
  function stalk(points,width,col,endFlex=.42){
   const b=batch('grass');
   for(let k=0;k<2;k++){
    const a=k*PI*.5;
    for(let j=0;j<points.length;j++){
     const n=b.P.length/3,t=j/(points.length-1);
     for(const sign of [-1,1]){
      put(b,offset(points[j],a,width*sign*(1-.18*t)),color(col,.52+t*.64),0,0,null,endFlex*t)
     }
     if(j)b.I.push(n-2,n-1,n,n-1,n+1,n)
    }
   }
  }
  function shrub(x,y,z,r,kind=0){
   stats.shrubs++;grade=y;stiff=.41;
   const shade=pick([0x687d3a,0x778849,0x547141,0x6a7841,0x41633b,0x607e50]);
   const hue=[0,0xe33829,0xfff1d6,0xe781a2][kind];
   const o=vec(x,y-.021,z),n=kind?17:13;
   for(let j=0;j<n;j++){
    const a=j*2.393,L=r*(j/n)**.62,q=foot(o,offset(o,a,.29*L)),h=r*u(.84,1.17)*(1-.34*j/n);
    const e=1.45-1.03*(j/n),size=r*u(.88,1.26),c=color(shade,u(.83,1.13));
    fan('shrub',q,a,e,size,h,c,u(-.49,.49),.046,.52,j%2===0);
    if(hue&&j%3!==2){
     const bud=offset(q,a,h*cos(e)*.84,h*sin(e)*.80);
     const mid=q.clone().lerp(bud,.53);mid.y+=.034*r;
     stalk([q,mid,bud],.0077*r,shade);
     flower(bud,a,r*u(.059,.129),hue,PI*.5-e+.23,r>.51);
     if(j%2===0){
      const next=offset(bud,a+1.73,r*.137,-.042*r);
      stalk([mid,next],.0061*r,shade);
      flower(next,a+.59,r*u(.056,.101),hue,PI*.5-e+.21)
     }
    }
   }
  }
  function grass(x,y,z,h,kind=0){
   stats.grasses++;grade=y;stiff=.44;
   const o=vec(x,y-.013,z),b=batch('grass'),reed=kind===1,hue=[0,0,0xffc842,0xab8fe1,0xfff9da][kind];
   const main=pick(reed?[0x9b914f,0xb1a262,0x9fa463,0x9e9d4e]:[0x7c9447,0x728939,0x7c843e,0xa2a05b,0x536d36]);
   const N=reed?14:12;
   for(let i=0;i<N;i++){
    const k=b.P.length/3,a=i*2.416+u(-.23,.23),w=h*u(.011,.031)*(reed?.58:1);
    const base=foot(o,offset(o,a,h*u(.025,.18))),size=h*u(.52,1.06)*(reed?.72:kind===0?1:.67);
    const tip=offset(base,a,size*u(.22,.73),size*u(.41,.87));
    for(let j=0;j<3;j++){
     const f=j/3,mid=base.clone().lerp(tip,f*f*.54+f*.46);
     mid.y+=sin(PI*f)*size*.257;
     for(const s of [-1,1]){
      const pt=offset(mid,a+1.571+f*.71,w*s*(1-.67*f));
      put(b,pt,color(main,j?u(.73,1.16):.27),0,0,null,size*f)
     }
    }
    put(b,tip,color(main,1.31),0,0,null,size);
    b.I.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4,k+4,k+3,k+5,k+4,k+5,k+6)
   }
   if(reed||hue){
    const stems=reed?3:4;
    for(let i=0;i<stems;i++){
     const a=u(0,TAU),L=h*u(.69,1.07),head=offset(o,a,h*u(.06,.33),L*(reed?.749:1));
     const mid=o.clone().lerp(head,.56);mid.y+=.07*h;
     const width=reed?.0042*h:.0062*h;
     stalk([o,mid,head],width,main,reed?0:.42);
     if(reed){
      const col=color(0xf1dfba,u(.78,1.12));
      fan('reed',head,a,1.25,.105*L,.31*L,col,0,.1,.75);
      fan('reed',head,a,1.25,.099*L,.31*L,col,1.57,.1,.75)
     }else flower(head,a,L*u(.061,.115),hue,u(.14,1.18),false)
    }
   }
  }
  plot({tree,stone,shrub,grass});
  for(const b of batches.values()){
   const geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.Float32BufferAttribute(b.P,3));
   geom.setAttribute('color',new T.Float32BufferAttribute(b.C,3));
   geom.setAttribute('uv',new T.Float32BufferAttribute(b.U,2));
   if(b.W.length)geom.setAttribute('spring',new T.Float32BufferAttribute(b.W,3));
   geom.setIndex(b.I);
   if(b.N.length)geom.setAttribute('normal',new T.Float32BufferAttribute(b.N,3));
   else geom.computeVertexNormals();
   if(b.seams.length){
    const N=geom.attributes.normal,V=vec(0,0,0),W=vec(0,0,0);
    for(let i=0;i<b.seams.length;i+=2){
     const p=b.seams[i],q=b.seams[i+1];
     V.fromBufferAttribute(N,p).add(W.fromBufferAttribute(N,q)).normalize();
     N.setXYZ(p,V.x,V.y,V.z);N.setXYZ(q,V.x,V.y,V.z)
    }
   }
   const mesh=new T.Mesh(geom,material(b.key));
   mesh.name='园植 · '+b.key;mesh.receiveShadow=true;mesh.castShadow=b.key!=='petal'&&b.key!=='grass';
   parent.add(mesh);stats.triangles+=b.I.length/3;stats.vertices+=b.P.length/3;stats.draws++
  }
  parent.userData.groveStats=stats;return stats
 }
}

// These stone paths and their shoulder elevations share a single centreline.
const routesBySite={
 2:[
   [[[0,-.36],[0,-3.38],[.254,-6.33],[0,-10.12],[0,-12.47],[-.92,-14.41],[-.66,-17.53],[.9,-19.7],[3.9,-20.85],[6.5,-20.32]],1.88],
   [[[.25,-6.25],[3.88,-5.53],[6.4,-6.14]],1.35,0x968f73,1],
 ],
 4:[
   [[[0,-.5],[.1,-3.4],[1.78,-6.55],[1.42,-9.2],[1.93,-11.59],[3.48,-13.4],[5.14,-14.69]],1.52,0xb19b7a],
   [[[1.42,-9.28],[.53,-10.76],[-.89,-11.69]],1.45,0xa29877,1],
   [[[-6.18,-11.74],[-7.39,-13.42],[-6.66,-15.46],[-7,-18.36],[-6.86,-20.35]],1.43,0xa59876],
 ],
 6:[
   [[[0,-.38],[0,-3.29],[.3,-5.36],[-.8,-8.2],[-2.26,-10.9],[-4.7,-13.82],[-3.28,-15.87],[-1.26,-17.34],[1.65,-19.04],[1.98,-21.08]],1.18,0x888b77,1],
 ],
};
function makeHighlight(site){
 const {T,id,h,tools,deck,link,steps,hall,seat,path,block,surface,fields:f,joinery:b,gardenLight:lamp,fx}=site;
 const pi=Math.PI,{abs,min,max,cos,sin}=Math;
 const rail=(x,z,X,Z,y,opt)=>{site.guard([x,y,z],[X,y,Z]);b.rail([x,y,z],[X,y,Z],opt)};
 const entry=()=>{deck(0,-2.45,5.8,4.85,.32,{stone:true});};
 const brickWall=(x,z,x1,z1,y=.28,high=2.46)=>{
  const w=Math.hypot(x1-x,z1-z),a=(d,t=0)=>[x+(x1-x)*t,y+d,z+(z1-z)*t];
  b.beam(a(high*.5),a(high*.5,1),.307,high,0xede6cf,0);
  for(const [o,l,g,c] of [[.1,.24,.372,0x777765],[high-.081,.074,.384,0xb3a787],[high,.117,.548,0x35403c],[high+.13,.218,.368,0x273438]]){
    b.beam(a(o),a(o,1),g,l,c,0)
  }
  const n=Math.round(w/.141);
  for(let i=0;i<=n;i++){
    const [X,Y,Z]=a(high+.087,i/n);
    for(const s of [-1,1])b.rod([X,Y+.136,Z],[X+s*.307*(z1-z)/w,Y-.014,Z-s*.307*(x1-x)/w],.055,.061,0x46514c,0,6)
  }
 };
 if(id===1){
  deck(0,-2.56,5.7,4.58,.32,{stone:true});
  link([0,.32,-4.85],[-5.08,2.11,-10.63],2.13,'stoneStairs',true,{n:21});
  deck(-5.07,-12.2,3.35,3.18,2.11,{stone:true});
  rail(-6.63,-10.71,-6.63,-13.67,2.11,{stone:true});rail(-6.63,-13.67,-3.55,-13.67,2.11,{stone:true});
  link([-3.4,2.11,-12.2],[3.52,2.11,-12.2],1.93,'rope',true);
  deck(5,-12.2,2.97,3.17,2.11,{stone:true});
  rail(6.33,-10.72,6.33,-13.65,2.11,{stone:true});rail(6.33,-10.72,3.62,-10.72,2.11,{stone:true});
  link([5,2.11,-13.78],[5,3.52,-16.4],2.24,'stoneStairs',true,{n:9});
  deck(5.5,-20.49,8.2,8.2,3.52,{stone:true});
  hall('pagoda',5.82,3.52,-21.09);
  rail(1.48,-16.47,3.75,-16.47,3.52,{stone:true});rail(6.24,-16.47,9.52,-16.47,3.52,{stone:true});
  rail(1.48,-16.47,1.48,-24.42,3.52,{stone:true});rail(9.52,-16.47,9.52,-24.42,3.52,{stone:true});rail(1.48,-24.42,9.52,-24.42,3.52,{stone:true});
  lamp(-2.36,-4.38,.89,.322);lamp(2.27,-4.24,.8,.322);lamp(-6.22,-13.18,.76,2.11);lamp(6.02,-11.2,.85,2.11);
  fx.fall(site,-1.3,-19.44,8.25);
 }
 if(id===2){
  hall('gate',0,.29,-10.1);
  for(const sign of [-1,1]){
   brickWall(6*sign,-10.1,12*sign,-10.1);
   block(9*sign,-10.1,3.25,.41,false);
   brickWall(10.7*sign,0,10.7*sign,-22.72,.21,2.04)
  }
  brickWall(-10.8,-22.72,10.8,-22.72,.24,1.87);
  path(...routesBySite[id][0]);
  path(...routesBySite[id][1]);
  seat(5.15,-7.23,2.08);seat(5.97,-21.88,2.46);
  lamp(-1.38,-4.03,.91);lamp(1.324,-8.72,.76);lamp(1.25,-12.08,.85);lamp(2.07,-21.84,.8);
  steps([[-.57,-6.29],[-2.41,-6.28],[-4.88,-5.99],[-7.17,-5.64],[-8.22,-5.41]],.672);
  fx.petals(site,0xffc74e,[[-3.82,-4.12,4.4],[3.1,-7.36,4.75],[-3.08,-16.65,5.14],[6.7,-13,4.7]],155,.035)
 }
 if(id===3){
  entry();
  link([0,.32,-4.86],[0,.49,-6.28],2.03,'plank',true);
  deck(.8,-7.25,3.61,1.95,.49,{flip:true});
  rail(-.94,-6.36,-.94,-8.12,.49);rail(-.94,-8.12,.61,-8.12,.49);rail(2.53,-6.36,2.53,-8.12,.49);rail(.99,-6.36,2.49,-6.36,.49);
  link([1.6,.49,-8.22],[1.6,.55,-10],1.98,'plank',true);
  deck(1.6,-14.5,11.84,9,.55);
  hall('tea',1.6,.55,-15);
  for(const s of [-1,1]){
   rail(1.6+s*1.09,-10.097,1.6+s*5.82,-10.097,.55,{lattice:true});
   rail(1.6+s*5.82,-10.097,1.6+s*5.82,-18.9,.55,{lattice:true})
  }
  rail(-4.21,-18.91,7.42,-18.91,.55,{h:.66});
  lamp(-2.49,-4.12,.94,.32);lamp(2.4,-4.11,.83,.32);lamp(-3.56,-10.74,.877,.55);
  fx.petals(site,0xffdbc9,[[-3.46,-6.96,5.69],[4.87,-4.78,5.31],[-3.6,-17.94,5.27]],92,.068);
 }
 if(id===4){
  hall('hut',5.1,1.023,-17.34);
  f.box(5.1,.94,-17.34,6.47,.16,4.58,0x83705b);
  path(...routesBySite[id][0]);
  path(...routesBySite[id][1]);
  link([-.91,.396,-11.74],[-6.24,.39,-11.74],1.79,'plank',true,{sag:.241,inset:.103});
  path(...routesBySite[id][2]);
  seat(-8.38,-18.23,2.4,pi/2);
  lamp(-.893,-6.78,.74);
  fx.smoke(site,7.35,5.25,-18);
 }
 if(id===5){
  entry();
  link([0,.32,-4.863],[0,2.11,-8.55],2.46,'stairs',true,{n:11,red:true});
  deck(1.3,-9.65,5.06,2.21,2.11,{flip:true,red:true});
  rail(-1.16,-8.63,-1.16,-10.68,2.11,{red:true,lattice:true});
  rail(3.75,-8.63,3.75,-10.68,2.11,{red:true,lattice:true});
  rail(1.24,-8.63,3.75,-8.63,2.11,{red:true,lattice:true});
  rail(1.39,-10.68,-1.16,-10.68,2.11,{red:true,lattice:true});
  link([2.6,2.11,-10.75],[2.6,3.9,-14.06],2.45,'stairs',true,{n:11,red:true});
  deck(2.6,-18.36,11.58,8.62,3.9,{red:true,post:false});
  hall('tower',2.6,3.9,-18.6);
  for(const s of [-1,1]){
   const x=2.6+s*5.687;
   rail(2.6+s*1.31,-14.14,x,-14.14,3.9,{red:true,lattice:true});
   rail(x,-14.14,x,-22.6,3.9,{red:true,lattice:true});
   for(const z of [-14.44,-18.36,-22.26]){
    b.rod([x-s*.27,-.48,z],[x-s*.27,3.79,z],.17,.141,0x48261d,1,10);
    b.rod([x-s*.27,-.48,z],[x-s*.27,.47,z],.253,.221,0x736d60,0,10)
   }
  }
  rail(-3.08,-22.6,8.28,-22.6,3.9,{red:true,lattice:true});
  lamp(-2.18,-4.13,1.024,.32);lamp(2.18,-4.13,1.024,.32);
  fx.sail(site,-5.05,-13,.74,true);
  fx.petals(site,0xe89449,[[-6,-9,5.65],[6,-5,6.21]],39,.101)
 }
 if(id===6){
  path(...routesBySite[id][0]);
  for(const [x,z,s] of [[-1.68,-4.15,.9],[.81,-7.76,.79],[-3.35,-10.76,.935],[-3.31,-13.99,.79],[-2.77,-17.67,.866],[2.99,-20.37,.93]]){
   lamp(x,z,s)
  }
  seat(-5.86,-14.52,2.37,pi*.405);
  seat(.12,-20.46,2.49,-.86);
  fx.glints(site,[[-1,-9],[1,-13.2],[-5.46,-14],[-.84,-17.96],[1.23,-20.09]],132);
 }
 if(id===7){
  deck(0,-2.42,4.72,4.37,.32,{stone:true});
  steps([[0,-4.5],[.56,-6],[.22,-7.83],[-1.52,-10.91],[-2.45,-12.32]],.82);
  steps([[-2.4,-12.31],[-.22,-14.07],[1.51,-16.26],[2.07,-18.31],[3.57,-20.03]],.82);
  deck(3.31,-21.97,3.313,3.78,.273,{post:true});
  lamp(-1.86,-4.11,.84,.32);lamp(-3.44,-11.06,.76);lamp(4.67,-20.48,.714,.276);
  fx.sail(site,-4,-31.82,1.29,false);
  fx.lanterns(site);
 }
}

// Hand-set specimen trees anchor each composition. Lower growth follows the
// waterline and thins out near the footpaths.
function drawGarden(site,brush){
 const {id,h,block,seed:r}=site;
 const {abs,max,min,sin,cos,sqrt,hypot,PI}=Math;
 const u=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)];
 const trees=[],stonePositions=[],bushes=[];
 function tree(kind,x,z,H,w,dx=0,dz=0,hero=false,y=h(x,z)){
   if(y<-.012){
    brush.stone(x,y-.15,z,1.14,-y+.31,1.22,2);y=.134
   }
   brush.tree(kind,x,y-.044,z,H,w,dx,dz,hero);
   const radius=kind==='bamboo'?.58*w+.26+.13*hypot(dx,dz):kind==='pine'?.39+.038*H:kind==='bare'?.305+.023*H:.325+.028*H;
   if(y+1.4>site.foot(x,z))block(x+.11*dx,z+.11*dz,radius);
   trees.push([x,z,radius]);
 }
 function stone(x,z,rx,H,rz,kind=2,y=h(x,z),solid=true){
   brush.stone(x,y-.086,z,rx,H,rz,kind);
   if(solid&&y+H>site.foot(x,z)+.28&&H>.432)block(x,z,rx*.84+.18,rz*.84+.18);
   stonePositions.push([x,z,rx,rz])
 }
 const bulb=(x,z,radius=.5,k=0)=>{const y=h(x,z);if(y>-.035){brush.shrub(x,y-.038,z,radius,k);bushes.push([x,z,radius])}};
 const grass=(x,z,H,kind=0)=>brush.grass(x,h(x,z)-.027,z,H,kind);
 const boundary=(coords,kinds,lo=3.67,hi=7.6)=>{
  for(const [x,z] of coords){
   const kind=pick(kinds),H=u(lo,hi);
   tree(kind,x,z,H,H*(kind==='bamboo'?u(.154,.238):u(.26,.376)),u(-.84,.76),u(-.56,.67))
  }
 };
 const cluster=(x,z,w,d,count,H=1.3)=>{
  for(let i=0;i<count;i++){
   const a=u(0,6.283),j=sqrt(r()),zx=x+w*j*cos(a),zz=z+d*j*sin(a);
   if(h(zx,zz)>.063)bulb(zx,zz,u(.244,.685),i%3===0?pick([1,2,3]):0)
  }
 };
 const nearby=(x,z)=>site.inPath(x,z,.39)||site.special(x,z)!=null||atlas[id].places.some(([,a,b])=>(x-a)**2+(z-b)**2<1.4);
 function edgeLine(x,z,w,d,count,k,h1,h2){
  for(let i=0;i<count;i++){
   let a=x+u(-w,w),b=z+u(-d,d);if(nearby(a,b)||h(a,b)<-.15||h(a,b)>.67)continue;
   grass(a,b,u(h1,h2),k)
  }
 }
 if(id===1){
  tree('pine',4.12,-4.08,6.83,2.51,-1.36,-.31,true);
  tree('pine',-7.23,-10.15,6.96,2.64,1.05,.52,true);
  tree('maple',-4.72,-3.61,4.75,2.13,1.11,-.25,true);
  tree('pine',10.58,-16.84,6.21,2.61,-1.17,.09);
  for(let s of [-1,1])for(let i=0;i<11;i++){
    const x=s*u(11.96,16.44),z=u(-25,-5);
    const high=u(2.1,5.21)+1.01*sin(z*2.14);
    stone(x,z,u(1.53,3.38),high,u(1.33,2.44),0,h(x,z)-.29,false);
    if(i%3===0&&h(x,z)>.24)tree('pine',x,z,u(3.2,5.41),1.63,-s*.71,0,false,h(x,z)+high*.695)
  }
  for(const [x,y,z,H,w] of [[-5.06,6.62,-20.92,3.91,1.76],[-8.16,7.87,-21.5,3.66,1.76],[-3.66,5.04,-20.61,2.77,1.32],[.37,6.73,-21.11,3.64,1.65],[-6.56,2.43,-17,3.14,1.39],[-8.6,4.84,-17.65,4.07,1.53],[9.74,4.84,-15.24,4,1.65],[8.52,3.14,-14.21,3.69,1.69]]){
    tree('pine',x,z,H,w,-.23*x*.48,.28,true,y)
  }
  for(let i=0;i<37;i++){
    const x=pick([-1,1])*u(1.83,4.52)-1.28,z=u(-20.41,-17.25);
    stone(x,z,u(.46,1.4),u(.48,1.88),u(.546,1.63),2,-.347,false)
  }
  for(const [x,z,H,w] of [[-4.89,-21.2,5.28,1.78],[.9,-20.72,2.449,.81],[-3.72,-17.3,2.17,1.64],[-2.62,-17.76,1.386,1.3],[1.02,-17.34,2.34,1.661]]){
    stone(x,z,w,H,1.271,0,-.44,false)
  }
  boundary([[-9,-15.8],[-7.25,-17],[-6.9,-22],[10.24,-9],[8.62,-6.55],[11.01,-21.19]],['pine','pine','maple']);
  cluster(-4,-4,2,1.2,9);cluster(3.6,-3.48,1.26,.81,9)
 }
 if(id===2){
  tree('cassia',-3.83,-3.69,5.68,2.96,1.72,-.79,true);
  tree('cassia',3.69,-7.82,5.28,2.43,-.74,.35,true);
  tree('cassia',-3.13,-16.58,6.74,3.02,1.14,.57,true);
  tree('willow',6.27,-12.74,5.05,2.43,-.67,-.24);
  tree('cassia',6.44,-12.03,5.35,2.14,.57,-.42);
  tree('maple',-6.37,-12.36,5.36,2.33,-.55,.32);
  tree('pine',-7.32,-6.87,4.57,1.88,1.17,-.1);
  boundary([[-8.57,-2.27],[9.11,-4.8],[-9.27,-14.32],[-7.82,-20.51],[9.27,-17.36],[1.47,-21.41],[-1.32,-20.69]],['bamboo','cassia','pine']);
  boundary([[-13,-6.2],[-13,-15.3],[12.35,-8],[13.91,-19],[-13.65,-2]],['bamboo','pine','cassia'],6.24,9.15);
  stone(-5.34,-7.66,.756,2.496,.655,1);
  stone(3.79,-15.84,.814,2.661,.61,1);
  stone(2.08,-12.7,.594,1.522,.48,1);
  stone(3.9,-4.29,.97,2.126,.621,1);
  cluster(3.96,-4.12,1.64,.7,9);cluster(-4.92,-3.43,2.18,.68,10);
  cluster(-3.69,-16.53,1.67,1.32,8);cluster(7.88,-12.28,1.6,.51,10);
  for(let i=0;i<62;i++){
   const near=i%2===0,a=u(-PI,PI);
   const x=near?-4.5+3.31*cos(a):4.3+4.42*cos(a),z=near?-6.28+2.42*sin(a):-16.42+3.44*sin(a);
   if(!nearby(x,z)&&Math.abs(z+6.3)>.58)stone(x,z,u(.16,.44),u(.29,.71),u(.23,.61),2)
  }
 }
 if(id===3){
  tree('cherry',-3.78,-5.83,5.82,2.89,.77,.32,true);
  tree('bamboo',3.37,-4.3,5.78,1.28,-.77,.23,true);
  tree('bamboo',-3.52,-3.22,6.41,1.32,.83,.43,true);
  tree('cherry',4.93,-4.38,5.36,2.42,-.6,-.97,true);
  tree('pine',-.72,-22.35,5.24,2.32,.75,-.06,true);
  tree('cherry',5.18,-22.97,4.68,2.3,-.72,-.51);
  boundary([[-7.98,-5.67],[-6.1,-8.13],[-6.41,-11],[-7.94,-14.1],[-5.81,-17.91],[-8.44,-20.6],[-4.94,-21.44],[7.84,-8.41],[9.54,-11.17],[9.26,-16.94],[8.05,-19.68],[7.39,-6.67]],['bamboo','bamboo','bamboo','willow','cherry'],4.72,8.9);
  cluster(4.7,-3.4,1.6,.72,12);
  cluster(-6.81,-11.6,1.58,3.82,12);
  stone(5.49,-5.8,.796,2.88,.726,1);
  stone(-5.28,-10.24,.942,2.54,.725,1);
  for(let i=0;i<28;i++){
    const x=pick([-1,1])*u(4.69,6.31),z=u(-10,-3.5);
    stone(x,z,u(.281,.926),u(.53,1.27),u(.47,.911),2)
  }
 }
 if(id===4){
  tree('cherry',4.834,-4.88,5.6,2.69,-.926,.44,true);
  tree('willow',-5.36,-6.9,4.3,1.92,-.92,.48,true);
  tree('bare',-9.66,-17.35,6.62,2.83,1.1,.31,true);
  tree('cherry',9.41,-15.04,5.83,2.77,-.32,.28);
  tree('bare',1.24,-17.39,6.87,2.73,.24,-.17);
  boundary([[10.91,-10.66],[11.34,-5.13],[12.64,-16.86],[8.58,-20.79],[4.69,-21.8],[-11.74,-6.03],[-13.41,-10.85]],['pine','cassia','cherry','bare'],3.77,6.83);
  cluster(9.25,-14.67,1.41,1,12);
  cluster(-9.43,-18.31,1.47,1.92,7);
  const meadow=(x,z,w,d,k)=>{
   for(let i=0;i<210;i++){
     const X=x+u(-w,w),Z=z+u(-d,d);
     if(h(X,Z)>.063&&!nearby(X,Z))grass(X,Z,u(.328,.799),r()<.77?k:0)
   }
  };
  meadow(7.34,-9.38,4.98,3.22,2);meadow(-8.67,-7.39,4.34,2.58,4);meadow(-10.25,-14.52,2.54,2.59,2);
  for(let i=0;i<43;i++){
    const z=u(-22,-3.89),x=-3.68-1.71*sin(.47*(z+11.74))+pick([-1,1])*u(1.38,1.97);
    if(!nearby(x,z))stone(x,z,u(.213,.571),u(.256,.66),u(.284,.631))
  }
 }
 if(id===5){
  tree('maple',-4.03,-4.05,6.71,2.96,.98,-.43,true);
  tree('maple',4.54,-3.91,5.4,2.69,-.625,.21,true);
  tree('maple',-7.55,-9.39,6.25,2.85,.94,.41,true);
  tree('pine',9.3,-8.09,7.54,3.44,-1.6,.03,true);
  boundary([[-10.49,-5.1],[-11.62,-10.39],[-8.34,-13.12],[-10.24,-14.33],[-10.78,-21.49],[11.21,-7.99],[8.34,-5.87],[13.78,-4.46],[13.37,-10.09]],['pine','maple','maple','bare'],4.05,8.52);
  for(let i=0;i<38;i++){
    const x=pick([-1,1])*u(6.667,10.53),z=u(-14.69,-5.72);
    stone(x,z,u(.48,1.28),u(.71,2.29),u(.665,1.67))
  }
  cluster(-3.97,-3.4,1.21,1,9);cluster(4.71,-3.06,1.03,1.26,9)
 }
 if(id===6){
  tree('bare',-2.149,-6.15,7.21,2.97,-.65,-.37,true);
  tree('bare',1.32,-10.28,6.62,2.87,-.92,.323,true);
  tree('bare',-1.09,-12.62,5.87,2.54,.44,-.44,true);
  tree('bare',-6.14,-15.94,7.71,3.82,1.14,-.21,true);
  tree('bare',.623,-16.67,7.226,3.287,-.46,.71,true);
  tree('bare',-1.93,-20.73,6.57,3.16,.52,.53,true);
  tree('bare',4.42,-4.26,6.31,3.21,-1.13,.34,true);
  boundary([[-6.87,-3],[-11.12,-5.32],[-12.96,-8.34],[-10.34,-14.16],[-8.48,-19.62],[10.87,-6.14],[8.49,-9.51],[12.29,-14.93],[-5.54,-21.59]],['pine','bare','bare','bare'],4.87,8.66);
  edgeLine(1,-10.5,1.46,2.27,23,1,.63,1.16);
  edgeLine(-5.73,-12.77,2.63,.72,12,1,.64,1.12);
  for(let i=0;i<23;i++){
    const x=pick([-1,1])*u(2.31,5.3),z=u(-11.62,-5.26);
    if(!nearby(x,z)&&h(x,z)<.18)stone(x,z,u(.33,.99),u(.366,1.46),u(.296,.835))
  }
 } 
 if(id===7){
  tree('bare',-4.27,-12.61,6.89,3.38,.72,.38,true);
  tree('bare',-3.77,-13.39,4.888,2,.916,.09,true);
  tree('willow',-3.17,-3.81,4.76,2.53,-.95,-.26,true);
  tree('pine',6.03,-21.353,4.531,2.163,-1.12,-.52,true);
  boundary([[-11.89,-16.79],[-10.81,-21.68],[11.58,-9.86],[14.32,-12.34]],['pine','bare','willow'],4.53,6.32);
  for(const [x,z,w,d,n] of [[-3.77,-3.42,1.32,1.29,16],[3.28,-3.64,1.74,1.34,19],[-5.42,-11.37,1.46,1.35,23],[-1.08,-11.62,1.36,1.97,11],[5.68,-21.95,1.13,1.58,19],[1.54,-20.19,1.32,1.268,11]]){
    edgeLine(x,z,w,d,n,1,.67,1.46)
  }
  for(let i=0;i<50;i++){
    const x=pick([-1,1])*u(3.95,6.77),z=u(-13.4,-5.21);
    if(!nearby(x,z))stone(x,z,u(.286,.962),u(.56,1.97),u(.29,.73))
  }
 }
 // Outward shores are unwalkable rock fields. Keep one clean horizon aperture.
 for(let i=0;i<92;i++){
  const x=pick([-1,1])*u(10.64,16.93),z=u(-25.91,-1.3),y=h(x,z);if(id===2)continue;
  if(y<-.55&&r()<.74)continue;
  stone(x,z,u(.38,1.4),u(.76,2.792)*(id===7?.46:1),u(.45,1.61),r()<.37?0:2);
 }
 for(let j=0;j<469;j++){
   const x=u(-15.2,15.2),z=u(-25.68,-.45),y=h(x,z);
   if(y<-.112||Math.abs(x)<1.4&&z>-8||nearby(x,z))continue;
   if(id===3&&x>-4.35&&x<7.58&&z<-9.8&&z>-19.15)continue;
   if(id===4&&abs(x-5.1)<3.43&&abs(z+17.34)<2.67)continue;
   if(id===2&&abs(z+10.1)<.46)continue;
   if(y<.126&&r()<.75)grass(x,z,u(.566,1.08),1);
   else if((abs(x)>6.7||z<-20)&&r()<.28)bulb(x,z,u(.269,.838),r()<.23?pick([1,2,3]):0);
   else if(!site.valid(x,z)||r()<.33)grass(x,z,u(.148,.44),r()<.37?pick([2,3,4]):0)
 }
 site.trunks=trees;site.rocks=stonePositions
}

// An exposed granite bluff below the pass: a stratified mesh with split
// seams, moss shelves and a channel worn back into the upper rim.
function makeRavine(site){
 const {T,phase,grove,seed:r,tools}=site,{sin:S,cos:C,max,min,exp,abs:A,hypot}=Math;
 const {rgb}=tools,pos=[],uv=[],shade=[],idx=[];
 function leftFace(points,n,H){
  const start=pos.length/3;
  for(let j=0;j<=H;j++){
   const v=j/H;
   for(let i=0;i<=n;i++){
    const [x,y,z,noise,moss]=points(i/n,v);
    pos.push(x,y,z);uv.push((x+z*.11+y*.146)*.51,y*.253+z*.09);
    const tone=rgb(moss?0x718143:0x77796e,Math.max(.106,.44+.565*v+noise));
    shade.push(...tone);
    if(i&&j){
     const k=start+j*(n+1)+i;
     idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
   }
  }
 }
 function cliff(u,v){
   const x=-13.1+14.64*u;
   const y=8.71+.61*S(2.13*x+S(.744*x))+.36*C(1.3*x)+.057*C(7.62*x)+.54*S(.64*x);
   const abs=A(x+1.3),cut=min(1,max(0,(abs-.78)*1.02));
   const top=8.11+(y-8.11)*cut;
   const q=v*top;
   const noise=.61*S(3.21*x+.81*v)+.44*S(5.72*x+2.6*v+S(2.2*v))+.103*C(19.32*x-5.62*v)+.056*C(38*x+1.97*v);
   const seam=.38*C(q*2.18+.5*x)+.23*C(q*3.28-.16*x+S(x)*.4);
   const overhang=S(q*1.26+S(.61*x))*S(x*.58);
   const d=noise+seam*.32+overhang*.62;
   let z=-22.16+.96*S(v*3.14)+d-1.3*C(x*.88);
   if(abs<2.78){
      let f=min(1,max(0,(abs-1.24)/1.42));f=f*f*(3-2*f);
      z=(-20.86+.115*noise+.19*(1-v)+.55*cut)*(1-f)+f*z
   }
   return [x+.237*S(v*5.11+x)+.063*r(),-.84+v*(top+.86)+.103*(r()-.5),z+.087*r(),.176*d+.197*seam+.15*r(),seam>.499||v>.903&&noise>.1]
 }
 leftFace(cliff,204,53);
 for(const [cx,cz,y,radius,lean] of [[-8,-21.36,9.925,2.03,.47],[-5.39,-21.25,7.43,1.286,-.27],[-3.94,-20.89,5.56,1.36,-.042],[.54,-21.51,7.05,.98,.085],[-6.84,-17.73,3.73,1.96,-.13],[-9.46,-17.56,7.44,2.654,.034],[10.86,-16.87,6.53,2.46,.095],[8.68,-14.21,3.72,1.83,.19],[-10.15,-10.46,5.43,2.67,-.178]]){
  leftFace((u,v)=>{
    const a=u*Math.PI*2;
    const split=.18*S(9*a+v*1.7)+.13*C(4*a+S(v*5))+.048*S(32*a-4*v);
    const shelf=.13*C(17*v+a*.13)+.087*S(36*v+2*S(a))+.031*C(76*v);
    const scale=(.783+split+shelf+.16*S(v*3.21))*(1-.66*v**7);
    const rx=radius*(scale+.045*(r()-.5));
    const x=cx+rx*C(a)+lean*v,z=cz+.8*rx*S(a);
    return [x,(y+.36)*v-.36+v**1.5*(.234*S(4*a)+.046*r()+.126*C(a)),z,.181*r()+.56*split+.95*shelf,shelf>.123||v>.89&&shelf>.01]
  },64,29)
 }
 const g=new T.BufferGeometry();
 for(const [k,a,item] of [['position',pos,3],['uv',uv,2],['color',shade,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,item));
 g.setIndex(idx);g.computeVertexNormals();
 const m=new T.MeshLambertMaterial({map:tools.stoneMat,vertexColors:true,side:T.DoubleSide});
 const o=new T.Mesh(g,m);o.name='山壁 · 瀑槽';o.castShadow=o.receiveShadow=true;
 grove.add(o);site.cleanup.push(()=>m.dispose())
}
function makeFall(site,pond,sprite,x,z,height){
 const {T,phase,seed:r}=site;makeRavine(site);
 const layer=site.water;
 const vert=`
  varying vec2 p;uniform float time;
  void main(){
    p=uv;
    vec3 pos=position;
    pos.x+=.024*sin(time*4.+p.x*8.+p.y*13.)*(1.-p.y);
    pos.z+=.014*sin(time*1.5+8.*p.x+p.y*5.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }`;
 const frag=`
   varying vec2 p;uniform float time;
   float hash(vec2 k){vec3 b=fract(vec3(k.xyx)*vec3(.0947,.1154,.1272));b+=dot(b,b.zyx+32.64);return fract((b.x+b.z)*b.y);}
   float field(vec2 k){vec2 i=floor(k),u=fract(k);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1.)),u.x),u.y);}
   void main(){
     float x=p.x, y=sqrt(max(.001,1.03-p.y))-.69*time;
     float arch=field(vec2(x*8.2,y*2.6));
     float stream=field(vec2(x*24.+arch*1.39,y*4.35));
     float foam=field(vec2(x*79.+arch*4.7,y*8.27));
     float spray=field(vec2(x*83.+arch*8.4,y*51.));
     float edge=.64-.24*arch;
     float alpha=smoothstep(.03,.167,min(x,1.-x)+.195*(foam-.5)+.17*(arch-.52));
     alpha*=smoothstep(.061,.616,.51*stream+.31*foam+.3*arch+.077*spray);
     float veil=field(vec2(x*11.8,y*5.));
     alpha*=.492+.29*veil;
     alpha*=1.-smoothstep(.986,1.,p.y);
     float l=clamp(.24+.52*stream+.29*foam+.168*spray+.23*(1.-smoothstep(.032,.218,p.y)),0.,1.);
     vec3 col=mix(vec3(.135,.244,.232),vec3(.887,.946,.931),l);
     gl_FragColor=vec4(col,alpha);
     #include <colorspace_fragment>
   }`;
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:vert,fragmentShader:frag,uniforms:{time:phase}});
 site.cleanup.push(()=>mat.dispose());
 for(const [shift,delta,high,w] of [[0,-.28,0,1.914],[-.47,-.13,-.011,.79],[.47,-.02,-.012,.687],[.079,.075,-.015,.441]]){
  const mesh=new T.PlaneGeometry(1,1,26,64),pos=mesh.attributes.position;
  for(let j=0;j<pos.count;j++){
    const u=mesh.attributes.uv.getX(j)-.5,v=mesh.attributes.uv.getY(j),q=Math.sqrt(1-v);
    const X=x+shift+w*u*(1+.23*q)+.116*Math.sin(u*12+v*5);
    const Y=(height+.11+high)*v-.093+.041*Math.cos(u*19)*v;
    const Z=z-1.43+delta*.91+2.8*q+Math.cos(u*24)*.077+.11*Math.sin(9*u+q*6);
    pos.setXYZ(j,X,Y,Z)
  }
  const stream=new T.Mesh(mesh,mat);stream.name='飞瀑 · 水帘';layer.add(stream)
 }
 const vapour=Array.from({length:36},(_,i)=>sprite(site,layer,0xdbf3e8,.27,'mist'));
 const foam=Array.from({length:18},(_,i)=>{
   const material=new T.MeshBasicMaterial({transparent:true,map:null,color:0xf6fff0,opacity:.6,depthWrite:false,side:T.DoubleSide});
   const ring=new T.Mesh(new T.RingGeometry(.947,1,40,1,Math.PI*.255,Math.PI*1.244),material);
   ring.rotation.x=-Math.PI/2;layer.add(ring);site.cleanup.push(()=>material.dispose());return ring
 });
 site.anim.push(t=>{
  for(let i=0;i<vapour.length;i++){
    const f=(t*.433+i*.2361)%1,off=Math.cos(5.55*i);
    const s=vapour[i],u=1.1+2.39*f;
    s.scale.set(u,u*.91,1);
    s.position.set(x+(1.28+.94*f)*off,.19+f*(1+.37*off),z+.76+1.12*f+.48*Math.sin(i));
    s.material.opacity=.43*(1-f)**1.24;s.material.rotation=i+t*.38
  }
  for(let j=0;j<foam.length;j++){
    const k=(j*.85931+t*.456)%1,ring=foam[j];
    ring.position.set(x+Math.sin(j*4.11)*.96,.017+j*.00089,z+.49+.39*Math.cos(j));
    ring.rotation.z=.43*j+.076*t;ring.scale.setScalar(.044+k*1.09);
    ring.material.opacity=.513*(1-k)**2
  }
  for(let i=0;i<4;i++){const f=(t+i*.521)%2.1;pond.impacts[i].set(x+.716*Math.sin(i*4),z+.755+.368*Math.cos(i*4.9),t-f)}
 })
}

// Battened river sails, an open working boat and little paper lights.
function riverCraft(site,pond,sprite,x,z,scale,docked){
 const {T,tools,anim}=site,{sin:S,cos:C,PI}=Math;
 const skiff=new T.Group();skiff.name=docked?'系舟':'归帆';
 const group=docked?site.water:site.arch;group.add(skiff);
 const b=tools.batch(skiff,8112),{face,rod,box,beam,loft}=b,{rgb}=tools;
 const body=0x5f321d,bright=0xa85c31,shadow=0x321c14,gilt=0xddab60;
 const keel=(u,w,s)=>[u*(2.01+.31*w),-.174+.663*w+(.292*w+.358)*u**4,s*(.223+.243*w)*(.627+.775*(1.-u*u))];
 const rim=(u,s)=>keel(u,1,s);
 for(let j=0;j<26;j++){
  const l=2*j/26-1,r=l+2/26;
  for(const side of [-1,1]){
   for(let a=0;a<4;a++){
    const o=a*.25,p=o+.25;
    face(keel(l,o,side),keel(r,o,side),keel(r,p,side),keel(l,p,side),[0x38201c,0x592b1c,0x844021,0x6e311e][a],1)
   }
   beam(rim(l,side),rim(r,side),.083,.072,bright);
   beam(keel(l,.772,side),keel(r,.772,side),.045,.016,gilt)
  }
  face(keel(l,.645,-1),keel(r,.645,-1),keel(r,.645,1),keel(l,.645,1),rgb(body,.87+j%3*.106),1);
  if(j%3===0&&j>3&&j<23)beam(keel(l,.67,-1),keel(l,.67,1),.052,.031,bright)
 }
 for(const s of [-1,1]){
   face(keel(s,0,-1),keel(s,0,1),rim(s,1),rim(s,-1),body,1);
   beam(rim(s,-1),rim(s,1),.113,.09,shadow);
   beam(keel(.78*s,.975,-1),keel(.78*s,.975,1),.28,.074,bright);
   for(const a of [-.883,.93])rod(keel(a,.89,s),keel(a,1.16,s),.037,.042,body,1,8)
 }
 // Baskets and crossing thwarts.
 for(const x of [-1.28,-.981]){
  b.lathe(x,-.13,.105,[[.09,.127],[.28,.161,0x936933],[.33,.17,0xc59555],[.362,.158,0x90652d],[.342,.132,0x352920]],10,1)
 }
 beam([1.41,.56,.39],[2.96,.11,.883],.046,.04,bright);
 beam([2.851,.143,.858],[3.29,-.04,.993],.16,.053,body);
 if(docked){
   const arc=(a,X)=>[X,.393+.797*S(a),.55*C(a)];
   for(let i=0;i<25;i++){
    const a=i*PI/25,h=a+PI/25;
    face(arc(a,-.95),arc(h,-.95),arc(h,.82),arc(a,.82),rgb(0x483322,.88+.045*(i%3)),1);
    for(const X of [-.965,-.576,.384,.84])rod(arc(a,X),arc(h,X),.027,.027,0x946033,1,6,false)
   }
   rod([1.329,.494,-.39],[1.329,1.28,-.39],.029,.027,shadow);
   beam([1.329,1.28,-.39],[1.329,1.28,.133],.039,.041,shadow);
   b.lathe(1.329,1.28,.065,[[-.46,.063],[-.408,.086,shadow],[-.323,.167,0xc92712,3],[-.207,.168,0xef3a15,3],[-.142,.083,0xe12910,3],[-.1,.058,gilt]],10);
 }else{
   function mast(X,H,W,col){
    const point=(a,k)=>{
      const y=.778+k*(H-.914);
      return [X+W*((a-.68)*(1-.39*k)+.063*S(k*2.75))+.118*k,y+.433*(1.-a)*k-.123*a+.129*(1-a)*k*k,.049+W*.21*S(a*PI)*(1-k*.47)-.289*(a-.49)]
    };
    rod([X,.295,0],[X+.14,H+.53,0],.078,.035,shadow,1,10);
    for(let k=0;k<8;k++){
     const y=k/8,v=y+.125;
     for(let j=0;j<9;j++){
       const a=j/9,d=a+1/9;
       face(point(a,y),point(d,y),point(d,v),point(a,v),rgb(col,.91+.1*S(k*.72)+.022*C((k+1)*(j+1))),0,1.11)
     }
     for(const a of [0,1])rod(point(a,y),point(a,v),.015,.016,shadow,1,6,false)
    }
    for(let k=0;k<=8;k++){
     const h=k/8;
     for(let j=0;j<5;j++)rod(point(j/5,h),point((j+1)/5,h),.022,.025,0x8b603e,1,6,false)
    }
    for(const s of [-1,1])rod([X+.132,H+.38,0],keel(s*.81,1,-1),.009,.009,shadow,1,5,false);
    const tip=[X+.13,H+.49,0];face(tip,[X+.14,H+.257,0],[X-.38,H+.297,.1],[X-.715,H+.457,.126],0xc74526,2)
   }
   mast(.118,4.09,2.198,0xffecc8);mast(1.56,2.64,1.22,0xcc7742);
   for(const s of [-1,1]){
    rod([-1.09,.336,s*.453],[-1.12,1.08,s*.453],.038,.038,body);
    box(-1.11,.701,s*.453,.74,.438,.033,0x6e3115);
    box(-1.11,.811,s*.468,.396,.169,.035,0xffb54e,3)
   }
   box(-1.11,.989,0,1.118,.12,1.13,shadow,1)
 }
 b.finish('船');skiff.scale.setScalar(scale);
 anim.push((t,study)=>{
   skiff.position.set(x+(docked?.038*S(t*.81):6.36*S(t*.041-.72)),.026+.021*S(t*1.07),z+.054*C(.78*t));
   skiff.rotation.set(.037*S(t*.878),docked?-.417+.027*C(.422*t):.237+.127*C(t*.045),.019*C(t*.661));
   if(study&&!docked){skiff.position.set(-6.6,.024,-23.9);skiff.scale.setScalar(scale*.69)}else skiff.scale.setScalar(scale)
 })
}
function lampGarden(site,sprite){
 const {T,tools,seed:r}=site,{sin:S,cos:C,PI}=Math;
 const group=new T.Group(),b=tools.batch(group,8511);
 b.lathe(0,.007,0,[[-.026,.157],[.024,.186,0x834536],[.038,.206,0xdc9c62],[.042,.146,0xffb64b,3]],12);
 b.lathe(0,.024,0,[[0,.043],[.087,.037,0xffbb55,3],[.166,.002,0xfed175,3]],8);
 for(let i=0;i<20;i++){
  const a=i*.2*PI+(i>9?.329:0),u=i<10?.862:1;
  const pp=(t,j)=>{
    const angle=a+.33*j*S(Math.PI*t),rad=i<10?.034+.107*t:.054+.178*t;
    return [rad*C(angle),.038+(i<10?.142:.079)*t-.032*S(t*PI),rad*S(angle)]
  };
  for(let j=0;j<4;j++){
    const t=j/4;for(let k=-1;k<=0;k++)b.face(pp(t,k),pp(t,k+1),pp(t+.25,k+1),pp(t+.25,k),[0xffbf49,0xee7042,0xcb3527,0xa41118][j],3)
  }
 }
 b.finish('心灯');
 const candle=group.children,objs=[],coords=[[-1.98,-6.39],[2.56,-7.7],[3.73,-9.3],[.551,-11.581],[6.18,-13.91],[4.74,-15.79],[3.148,-16.38],[6.03,-16.542],[6.88,-17.91],[.041,-17.783],[-5.73,-16.52],[-3.81,-18.15],[-5.94,-19.61],[-6.184,-21.24],[-4.77,-23.67],[1.64,-24.99],[8.22,-23.31]];
 for(const [x,z] of coords){
  const lamp=group.clone(),scale=.56+.58*r();
  lamp.name='纸莲河灯';lamp.scale.setScalar(scale);site.water.add(lamp);
  const glow=sprite(site,lamp,0xff8a37,.63,'fire',true);glow.position.y=.173;glow.scale.set(.745,.826,1);
  objs.push([lamp,glow,x,z,r()*Math.PI*2])
 }
 site.anim.push(t=>{
  for(const [o,halo,x,z,a] of objs){
   o.position.set(x+.25*C(a+t*.33),.018+.012*S(a+1.38*t),z+.42*S(a+t*.263));
   o.rotation.set(.04*S(t+a),a+t*.104,.041*C(a*2+t*.749));
   halo.material.opacity=.516+.093*S(t*3+a)+.037*S(t*6.76+4*a)
  }
 })
}

function createWeather(T,phase,tools,pond){
 const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
 const blend=(x,y,u)=>x+(y-x)*u,sat=x=>Math.max(0,Math.min(1,x));
 const add=(group,title)=>{const t=new T.Group();t.name=title;group.add(t);return t};
 const billboards=new Map();
 function brush(name,falloff=2){
  if(billboards.has(name))return billboards.get(name);
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d'),im=g.createImageData(128,128);
  for(let i=0;i<128**2;i++){
   const x=(i%128-63.5)/64,y=((i>>7)-63.5)/64,d=Math.hypot(x,y);
   let f=Math.max(0,1-d)**falloff;
   if(name==='mist')f*=.78+.18*C(11*x+3*y+S(9*y))+.12*S(32*x+32*y+3*S(17*y+9*x));
   if(name==='fire')f=Math.min(1,.64*f+2.2*Math.exp(-185*d*d));
   im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=255;im.data[i*4+3]=255*sat(f)
  }
  g.putImageData(im,0,0);const texture=new T.CanvasTexture(c);billboards.set(name,texture);return texture
 }
 function sprite(site,layer,color,alpha,name='mist',light=false){
  const mat=new T.SpriteMaterial({map:brush(name),transparent:true,color,opacity:alpha,blending:light?T.AdditiveBlending:T.NormalBlending,depthWrite:false,depthTest:true});
  const o=new T.Sprite(mat);layer.add(o);o.userData.keep=true;site.cleanup.push(()=>mat.dispose());return o
 }
 function glints(site,clusters,n){
  const seed=site.seed;
  const uv=new Float32Array(n*4),pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const [x,z]=clusters[i%clusters.length];
    const a=seed()*TAU,d=.54+2.68*seed(),X=x+C(a)*d,Z=z+S(a)*d;
    pos.set([X,Math.max(site.h(X,Z),0)+.336+seed()**1.39*1.69,Z],i*3);
    uv.set([seed()*TAU,.69+seed()*1.216,.036+.085*seed(),seed()*TAU],i*4)
  }
  const m=new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.AdditiveBlending,uniforms:{time:phase},
   vertexShader:`attribute vec4 tone;varying float glow;uniform float time;
   void main(){
    float a=tone.x+time*.8*tone.y;
    vec3 p=position+vec3(.39*sin(a)+.18*cos(a*.52),.185*sin(a*1.2)+.118*cos(tone.w+time),.46*cos(tone.w+a*.73));
    vec4 v=modelViewMatrix*vec4(p,1.);
    glow=pow(.5+.5*sin(a*2.07+tone.w),2.2)*smoothstep(.45,1.8,-v.z);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(tone.z*1520./(-v.z),2.5,42.);
   }`,
   fragmentShader:`varying float glow;void main(){
    float d=length(gl_PointCoord-.5);
    float a=glow*(.35*exp(-d*d*22.)+.88*(1.-smoothstep(.025,.13,d)));
    gl_FragColor=vec4(.972,1.,.436,a);
   }`});
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('tone',new T.BufferAttribute(uv,4));
  const o=new T.Points(geo,m);o.name='流萤';site.water.add(o);site.cleanup.push(()=>m.dispose());
 }
 function smoke(site,x,y,z){
  const arr=Array.from({length:17},()=>sprite(site,site.mist,0xfff5dd,.138));
  site.anim.push(t=>arr.forEach((s,i)=>{
   const f=(t*.153+i/arr.length)%1;
   s.position.set(x-2.43*f*f+.245*S(7.31*f+.98*t)*f,y+f*3.18,z+.178*f*C(t*.78+f*4));
   s.scale.set(.174+1.946*f,.295+1.9*f,1);
   s.material.opacity=.34*(1-f)**2*sat(f*27);s.material.rotation=.206*t+.28*i
  }))
 }
 function petals(site,color,origins,n,size){
  const rand=site.seed;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([0,.14,-.89,.39,.15,-.36,.56,.19,.255,.24,.095,.63,0,.073,.54,-.27,.086,.702,-.555,.143,.315,-.376,.168,-.295,0,0,0],3));
  geo.setIndex(Array.from({length:8},(_,i)=>[8,i,(i+1)%8]).flat());geo.computeVertexNormals();
  const tone=new T.Color(color),mat=new T.MeshLambertMaterial({side:T.DoubleSide,emissive:tone.clone().multiplyScalar(.152)});
  const o=new T.InstancedMesh(geo,mat,n);o.name='风来落英';o.frustumCulled=false;site.water.add(o);
  site.cleanup.push(()=>{o.dispose();mat.dispose()});
  const data=Array.from({length:n},(_,i)=>{
   const [x,z,H]=origins[i%origins.length];const a=rand()*TAU,u=rand()*1.88;
   o.setColorAt(i,tone.clone().multiplyScalar(.52+rand()*.63));
   return [x+C(a)*u,z+S(a)*u,H*(.62+.37*rand()),rand()*13,rand()*TAU,size*(.647+.736*rand()),7.33+rand()*7.5]
  });
  const k=new T.Object3D();
  site.anim.push(t=>{
   for(let i=0;i<data.length;i++){
    const [x,z,y,p,v,sz,dur]=data[i],f=(p+t)%dur/dur,d=Math.min(1,f/.58);
    const a=v+d*8.68;
    const X=x+d*(1.09+.74*S(a)+.51*S(v)),Z=z+.41*d*C(a*.74)+.286*d*S(v);
    const g=Math.max(0,site.foot(X,Z)-.017);
    const h=g+.017+(y-g)*Math.pow(1-d,.98);
    const q=Math.min(1,(1-f)*5.12)*sat(f*16);
    k.position.set(X+(f>.58?.22*(f-.58):0),h,Z);
    k.rotation.set(.5*sinus(a)*sat((1-d)*5),a*.943,.77*S(a*.66)*sat((1-d)*5));
    k.scale.setScalar(sz*q);k.updateMatrix();o.setMatrixAt(i,k.matrix)
   }
   o.instanceMatrix.needsUpdate=true
  });
  function sinus(a){return S(a*1.4)+.736*S(a*2.5)}
 }
 function air(site){
  if(site.id===6||site.id===7||site.id===1||site.id===4){
   const mist=Array.from({length:17},(_,i)=>{
     const s=sprite(site,site.mist,site.id>=6?0xc2e8f3:0xffead8,.46);
     s.scale.set(13+site.seed()*21,1.73+site.seed()*3.75,1);return s
   });
   site.anim.push(t=>mist.forEach((s,i)=>{
     const a=i*2.4+.00188*t,r=24+(i%5)*3.7;
     s.position.set(S(a)*r,.96+.27*S(t*.127+i)+i%4*.42,-12+C(a)*r)
   }))
  }
  if(site.id>=6){
   const halo=site.lights.map(([x,y,z,d])=>{const a=sprite(site,site.arch,0xffb955,.43,'fire',true);a.scale.set(d*1.95,d*2.41,1);return [x,y,z,a]});
   site.anim.push((t,study)=>halo.forEach(([x,y,z,s],i)=>{
    s.visible=!study;s.position.set(x,y,z+.067);s.material.opacity=.51+.045*S(t*3.1+i)
   }))
  }
 }
 function fall(site,x,z,height){makeFall(site,pond,sprite,x,z,height)}
 function sail(site,x,z,size,docked){riverCraft(site,pond,sprite,x,z,size,docked)}
 function lanterns(site){lampGarden(site,sprite)}
 return {fall,petals,smoke,sail,glints,lanterns,air}
}

// The underside of the specimen carries a measured plan, engraved in the base.
// Build the print only when the user turns the tray over. It is local to that site.
function makeInlay(T,holder,id,site,ok,art,name){
 const c=document.createElement('canvas'),w=c.width=1152,h=c.height=id?864:756,g=c.getContext('2d');
 let seed=31313+id;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const gold='#ceae71',brass='#997447',ink='#212f2d',paper='#f1ddb0';
 const stroke=(color,width=2)=>{g.strokeStyle=color;g.lineWidth=width;g.stroke()};
 const line=(x,y,a,b,col,t=2)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);stroke(col,t)};
 const rect=(x,y,W,H,color,b=2)=>{g.beginPath();g.rect(x,y,W,H);stroke(color,b)};
 const circle=(x,y,r,f,s,b=2)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(f){g.fillStyle=f;g.fill()}if(s)stroke(s,b)};
 const text=(msg,x,y,size,col=gold,latin=false)=>{
  g.fillStyle=col;g.font=(latin?'italic ':'')+size+'px '+(latin?'Georgia':'KaiTi,STKaiti,SimSun,serif');
  g.textAlign='center';g.textBaseline='middle';g.fillText(msg,x,y)
 };
 const mat=g.createLinearGradient(0,0,w,h);
 mat.addColorStop(0,'#282724');mat.addColorStop(.41,'#503524');mat.addColorStop(1,'#30291f');g.fillStyle=mat;g.fillRect(0,0,w,h);
 for(let j=0;j<720;j++){
   const y=rnd()*h,s=rnd()*.032,t=rnd()*18,dx=rnd()*180-110;
   g.beginPath();g.moveTo(dx,y);
   for(let x=dx;x<w;x+=8)g.lineTo(x,y+2*Math.sin(s*x+t)+1.3*Math.sin(.005*x-t)+rnd()*1.7);
   stroke(rnd()<.61?'#23170841':'#ddac6637',rnd()*2)
 }
 for(const [a,b] of [[16,5],[24,1],[48,2]])rect(a,a,w-2*a,h-2*a,gold,b);
 for(const x of [48,w-48])for(const y of [48,h-48]){
   circle(x,y,18,ink,gold,4);circle(x,y,8,gold,brass);line(x-5,y+3,x+5,y-3,ink)
 }
 const l=79,top=83,mw=786,mh=h-166,cols=360,rows=id?270:234;
 const color=g.createImageData(cols,rows),units=new Uint8Array(cols*rows);
 const scale=id?10:11.25;
 for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){
   const X=(x-cols*.5)/scale,Z=(z-rows)/scale,index=z*cols+x;
   const deck=site?.special(X,Z),alt=site?site.h(X,Z):.32;
   const wet=site?alt<=0:Z<=-17.91||(Z<-4&&Z>-16&&X>-8.7&&X<8.7&&(X<-.7||Z>-10.8));
   const path=site?(deck!==undefined||site.inPath(X,Z,0)):Math.abs(Z+12.2)<.7&&X<-.4&&X>-9.63;
   const walk=ok(X,Z);
   const code=path&&walk?4:walk?3:wet?0:alt>.96?2:1;
   units[index]=code;
   const contour=code===2&&Math.abs(alt*.92-Math.round(alt*.92))<.063;
   const seam=x&&units[index-1]!==code||z&&units[index-cols]!==code;
   const rgb=seam||contour?[202,168,108]:[[34,56,56],[74,80,60],[88,86,60],[148,129,79],[225,193,122]][code];
   const m=.902+.126*rnd()+(code===0?.091*Math.sin(z*.72+Math.sin(x*.101)+Math.sin(x*.11+z*.2)):.04);
   for(let j=0;j<3;j++)color.data[4*index+j]=rgb[j]*m;
   color.data[4*index+3]=255
 }
 const map=document.createElement('canvas');map.width=cols;map.height=rows;map.getContext('2d').putImageData(color,0,0);
 g.drawImage(map,l,top,mw,mh);
 for(const n of [2,8])rect(l-n,top-n,mw+2*n,mh+2*n,gold,n===8?1.6:3);
 const cx=X=>l+mw*(.5+X*scale/cols),cy=Z=>top+mh*(1+Z*scale/rows);
 for(let j=0;j<15;j++)line(l+mw*j/14,top-2,l+mw*j/14,top+mh+2,'#dfd69f2b',1.25);
 for(let j=0;j<11;j++)line(l-2,top+mh*j/10,l+mw+2,top+mh*j/10,'#dfd69f2b',1.25);
 const axis=978;
 text('0'+(id+1)+' / 08',axis,107,23,paper,true);
 text(name[0],axis-31,174,55,paper);text(name[1],axis+31,174,55,paper);
 line(902,222,1058,222,brass);text('游 园 图',axis,251,23);
 for(let i=0;i<5;i++){
   const [label,x,z]=art.places[i],X=cx(x),Y=cy(z),k=308+i*(h-464)/4;
   const offset=id===3&&i>2?(i===3?1:-1):0;
   const u=X+offset*41,v=Y+offset*19;
   if(offset){
    line(X,Y,u,v,ink,6);line(X,Y,u,v,paper,2);circle(X,Y,6,'#913e23',ink,2)
   }
   circle(u,v,21,ink,paper,3.2);circle(u,v,16,'#913e23',null);
   text(i+1,u,v,24,'#fff9db',true);
   text(i+1,924,k,23,gold,true);text(label,1004,k,31,paper)
 }
 line(912,h-119,1047,h-119,brass);
 text('借  景',axis,h-91,23);
 line(cx(-2.2),cy(0)-2,cx(2.2),cy(0)-2,paper,7);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const card=new T.Mesh(new T.PlaneGeometry(id?35.92:31.93,id?26.92:20.87),new T.MeshBasicMaterial({map:texture}));
 card.name='底款 · '+name+'游园图';card.rotation.x=Math.PI/2;
 card.position.set(0,id?-1.333:-.904,id?-13.5:-10.33);holder.add(card);
 site?.cleanup.push(()=>{texture.dispose();card.material.dispose()});
 return card
}

// Load only the selected world. The previous one stays warm on desktop.
// The river garden, original ink sheets, field recording and all brushes are shared.
function createRealms(T,garden,phase,pond){
 const tools=createCraft(T),grow=createGrove(T,phase),halls=makeHalls(T),pool=new Map();
 const activeCount=matchMedia('(pointer:coarse)').matches?1:3;
 const materialLand=new T.MeshLambertMaterial({map:tools.stoneMat,vertexColors:true});
 const fx=createWeather(T,phase,tools,pond);
 function discard(site){
   garden.remove(site.root);site.contact.dispose();
   const done=new Set();
   site.root.traverse(node=>{
    if(node.geometry&&!node.userData.keep&&!done.has(node.geometry)){node.geometry.dispose();done.add(node.geometry)}
   });
   site.cleanup.forEach(fn=>fn());
 }
 function build(i){
   const root=new T.Group();root.name='行入 · '+i;
   const group=name=>{const obj=new T.Group();obj.name=name;root.add(obj);return obj};
   const arch=group('屋宇与桥梁'),floor=group('地形与步道'),grove=group('草木山石'),water=group('水面点景'),mist=group('天际岚烟'),horizon=group('借入远景');
   const p=group('落位引线');
   const site={id:i,T,tools,phase,root,arch,floor,grove,water,mist,horizon,materialLand,
    fields:tools.batch(floor,2713+i),joinery:tools.batch(arch,4213+5*i),
    seed:tools.rng(301315+i),cleanup:[],anim:[],plants:[],guide:p,fx};
   const style=makeTerrainPlan(i);
   buildLand(T,site,tools,style);
   outfitSite(T,site,tools,halls);
   makeHighlight(site);fx.air(site);
   const survey=site.contact.image.data;
   for(let k=0;k<site.sampled.length;k++){
    if(site.sampled[k]>.012)continue;
    const step=site.special((k%217)/6-18,Math.floor(k/217)/6-27);
    if(step!==undefined&&step<.45)survey[4*k+1]=227
   }
   site.fields.finish('岸基');site.joinery.finish('园构');
   grow(grove,4524249+73*i,drawing=>drawGarden(site,drawing),site.h);
   const paint=new T.LineDashedMaterial({color:0x925524,dashSize:.245,gapSize:.159,transparent:true,opacity:.86});
   site.cleanup.push(()=>paint.dispose());
   const lift=[13.1,9.1,5.4,2.79],v=(x,y,z)=>new T.Vector3(x,y,z);
   const line=(x,z,top,layer)=>{
    const y=site.h(x,z);let a=new T.BufferGeometry().setFromPoints([v(x,0,z),v(x,top,z)]);
    const l=new T.Line(a,paint);l.computeLineDistances();l.position.y=Math.max(.01,y);
    l.userData.layer=layer;p.add(l)
   };
   const marks=atlas[i].anchor;
   for(const [a,k] of [[0,1],[3,2],[6,3]]){
     const x=marks[a],z=marks[a+2];line(x,z,lift[k],k);if(k===1)line(x+2.57,z+1.21,lift[k],k)
   }
   for(const x of [-7.5,7.5]){
    const l=new T.Line(new T.BufferGeometry().setFromPoints([v(x,.34,0),v(x,.34,4.5)]),paint);
    l.computeLineDistances();l.userData.layer=4;p.add(l)
   }
   site.update=(t,study,d,mask)=>{
    arch.position.y=d*lift[1];grove.position.y=d*lift[2];water.position.y=d*lift[3];horizon.position.y=d*lift[0];
    arch.visible=!study||mask[1];grove.visible=!study||mask[2];water.visible=!study||mask[3];floor.visible=!study||mask[5];
    horizon.visible=!study||mask[0];mist.visible=!study;
    p.visible=study&&d>.015&&mask[5];
    if(p.visible)for(const l of p.children){
      const k=l.userData.layer;l.visible=mask[k];l.scale.set(1,k===4?1:d,k===4?d:1)
    }
    for(const house of site.buildings){
     const ud=house.userData;
     if(ud.roof){ud.roof.userData.rest??=ud.roof.position.y;ud.roof.position.y=ud.roof.userData.rest+d*(i===1?1.04:2.07)}
     if(ud.update)ud.update(t)
    }
    for(const action of site.anim)action(t,study,d)
   };
   root.visible=false;garden.add(root);return site
 }
 return function get(i){
   for(const s of pool.values())s.root.visible=false;
   if(i===0)return null;
   let result=pool.get(i);
   if(result)pool.delete(i);
   else {
     if(pool.size>=activeCount){const [k,old]=pool.entries().next().value;discard(old);pool.delete(k)}
     result=build(i)
   }
   pool.set(i,result);result.root.visible=true;
   return result
 }
}
