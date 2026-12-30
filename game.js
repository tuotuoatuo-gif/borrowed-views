(async function garden(){
'use strict';
const $=s=>document.querySelector(s), canvas=$('#scene'), T=THREE;
const args=new URLSearchParams(location.search), fixed=args.has('t'), clean=args.get('ui')==='0';
const pass=args.get('pass')||'final', PI=Math.PI, tau=2*PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
if(fixed)document.body.classList.add('fixed');
if(clean)document.body.classList.add('hide');
const pack=gardenMedia;
const texloader=new T.TextureLoader(), texture=(dat,fmt='png')=>texloader.loadAsync('data:image/'+fmt+';base64,'+dat);
const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:fixed,powerPreference:'high-performance'});
let shaderProblem=false;
renderer.debug.onShaderError=(gl,pr,vs,fs)=>{shaderProblem=true;console.error(gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs))};
const [shade,grain,...paintings]=await Promise.all([texture(pack.shade),texture(pack.grain,'jpeg'),...pack.paper.map(p=>texture(p,'webp'))]);
// The public window uses real stepped contours and a neutral surface map.
const relief=new T.DataTexture(new Uint8Array([255,255,0,255]),1,1);relief.needsUpdate=true;
document.documentElement.style.setProperty('--grain','url(data:image/jpeg;base64,'+pack.grain+')');
grain.wrapS=grain.wrapT=T.RepeatWrapping;

// Show a painted cover and allow the browser to process input and paint
// between the image decode, geometry creation and first GPU draw.
const progressInk=percent=>{
 performance.mark('garden-'+percent);
 $('#inkLine').style.transform='scaleX('+percent/100+')';
 return new Promise(resolve=>setTimeout(resolve,8))
};
await progressInk(24);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), lerp=(a,b,k)=>a+(b-a)*k;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.022,280),ortho=new T.OrthographicCamera(-1,1,1,-1,.1,250);
const group=(parent,name)=>{const g=new T.Group();g.name=name;parent.add(g);return g};
const wallLayer=group(scene,'海棠漏窗'),ink=group(scene,'四画八景'),garden=group(scene,'园林');
const sky=group(garden,'天光'),hill=group(garden,'远山'),far=group(garden,'松石'),near=group(garden,'枫柳');
const ground=group(garden,'园基'),pool=group(garden,'水镜'),lotus=group(garden,'荷'),arch=group(garden,'亭桥');
const center=group(wallLayer,'海棠'),fog=new T.FogExp2(0xf1dfbb,.020);
const phase={value:0},common={time:phase,shade:{value:shade},relief:{value:relief},grain:{value:grain}};
const sun=new T.DirectionalLight(0xffdfac,2.27);
sun.position.set(-14,19,-3);sun.target.position.set(0,0,-9);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-32,right:31,top:22,bottom:-22,near:.4,far:59});
sun.shadow.mapSize.set(3072,3072);sun.shadow.normalBias=.021;sun.shadow.bias=-.00032;sun.shadow.radius=2.0;
const ambient=new T.HemisphereLight(0xfff6e9,0xa6b49e,1.52);scene.add(sun,sun.target,ambient);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.setClearColor(0xece7d7);
const surface=new T.ShaderMaterial({
 uniforms:common,
 vertexShader:`
    varying vec3 P,N;varying float K;attribute float surface;
    void main(){ P=position; P.x+=modelMatrix[3].x*(modelMatrix[0].x>0.?20.:-20.); N=normal; K=surface; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
 fragmentShader:`
    varying vec3 P,N;varying float K;
    uniform float time;uniform sampler2D shade,relief,grain;
    void main(){
      vec3 n=normalize(N);
      vec2 a=vec2(clamp(P.x/100.+.5,.001,.999),P.y/76.+.5);
      vec3 s=texture2D(relief,a).rgb;if(abs(P.x)>49.95)s.r=1.;
      vec2 uv=P.xy+P.z*vec2(.83,-1.14);
      float fine=texture2D(grain,uv/30.).r-.50;
      float broad=texture2D(grain,uv/127.).r-.50;
      float plaster=texture2D(grain,P.xy/70.).r-.50;
      float stone=texture2D(grain,vec2(P.x*.014,(P.y+P.z*.24)*.33)+fine*.006).x-.50;
      vec2 leafUV=uv/vec2(136.,80.)+vec2(.49,.55);
      float v=time*.20943951;
      leafUV.x=abs(fract(leafUV.x*.5+.5)*2.-1.); vec2 flow=vec2(.010*sin(v*3.+uv.y*.041)+.004*cos(v*7.-uv.x*.07),.008*sin(v*2.+uv.x*.065));
      float leafCast=texture2D(shade,leafUV+flow).r*.57+texture2D(shade,leafUV+vec2(-.015,.012)-flow*.6).g*.58
                 +texture2D(shade,leafUV-flow*.3).b*.43;
      leafCast*=smoothstep(.09,.59,length(P.xy/vec2(74.,48.)))*.94+.06;
      float edgeShade=1.-smoothstep(-.04,.82,(P.y+27.)/35.);
      float underEave=smoothstep(20.,26.8,P.y)*(1.-smoothstep(26.7,27.2,P.y));
      float day=clamp(1.04-leafCast*.48-underEave*.49-edgeShade*.13-.088*smoothstep(32.,63.,length(P.xy)),.1,1.);
      float diffuse=dot(n,normalize(vec3(-.83,1.14,1.)));
      float lit=max(diffuse,0.);
      vec3 c=vec3(.953,.929,.861);float ao=s.r;
      float grainAmt=.107;
      if(K>.5&&K<3.5){
         c=K<1.5?vec3(.152,.181,.172):vec3(.249,.279,.264);
         c+=broad*.06+stone*.06;
         ao=.75+.25*smoothstep(5.5,6.5,P.z);day*=.93;grainAmt=.125;
      } else if(K>3.5&&K<5.5){
         c=vec3(.68,.697,.644)+stone*.135+broad*.09;
         ao=1.-.17*smoothstep(.32,.49,s.b);grainAmt=.13;
         if(P.y>26.)c*=.58;
      } else if(K>5.5&&K<7.5){
         c=vec3(.185,.238,.224)+stone*.06+fine*.03;
         ao=s.g*(.83+.17*smoothstep(.6,2.76,P.z));
         if(n.z>.91)c+=vec3(.04,.04,.03);
         grainAmt=.075;
      } else if(K>8.){
         c=vec3(.32,.385,.371)+stone*.111+broad*.082;
         if(abs(P.y)<24.){
           vec2 eps=vec2(.0010,.0010);
           float bevel=texture2D(relief,a+vec2(eps.x,-eps.y)).b-texture2D(relief,a-vec2(eps.x,-eps.y)).b;
           c+=vec3(.39,.36,.26)*bevel;
           c+=vec3(.02,.024,.016);
           c+=vec3(.29,.19,.07)*(1.-smoothstep(.01,.17,abs(s.b-.75)));
         }else c+=.066;
         ao=1.;grainAmt=.107;
      } else {
         c+=plaster*.048+vec3(.98,.91,.66)*broad*.067;
         if(P.z<3.98)ao=.58+.35*smoothstep(.1,4.,P.z);
         if(P.y<-27.5)c*=.58;
      }
      vec3 env=mix(vec3(.44,.535,.56),vec3(.925,.916,.87),day);
      c*=env*(.64+.32*lit+.116*n.z+.086*n.y);
      c*=.97+.06*day;
      c*=ao;
      c+=vec3(.116,.079,.039)*lit*day*ao;
      c+=grainAmt*fine*mix(.65,1.,day);
      c+=.012*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
      gl_FragColor=linearToOutputTexel(sRGBTransferEOTF(vec4(c,1.)));
    }
 `
});
const {facade,mats,side,sm,triangle}=createGardenWall();
function wall(points,classes,holder,name){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('surface',new T.Float32BufferAttribute(classes,1));g.computeVertexNormals();
 const obj=new T.Mesh(g,surface);obj.name=name;holder.add(obj);return obj
}
const frame=wall(facade,mats,center,'Pierced stone and recessed grille');
for(const [y0,y1,z,k] of [[-38,36.2,4.04,0]]){
 triangle(side,sm,k,[-50,y0,z,50,y0,z,50,y1,z]);
 triangle(side,sm,k,[-50,y0,z,50,y1,z,-50,y1,z]);
}

center.scale.setScalar(.05);center.position.y=1.87;
for(const x of [-300,-200,-100,100,200,300]){
 const o=wall(side,sm,center,'Continuation');o.position.x=x
}
const reverse=center.clone();reverse.rotation.y=PI;wallLayer.add(reverse);
const bamboo=makeBamboo(T);center.add(bamboo.group);bamboo.group.position.y=3.6;
ink.scale.copy(center.scale);ink.position.y=1.87;
const U={...common,veil:{value:1},bleed:{value:0},wetImage:{value:null},pixels:{value:new T.Vector2(1,1)},progress:{value:0},pan:{value:0},art0:{value:paintings[0]},art1:{value:paintings[1]},art2:{value:paintings[2]},art3:{value:paintings[3]}};
const paper=new T.Mesh(new T.PlaneGeometry(210,160),new T.ShaderMaterial({
 uniforms:U,
 vertexShader:`varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
   varying vec3 P;uniform sampler2D wetImage;uniform vec2 pixels;uniform float bleed,veil,time,progress,pan;
   uniform sampler2D art0,art1,art2,art3,grain;
   vec3 picture(float j){
     vec2 uv;float f=clamp(progress-2.*j,-.16,1.16);
     vec2 q=P.xy-vec2(-(3.5-j*2.-.5)*6.1*.72,0.);
     float size=.00838;
     if(j<.5)uv=vec2(mix(.454,.553,f),1.-mix(.57,.518,f));
     else if(j<1.5){uv=vec2(mix(.413,.555,f),1.-mix(.447,.566,f));size=.00774;}
     else if(j<2.5)uv=vec2(mix(.422,.548,f),1.-mix(.357,.54,f));
     else uv=vec2(mix(.427,.55,f),1.-mix(.486,.654,f));
     uv+=q*size*vec2(1.,1.142857);
     vec2 d=uv-.5;uv=.5+sign(d)*min(abs(d),.433+.066*(1.-exp(-max(abs(d)-.433,0.)/.066)));
     vec3 c;
     if(j<.5)c=texture2D(art0,uv).rgb;
     else if(j<1.5)c=texture2D(art1,uv).rgb;
     else if(j<2.5)c=texture2D(art2,uv).rgb;
     else c=texture2D(art3,uv).rgb;
     float L=dot(c,vec3(.299,.587,.114));
     float g=texture2D(grain,uv*2.5).r-.5;
     if(j<.5||j>2.5){
       float l=smoothstep(.28,.801,L);
       c=mix(vec3(.065,.163,.16),vec3(1.,.907,.728),l);
       c+=.12*(L-.6)+g*.03;
       vec2 focus=j<.5?vec2(.332,.525):vec2(.624,.457);
       float rad=length((uv-focus)*vec2(1.,.875));
       float disc=1.-smoothstep(.038+g*.002,.040+g*.002,rad);
       vec3 vermilion=mix(vec3(.872,.342,.148),vec3(1.,.578,.246),smoothstep(.62,.71,uv.y));
       if(j>2.5)vermilion=vec3(1.,.956,.8);
       c=mix(c,vermilion+g*.085,disc*(.39+.55*l));
       if(j>2.5)c=mix(c*vec3(.67,.815,.93)+vec3(.0,.022,.046),vec3(1.,.971,.822)+g*.041,disc*.93);
     }else if(j<1.5){
       c=mix(vec3(.106,.175,.163),vec3(1.,.93,.782),smoothstep(.19,.786,L))+(c-L)*.86+g*.047;
     }else{
       c=mix(vec3(.16,.20,.198),vec3(.986,.881,.763),smoothstep(.24,.81,L))+(c-L)*1.29+g*.05;
     }
     return c;
   }
   void main(){
     float fibers=texture2D(grain,P.xy*.005).r-.5;
     float fiberMask=texture2D(grain,P.xy*.00022).r-.5;
     float x=progress-.0036*(P.x-pan)+fiberMask*.21+fibers*.065;
     vec3 c;
     if(x<1.15)c=picture(0.);
     else if(x<1.85)c=mix(picture(0.),picture(1.),smoothstep(1.15,1.85,x));
     else if(x<3.15)c=picture(1.);
     else if(x<3.85)c=mix(picture(1.),picture(2.),smoothstep(3.15,3.85,x));
     else if(x<5.15)c=picture(2.);
     else if(x<5.85)c=mix(picture(2.),picture(3.),smoothstep(5.15,5.85,x));
     else c=picture(3.);
     float edge=length(vec2((P.x-pan)*.018,P.y*.027));
     c*=1.029-.2*smoothstep(.40,1.18,edge);
     c+=.015*vec3(1.,.7,.4)*sin(P.x*.17+P.y*.12+time*.419);
     // The view behind the aperture is re-drawn in the pigments of the selected
// paper. Its projection is identical to the walk camera at the handoff.
vec4 oldPaper=sRGBTransferEOTF(vec4(c,1.));
if(bleed>0.){
 vec2 uv=gl_FragCoord.xy/pixels;
 vec2 px=vec2(1.45)/pixels;
 vec2 curl=vec2(fibers,fiberMask)*.0012;
 vec3 live=texture2D(wetImage,uv).rgb;
 vec3 base=texture2D(wetImage,uv+curl).rgb;
 vec3 filterRGB=vec3(.296,.589,.115);
 float val=dot(sqrt(max(vec3(0.),base)),filterRGB);
 vec3 x1=texture2D(wetImage,uv+vec2(px.x,0.)+curl).rgb;
 vec3 x2=texture2D(wetImage,uv-vec2(px.x,0.)+curl).rgb;
 vec3 y1=texture2D(wetImage,uv+vec2(0.,px.y)+curl).rgb;
 vec3 y2=texture2D(wetImage,uv-vec2(0.,px.y)+curl).rgb;
 float wr=abs(dot(x1-x2,filterRGB))+abs(dot(y1-y2,filterRGB));
 float outline=smoothstep(.032,.28,wr);
 float scratch=.043*sin(P.y*11.7+P.x*.36+fibers*5.)+.139*fibers+.09*fiberMask;
 float tone=smoothstep(.091,.736,val+scratch);
 vec3 rice=mix(vec3(.99,.928,.781),vec3(.97,.796,.641),step(3.55,progress));
 vec3 dark=vec3(.074,.15,.137);
 if(progress>5.55){
   rice=vec3(.648,.773,.79);dark=vec3(.034,.088,.12);
   tone=smoothstep(.02,.466,val+scratch*.67);
 }
 vec3 rubbed=mix(dark,rice,clamp(.09+.97*tone-.61*outline,0.,1.));
 rubbed*=1.+scratch*.47;
 vec2 motif=vec2((P.x-pan)*.013,P.y*.018);
 float rain=texture2D(grain,P.xy*.00136+curl*8.).r-.5;
 float distanceFromCentre=length(motif+vec2(.12,-.038));
 float spread=distanceFromCentre*.41+.18*rain+.138*fiberMask+.117*fibers;
 float take=smoothstep(-.12,.16,bleed*.86-.083-spread);
 float glaze=smoothstep(.29,.695,bleed*1.12-spread*.87);
 vec3 wash=sRGBTransferEOTF(vec4(max(rubbed,vec3(0.)),1.)).rgb;
 vec3 result=mix(oldPaper.rgb,wash,take*smoothstep(0.,.16,bleed));
 result=mix(result,live,mix(glaze,1.,smoothstep(.80,.979,bleed)));
 gl_FragColor=linearToOutputTexel(vec4(result,1.));
}else gl_FragColor=linearToOutputTexel(oldPaper);

   }
 `
}));
paper.position.z=-74;paper.name='The four paintings';ink.add(paper);

// Two flights of swallows cross the far side of the opening.
const birds=[];
for(let i=0;i<4;i++){
 const geo=new T.BufferGeometry(),b=new T.MeshBasicMaterial({color:0x252e29,transparent:true,side:T.DoubleSide,depthWrite:false});
 const attr=new T.BufferAttribute(new Float32Array(13*3),3);
 geo.setAttribute('position',attr);geo.setIndex([0,1,2,0,2,3,0,4,5,0,5,6,7,8,9,9,8,10,9,10,11,8,10,12]);
 const o=new T.Mesh(geo,b);o.frustumCulled=false;o.scale.setScalar([1.03,.72,.84,.56][i]);ink.add(o);birds.push(o)
}
function flight(t,p){
 birds.forEach((o,i)=>{
   const k=4.9*t+i*.15,a=.71*Math.sin(k*2.2)+.1;
   const s=o.geometry.attributes.position;
   [[0,0,0],[-.76,.27+a*.6,.44],[-1.70,.08+a,.87],[-.61,-.04+a*.48,.44],[.75,.35+a*.6,-.45],[1.54,-.02+a,-.93],[.66,-.04+a*.48,-.43],[.62,.11,.04],[.01,.14,.03],[.04,-.13,0],[-.51,-.08,.02],[-1.01,-.44,-.09],[-1,.01,.05]].forEach((v,j)=>s.setXYZ(j,...v));
   s.needsUpdate=true;
   o.position.set(-17.5+((t+4.6)%15-4.6)*6.65+[0,-3,5,-8][i],3+[.53,3.16,2.06,-.81][i]+Math.sin(k*.37)*.63+(((t+4.6)%15)*.22),-31+i*2);
   o.rotation.z=.13*Math.sin(k*.36);
   o.material.opacity=(1-ease((p-1.07)/.38)+ease((p-3.7)/.4)-ease((p-5.03)/.32))*.87
 })
}

const paperView=new T.WebGLRenderTarget(1,1,{depthBuffer:true,type:T.UnsignedByteType,samples:Math.min(2,renderer.capabilities.maxSamples)});
paperView.texture.colorSpace=T.SRGBColorSpace;
paper.material.transparent=true;paper.material.depthWrite=false;paper.renderOrder=2;
birds.forEach(o=>o.renderOrder=3);
const behind=paper.clone();behind.rotation.y=PI;behind.position.z=0;
behind.geometry=new T.PlaneGeometry(88,52);
const outer=group(garden,'归窗');outer.scale.copy(ink.scale);outer.position.y=ink.position.y;outer.add(behind);
await progressInk(39);
const updateSky=makeDistance(T,sky,hill,pack),updateArch=makeArchitecture(T,arch),updatePlants=makePlants(T,near,far);
makeBanks(T,ground,pool,lotus,wallLayer);
const pond=makePool(T,pool,scene,renderer,grain,phase);
await progressInk(56);
const hamlet=group(garden,'水乡');
makeVillage(T,hamlet);
const updateLife=lakeLife(T,lotus,pond,phase);
makeReeds(T,far,phase);
const verge=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true}),110);
for(let i=0;i<110;i++){
 const noise=k=>Math.sin(i*413.283+k*78.921)*.5+.5;
 const s=i<56,x=s?-16.4+i*.59:(i%2?1:-1)*(16.3+.48*noise(7)),z=s?-20.86-.8*noise(12):.42-Math.floor((i-56)/2)*.84;
 const rock=new T.Object3D();rock.position.set(x,-.23,z);rock.rotation.set(noise(4)*.44,noise(6)*PI,noise(8)*.97);
 rock.scale.set(.56+.45*noise(2),.34+.51*noise(3),.75+.63*noise(1));rock.updateMatrix();
 verge.setMatrixAt(i,rock.matrix);verge.setColorAt(i,new T.Color(0x62684d).multiplyScalar(.61+.78*noise(17)))
}
verge.receiveShadow=true;sky.add(verge);
const roof=arch.userData.roof;
const swallows=birds.map(o=>{const b=o.clone();b.material=b.material.clone();garden.add(b);return b});
// Fine brass lines tie the parts back to their plan position.
const guide=group(garden,'引线'),brass=new T.LineDashedMaterial({color:0x925524,dashSize:.21,gapSize:.15,transparent:true,opacity:.85});
const lift=[13.1,9.1,5.4,2.79];
function thread(x,y,z,a,b,c){
 const geo=new T.BufferGeometry().setFromPoints([V(x,y,z),V(a,b,c)]);
 const d=new T.Line(geo,brass);d.computeLineDistances();guide.add(d)
}
for(const [x,z] of [[-8.65,-12.15],[-.65,-12.15],[2.1,-11.9],[5.9,-11.9],[2.1,-14.5],[5.9,-14.5]])thread(x,.34,z,x,lift[1]+.2,z);
for(const x of [-8.63,8.63])for(const z of [-4.05,-15.91])thread(x,.32,z,x,lift[3],z);
for(const [x,z] of [[-5,-3.78],[5.5,-3.78],[-11,-16.4],[11,-16.4]])thread(x,0,z,x,lift[2],z);
for(const x of [-7.5,7.5])thread(x,0,0,x,0,4.5);
const floorTint=new T.Color(0xeee8d7),slate=new T.Color(0xe5dbc6);
const state={mode:'window',world:0,view:0,target:0,x:0,z:-3.22,yaw:0,pitch:-.085,zoom:1,split:1,goal:1,theta:-.46,phi:.50,mask:[true,true,true,true,true,true]};
let playing=false,playTime=0,now=0,progress=0,shake=0,aspect=1,activeCam=camera,priorStyle=-1,activeSize='',last=performance.now(),bob=0;
let activeSite=null,stageID=-1,getSite=null;
function chooseWorld(index,reset=false){
 const which=clamp(Math.round(index),0,7);state.world=which;
 if(reset||which!==stageID)pond.reset();
 if(stageID===which)return;
 stageID=which;priorStyle=-1;
 if(!getSite&&which)getSite=createRealms(T,garden,phase,pond);
 activeSite=getSite?.(which)??null;
 const q=palettes[which];
 fog.color.setHex(q[0]);fog.density=q[1];
 sun.color.setHex(q[2]);sun.intensity=q[3];
 sun.position.set(q[12],19,q[13]-9);sun.target.position.z=which===0?-9:-13;
 ambient.color.setHex(q[4]);ambient.groundColor.setHex(q[5]);ambient.intensity=q[6];
 renderer.shadowMap.needsUpdate=true;
}
const foot=(x,z)=>activeSite?activeSite.foot(x,z):x>-8.7&&x<-.7&&Math.abs(z+12.2)<1.05?.32+1.32*Math.sin(PI*(x+8.7)/8):.32;
function valid(x,z){
 if(activeSite)return activeSite.valid(x,z);
 if(Math.abs(x)>10.5||z< -17.5||z>-.63)return false;
 if(z>=-3.3||(z>=-3.73&&Math.abs(x)<3.15)||Math.abs(x)>8.94||z<=-16.27)return true;
 if(Math.abs(z+12.2)<=.625&&x<=-.42)return true;
 if(x<-.43||z> -11.06)return false;
 for(let i=0;i<8;i+=2){
  const a=PI/8+i*PI/4,b=a+PI/4;
  const u=4+2.10*Math.cos(a),v=-13.25+2.10*Math.sin(a);
  const dx=2.10*(Math.cos(b)-Math.cos(a)),dz=2.10*(Math.sin(b)-Math.sin(a));
  const f=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1);
  if(Math.hypot(x-u-f*dx,z-v-f*dz)<.39)return false
 }
 return true
}
function walk(dx,dz){
 const n=1+Math.floor(Math.hypot(dx,dz)/.055);let distance=0;
 dx/=n;dz/=n;
 const can=(x,z,h)=>valid(x,z)&&(!activeSite||Math.abs(foot(x,z)-h)<.243);
 for(let j=0;j<n;j++){
  const {x,z}=state;const y=foot(x,z);
  if(can(x+dx,z+dz,y)){state.x+=dx;state.z+=dz}
  else if(Math.abs(dx)>1e-8&&can(x+dx,z,y)){state.x+=dx}
  else if(Math.abs(dz)>1e-8&&can(x,z+dz,y))state.z+=dz;
  distance+=Math.hypot(state.x-x,state.z-z)
 }
 shake+=distance*4.1;return distance
}
function land(place=0){setWalk(...atlas[state.world].places[place].slice(1))}
function setWalk(x=0,z=-3.22,yaw=0,pitch=-.085,low=0){
 Object.assign(state,{mode:'walk',x,z,yaw,pitch,low});bob=0
}
function adjust(portrait){
 const w=innerWidth,h=innerHeight,k=portrait&&w/h<.96?Math.round(w*1.04):h;
 const key=w+'-'+k+'-'+h+'-'+devicePixelRatio;
 if(key===activeSize)return;
 activeSize=key;aspect=w/k;camera.aspect=aspect;
 const ratio=Math.min(devicePixelRatio,2,Math.sqrt(2550000/(w*k)));
 renderer.setPixelRatio(ratio);renderer.setSize(w,k,false);canvas.style.height=k+'px';canvas.style.width=w+'px'
}
function layout(isStudy,d){
 const s=state,mask=s.mask;
 if(isStudy!==priorStyle){
  renderer.shadowMap.needsUpdate=!isStudy;
  sun.castShadow=!isStudy;priorStyle=isStudy;
  const q=palettes[isStudy?0:s.world];
  sun.color.setHex(q[2]);sun.intensity=q[3];
  ambient.color.setHex(q[4]);ambient.groundColor.setHex(q[5]);ambient.intensity=q[6];
 }
 scene.fog=isStudy?null:fog;scene.background=isStudy?floorTint:slate;
 sky.visible=!isStudy;hill.userData.back.visible=!isStudy;
 hamlet.visible=!isStudy||mask[0];
 hamlet.scale.setScalar(isStudy?.59:1);hamlet.position.set(0,isStudy?.24+d*9.06:.32,isStudy?-3.6-3*d:0);
 const range=palettes[s.world][7];
 hill.scale.set(isStudy?.16:1.32,isStudy?.155:range,isStudy?.072:1.32);hill.position.set(0,isStudy?.25+d*lift[0]:0,isStudy?(activeSite?-22:-17)-4*d:0);
 verge.visible=!activeSite;
 wallLayer.position.z=d*4.5;
 wallLayer.userData.foot.scale.x=isStudy?15/35:1;
 for(const o of [center,reverse])for(const a of o.children)if(a.name==='Continuation')a.visible=!isStudy||Math.abs(a.position.x)<=100;
 pool.position.y=lotus.position.y=d*lift[3];arch.position.y=d*lift[1];if(roof)roof.position.y=d*2.64;
 near.position.y=far.position.y=d*lift[2];
 guide.visible=isStudy&&d>.01;guide.scale.set(1,Math.max(.001,d),1);
 for(let i=0;i<2;i++)guide.children[guide.children.length-1-i].scale.z=d;
 hill.visible=!isStudy||mask[0];arch.visible=!isStudy||mask[1];
 far.visible=near.visible=!isStudy||mask[2];pool.visible=lotus.visible=!isStudy||mask[3];
 wallLayer.visible=!isStudy||mask[4];ground.visible=!isStudy||mask[5];
 if(activeSite){
    hamlet.visible=arch.visible=near.visible=far.visible=lotus.visible=ground.visible=guide.visible=false
 }
 if(isStudy&&!activeSite)guide.children.forEach((o,i)=>{o.visible=mask[i<6?1:i<10?3:i<14?2:4]&&mask[5]});
}
function positionStudy(theta,phi,d,zoom=1,proof=false){
 const mobile=aspect<=.96,leaf=proof||!state.mask[5]?0:ease((-phi-.88)/.68);
 const verticalSpan=(activeSite?(state.world===1?41:35):30.8)+3.6*d+6*Math.max(0,Math.sin(phi)-.44);
 const h=proof?(activeSite?62:54)/Math.min(1,aspect):Math.max(verticalSpan,(mobile?(activeSite?49:43):(activeSite?63:57))/aspect)/zoom;
 const focus=V(0,3.1+5.75*d+(state.world===1?2.9:0),(activeSite?-12.75:-9.9)-d*1.3),r=Math.cos(phi)*72;
 ortho.up.set(0,1,0);
 ortho.position.set(r*Math.sin(theta),72*Math.sin(phi),r*Math.cos(theta)).add(focus);
 if(Math.abs(phi)>1.566)ortho.up.set(0,0,phi<0?1:-1);
 ortho.lookAt(focus);
 const shift=proof||mobile?0:Math.max(.115,Math.min(.19,138/innerWidth)),vertical=proof?0:mobile?-.098:-.011;
 ortho.left=(-.5+shift)*h*aspect;ortho.right=(.5+shift)*h*aspect;
 ortho.top=(.5+vertical)*h;ortho.bottom=(-.5+vertical)*h;
 // When the tray is turned over, clip the distant scenery just
 // behind its back plate. The original 360° inspection cameras still
 // survey the complete model, including anything overhanging the edges.
 const dy=focus.y+(activeSite?1.333:.904);
 ortho.far=leaf>0?72+dy*Math.sin(phi)+25*Math.cos(phi)+.05+176*(1-leaf)**2:250;
 ortho.updateProjectionMatrix();activeCam=ortho
}
function render(t,proof=false){
 const s=state,p=s.view,isStudy=s.mode==='study',outside=s.mode==='window',enter=s.mode==='enter',d=isStudy?s.split:0;
 const blend=outside?0:enter?ease(progress):1;
 adjust(false);phase.value=t;activeCam=camera;
 U.progress.value=p;U.pan.value=(p-3.5)*6.1*.72;
 const inkBlend=enter?clamp((progress-.025)/.416,0,1):0;
 const transfer=enter&&inkBlend>0&&inkBlend<1;
 U.bleed.value=transfer?inkBlend:0;
 U.veil.value=enter?1-ease((inkBlend-.13)/.46):1;
 garden.visible=!outside;outer.visible=!isStudy&&blend>.77;
 ink.visible=outside||enter&&inkBlend<1;bamboo.group.visible=(enter&&progress<.53)||outside;
 if(isStudy&&s.phi<.14){
  const tray=activeSite?.floor||ground;
  tray.userData.inlay??=makeInlay(T,tray,s.world,activeSite,valid,atlas[s.world],sights[s.world][0])
 }
 if(garden.visible)layout(isStudy,d);else {wallLayer.visible=true;wallLayer.position.z=0;scene.background=slate}
 if(ink.visible||bamboo.group.visible)bamboo.update(t%30);
 if(!isStudy)flight(t,p);
 if(garden.visible){
  if(activeSite)activeSite.update(t,isStudy,d,s.mask);
  else {updateLife(t);updatePlants(t);updateArch(t)}
  updateSky(t,d,s.world);
  swallows.forEach((o,i)=>{
   o.visible=!isStudy&&[0,1,4,5].includes(s.world);
   o.position.set(-27+(t+4)%22*2.54+[0,-1.6,1.5,-3.2][i],5.4+i*.54+.26*Math.sin(i+t*.85),-21+i*.88);
   o.scale.setScalar(.145-.012*i);o.rotation.z=birds[i].rotation.z;o.material.opacity=.8*ease((t+4)%22)*ease(22-(t+4)%22)
  })
 }
 if(isStudy)positionStudy(s.theta,s.phi,d,s.zoom,proof);
 else{
  const fov0=2*Math.atan((aspect<=.96?66.4/(1.04*aspect):clamp((aspect>1.25?94:74)/aspect,62.6,66.4))/204)*180/PI;
  const fovWalk=aspect<.93?78:aspect<1.4?69:63;
  if(outside||enter){
   const side=(3.5-p)*.305*(1-ease(progress/.45)),rise=(.041*Math.sin(t*.419)+.0105*Math.sin(t*.628))*(1-blend);
   const [,lx,lz,look,tilt]=atlas[s.world].places[0],k=ease((progress-.511)/.489);
   const height=enter?1.55+foot(lx,lz):1.87;
   const dollyZ=lerp(5.15,lz,blend);
   const sightline=enter?[.052,.206,.035,.046,.115,.163,.155,.17][s.world]*ease(progress/.33)*(1-ease((progress-.43)/.46)):0;
   const adjustY=-Math.max(0,dollyZ)*Math.tan(sightline);
   camera.position.set(side+lx*k,1.87+rise+(height-1.87)*k+adjustY,dollyZ);
   camera.rotation.set(-rise/5.15+tilt*k+sightline,Math.atan2(side,Math.max(1.1,dollyZ-.085))-look*k,0,'YXZ');
   camera.fov=lerp(fov0,fovWalk,ease((progress-.1)/.76));
   if(aspect<=.96)document.querySelector('.veil').style.opacity=enter?1-ease((progress-.42)/.21):1
  }else{
   if(aspect<=.96)document.querySelector('.veil').style.opacity=1;
   camera.position.set(s.x,foot(s.x,s.z)+1.55+bob-.99*(s.low||0),s.z);
   camera.rotation.set(s.pitch,-s.yaw,0,'YXZ');camera.fov=fovWalk-14*(s.low||0)
  }
  camera.updateProjectionMatrix()
 }
 playbook.draw(t);
 glints(t);
 if(garden.visible&&pool.visible)pond.reflect(activeCam,isStudy,s.world,activeSite?.contact);
 if(transfer){
   paperView.setSize(canvas.width,canvas.height);U.pixels.value.set(canvas.width,canvas.height);
   ink.visible=wallLayer.visible=false;
   renderer.setRenderTarget(paperView);renderer.render(scene,camera);renderer.setRenderTarget(null);
   U.wetImage.value=paperView.texture;ink.visible=wallLayer.visible=true;
   garden.visible=false;renderer.render(scene,camera);garden.visible=true;
 }else renderer.render(scene,activeCam);
 if(!proof)syncUI();
}
await progressInk(72);
const sights=[['江上','On the River'],['峰回','Turning Peaks'],['桂影','Cassia Shade'],['访友','A Visit'],['远岫','Distant Hills'],['楼居','Living Aloft'],['疏林','Sparse Trees'],['汀石','River Stones']];

// Listening is optional. Start inside a user gesture and keep the sample clock
// independent while exploring. Rejoin the picture when a guided tour begins.
// Recorded on location, CC0. rasfrecci_w_donna (Freesound 347014, Shanghai),
// feeshy (402824 and 402826, Hangzhou). Edited and mixed for this scene.
const listen=$('#sound'), AudioEngine=window.AudioContext||window.webkitAudioContext;
let ac, decoded, track, fallback, decoding, audible=false, seekSec=0, changeId=0;
const soundTip='园林实录 · 上海古钟公园 / 杭州永福寺、宝石山 · Field recordings · CC0';
listen.title=soundTip;
function markAudio(v){
 audible=v;listen.setAttribute('aria-pressed',String(v));
 soundLabel(v)
}
function phaseOfTrack(){
 return track?(ac.currentTime-track.origin+30)%30:fallback?fallback.currentTime:seekSec
}
function releaseTrack(seconds){
 if(!track)return;
 const old=track;track=null;
 const now=ac.currentTime,vol=old.vol.gain;
 if(vol.cancelAndHoldAtTime)vol.cancelAndHoldAtTime(now);
 else{const current=vol.value;vol.cancelScheduledValues(now);vol.setValueAtTime(current,now)}
 vol.linearRampToValueAtTime(0,now+seconds);
 old.node.stop(now+seconds+.02)
}
function joinGarden(offset){
 if(fallback){fallback.currentTime=offset;return}
 if(!decoded||!audible)return;
 const cross=!!track;
 if(cross)releaseTrack(.34);
 const node=ac.createBufferSource(),vol=ac.createGain(),now=ac.currentTime;
 node.buffer=decoded;node.loop=true;node.loopStart=0;node.loopEnd=decoded.duration;
 vol.gain.setValueAtTime(0,now);vol.gain.linearRampToValueAtTime(.84,now+(cross?.34:.22));
 node.connect(vol);vol.connect(ac.destination);
 node.onended=()=>{node.disconnect();vol.disconnect()};
 track={node,vol,origin:now-offset};node.start(now,offset)
}
function followTour(){
 if(!audible)return;
 const d=Math.abs(phaseOfTrack()-playTime);
 if(d>.22&&d<29.78)joinGarden(playTime%30)
}
listen.onclick=async()=>{
 const id=++changeId;
 listen.title=soundTip;
 if(audible){
  seekSec=phaseOfTrack();markAudio(false);releaseTrack(.14);
  if(fallback)fallback.pause();
  return
 }
 markAudio(true);
 try{
  if(!fallback&&AudioEngine){
   ac??=new AudioEngine();
   await ac.resume();
   if(id!==changeId)return;
   if(!decoding){
    const raw=atob(pack.sound),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    decoding=ac.decodeAudioData(bytes.buffer)
   }
   try{decoded=await decoding}catch{decoding=null}
   if(id!==changeId)return;
   if(decoded){joinGarden(playing?playTime%30:seekSec);return}
  }
  if(!fallback){fallback=new Audio('data:audio/flac;base64,'+pack.sound);fallback.loop=true;fallback.volume=.84}
  if(playing)fallback.currentTime=playTime%30;
  await fallback.play()
 }catch{
  if(id===changeId){markAudio(false);listen.title='音频未能启动 · Sound unavailable'}
 }
};
// Initial button labels are applied once the language is ready.

const chapter=$('#chapter'),subtitle=$('#sub'),body=document.body,S=state,byId=id=>document.getElementById(id);
// Only the controls change language. The seals, calligraphy and art stay in the garden.
const uiLanguageKey='BorrowedViews.312.language';
let preference=null;
try{ preference=localStorage.getItem(uiLanguageKey) }catch{}
let english=!/^zh\b/i.test(args.get('lang')||preference||'en');
const locale=(en,zh)=>english?en:zh;
const worldsEN=['River Garden','Turning Peaks','Osmanthus Court','A Visit for Tea','Distant Hills','The Study','Moonlit Grove','River Stones'];
const briefEN=['River','Peaks','Bloom','Tea','Hills','Study','Grove','Stones'];
const mapEN=[
 ['Pond','Bridge','Hall','Lotus','Canal'],
 ['Pass','Falls','Bridge','Pagoda','Ridge'],
 ['Court','Rock','Gate','Blossom','Bend'],
 ['Path','Bridge','Door','Tea table','Window'],
 ['Ford','Field','Hut','Bridge','Hilltop'],
 ['Dock','Stairs','Hall','Scroll','Balcony'],
 ['Moon','Lamp','Glade','Grove','Bank'],
 ['Shore','Path','Isle','Lanterns','Ferry']
];
const layersEN=[
 ['Hills & town','Bridge & hall','Trees & rocks','Lotus pond','Window','Garden paths'],
 ['Ridges','Bridge & tower','Pines & cliffs','Waterfall','Window','Stone steps'],
 ['Tree line','Moon gate','Osmanthus','Twin pools','Window','Court path'],
 ['Hills','Tea house','Bamboo','Stream','Window','Stone bank'],
 ['Hills at dawn','Cottage','Meadow','Brook','Window','Hill paths'],
 ['Sunset','Study','Maples','Lake & boat','Window','Boardwalk'],
 ['Moon & hills','Stone lamps','Trees & reeds','Stream','Window','Woodland path'],
 ['Sky & moon','Sail & lamps','Reed isles','Lanterns','Window','Stepping stones']
];
const linesEN=[
 'Cross the bridge. Look back through the pavilion.',
 'Take the left steps to the falls and the rope bridge.',
 'Walk through the moon gate to find the osmanthus.',
 'Follow the curved bridge to the tea table.',
 'The left bridge leads uphill. The cottage is on the right.',
 'Climb the boardwalk to the desk above the lake.',
 'Follow the stone lamps along the water.',
 'Cross the stepping stones to the ferry landing.'
];
const layerNotesEN=[
 ['The window borrows the town and mountains beyond the wall.','The arch meets its reflection in the pond.','Leaves sway along the near bank.','The water holds a second garden.','The lattice frames a single view.','A path circles the pond and meets the bridge.'],
 ['A red sun rests between the ridges.','The bridge dips below the pagoda.','Pine roots find gaps in the rock.','Water falls between two peaks.','The sun appears before the mountain.','Take the steps up to the bridge and tower.'],
 ['The hills rise above the garden wall.','The moon gate frames the courtyard.','Wind shakes gold blossoms onto the path.','A wall divides the two pools.','The window frames another opening.','Pass through the gate and follow the bank.'],
 ['The round window brings the hills indoors.','The front door lines up with the back window.','A flowering tree grows among the bamboo.','Petals drift onto the stream.','A small bridge leads to a friend.','The bridge bends east to the tea house.'],
 ['The ridges fade into the morning mist.','Firewood sits under the eaves.','Rows of flowers follow the slope.','The brook turns toward the lake.','The frame catches a sliver of the hills.','One path leads home. The other climbs the hill.'],
 ['The sun sets behind the study.','The roof lifts away from the beams.','Maple leaves catch the last light.','The reflection changes as you move.','The upper floor opens onto the horizon.','Two flights of steps rise over three metres.'],
 ['A pale moon hangs among the branches.','Stone lamps mark the way.','A break in the canopy lets the moonlight in.','Fireflies hover above the water.','Two trees in a painting become a night walk.','The winding path returns to the stream.'],
 ['Moonlight cuts a path across the water.','A sail crosses the night sky.','Reeds bend in the wind.','Lanterns follow the current.','The stones in the painting become a path.','The stones connect the islands and the landing.']
];
const actionsEN=[
 ['Koi','Feed the koi','Tap to scatter grain. Aim at a new spot and tap again.','The pond stirs'],
 ['Bell','Ring the bell','Hold to draw back the striker. Release to ring the bell and send birds skyward.','A call across the peaks'],
 ['Blossom','Stir the blossoms','Hold to call up a breeze. Release to let the flowers settle.','A shower of gold'],
 ['Tea','Pour tea','Tap to fill a cup. To pour a little, hold and release early.','Tea for a friend'],
 ['Kite','Fly a kite','Tap to launch. Hold to let out the line. Tap again to reel it in.','Wings over the hills'],
 ['Scroll','Open the scroll','Tap to unroll the painting. Tap again to stamp it.','Hills in red ink'],
 ['Fireflies','Gather fireflies','Hold to trace the window in light. Turn to lead the fireflies, then release.','A window of light'],
 ['Lotus','Float a lantern','Hold until the petals open. Release to set the lantern afloat.','A light drifts away']
];
const actionWords={
 '撒下鱼饵':'Scattering grain','投饵唤鲤':'Feed the koi','锦鲤正游来':'Here come the koi','瞄向水面再投':'Aim and tap again','轻按 · 向水中投饵':'Tap to scatter grain',
 '松手叩钟':'Release to ring','撞钟':'The bell rings','叩钟惊鸟':'Ring the bell','蓄力 · 松开敲响':'Hold longer for a louder strike','听山谷回声':'Listen for the echo','按住蓄力 · 松开':'Hold, then release',
 '风中摇桂':'A golden breeze','风穿月门':'Through the gate','落桂成径':'Petals falling','摇落金桂':'Stir the blossoms','松手 · 看花落':'Release to let petals fall','按住 · 引风入院':'Hold to call the wind',
 '再斟一壶':'Pour again','续茶':'Top up the cup','为主斟茶':'Serve the host','为客斟茶':'Pour tea','两杯已满 · 再按':'Both full · tap to refill','按住续满 · 松开停':'Hold to pour, release to stop','轻按一杯 · 按住控量':'Tap or hold to pour',
 '茶已斟好':'Tea is ready','收壶':'Setting it down','提壶':'Lifting the pot','移至杯口':'Over the cup','看茶气升起':'Watch the steam rise','松手停斟':'Release to stop',
 '放飞纸鸢':'Fly a kite','轻按起飞 · 按住放线':'Tap to launch, hold to climb','再按 · 送燕上天':'Tap to fly again','收线归燕':'Reeling in','送燕升空':'Taking flight','随风放线':'Letting out line','纸鸢凌风':'Riding the wind','等燕归来':'The kite is coming back','按住 · 飞得更高':'Hold to fly higher','线已尽 · 轻按收回':'At full stretch · tap to reel in','按住放线 · 轻按收回':'Hold to climb, tap to reel in',
 '展开画卷':'Open the scroll','轻按 · 前往书案':'Tap to unroll the painting','已备印':'Seal ready','徐徐展卷':'Unrolling','展开即落印':'The seal will follow','再按 · 落下朱印':'Tap again to stamp','钤印入画':'Stamp the scroll','再按 · 盖下朱印':'Tap again to stamp','落印':'Pressing the seal','蘸朱轻按':'A touch of red ink','再展一卷':'Next painting',
 '引萤随行':'Gather fireflies','海棠萤窗':'A window of light','萤归林间':'Into the trees','转身引路 · 松开放归':'Turn to guide the lights','转动视角 · 萤火相随':'Turn and they will follow','按住聚萤 · 松开放归':'Hold to trace the window',
 '松手放灯':'Release the lantern','送灯入水':'Drifting away','放一盏灯':'Float a lantern','看花开 · 松手放灯':'Release when the lotus opens','灯落水面随波远':'Watch it drift downstream','按住花开 · 松开放灯':'Hold until it blooms, then release'
};
const rollsEN=['River Dream','Clouds','Cloudrise','Hills & Water'];
function actionText(s){
 if(!english)return s;
 if(s.startsWith('已斟 '))return s.slice(3)+' full';
 const i=['江山入梦','白云深处','坐看云起','山水有情'].findIndex(n=>s.includes(n));
 if(i!==-1)return s.startsWith('印成')?'Stamped · '+rollsEN[i]:rollsEN[i]+' · '+(i+1)+'/4';
 return actionWords[s]||s
}
function gestureText(i){
 const str=actionsEN[i][2];
 if(isTouchDevice())return str;
 return [
  'Press E to scatter grain. Aim at a new spot and press again.',
  'Hold E to draw back the striker. Release to ring the bell and send birds skyward.',
  'Hold E for a breeze. Release to let the blossoms settle.',
  'Press E to fill a cup. For a smaller pour, hold E and release early.',
  'Press E to launch. Hold E to let out the line. Press again to reel it in.',
  'Press E to unroll the painting. Press again to stamp it.',
  'Hold E to trace the window in light. Turn to lead the fireflies, then release.',
  'Hold E until the petals open. Release to set the lantern afloat.'
 ][i]
}
function guidance(s,tracking){
 const txt=actionText(s);
 if(!english)return txt;
 const touch=isTouchDevice();
 if(touch)return txt;
 if(s==='轻按一杯 · 按住控量')return 'Press or hold E to pour';
 if(s==='轻按起飞 · 按住放线')return 'Press E to fly, hold to climb';
 const first=txt.replace(/\btap\b/gi,(m,p)=>p===0?'Press E':'press E').replace(/\bhold\b/gi,(m,p)=>p===0?'Hold E':'hold E');
 return tracking?first.replace('Hold E longer','Hold longer'):first
}
function labelText(node,text){
 if(node.textContent!==text)node.textContent=text
}
function replaceText(selector,v){
 const elem=$(selector);
 const first=[...elem.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
 if(first)first.textContent=v
}
function soundLabel(v){
 const l=locale(v?'Mute garden sounds':'Listen to the garden',v?'关闭园林实录':'聆听园林实录');
 const tooltip=locale('Field recordings from Shanghai and Hangzhou','园林实录 · 上海古钟公园与杭州永福寺、宝石山');
 for(const b of [listen,$('#introSound')]){
  b.setAttribute('aria-label',l);b.setAttribute('aria-pressed',String(v));
  b.title=l+' · M · '+tooltip;
  labelText(b.querySelector('span'),locale(v?'Sound on':'Sound',v?'静音':'听景'))
 }
}
function setLanguage(next,persist=false){
 english=next;
 if(persist)try{localStorage.setItem(uiLanguageKey,english?'en':'zh')}catch{}
 document.documentElement.lang=locale('en','zh-CN');
 document.title=locale('Borrowed Views · One Window, Eight Worlds | 借景 3.1.2','借景 3.1.2 · 一窗八境 | Borrowed Views');
 for(const btn of document.querySelectorAll('.langSwitch')){
   btn.textContent=locale('中文','EN');btn.lang=locale('zh-CN','en');
   btn.title=locale('切换至中文 · I','Switch to English · I');btn.setAttribute('aria-label',btn.title)
 }
 const touch=isTouchDevice();
 const rows=[
 ['#folio>span','Seals','印谱'],['#tour>span','Tour','导览'],['#layers>span','Layers','拆景'],['#tune>span','Camera','视角'],
 ['.inputChoice>span','Mouse look','鼠标操作'],['#follow','Free','随动'],['#dragging','Drag','拖动'],['label[for=gain]','Sensitivity','转向灵敏度'],['#smooth','Smooth','平滑'],['#direct','Direct','直接'],['#defaults','Reset','恢复默认'],
 ['#stop','End tour','结束导览'],['#reset','Reset','复位'],['#back','Back ↵','返回 ↵'],
 ['#introTitle','Borrowed Views','借景'],['#introTag','One window, eight worlds','一窗八境'],['#openingScene','Moonlit Grove','疏林初月'],['#chooseViews span','All eight views','自选八景'],['#skipIntro span','Skip intro','跳过开场'],
 ['#booktitle','Garden seals','游园印谱'],['#keep','Save image','保存印谱'],
 ['#bookAdvice',touch?'Pick a view, then step through the window. Try its gesture to earn a seal.':'Pick a view and press Enter to step inside. Use E or the key on each card to earn a seal.',touch?'选一幅画，穿窗入画。轻触或按住画中按钮，留下游园印记。':'选一景，回窗入画。按 E、对应字母键或轻触画中按钮，留下游园印记。'],
 ['.touchTip','Use the stick to move · Drag to look','左侧摇杆漫步　拖动环顾　轻点水面'],
 ['#resumeRow span','WASD to walk   ·   R for all views','或点击画面　·　R 回窗'],
 ['.tip',touch?'Swipe to choose a view':'Drag or press 1–8 to choose','左右拖动换景'],
 ['.help',touch?'Drag to turn · Pinch to zoom':'Drag to turn · Scroll to zoom','拖动旋转　滚轮缩放']];
 for(const [s,en,zh] of rows)labelText($(s),locale(en,zh));
 const titles=[
  ['#replay','Replay opening','重看开场'],['#folio','Garden seals · Q','游园印谱 · Q'],
  ['#tour','30-second tour','本景 30 秒导览'],['#layers','Explore the layers · X','空间结构拆解 · X'],
  ['#tune','Camera settings','视角设置'],['#return','Back to the window · R','退回窗前 · R'],['#closeBook','Close album · Esc','合上印谱 · Esc'],
  ['#flip','Turn over the model · B','翻看游园底图 · B'],['#smooth','Smooth camera movement','轻微平滑移动'],['#direct','Follow movement directly','原样跟随移动']];
 for(const [s,en,zh] of titles){const b=$(s);b.title=locale(en,zh);if(s!=='#flip'&&s!=='#folio')b.setAttribute('aria-label',b.title)}
 const aria=[['#scene','Jiangnan garden in 3D','三维江南园林'],['#opening','Opening sequence','开场'],['#controls','Camera settings','漫步视角设置'],['.inputChoice [role=group]','Mouse look','鼠标操作'],['#gain','Sensitivity','转向灵敏度'],['#controls>div:last-child [role=group]','Camera response','镜头响应'],['#dots','Choose a view','选择画境'],['#mapBox','Viewpoints','观景位']];
 for(const [s,en,zh] of aria)$(s).setAttribute('aria-label',locale(en,zh));
 replaceText('#enter',locale('Step inside ','穿窗入画 '));replaceText('#return',locale('All views','回窗'));replaceText('#resume',locale('Look around','继续环顾'));
 replaceText('.caption',locale('Garden layers ','空间结构 '));replaceText('label[for=split]',locale('Separation ','分离程度 '));
 $('.caption small').textContent=locale('拆景','LAYERS');
 dots.forEach((b,i)=>{
  b.title=(i+1)+' · '+locale(worldsEN[i]+' · '+sights[i][0],sights[i].join(' · '));b.setAttribute('aria-label',b.title);
  b.firstElementChild.textContent=locale(briefEN[i],sights[i][0])
 });
 soundLabel(audible);playbook.localize();updateMouseUI();
 lastLabel='';lastView=planWorld=nearPlace=-1;$('#flip').removeAttribute('aria-pressed');
 if(!clean)syncUI()
}
document.querySelectorAll('.langSwitch').forEach(b=>b.onclick=()=>{b.blur();setLanguage(!english,true)});
$('#introSound').onclick=()=>{listen.click();$('#introSound').blur()};

const masks=['水乡远山','水亭石桥','枫柳湖石','池水荷叶','海棠漏窗','园路台基'];
function buttons(id,names,fn){
 return names.map((name,i)=>{const b=document.createElement('button');b.innerHTML=name;b.onclick=()=>fn(i);byId(id).appendChild(b);return b})
}
const dots=buttons('dots',sights.map(([name])=>'<span>'+name+'</span>'),i=>S.target=i);
dots.forEach((d,i)=>{d.title=(i+1)+' · '+sights[i].join(' · ');d.setAttribute('aria-label',d.title)});
const toggles=buttons('list',masks.map((n,i)=>'<small>0'+(i+1)+'</small>'+n),i=>{if(S.phi<-.826)flipTray();S.mask[i]=!S.mask[i]});
const details=['隔水的粉墙黛瓦、古塔与群峰，借到园墙之内。','桥洞与倒影合拢，亭顶可与柱网分离。','两株树在近岸，枝叶随脚步让出视线。','池面以水线为轴，映出另一座园子。','漏窗挡去多余的景，只留一幅画。','四边园路与石桥连通，绕水成环。'];
const pins=toggles.map((b,i)=>{
 const node=document.createElement('div');node.className='pin';node.textContent='0'+(i+1);$('#hud').append(node);
 b.title=details[i];b.onmouseenter=b.onfocus=()=>{$('#studyNote').textContent=details[i];node.classList.add('spot')};
 b.onmouseleave=b.onblur=()=>{$('#studyNote').textContent=locale(linesEN[S.world],atlas[S.world].line);node.classList.remove('spot')};return node
});
function locate(){
 const d=S.split,markers=[[-4.9,2.8+lift[0]*d,-21-4*d],[-4.7,2+lift[1]*d,-12.2],[-5,2+lift[2]*d,-3.8],[2.4,lift[3]*d,-6.4],[0,2,d*4.5],[10.1,.4,-2.55]];
 if(S.world){
   markers[0]=[-4.1,4.6+lift[0]*d,-25.2-4*d];
   const a=atlas[S.world].anchor;
   for(let k=0;k<4;k++){
    const n=[1,2,3,5][k];
    markers[n]=[a[3*k],a[3*k+1]+(k===3?0:d*lift[n]),a[3*k+2]]
   }
 }
 markers.forEach((p,i)=>{
  const k=V(...p).project(ortho),node=pins[i];
  node.style.left=(k.x*.5+.5)*100+'%';node.style.top=(.5-k.y*.5)*100+'%';
  node.hidden=S.phi<.04||!S.mask[i]||d<.28||k.x>(aspect<=.96?.93:.43)||k.y<-.93||k.y>.92
 })
}
let lastLabel='',prevMode='window',lastView=-1,cross=0,command=null,joy=[0,0],saved,pressed=new Set(),drag=new Map();
// The map is a survey of this world's actual paths. Elevated walks and
// buildings are drawn over the water, which is shaded by depth.
const mapPlan=$('#mapPlan'),mapOriginal=mapPlan.innerHTML;
let planWorld=-1,nearPlace=-1;
const scaleOfMap=()=>S.world?6.4:10;
const mapX=x=>120+x*scaleOfMap(),mapZ=z=>180+z*scaleOfMap();
function mapSketch(site){
 if(site.sketch)return site.sketch;
 const w=360,h=270,c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d'),im=ctx.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=i/10-18,z=j/10-27,k=(j*w+i)*4;
   const ok=site.valid(x,z),v=site.special(x,z),height=site.h(x,z);
   const tint=v!==undefined?(ok?[251,218,153]:[137,86,52]):height<0?[42,89,89]:ok?[184,184,131]:[81,113,80];
   const t=.86+.105*Math.min(2,Math.max(0,height*2))+Math.sin(x*14+z*11)*.023;
   for(let l=0;l<3;l++)im.data[k+l]=tint[l]*t;
   im.data[k+3]=255
 }
 ctx.putImageData(im,0,0);ctx.save();ctx.scale(10,10);ctx.translate(18,27);
 ctx.fillStyle='#7d422a';ctx.strokeStyle='#ffdea3';ctx.lineWidth=.16;
 for(const a of site.buildings){
  const {x,z}=a.position;ctx.beginPath();
  if(site.id===1)ctx.arc(x,z,2.42,0,Math.PI*2);
  else{
   const [w,d]=site.id===2?[12,.53]:site.id===3?[9,5.6]:site.id===4?[6,4]:[9,6];
   ctx.rect(x-w*.5,z-d*.5,w,d)
  }
  ctx.fill();ctx.stroke()
 }
 ctx.fillStyle='#ffe2a3';ctx.fillRect(-2.5,-.51,5,.51);ctx.restore();
 return site.sketch='<image x="4.8" y="7.2" width="230.4" height="172.8" href="'+c.toDataURL('image/png')+'"/>'
}
const jumps=[...document.querySelectorAll('[data-place]')];
function refreshPlan(){
 if(planWorld===S.world)return;
 planWorld=S.world;nearPlace=-1;
 const art=atlas[S.world];
 mapPlan.innerHTML=(activeSite?mapSketch(activeSite):mapOriginal)+art.places.map(([s,x,z],i)=>
   '<circle cx="'+mapX(x)+'" cy="'+mapZ(z)+'" r="4.4" stroke="#453723" stroke-width="1.3" fill="#fff5c1"/>').join('');
 jumps.forEach((button,i)=>{
   button.textContent=locale(mapEN[S.world][i],art.places[i][0]);button.title=(i+1)+' · '+locale(worldsEN[S.world],sights[S.world][0])+' · '+button.textContent
 });
 toggles.forEach((b,i)=>{b.innerHTML='<small>0'+(i+1)+'</small>'+locale(layersEN[S.world][i],art.layers[i]);b.title=details[i]=locale(layerNotesEN[S.world][i],art.notes[i])});
 $('#studyNote').textContent=locale(linesEN[S.world],art.line);
}
function findSpot(){
 let nearest=0,distance=Infinity;
 atlas[S.world].places.forEach((p,k)=>{
  const d=(S.x-p[1])**2+(S.z-p[2])**2;
  if(d<distance){distance=d;nearest=k}
 });
 const current=distance<1.78?nearest:-1;
 if(current!==nearPlace){
   jumps.forEach((b,i)=>b.classList.toggle('present',i===current));
   nearPlace=current
 }
 return locale(mapEN[S.world][nearest],atlas[S.world].places[nearest][0])
}

function syncUI(){
 if(clean)return;
 let mode=S.mode;body.dataset.mode=mode;body.classList.toggle('showPlan',mode==='study'&&S.phi<-.826&&S.mask[5]);body.classList.toggle('play',playing);
 if(mode==='enter')return;
 if(mode!=='window')refreshPlan();
 const nearest=mode==='walk'?findSpot():'';
 const info=english ? (mode==='window'?['一窗八境','BORROWED VIEWS']:mode==='study'?[worldsEN[S.world],sights[S.world][0]+'   /   LAYERS']:[worldsEN[S.world],sights[S.world][0]+'   /   '+nearest]):mode==='window'?['一窗八境','BORROWED VIEWS 3.1.2']:mode==='study'?['拆景图',sights[S.world][0]+' · LAYERS']:
 S.world?[sights[S.world][0]+' · '+nearest,sights[S.world][1].toUpperCase()]:
 S.low>.52?['赏荷','LOTUS POND']:S.z<-16?['水巷','ACROSS THE CANAL']:S.z>=-4?['临水','BY THE WATER']:S.x<-.7&&S.x>=-8.7&&S.z>-16?['卧虹','ON THE BRIDGE']:S.x<8.7&&S.x>-.7&&S.z>-16?['听风','IN THE PAVILION']:['寻径','GARDEN WALK'];
 if(info.join('')!==lastLabel){
  lastLabel=info.join('');chapter.textContent=info[0];subtitle.textContent=info[1];
  if(mode==='walk'&&S.world>0&&!english){
   chapter.innerHTML=sights[S.world][0]+'<span class="viewName"><span> · </span>'+nearest+'</span>'
  }
 }
 if(mode==='window'){
  const i=Math.round(drag.size?S.view:S.target);
  if(lastView!==i){lastView=i;$('#indexNo').textContent='0'+(i+1)+' / 08';$('#title').textContent=sights[i][0];$('#gloss').textContent=locale(worldsEN[i],sights[i][1]);
   dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(i===j)))}
 }else if(mode==='walk')$('#point').setAttribute('transform','translate('+mapX(S.x)+' '+mapZ(S.z)+') rotate('+S.yaw*180/PI+')');
 else{
  toggles.forEach((b,i)=>b.setAttribute('aria-pressed',String(S.mask[i])));
  const down=S.phi<-.826;
  if($('#flip').getAttribute('aria-pressed')!==String(down)){
   $('#flip').setAttribute('aria-pressed',String(down));$('#flip').textContent=locale(down?'Front':'Plan',down?'正面':'底图')
  }
  const k=Math.round(S.split*100);$('#split').value=k;$('output').textContent=k+'%';locate()
 }
}
let turning=null;
function flipTray(){
 if(playing||S.mode!=='study')return;
 const down=S.phi<-.826;
 const dest=down?[-.36,.4,1]:[0,-Math.PI/2,(S.world===1?1.15:1.075)*(innerHeight<480&&aspect>.96?.88:1)];
 S.mask[5]=true;
 const diff=dest[0]-S.theta;
 turning={t:0,from:[S.theta,S.phi,S.zoom],to:[S.theta+Math.atan2(Math.sin(diff),Math.cos(diff)),dest[1],dest[2]]}
}
function resetStudy(){turning=null;S.mask.fill(true);Object.assign(S,{goal:1,zoom:1,theta:-.36,phi:.40})}
function study(){
 if(S.mode==='enter'||playing||command)return;
 cancelView();
 if(S.mode==='study'){turning=null;S.mode=prevMode;return}
 if(S.mode==='window'){S.view=S.target=Math.round(S.target);chooseWorld(S.view)}
 prevMode=S.mode;resetStudy();S.mode='study';S.split=0;document.querySelector('.veil').style.opacity=1
}
function moveTo(fn,maintain=false,activity=false){if(command||playing)return;
 if(!activity)playbook.stopHold();
 if(maintain){pressed.clear();aim=null;clearJoy()}else cancelView();
 command=fn;cross=.58}
function home(){moveTo(()=>{progress=0;S.mode='window';S.target=S.view=Math.round(S.view)})}
function enter(e){
 if(S.mode!=='window'||playing||command)return;
 cancelView();progress=0;S.mode='enter';S.view=S.target=clamp(Math.round(S.target),0,7);
 if(followMouse&&e?.pointerType!=='touch'&&e?.pointerType!=='pen'&&!(e?.pointerType!=='mouse'&&isTouchDevice()))grabMouse();
 if(document.activeElement?.blur)document.activeElement.blur();
 chooseWorld(S.target,true);
 last=performance.now()
}
function finish(){
 if(!playing)return;
 playing=false;Object.assign(S,saved);chooseWorld(saved.world);progress=0;$('#fade').style.opacity=0;lastView=-1
}
$('#flip').onclick=flipTray;$('#reset').onclick=resetStudy;$('#layers').onclick=$('#back').onclick=study;
$('#enter').onclick=enter;$('#return').onclick=home;
$('#split').oninput=e=>{S.goal=S.split=e.target.value*.01};
$('#tour').onclick=()=>{
 if(command||playing||S.mode==='enter')return;
 cancelView();
 if(S.mode==='window'){S.target=S.view=Math.round(S.target);chooseWorld(S.target,true)}
 saved={...S,mask:S.mask.slice()};playing=true;playTime=0;followTour()
};
$('#stop').onclick=finish;
for(const b of jumps)b.onclick=()=>moveTo(()=>land(+b.dataset.place));
const pad=$('#joystick');
function joystick(e){
 const r=pad.getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2;
 const scale=Math.max(32,Math.hypot(u,v));joy=[u/scale,-v/scale];pad.firstElementChild.style.transform='translate('+joy[0]*32+'px,'+(-joy[1]*32)+'px)'
}
function waterTap(x,y){
 const pos=new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),ray=new T.Raycaster();ray.setFromCamera(pos,camera);
 const point=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V());if(!point)return false;
 if(activeSite?activeSite.waterOK(point.x,point.z):(Math.abs(point.x)<8.7&&point.z<-4&&point.z>-16&&(point.x<-.7||point.z> -10.8))||(point.z<-20.8&&point.z>-28.1&&Math.abs(point.x)<15.8)){
   pond.drop(point.x,point.z,now);return true
 }return false
}
// The survey camera looks down -Z. Positive yaw is a right turn, positive pitch looks up.
// Pointer coordinates, including pen and touch, are CSS pixels; render resolution is irrelevant.
const lookOptions={speed:100,soft:true},lookKey='BorrowedViews.211.aim';
const menu=$('#controls'),gear=$('#tune'),gain=$('#gain');
try{
 const savedLook=JSON.parse(localStorage.getItem(lookKey));
 if(Number.isFinite(savedLook?.speed))lookOptions.speed=clamp(savedLook.speed,50,150);
 if(typeof savedLook?.soft==='boolean')lookOptions.soft=savedLook.soft
}catch{}
function applyOptions(write=true){
 gain.value=lookOptions.speed;$('#percent').textContent=lookOptions.speed+'%';
 gain.setAttribute('aria-valuetext',lookOptions.speed+'%');
 $('#smooth').setAttribute('aria-pressed',String(lookOptions.soft));
 $('#direct').setAttribute('aria-pressed',String(!lookOptions.soft));
 if(write)try{localStorage.setItem(lookKey,JSON.stringify(lookOptions))}catch{}
}
function showControls(open){
 menu.hidden=!open;gear.setAttribute('aria-expanded',String(open));
 if(!open&&menu.contains(document.activeElement))document.activeElement.blur()
}
gear.onclick=()=>showControls(menu.hidden);
gain.oninput=()=>{lookOptions.speed=Number(gain.value);applyOptions(false)};
gain.onchange=()=>applyOptions();
$('#direct').onclick=()=>{lookOptions.soft=false;applyOptions()};
$('#smooth').onclick=()=>{lookOptions.soft=true;applyOptions()};
$('#defaults').onclick=()=>{lookOptions.speed=100;lookOptions.soft=true;applyOptions()};
applyOptions(false);
document.addEventListener('pointerdown',e=>{
 if(!menu.hidden&&!menu.contains(e.target)&&!gear.contains(e.target))showControls(false)
},true);
let aim=null,stickId=null;
// The lock is requested from the trusted entry gesture, never from a timer.
// Camera inputs are discarded until the path actually reaches its landing.
const resumeButton=$('#resume'),followButton=$('#follow'),dragButton=$('#dragging');
const isTouchDevice=()=>matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
let followMouse=true,wantMouse=false,relativeFallback=false,pointerEpoch=0,escapeGuard=0,tipTimer=0;
try{followMouse=localStorage.getItem('BorrowedViews.3.mouse')!=='drag'}catch{}
let edgeSign=0,edgeScale=0,edgeHeld=0;
function clearEdge(){edgeSign=0;edgeScale=0;edgeHeld=0}
function borderTurn(dt){
 if(!relativeFallback||!edgeSign||!aim?.free)return 0;
 edgeHeld+=dt;
 return edgeScale*edgeSign*1.674*ease((edgeHeld-.145)/.32)*lookOptions.speed*.01
}
canvas.addEventListener('mouseleave',clearEdge);
const hasMouse=()=>document.pointerLockElement===canvas;
const isLooking=()=>hasMouse()||relativeFallback;
const mouseMode=()=>hasMouse()?'lock':relativeFallback?'relative':wantMouse?'pending':'released';
function updateMouseUI(){
 const active=isLooking(),kind=mouseMode();
 body.dataset.look=kind;
 body.classList.toggle('fps',active);
 body.classList.toggle('resume',!active&&!wantMouse&&followMouse&&!isTouchDevice());
 body.classList.toggle('finger',isTouchDevice());
 if(active){
   body.classList.remove('familiar');clearTimeout(tipTimer);
   if(S.mode==='walk')tipTimer=setTimeout(()=>{if(isLooking())body.classList.add('familiar')},6300)
 }else{clearTimeout(tipTimer);body.classList.remove('familiar')}
 $('#keys').textContent=english?(active?(relativeFallback?'Move to edges to turn  ·  WASD to walk  ·  Esc to release':'WASD to walk  ·  Click water  ·  Esc to release  ·  R to return'):'WASD to walk  ·  Drag to look  ·  Click water'):active?(relativeFallback?'移到左右边缘转身　W A S D 漫步　Esc 释放':'W A S D 漫步　单击点水　Esc 释放鼠标　R 回窗'):'W A S D 漫步　拖动环顾　轻点水面';
 // A browser may expose pointerLockElement before dispatching pointerlockchange.
 // Never suggest dragging while a free-look request is in flight.
 if(kind==='pending')$('#keys').textContent=locale('Mouse look  ·  Esc to release','随动环顾　·　Esc 释放鼠标');
 followButton.setAttribute('aria-pressed',String(followMouse));dragButton.setAttribute('aria-pressed',String(!followMouse));
}
function pulseAim(){
 const dot=$('#aimDot');
 dot.classList.remove('ringing');void dot.offsetWidth;dot.classList.add('ringing')
}
function releaseMouse(){
 clearEdge();pointerEpoch++;
 if(wantMouse||isLooking()){
  escapeGuard=performance.now()+370;
  if(aim?.free)aim=null;
  pressed.clear()
 }
 wantMouse=false;relativeFallback=false;
 if(hasMouse())document.exitPointerLock();
 updateMouseUI()
}
function grabMouse(){
 if(!followMouse||playing||command||!['walk','enter'].includes(S.mode)||hasMouse()||wantMouse)return;
 showControls(false);relativeFallback=false;wantMouse=true;aim=null;
 if(document.activeElement!==body)document.activeElement?.blur();
 const epoch=++pointerEpoch;
 updateMouseUI();
 const fail=()=>{if(epoch===pointerEpoch&&!hasMouse()&&wantMouse)enableFallback()};
 try{
   if(!canvas.requestPointerLock){fail();return}
   const result=canvas.requestPointerLock();
   if(result&&result.catch)result.catch(fail);
   setTimeout(fail,1600)
 }catch{fail()}
}
function enableFallback(){
 if(!wantMouse||hasMouse())return;
 // Embedded viewers can lack pointer lock. Mouse motion still works within the canvas.
 wantMouse=false;relativeFallback=true;aim=null;updateMouseUI()
}
function selectMouse(f){
 followMouse=f;
 try{localStorage.setItem('BorrowedViews.3.mouse',f?'auto':'drag')}catch{}
 if(f){grabMouse()}else{releaseMouse();showControls(false)}
 updateMouseUI()
}
followButton.onclick=()=>selectMouse(true);dragButton.onclick=()=>selectMouse(false);
resumeButton.onclick=()=>{if(!wantMouse&&!isLooking())grabMouse()};
document.addEventListener('pointerlockchange',()=>{
 if(hasMouse()){
  if(!(wantMouse||relativeFallback)||playing||!['walk','enter'].includes(S.mode)||document.hidden){document.exitPointerLock();return}
  wantMouse=false;relativeFallback=false;
  aim=null;showControls(false)
 }else{
  wantMouse=false;relativeFallback=false;
  if(aim?.free)aim=null;
  playbook.stopHold();pressed.clear();clearJoy();escapeGuard=performance.now()+370;
  if(!clean)body.classList.remove('quiet')
 }
 updateMouseUI()
});
document.addEventListener('pointerlockerror',enableFallback);
document.addEventListener('mousemove',e=>{
 if(!isLooking()||S.mode!=='walk'||playing||command)return;
 if(relativeFallback&&e.target!==canvas){clearEdge();return}
 const dx=e.movementX||0,dy=e.movementY||0;
 if(!(dx||dy))return;
 if(relativeFallback){
  // If the host refuses a mouse lock, deliberately holding near either
  // edge can still turn through 360 degrees without holding any buttons.
  const band=clamp(innerWidth*.036,16,55),d=Math.min(e.clientX,innerWidth-e.clientX);
  const sign=e.clientX<innerWidth/2?-1:1;
  if(d>=band||dx*sign<0)clearEdge();
  else if(dx*sign>0){if(edgeSign!==sign)edgeHeld=0;edgeSign=sign;edgeScale=.36+.64*ease(1-d/band)}
 }
 if(!aim?.free)aim={free:true,touch:false,active:true,yaw:S.yaw,pitch:S.pitch};
 adjustAim(aim,dx,dy)
});
canvas.addEventListener('contextmenu',e=>{if(isLooking())e.preventDefault()});
window.addEventListener('resize',updateMouseUI);
updateMouseUI();

function adjustAim(a,dx,dy){
 // Use a fixed distance-to-angle ratio. A narrower lens needs less angular motion for the same on-screen motion.
 const scale=lookOptions.speed*.01*(a.free?.705:1)*(1-.145*(S.low||0));
 const ux=dx*scale*(a.touch?.0048:.00386),uy=-dy*scale*(a.touch?.00408:.00332);
 a.yaw+=ux;
 a.pitch=clamp(a.pitch+uy,-1.37,1.22);
 if(!lookOptions.soft)flushAim(0,true);
}
function flushAim(dt,immediate=false){
 if(!aim||S.mode!=='walk'||playing)return;
 // One very short filter in angular space, independent of the pointer event rate.
 // A fast turn never queues a long tail. On release settle at the exact requested angle.
 const k=immediate||!lookOptions.soft?0:Math.exp(-dt/(aim.touch?.015:.011));
 const ry=clamp((aim.yaw-S.yaw)*k,-.019,.019),rp=clamp((aim.pitch-S.pitch)*k,-.016,.016);
 S.yaw=aim.yaw-(Math.abs(ry)<1e-6?0:ry);
 S.pitch=aim.pitch-(Math.abs(rp)<1e-6?0:rp)
}
function clearJoy(){stickId=null;joy=[0,0];pad.firstElementChild.style.transform='none'}
function cancelView(){
 playbook.stopHold();
 releaseMouse();
 aim=null;
 for(const id of drag.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
 drag.clear();pressed.clear();
 if(stickId!==null&&pad.hasPointerCapture(stickId))pad.releasePointerCapture(stickId);
 clearJoy();showControls(false)
}
pad.onpointerdown=e=>{
 if(stickId!==null||playing||S.mode!=='walk'||command||e.button!==0)return;
 stickId=e.pointerId;pad.setPointerCapture(stickId);joystick(e)
};
pad.onpointermove=e=>{if(e.pointerId===stickId&&pad.hasPointerCapture(e.pointerId))joystick(e)};
pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(stickId===e.pointerId)clearJoy()};
canvas.onpointerdown=e=>{
 if(playing||command||e.button!==0||S.mode==='enter')return;
 if(S.mode==='study')turning=null;
 if(isLooking()){
  if(S.mode==='walk') {flushAim(0,true);if(waterTap(innerWidth/2,innerHeight/2))pulseAim()}
  return
 }
 if((S.mode!=='study'&&drag.size)||(S.mode==='study'&&drag.size>=2))return;
 canvas.setPointerCapture(e.pointerId);
 const a={x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,mode:S.mode,touch:e.pointerType==='touch',active:false};
 drag.set(e.pointerId,a);
 if(S.mode==='walk'){
  a.yaw=S.yaw;a.pitch=S.pitch;aim=a
 }else if(S.mode==='window')S.target=S.view
};
function handleMotion(e){
 const a=drag.get(e.pointerId);if(!a||a.mode!==S.mode||playing||command)return;
 const x=e.clientX,y=e.clientY;
 let dx=x-a.x,dy=y-a.y;
 a.x=x;a.y=y;
 if(!dx&&!dy)return;
 if(S.mode==='walk'){
  if(a!==aim)return;
  if(!a.active){
   const radius=a.touch?5:2;
   const len=Math.hypot(x-a.ox,y-a.oy);
   if(len<=radius)return;
   // Once the gesture is intentional, retain the entire displacement so the reverse drag lands exactly at the start.
   dx=x-a.ox;dy=y-a.oy;a.active=true
  }
  adjustAim(a,dx,dy)
 }else if(S.mode==='window'){
  S.target=clamp(S.target-dx/Math.min(154,innerWidth*.24),0,7)
 }else if(S.mode==='study'){
  if(drag.size===1){S.theta-=dx*.007;S.phi=clamp(S.phi+dy*.005,-1.566,1.56)}
  else{
   const other=[...drag.values()].find(b=>b!==a);
   S.zoom=clamp(S.zoom*Math.hypot(x-other.x,y-other.y)/Math.max(1,Math.hypot(x-dx-other.x,y-dy-other.y)),.63,2.6)
  }
 }
}
canvas.onpointermove=handleMotion;
function stopMotion(e,cancelled){
 const a=drag.get(e.pointerId);if(!a)return;
 if(!cancelled)handleMotion(e);
 if(a===aim){
  if(!cancelled&&a.mode===S.mode&&!playing&&!command){
   if(a.active)flushAim(0,true);
   else if(!a.touch&&followMouse)grabMouse();else waterTap(a.ox,a.oy)
  }
  aim=null
 }
 if(a.mode==='window'&&S.mode==='window')S.target=clamp(Math.round(S.target),0,7);
 drag.delete(e.pointerId)
}
canvas.onpointerup=e=>stopMotion(e,false);
canvas.onlostpointercapture=canvas.onpointercancel=e=>stopMotion(e,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelView()});

let scrollWait=0;
canvas.onwheel=e=>{
 e.preventDefault();if(playing)return;
 if(S.mode==='window'&&now>scrollWait){S.target=clamp(Math.round(S.target)+Math.sign(e.deltaY),0,7);scrollWait=now+.25}
 if(S.mode==='study'){turning=null;S.zoom=clamp(S.zoom*Math.exp(-.001*e.deltaY),.63,2.6)}
};
onkeydown=e=>{
 if(playbook.key(e))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.code;
 if(!clean&&!e.repeat&&k==='KeyH'){showControls(false);body.classList.toggle('quiet');return}
 if(k==='Escape'){
  if(e.repeat)return;
  if(isLooking()||wantMouse){cancelView();return}
  if(performance.now()<escapeGuard&&S.mode==='walk')return;
  if(!menu.hidden){showControls(false);return}if(body.classList.contains('quiet')){body.classList.remove('quiet');return}if(playing)finish();else if(S.mode==='study')study();else if(S.mode==='walk')home();return}
 if(playing)return;
 if(e.target.tagName==='INPUT'&&k.startsWith('Arrow'))return;
 if(!e.repeat&&k==='KeyX')study();
 if(!e.repeat&&k==='KeyB')flipTray();
 if(!e.repeat&&k==='KeyM')listen.click();
 if(!e.repeat&&k.startsWith('Digit')){
   const i=Number(k[5])-1;
   if(i>=0&&i<8&&S.mode==='window')S.target=i;
   if(i>=0&&i<5&&S.mode==='walk')moveTo(()=>land(i),isLooking());
 }
 if(!e.repeat&&k==='KeyR'&&S.mode==='walk'){home();return}
 if(!e.repeat&&k==='Enter'&&S.mode==='window'&&(e.target===body||e.target===canvas||e.target.closest('#dots'))){e.preventDefault();enter(e);return}
 if(!e.repeat&&k==='Enter'&&e.target===body&&S.mode==='walk'&&!isLooking()){grabMouse();return}
 if(S.mode==='window'&&['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(k)){S.target=clamp(Math.round(S.target)+(['ArrowLeft','KeyA'].includes(k)?-1:1),0,7);e.preventDefault()}
 if(S.mode==='walk'&&!command){pressed.add(k);if(k.startsWith('Arrow'))e.preventDefault()}
};
onkeyup=e=>{playbook.keyUp(e);pressed.delete(e.code)};
onblur=cancelView;
function step(dt){
 if(openingActive){runSequence(dt);return}
 if(S.mode==='walk'&&body.dataset.look!==mouseMode())updateMouseUI();
 if(body.dataset.welcome&&(S.mode!=='walk'||playing||now>openingEcho+7.77))delete body.dataset.welcome;
 if(playing){playTime+=dt;if(playTime>=30)finish();else{film(playTime);return}}
 now+=dt;
 if(command){
  cross=Math.max(0,cross-dt);$('#fade').style.opacity=1-Math.abs(cross/.29-1);
  if(cross<=.29&&command!==true){command();command=true}
  if(cross===0)command=null
 }
 if(S.mode==='window')S.view=lerp(S.view,S.target,1-Math.exp(-dt*(drag.size?22:7.5)));
 if(S.mode==='study'){
  S.split=lerp(S.split,S.goal,1-Math.exp(-dt*3.75));
  if(turning){
   turning.t=Math.min(1,turning.t+dt/.82);
   const f=ease(turning.t);
   [S.theta,S.phi,S.zoom]=turning.from.map((a,i)=>lerp(a,turning.to[i],f));
   if(turning.t>=1)turning=null
  }
 }
 if(S.mode==='enter'){progress=Math.min(1,progress+dt/4.1);if(progress===1){land();updateMouseUI()}}
 if(S.mode==='walk'){
  const key=s=>+pressed.has(s);
  const f=key('KeyW')-key('KeyS')+key('ArrowUp')-key('ArrowDown')+joy[1],r=key('KeyD')-key('KeyA')+joy[0];
  flushAim(dt);
  const turn=((key('ArrowRight')-key('ArrowLeft'))*1.65+borderTurn(dt))*dt;
  S.yaw+=turn;if(aim)aim.yaw+=turn;
  const k=(key('ShiftLeft')?3.65:2.22)*dt/Math.max(Math.hypot(f,r),1),a=Math.cos(S.yaw),b=Math.sin(S.yaw);
  const distance=walk((r*a+f*b)*k,(r*b-f*a)*k);
  if(distance>.0001)S.low=Math.max(0,(S.low||0)-distance*1.07);
  bob=lerp(bob,distance>0?Math.sin(shake)*.017:0,1-Math.exp(-dt*20))
 }
 render(now)
}
// A guided look at the selected site. All five shots originate on its real
// walking surfaces. The cut to the raised model uses the same world and layers.
const glances=[
 null,
 [[-.209,-.121],[.293,.26],[.566,.051],[-.32,.353],[.518,-.11]],
 [[-.275,-.064],[-.33,.067],[.487,.073],[.11,.238],[-.361,.138]],
 [[-.288,-.064],[-.42,.018],[.265,-.057],[.36,-.096],[-.25,.06]],
 [[.28,.037],[.36,.085],[.416,-.024],[.354,.19],[-.383,.054]],
 [[-.308,-.144],[.25,.274],[-.483,.039],[.324,-.215],[-.469,-.085]],
 [[.314,.05],[-.31,.15],[.58,-.09],[-.19,.43],[.42,-.02]],
 [[.34,-.07],[-.325,.13],[-.369,.089],[.454,-.18],[.375,.195]]
];
function film(t,windTime=t){
 now=windTime;
 const cuts=S.world?[8.9,12.3,15.7,19.1,22.5]:[10.5,14.5,18.6,22.5];
 if(playing){
   const sep=Math.min(...cuts.map(at=>Math.abs(at-t)));
   $('#fade').style.opacity=String(.99*ease(1-sep/.235))
 }
 if(t<1.5){progress=0;S.mode='window';S.view=S.world}
 else if(t<5.6){S.mode='enter';S.view=S.world;progress=(t-1.5)/4.1}
 else if(S.world&&t<22.5){
   const i=cuts.findIndex(stop=>t<stop),start=i?cuts[i-1]:5.6,u=ease((t-start)/(cuts[i]-start));
   const [,x,z,yaw,pitch,low=0]=atlas[S.world].places[i],[a,b]=glances[S.world][i],phase=i?u-.48:u;
   setWalk(x,z,yaw+a*phase,pitch+b*phase,low)
 }
 else if(t<10.5){const k=ease((t-5.6)/4.9);setWalk(-2.8*k,-3.22-.31*k,-.16*k,-.085-.116*k)}
 else if(t<14.5){const k=ease((t-10.5)/4);setWalk(-6.35+4.2*k,-12.17,2.46-.71*k,-.13)}
 else if(t<18.6){const k=ease((t-14.5)/4.1);setWalk(-2.29-.28*k,-3.66,-.137+.033*k,-.204+.062*k,1)}
 else if(t<22.5){const k=ease((t-18.6)/3.9);setWalk(-.34+.83*k,-17.23,-.075-.095*k,-.038+.017*k)}
 else{S.mode='study';S.mask.fill(true);S.zoom=1;S.phi=.42;S.theta=-.79+.64*ease((t-22.5)/7.5);S.split=S.goal=ease((t-23)/3.55)}
 render(windTime)
}
function tick(ts){
 const dt=clamp((ts-last)/1000,0,.075);last=ts;
 if(!document.hidden)step(dt);requestAnimationFrame(tick)
}
window.g2={get site(){return activeSite},atlas,state:S,valid,walk,foot,step,film,waterTap,render,pond,renderer,scene,camera,ortho,
 view(i){progress=0;S.mode='window';S.view=S.target=i;render(0)},
 enter(k,i=0){chooseWorld(i);progress=k;S.mode='enter';S.view=S.target=i;render(k*4.1)},
 visit(i,place=0,t=7){chooseWorld(i);S.view=S.target=i;land(place);now=t;render(t)},
 pose(...v){setWalk(...v);now=7;render(now)},
 layers(d=1,a=-.46,b=.5,z=1,proof=false){S.mode='study';S.mask.fill(true);S.theta=a;S.phi=b;S.split=S.goal=d;S.zoom=z;render(5,proof)},
 get status(){return {mouse:mouseMode(),shaderProblem,playing,time:now,progress,audible,decoded:decoded?.duration,valid:valid(S.x,S.z),drops:pond.shocks.map(v=>v.z),size:[canvas.width,canvas.height]}}
};
// Eight encounters occupy the same world as the visitor. A brief transition to a
// nearby viewpoint is used only for an action that would be out of frame.
const playbook=(()=>{
 const PI=Math.PI,TAU=2*PI,{sin,cos,min,max,abs,exp,pow,sqrt}=Math;
 const sat=n=>clamp(n,0,1),sq=n=>n*n,til=(x,a,b)=>ease((x-a)/(b-a)),angle=n=>Math.atan2(sin(n),cos(n));
 const rnd=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
 const rg=rnd(60927),say=(e,t)=>{if(e.textContent!==t)e.textContent=t};
 const button=$('#engage'),hint=$('#intent'),name=$('#doName'),icon=$('#emblem'),announce=$('#souvenir'),meter=$('#inkBar');
 const entry=$('#folio'),album=$('#album'),pages=$('#pages');
 const specs=[
  ['唤鲤','投饵唤鲤','向池中投一把饵，看锦鲤抢食。','池畔','Fish','F','一池春水动'],
  ['闻钟','叩钟惊鸟','按住牵起钟槌，松手惊鸟。开启听景可闻钟声。','山口','Bell','G','钟声出远岫'],
  ['金桂','摇落金桂','按住招风，松手看桂花落上石径。','桂院','Blossom','P','风过桂花雨'],
  ['茗香','为客斟茶','轻按斟满一杯，按住可控水量。先客后主。','茶案','Tea','T','一盏待知音'],
  ['纸鸢','放飞纸鸢','放飞后按住放线，松开随风，轻按收回。','野渡','Kite','K','燕尾过青山'],
  ['藏卷','展卷钤印','展开画卷，再按一次在画上落印。','书案','Scroll','J','落印留山色'],
  ['流萤','引萤随行','按住聚萤，转身引路，松手放归林间。','林间','Fireflies','L','流萤照归路'],
  ['莲灯','放一盏灯','按住让花瓣展开，松手送上水面。','月汀','Lantern','V','一灯随月远']
 ];
 // Each seal is an original line drawing, shared by the HUD and print.
 const paths=[
 'M4 15Q11 3 21 11Q13 20 4 15ZM19 12L26 6L25 17L19 13M10 10Q14 13 12 16M8.6 12.7h.1M14 8L11 5Q17 5 19 9M4 21Q8 18 12 21T20 21T27 21M8 25Q12 23 15 25T23 25',
 'M5 22Q9 18 9 10Q9 6 15 6Q21 6 21 10Q21 18 25 22Q15 25 5 22ZM12 6Q11 1 15 2.5Q19 1 18 6M9 12Q15 14 21 12M8 17Q15 19 22 17M13 24Q15 29 17 24M4 11Q2 15 4 18M26 11Q28 15 26 18',
 'M15 15Q5 13 8 7Q15 3 15 15Q16 3 22 7Q26 13 15 15Q26 16 22 22Q16 26 15 15Q14 26 8 22Q4 16 15 15ZM5 5L8 8M22 22L26 26M4 18Q2 11 7 10M19 24Q26 25 26 19',
 'M5 13Q15 10 25 13Q24 22 15 22Q6 22 5 13ZM5 13Q15 17 25 13M10 22L10 24H20V22M3 26H27M11 9Q8 7 11 4M16 9Q13 6 17 3M21 9Q18 7 20 5',
 'M15 8Q7 3 3 6L10 16L15 14L20 16L27 6Q22 3 15 8ZM15 8L15 14M14 15L9 21Q15 18 21 21L16 15M15 19Q11 23 17 24T19 28M6 10L13 12M24 10L17 12',
 'M5 6H8V23H5ZM22 6H25V23H22ZM8 8H22M8 21H22M8 18L13 12L16 16L18 14L22 18M17 11h.1M12 24H18V28H12Z',
 'M12 15Q3 17 4 8Q12 6 14 14M18 15Q27 17 26 8Q18 6 16 14M12 12Q15 8 18 12V20Q15 26 12 20ZM12 16H18M14 11Q14 7 11 5M16 11Q16 7 19 5M3 19H8M5.5 16.5V21.5M22 24H27M24.5 21.5V26.5',
 'M15 20Q8 14 15 6Q22 14 15 20ZM15 20Q5 19 4 10Q11 11 15 20ZM15 20Q25 19 26 10Q19 11 15 20ZM3 16Q5 23 15 23Q25 23 27 16M5 26Q9 24 12 26T20 26T26 26M15 3v.6'
 ];
 const stamp=i=>'<svg viewBox="0 0 30 30" aria-hidden="true"><path d="'+paths[i]+'"/></svg>';
 const cache=[],base=group(garden,'八境 · 手作'),plane=new T.Plane(V(0,1,0),0);
 const registry=[pondGame,bellGame,blossomGame,teaGame,kiteGame,scrollGame,glowGame,lotusGame];
 let active,world=-1,previous=-1,clock=0,held=null,downAt=0,busy=0,notice=0,did=false;
 const facing=(x,z,a=.3,p=.45)=>abs(angle(Math.atan2(x-S.x,S.z-z)-S.yaw))<a&&abs(S.pitch)<p;
 const aimWater=()=>{
   const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(0,0),camera);
   return ray.ray.intersectPlane(plane,V())
 };
 const inFrame=(p,pad=.7)=>{
   const a=p.clone().project(camera);
   return a.z>0&&a.z<1&&abs(a.x)<pad&&abs(a.y)<pad
 };
 let lastAction=null;
 function present(msg,desc,progress=0){
  lastAction=[msg,desc];say(name,actionText(msg));say(hint,guidance(desc,!!held));
  const v=sat(progress);meter.style.transform='scaleX('+v.toFixed(3)+')';
  button.dataset.phase=v>=.999?'full':v>0?'active':'ready'
 }
 function updateNotice(){
    if(world<0)return;
    const cap=locale(actionsEN[world][3],specs[world][6]);
    const desc=locale(count()===8?'All eight seals · Return to the window':'Seal '+count()+' of 8  ·  '+actionsEN[world][0],count()===8?'八印齐 · 回窗看印谱':'游园印 · '+specs[world][0]+'　'+count()+' / 8');
    announce.innerHTML='<span>'+stamp(world)+'</span><div><strong>'+cap+'</strong><small>'+desc+'</small></div>';
 }
 function collect(){
  if(did)return;did=true;
  const had=has(world);
  remember(world);icon.classList.add('inked');
  if(!clean&&!had){
   notice=clock+3.55;
   updateNotice();
   announce.classList.add('show')
  }
 }
 const g=(parent,label,x=0,y=0,z=0)=>{const a=group(parent,label);a.position.set(x,y,z);return a};
 function material(hex,plain=false,opts={}){return new (plain?T.MeshBasicMaterial:T.MeshLambertMaterial)({color:hex,...opts})}
 function mesh(parent,geo,mat,x=0,y=0,z=0,label=''){
  const o=new T.Mesh(geo,typeof mat==='number'?material(mat):mat);
  o.name=label;o.position.set(x,y,z);parent.add(o);return o
 }
 const orbShape=new T.SphereGeometry(1,16,10),cube=new T.BoxGeometry(1,1,1),Y=V(0,1,0),Z=V(0,0,1);
 function orb(parent,m,p,s){const a=mesh(parent,orbShape,m,...p);a.scale.set(...s);return a}
 function box(parent,m,p,s){const a=mesh(parent,cube,m,...p);a.scale.set(...s);return a}
 function rod(parent,m,a,b,r,k=r,n=10){
  const v=V(...a),u=V(...b),l=v.distanceTo(u),p=v.clone().lerp(u,.5),o=mesh(parent,new T.CylinderGeometry(k,r,l,n),m,...p.toArray());
  o.quaternion.setFromUnitVectors(Y,u.sub(v).normalize());return o
 }
 function canvasTexture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(c);tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),6);tex.colorSpace=T.SRGBColorSpace;return tex
 }
 const rayMap=canvasTexture(96,96,c=>{
  const t=c.createRadialGradient(48,48,0,48,48,48);
  for(const [r,a] of [[0,1],[.085,.86],[.21,.41],[.42,.16],[.75,.043],[1,0]])t.addColorStop(r,'rgba(255,255,255,'+a+')');
  c.fillStyle=t;c.fillRect(0,0,96,96)
 });
 const glow=(parent,hex,x,y,z,w,h=w,opacity=.8)=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:rayMap,color:hex,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
  o.position.set(x,y,z);o.scale.set(w,h,1);o.renderOrder=7;parent.add(o);return o
 };
 function line(parent,points,hex,opacity=.75){
  const geo=new T.BufferGeometry().setFromPoints(Array.from({length:points},()=>V()));
  const o=new T.Line(geo,new T.LineBasicMaterial({color:hex,transparent:true,opacity,depthWrite:false}));
  o.frustumCulled=false;parent.add(o);return o
 }
 function updateLine(o,sample){
  const pos=o.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setXYZ(i,...sample(i/(pos.count-1),i));pos.needsUpdate=true
 }
 function movingTube(parent,mat,n=16,sides=9){
  const shape=new T.BufferGeometry(),idx=[],pos=new T.Float32BufferAttribute(new Float32Array((n+1)*sides*3),3);
  for(let j=0;j<n;j++)for(let i=0;i<sides;i++){
    const a=j*sides+i,b=j*sides+(i+1)%sides;idx.push(a,b,a+sides,b,b+sides,a+sides)
  }
  shape.setAttribute('position',pos);shape.setIndex(idx);
  const o=mesh(parent,shape,mat);o.frustumCulled=false;
  o.refresh=fn=>{
   const R=Array.from({length:n+1},(_,i)=>fn(i/n));
   let normal=Z.clone();
   for(let j=0;j<=n;j++){
    const [x,y,z,r]=R[j],u=V(...R[min(n,j+1)]).sub(V(...R[max(0,j-1)])).normalize();
    const ax=u.clone().cross(normal).normalize();normal=ax.clone().cross(u).normalize();
    for(let i=0;i<sides;i++){
     const a=i/sides*TAU,cs=r*cos(a),sn=r*sin(a);pos.setXYZ(j*sides+i,x+ax.x*cs+normal.x*sn,y+ax.y*cs+normal.y*sn,z+ax.z*cs+normal.z*sn)
    }
   }
   pos.needsUpdate=true;shape.computeVertexNormals()
  };return o
 }
 function bundle(parent,geometry,mat,n,label){
  const a=new T.InstancedMesh(geometry,mat,n);a.name=label;
  a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(a);
  const obj=new T.Object3D();
  a.put=(i,x,y,z,rx,ry,rz,sx,sy=sx,sz=sx)=>{
   obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(sx,sy,sz);obj.updateMatrix();a.setMatrixAt(i,obj.matrix)
  };
  a.done=()=>{a.instanceMatrix.needsUpdate=true};return a
 }
 

// The album is local to this copy. A browser without storage can still stamp and export.
 const slot='BorrowedViews.31.gardenSeals.v1';
 let marks=0,permanent=true;
 try{marks=Number(localStorage.getItem(slot))&255}catch{permanent=false}
 const has=i=>!!(marks&(1<<i)),count=()=>specs.filter((_,i)=>has(i)).length;
 function paintCount(){
  say($('#sealCount'),count()+'/8');
  for(let i=0;i<8;i++){
   dots[i].classList.toggle('inked',has(i));
   const p=pages.children[i];p.classList.toggle('signed',has(i));p.querySelector('.tileStatus').textContent=locale(has(i)?'Stamped':'Unseen',has(i)?'已钤印':'待寻');
   p.setAttribute('aria-label',locale(worldsEN[i]+', '+actionsEN[i][1]+(has(i)?', stamped':', not yet stamped'),sights[i][0]+'，'+specs[i][1]+(has(i)?'，已钤印':'，待寻')))
  }
  $('#howmany').textContent=locale(count()===8?'All eight seals collected':count()+' of 8 seals',count()===8?'八印齐集':'已集 '+count()+' / 8 印');
  $('#memory').textContent=locale(permanent?'Saved in this browser':'This visit only',permanent?'仅在本机保存':'仅本次游览保留');
 }
 function remember(i){
  marks|=1<<i;
  try{marks|=Number(localStorage.getItem(slot))&255;localStorage.setItem(slot,''+marks);permanent=true}catch{permanent=false}
  paintCount()
 }
 function closePage(){
  if(album.open)album.close();entry.blur();document.activeElement?.blur()
 }
 function openPage(){
  if(playing||command||S.mode!=='window'||album.open)return;
  cancelView();paintCount();album.showModal();album.scrollTop=0;$('#closeBook').focus({preventScroll:true})
 }
 specs.forEach((s,i)=>{
  const b=document.createElement('button');b.type='button';
  b.innerHTML='<span class="blockprint">'+stamp(i)+'</span><span class="folioRow"><strong>'+sights[i][0]+'</strong><span class="tileStatus"></span></span><span class="make">'+s[1]+'<kbd>'+s[5]+'</kbd></span><span class="how">'+s[2]+'</span>';
  b.onclick=()=>{if(!album.open)return;closePage();S.target=i};
  pages.append(b)
 });
 function updatePages(){
  specs.forEach((s,i)=>{
    const tile=pages.children[i];
    tile.querySelector('strong').textContent=locale(worldsEN[i],sights[i][0]);
    tile.querySelector('.make').firstChild.textContent=locale(actionsEN[i][1],s[1]);
    tile.querySelector('.how').textContent=locale(gestureText(i),s[2])
  })
 }
 entry.onclick=openPage;$('#closeBook').onclick=closePage;
 album.addEventListener('cancel',e=>{e.preventDefault();closePage()});
 album.addEventListener('click',e=>{if(e.target===album){
  const r=album.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePage()
 }});
 addEventListener('storage',e=>{if(e.key===slot){marks|=Number(e.newValue)&255;paintCount()}});
 paintCount();
 function printBook(){
  const sheet=document.createElement('canvas'),w=sheet.width=2000,h=sheet.height=1380;
  const c=sheet.getContext('2d',{alpha:false}),ink='#1b3f37',vermilion='#a43723',paper='#f8f1dc',gold='#b8a17d',seed=rnd(303);
  function type(t,x,y,n,fill=ink,face='KaiTi,STKaiti,SimSun,serif',a='center'){
   c.fillStyle=fill;c.textAlign=a;c.textBaseline='middle';c.font=n+'px '+face;c.fillText(t,x,y)
  }
  c.fillStyle=paper;c.fillRect(0,0,w,h);c.globalAlpha=.19;
  for(let i=0;i<4;i++)c.drawImage(paintings[i].image,i*500,0,500,383);
  const wash=c.createLinearGradient(0,0,0,380);wash.addColorStop(0,'#f8f1dc00');wash.addColorStop(1,paper);
  c.globalAlpha=1;c.fillStyle=wash;c.fillRect(0,0,w,397);
  for(let k=0;k<130000;k++){
    c.fillStyle=k%2?'#7b4d1612':'#fffcea5f';c.fillRect(w*seed(),h*seed(),.5+seed()*3,.45+seed()*2)
  }
  c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(36,36,w-72,h-72);c.strokeRect(44,44,w-88,h-88);
  type('借 景  ·  游 园 印 谱',w/2,158,86);
  type('B O R R O W E D    V I E W S      /      G A R D E N    S E A L S',w/2,244,25,ink,'Georgia,serif');
  c.fillStyle=gold;c.fillRect(131,311,w-262,2);
  for(let i=0;i<8;i++){
    const x=346+436*(i%4),y=483+423*Math.floor(i/4);
    c.save();c.translate(x,y);c.rotate((seed()-.5)*.077);
    c.fillStyle=has(i)?vermilion:'#e3dec9';c.fillRect(-109,-109,218,218);
    c.lineWidth=3.7;c.strokeStyle=has(i)?paper:gold;c.strokeRect(-101,-101,202,202);
    if(has(i)){
     c.save();c.translate(-95,-95);c.scale(190/30,190/30);c.lineWidth=1.39;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(paths[i]));c.restore();
     for(let j=0;j<3100;j++){c.fillStyle='#fbe8b851';c.fillRect(seed()*218-109,seed()*218-109,seed()*2.6,.7+seed())}
    }else if(english)type('Unseen',0,0,34,'#998768','Georgia,serif');else type('待 寻',0,0,36,'#998768');
    c.restore();
    type('0'+(i+1)+'　'+sights[i][0]+' · '+specs[i][0],x,y+171,42,has(i)?ink:'#877c6b');
    type(locale(actionsEN[i][3],specs[i][6]),x,y+226,30,'#705e49',locale('Georgia,serif','SimSun,serif'));
  }
  c.fillStyle=gold;c.fillRect(131,1205,w-262,2);
  type('一 窗 八 境',136,1269,36,vermilion,undefined,'left');
  type(locale(count()+' / 8   SEALS',count()+' / 8　　·　　游 印'),1862,1269,32,ink,locale('Georgia,serif','KaiTi,STKaiti,serif'),'right');
  type('One Window, Eight Worlds',1000,1269,28,ink,'Georgia,serif');
  const a=document.createElement('a');a.download=locale('Borrowed-Views-Seals-'+count()+'.png','借景-游园印谱-'+count()+'印.png');a.href=sheet.toDataURL('image/png');a.click()
 }
 $('#keep').onclick=printBook;

// Short diegetic effects use the existing listening switch. The original field mix is unchanged.
 let sounding=null,noiseBuffer=null;
 function fxGain(){
  if(!audible||!ac||ac.state!=='running')return null;
  if(!sounding){sounding=ac.createGain();sounding.gain.value=.77;sounding.connect(ac.destination)}
  return sounding
 }
 function stopFx(){
  if(!sounding)return;
  const s=sounding;sounding=null;s.gain.setTargetAtTime(.00001,ac.currentTime,.033);
  setTimeout(()=>s.disconnect(),270)
 }
 function tickle(freq,d,volume,to=freq,offset=0,type='sine',rise=.012){
   const bus=fxGain();if(!bus)return;
   const t=ac.currentTime+offset,o=ac.createOscillator(),gain=ac.createGain();o.type=type;
   o.frequency.value=freq;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
   gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(volume,t+rise);gain.gain.exponentialRampToValueAtTime(.00001,t+d);
   o.connect(gain);gain.connect(bus);o.onended=()=>{o.disconnect();gain.disconnect()};o.start(t);o.stop(t+d+.02)
 }
 function rush(freq,d,level,rise=.04,offset=0){
   const bus=fxGain();if(!bus)return;
   if(!noiseBuffer){
    noiseBuffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const q=noiseBuffer.getChannelData(0),gen=rnd(655777);
    for(let i=0;i<q.length;i++)q[i]=gen()*2-1
   }
   const s=ac.createBufferSource(),b=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime+offset;
   s.buffer=noiseBuffer;s.loop=true;b.type='bandpass';b.frequency.value=freq;b.Q.value=.78;
   v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(level,t+rise);v.gain.exponentialRampToValueAtTime(.0001,t+d);
   s.connect(b);b.connect(v);v.connect(bus);s.onended=()=>{s.disconnect();b.disconnect();v.disconnect()};s.start(t,rg());s.stop(t+d+.05)
 }
 function splash(power=.8){
   rush(1380,.48,.065*power);
   for(let i=0;i<5;i++){const f=377+rg()*724;tickle(f,.095+rg()*.145,power*.038,f*(1.6+.6*rg()),i*.046)}
 }
 function toll(p){
   rush(720,.24,.13*p,.005);tickle(119,.22,.12*p,67,.004);
   const partials=[[183.1,.117,7],[184.3,.069,6.4],[368,.058,5.4],[474.6,.033,3.72],[818,.029,2.8],[1141,.018,2.63],[1698,.008,1.4]];
   for(const [freq,gain,d] of partials){
    tickle(freq,d,gain*p,freq*.998,0,'sine',.014);
    tickle(freq*1.002,d*.93,gain*p*.18,freq,.35,'sine',.18)
   }
 }

// The top of each spindle breaks the opaque water. The bend travels from gill to tail.
 function pondGame(layer){
  const wetMaterials=[];
// The mirror pass clips below y=0. In the main pass project submerged parts
  // to the water along their sight rays, give them a refracted depth and mix
  // the fish's pigment with the image already drawn by the pond shader.
  function enamel(col,unlit=false,opts={}){
   const m=material(col,unlit,{...opts,transparent:true,depthWrite:true});
   m.onBeforeCompile=program=>{
    program.uniforms.bvKoiTime={value:0};
    m.userData.anim=program.uniforms.bvKoiTime;
    program.vertexShader='varying vec3 wakeP;\nuniform float bvKoiTime;\n'+program.vertexShader.replace('#include <project_vertex>',`
     vec4 fishW=modelMatrix*vec4(transformed,1.);
     wakeP=fishW.xyz;
     if(cameraPosition.y>.02&&fishW.y<.008){
        float targetY=.004+.004*exp(7.*fishW.y);
        fishW.y=fishW.y*.78+.0018*sin(32.*fishW.x+31.*fishW.z+bvKoiTime*5.);
        fishW.xyz=mix(cameraPosition,fishW.xyz,(cameraPosition.y-targetY)/(cameraPosition.y-fishW.y));
     }
     vec4 mvPosition=viewMatrix*fishW;
     gl_Position=projectionMatrix*mvPosition;
    `);
    program.fragmentShader='varying vec3 wakeP;\nuniform float bvKoiTime;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
     float underwater=smoothstep(-.002,.23,-wakeP.y);
     float lineHeight=wakeP.y-.005*sin(wakeP.z*64.+wakeP.x*27.+bvKoiTime*3.);
     float shine=1.-smoothstep(0.,.009,abs(lineHeight));
     float caustic=sin(wakeP.x*29.+wakeP.z*33.+sin(wakeP.z*42.-2.*bvKoiTime)+bvKoiTime*2.7);
     outgoingLight=mix(outgoingLight,vec3(.075,.22,.17),.73*underwater);
     outgoingLight+=vec3(.29,.24,.14)*shine+.099*pow(abs(caustic),9.)*underwater;
     diffuseColor.a*=mix(.97,.28,underwater)*(1.-smoothstep(.18,.325,-wakeP.y));
     #include <opaque_fragment>
    `)
   };
   m.customProgramCacheKey=()=> 'bvKoi';
   wetMaterials.push(m);return m
  }

  const gen=rnd(9051),dims=32,arcs=22,pearl=enamel(0xffe8ba),ink=enamel(0x241f23,true);
  const fish=Array.from({length:7},(_,index)=>{
   const root=g(layer,'游鲤 '+(index+1)),s=.77+gen()*.33;root.scale.setScalar(s);
   const colorSets=[[0xfff0cd,0xed4222,0xe5300a],[0xffba40,0xf5710c,0xffdb78],[0xfffae5,0xe4330d,0x302820],[0xee4407,0xff7214,0xfdbb34],[0xfffae2,0xe9440b,0xed3a11],[0xffdfa2,0xf6941d,0xffae18],[0xf8eed9,0x302625,0xea3f11]];
   const [a,b,c]=colorSets[index].map(n=>new T.Color(n));
   const geo=new T.BufferGeometry(),tri=[],verts=[],colors=[];
   for(let j=0;j<=dims;j++){
    const u=j/dims,l=.137*pow(max(0,sin(PI*u)),.56)*(.33+u)+.012*(1-u);
    for(let k=0;k<=arcs;k++){
     const th=TAU*(k/arcs-.5),x=l*sin(th),z=(u-.5)*.766,y=l*cos(th)*1.16+.009;
     verts.push(x,y,z);
     const patch=sin(24*u+index*2.1+sin(th)*2)+.41*cos(th*5+13*u)+.23*cos(49*u-th*3);
     const col=(u>.80&&u<.95&&abs(th)<.88?b:patch>.05?b:patch<-.87&&u<.86?c:a).clone();
     col.multiplyScalar((.77+.3*cos(th))*(j%2===0?.92:1.04));colors.push(col.r,col.g,col.b);
     if(j<dims&&k<arcs){const n=j*(arcs+1)+k;tri.push(n,n+arcs+1,n+1,n+1,n+arcs+1,n+arcs+2)}
    }
   }
   const pos=new T.Float32BufferAttribute(verts,3);geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(tri);geo.computeVertexNormals();
   const body=mesh(root,geo,enamel(0xffffff,false,{vertexColors:true,emissive:a.clone().multiplyScalar(.08)}));
   const fin=enamel(index%3===1?0xffb640:index===3?0xed5926:0xffead0,false,{transparent:true,opacity:.88,side:T.DoubleSide});
   const tail=g(root,'摆尾',0,0,-.375);
   for(const side of [-1,1]){
    const caudal=orb(tail,fin,[side*.048,.006,-.062],[.039,.021,.126]);caudal.rotation.y=-.55*side;
    const lateral=orb(root,fin,[side*.161,-.012,.056],[.054,.017,.11]);lateral.rotation.y=-.83*side;
    orb(root,pearl,[.081*side,.043,.282],[.028,.026,.026]);orb(root,ink,[.087*side,.058,.29],[.017,.017,.019])
   }
   orb(root,fin,[0,.139,.015],[.014,.038,.129]).rotation.x=-.19;
   const phi=index*TAU/7+.048*gen(),ph=gen()*TAU;
   root.visible=false;
   return {root,tail,pos,verts,phi,ph,s,rate:gen()*.26,home:2.05+gen()*1.05,startX:0,startZ:0}
  });
const waterShadow=material(0x172c24,true,{map:rayMap,transparent:true,depthWrite:false,opacity:.69});
  const wakes=fish.map((f,i)=>{
   const shade=mesh(layer,new T.PlaneGeometry(1.08,1.61),waterShadow);
   shade.rotation.x=-PI/2;
   const rim=line(layer,29,0xfdf3cb,.47);rim.name='鱼脊 · 水纹';
   return {shade,rim}
  });
  function wet(f,i,x,y,z,t){
   const {shade,rim}=wakes[i],w=til(y,-.154,-.006);
   shade.visible=rim.visible=f.root.visible&&w>.016;
   if(!shade.visible)return;
   shade.position.set(x+.015,.006,z-.016);shade.rotation.set(-PI/2,f.head,0,'YXZ');
   shade.scale.setScalar(f.s*w);
   rim.material.opacity=.54*w;
   const sinY=sin(f.head),cosY=cos(f.head);
   updateLine(rim,u=>{
     const th=(u-.5)*4.7,along=f.s*(.324*cos(th)+.037+.008*sin(4*t));
     const across=f.s*(.156*sin(th)+.012*sin(8*t+5*th));
     return [x+sinY*along+cosY*across,.009,z+cosY*along-sinY*across]
   })
  }

  const countN=18,grains=bundle(layer,new T.IcosahedronGeometry(1,1),material(0xffffff,true),countN,'撒饵 · 谷粒');
  const motes=bundle(layer,new T.IcosahedronGeometry(1),material(0xfdf4da,true,{transparent:true,opacity:.87}),32,'抢食 · 水珠');
  // A small palmful, released over 85 ms. Each pellet has a distinct launch
  // point in camera space and a ballistic path in world space after release.
  const seeds=Array.from({length:countN},(_,i)=>{
    const u=gen()-.5,v=.7*(gen()-.5),flight=.536+.186*gen(),r=.0072+gen()*.0043;
    const delay=(i*7%countN)/17*.085;
    grains.setColorAt(i,new T.Color([0xeab85b,0xc7883a,0xf9d388,0xecaf60,0xeac27f][i%5]));
    return {u,v,flight,r,delay,origin:V()}
  });
  const drops=Array.from({length:32},()=>[gen()*TAU,.22+gen()*.49,gen()*.88,1+gen()*1.3,.009+gen()*.012]);
  let at=-20,hit=0,food=V(),choice=null;
  const underwater=p=>p&&abs(p.x)<6.9&&p.z< -5.1&&p.z> -10.0&&p.distanceTo(camera.position)<6.7;
  function push(t){
    const next=choice||V(.04,0,-6.02);choice=null;food.copy(next);
    const palm=min(.165,.094*camera.aspect+.031);
    seeds.forEach(({origin,u,v,delay},i)=>{
      origin.set(palm+.114*u-.57*delay,-.324+.054*v+.012*sin(i*2.4),-.464-.064*v-delay)
            .applyQuaternion(camera.quaternion).add(camera.position);
      origin.y=max(.153,origin.y)
    });
    fish.forEach(({root,phi,home},i)=>{
      const f=fish[i];
      f.startX=root.visible?root.position.x:clamp(food.x+home*cos(phi),-8,8);
      f.startZ=root.visible?root.position.z:clamp(food.z+home*sin(phi),-10.82,-4.42);
      f.startY=root.visible?root.position.y:-.25;f.head=root.visible?root.rotation.y:Math.atan2(food.x-f.startX,food.z-f.startZ)
    });
    rush(2700,.38,.069);at=t;hit=0;busy=t+.84
  }
  return {
   start(){at=-20;choice=null;fish.forEach((f,i)=>f.root.visible=wakes[i].shade.visible=wakes[i].rim.visible=false);grains.visible=motes.visible=false},
   pose(){const p=aimWater();choice=underwater(p)?p:null;return choice?null:camera.aspect<.78?[0,-2.858,0,-.523,0]:[0,-3.46,0,-.495,.32]},
   press:push,
   tick(t,dt,now){
    const a=t-at;
    for(const m of wetMaterials)if(m.userData.anim)m.userData.anim.value=t;
    present(a<.76?'撒下鱼饵':'投饵唤鲤',a<.78?'锦鲤正游来':a<6?'瞄向水面再投':'轻按 · 向水中投饵',a<.85?a/.85:0);
    grains.visible=a<4.28;motes.visible=a>.52&&a<4.3;
    if(a>10){fish.forEach((f,i)=>f.root.visible=wakes[i].shade.visible=wakes[i].rim.visible=false);return}
    if(a>.56&&!hit){hit=1;pond.drop(food.x,food.z,now);splash(.94);collect()}
    if(a>1.63&&hit===1){hit=2;pond.drop(food.x-.32,food.z+.14,now);splash(.56)}
    if(a>2.94&&hit===2){hit=3;pond.drop(food.x+.26,food.z-.16,now)}
    if(grains.visible){
     seeds.forEach(({u:x,v:z,origin,flight:d,delay,r},i)=>{
      const elapsed=a-delay,v=sat(elapsed/d),floating=max(elapsed-d,0);
      const rise=4.905*d*d*v*(1-v),sz=r*til(elapsed,0,.027)*(1-til(a,1.45+2*d,2.36+2.42*d));
      const drift=.028*sin(floating*3.2+i)*min(1,floating*4);
      grains.put(i,lerp(origin.x,food.x+x,v)+drift,lerp(origin.y,.008,v)+rise+.002*sin(floating*4+i)*v,lerp(origin.z,food.z+z,v)+floating*.013,v*7+floating*.34,i,0,sz,sz*.87,sz*1.19)
     });grains.done()
    }
    if(motes.visible){
      drops.forEach(([ang,dist,d,vel,r],i)=>{
       const u=(a-.53-d*.26-(i%3===0?2.35:i%3===1?1.04:0))/.62;
       const y=u*vel-2.04*u*u;
       motes.put(i,food.x+dist*cos(ang)*u*2,y,food.z+dist*sin(ang)*u*2,0,0,0,u<0||y<0?0:r,r*1.4,r)
      });motes.done()
    }
    fish.forEach((f,i)=>{
     const {root,tail,pos,verts,phi,ph,rate}=f;
     const v=a-.22*rate-i*.043,u=til(v,0,1.94+rate),orbit=max(0,v-1.34),th=phi+.936*orbit+.081*sin(orbit*3+ph);
     const r=.51+(i%2)*.388+.083*cos(v*3.31+ph)+til(v,3.8+rate*4,9.5)*2.54;
     const x=lerp(f.startX,food.x+r*cos(th),u),z=lerp(f.startZ,food.z+r*sin(th),u);
     const y=lerp(f.startY,-.083+.033*sin(v*4.1+ph),til(v,.01,1.12+rate))-.26*til(v,6.21,8.61+rate);
     root.visible=y>-.242;
     if(!root.visible){wakes[i].shade.visible=wakes[i].rim.visible=false;return}
     const yaw=Math.atan2(x-root.position.x,z-root.position.z);
     if(v>.015&&sq(x-root.position.x)+sq(z-root.position.z)>1e-8)f.head+=angle(yaw-f.head)*(1-exp(-dt*9.4));
     root.position.set(x,y,z);root.rotation.set(-.12*cos(3.8*v+ph),f.head,.069*sin(5.7*v+ph),'YXZ');
     wet(f,i,x,y,z,t);
     const wave=v*9.75+ph;
     for(let j=0;j<=dims;j++){
      const u=j/dims,off=sin(wave+u*4.9)*sq(1-u)*.125;
      for(let k=0;k<=arcs;k++){const n=j*(arcs+1)+k;pos.setX(n,verts[n*3]+off)}
     }
     pos.needsUpdate=true;tail.position.x=.125*sin(wave);tail.rotation.y=.67*sin(wave-.84)
    })
   }
  }
 }

function bellGame(layer){
  const gen=rnd(2124),temple=g(layer,'石矶 · 山钟',3.38,.55,-6.14);temple.rotation.y=-.655;
  const oak=material(0x632f1e),cinnabar=material(0xb74725),iron=material(0x443627),stone=material(0x928677),brass=material(0xd3a34e),stone2=material(0x696450),bronze=material(0x376051);
  // Two corbelled posts on an independent stone pier, outside the walking corridor.
  for(const side of [-1,1]){
   const x=1.46*side+.18;
   box(temple,stone2,[x,-.8,0],[.48,1.75,.6]);box(temple,stone,[x,.13,0],[.37,.28,.5]);
   box(temple,oak,[x,1.48,0],[.168,2.52,.2]);
   for(const h of [.32,.47,2.35,2.62])box(temple,h===.47?brass:iron,[x,h,0],[.187,h===.47?.033:.09,.224]);
   for(const z of [-.27,.27])rod(temple,oak,[x,.17,z],[x,.89,0],.064);
   rod(temple,oak,[x,1.99,0],[x-.55*side,2.68,0],.078);
   box(temple,oak,[x,2.79,0],[.38,.17,.49]);box(temple,cinnabar,[x,2.91,0],[.61,.105,.58]);
   box(temple,iron,[x,2.99,0],[.77,.09,.65])
  }
  box(temple,stone2,[.18,-.115,0],[3.55,.22,.97]);box(temple,stone,[.18,.015,0],[3.69,.107,1.05]);
  box(temple,oak,[.17,2.632,0],[3.79,.198,.29]);box(temple,iron,[.17,2.805,0],[3.96,.17,.38]);
  box(temple,brass,[.17,2.62,.15],[3.63,.014,.014]);
  const cloche=g(temple,'青铜钟',-.265,2.575,0);
  function ring(parent,m,y,r,w,flat=true){
    const o=mesh(parent,new T.TorusGeometry(r,w,7,48),m,0,y,0);if(flat)o.rotation.x=PI/2;return o
  }
  ring(cloche,iron,-.092,.132,.033,false);ring(cloche,brass,-.209,.078,.022,false).rotation.y=PI/2;
  const profile=[[.411,-1.403],[.466,-1.403],[.466,-1.375],[.43,-1.333],[.387,-1.269],[.374,-1.19],[.348,-.93],[.318,-.565],[.308,-.465],[.275,-.385],[.222,-.328],[.134,-.294],[.088,-.287],[.084,-.242],[0,-.238],[0,-.31],[.223,-.395],[.271,-.515],[.32,-1.15],[.411,-1.403]];
  mesh(cloche,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),56),material(0x577565,false,{side:T.DoubleSide}));
  for(const [y,r,w]of [[-1.392,.463,.015],[-1.349,.449,.009],[-1.203,.381,.016],[-1.135,.371,.006],[-.87,.351,.014],[-.804,.34,.005],[-.515,.32,.009],[-.443,.308,.015],[-.326,.223,.017]])ring(cloche,brass,y,r,w);
  const bumps=bundle(cloche,orbShape,brass,60,'钟乳 · 云纹');
  for(let i=0;i<20;i++)for(let j=0;j<3;j++){
   const a=i*TAU/20,r=.32+j*.007;bumps.put(i*3+j,r*cos(a),-.57-j*.091,r*sin(a),0,0,0,.019,.019,.019)
  }bumps.done();
  for(let i=0;i<8;i++){
   const a=i*PI/4,n=g(cloche,'篆带');n.rotation.y=a;
   box(n,brass,[0,-.682,.33],[.017,.3,.02]).rotation.x=-.088;
   rod(n,brass,[0,-1.007,.354],[0,-1.007,.373],.089,.087,20);
   rod(n,bronze,[0,-1.007,.373],[0,-1.007,.38],.069,.067,20);
   mesh(n,new T.TorusGeometry(.049,.006,6,18),brass,0,-1.007,.383);
   box(n,brass,[0,-1.008,.381],[.026,.028,.014]).rotation.z=PI/4
  }
  const striker=g(temple,'叩钟 · 槌索',.86,2.54,0),wood=g(striker,'撞木',0,-1.005,0);
  for(const xx of [-.343,.168]){
   for(const z of [-.067,.067])rod(striker,iron,[xx,.032,z],[xx,-1.033,z],.009);
  }
  rod(wood,oak,[-.55,0,0],[.324,0,0],.081,.081,16);
  for(const x of [-.542,-.357,.173,.301])rod(wood,x<-.5?iron:brass,[x-.026,0,0],[x+.026,0,0],.088,.088,16);
  const knot=g(wood,'朱绶',.203,-.04,.01);
  for(let i=0;i<3;i++)rod(knot,cinnabar,[0,0,0],[(i-1)*.043,-.29,.03],.017,.007,6);
  orb(knot,brass,[0,-.244,.018],[.031,.041,.031]);rod(knot,cinnabar,[0,-.27,.017],[0,-.412,.017],.016,.041);
  const flock=g(layer,'闻声 · 归鸟');
  const flightMat=material(0x28261f,false,{side:T.DoubleSide});
  const wing=new T.BufferGeometry();wing.setAttribute('position',new T.Float32BufferAttribute([-.075,0,0,.033,.024,.16,.055,0,0,-.075,0,0,-.104,.024,.18,.033,.024,.16,.033,.024,.16,-.104,.024,.18,-.121,0,.339],3));wing.computeVertexNormals();
  const birds=Array.from({length:21},(_,i)=>{
    const root=g(flock,'山雀'),left=mesh(root,wing,flightMat),right=mesh(root,wing,flightMat);
    right.scale.z=-1;root.scale.setScalar(.7+gen()*.57);
    orb(root,flightMat,[0,0,0],[.114,.033,.046]);
    return {root,left,right,ph:gen()*TAU,offset:gen()*.73,x:-4.2+gen()*4.7,y:3.35+gen()*2.42,z:-17.5+gen()*4.5}
  });
  let start,hit,clank,force,heldAngle,throwAngle,when,fly;
  function reset(){hit=start=when=fly=-60;force=0;heldAngle=0;clank=false;flock.visible=false;striker.rotation.z=cloche.rotation.z=0}
  return {
   start:reset,
   pose(){return inFrame(V(3.38,2,-6.14),.53)&&inFrame(V(2.33,3.48,-6.16),.84)&&Math.hypot(S.x-3.38,S.z+6.14)<6.6?null:[.31,-3.26,innerWidth<innerHeight?.765:.494,.208]},
   press(t){start=t;when=-60;clank=false;rush(418,.61,.038)},
   release(t,d){
    force=.54+.46*til(d,0,1.44);when=t;throwAngle=max(.192,heldAngle);hit=t+.405;clank=true;busy=t+.86
   },
   cancel(t){start=when=-60;clank=false},
   tick(t,dt){
    const a=t-when,b=t-hit,charge=til(t-start,0,1.48);
    if(held&&start>=0){heldAngle=.036+.318*charge;striker.rotation.z=heldAngle}
    else if(when>=0&&b<0){striker.rotation.z=lerp(throwAngle,-.231,1-cos(PI*.5*sat(a/.405)))}
    else if(when>=0){
      if(clank){toll(force);collect();clank=false;fly=t}
      striker.rotation.z=-.231*exp(-b*1.65)*cos(6.7*b);
      cloche.rotation.z=-.13*force*exp(-.83*b)*sin(b*5.33)
    }else{striker.rotation.z*=exp(-dt*9);cloche.rotation.z*=exp(-dt*6)}
    knot.rotation.z=-striker.rotation.z*1.51+.086*sin(4*t);
    const age=t-fly;flock.visible=age<9.65;
    if(flock.visible)birds.forEach(({root,left,right,ph,offset,x,y,z})=>{
      const f=age-offset,flap=.44+.78*sin(15*f+ph);
      root.visible=f>0;if(!root.visible)return;
      const speed=1+.56*force,up=1-exp(-f*.72);
      root.position.set(x+f*speed*2.55,y+up*(2.78+force)+.43*sin(2.4*f+ph)+.22*f,z+up*1.82+1.29*f-.118*f*f);
      root.rotation.set(.24*sin(ph+f),-.21+.13*f,.85*(1-up)+.19*cos(2*f+ph),'YXZ');left.rotation.x=-flap;right.rotation.x=flap
    });
    present(held?'松手叩钟':a<.85?'撞钟':'叩钟惊鸟',held?'蓄力 · 松开敲响':a<.85?'听山谷回声':'按住蓄力 · 松开',held?charge:a<.85?1-til(a,.405,.85):0)
   }
  }
 }

function blossomGame(layer){
  const gen=rnd(8493);
  // Four cupped lobes with a darker throat. The same small mesh is carried by every eddy.
  function shape(leaf){
   const xyz=[],colors=[],faces=[],map=(angle,u,v)=>{
    const r=leaf?u:u*.94+.07,w=pow(sin(PI*u),leaf?.82:.53)*(leaf?.32:.412)*(.71+u*.57)*v;
    const h=leaf?.15*sin(u*3)+.092*abs(v):.25*u*u+.085*v*v+.05*cos(u*6);
    xyz.push(r*cos(angle)+w*sin(angle),h,r*sin(angle)-w*cos(angle));
    const col=leaf?new T.Color(0x71872c).lerp(new T.Color(0xd0c543),u):new T.Color(0xeb7710).lerp(new T.Color(0xfff292),pow(u,.74));
    colors.push(col.r,col.g,col.b)
   };
   for(let n=0;n<(leaf?1:4);n++){
    for(let j=0;j<=6;j++)for(let k=0;k<=2;k++){
     const i=xyz.length/3;map(n*PI/2,j/6,k-1);
     if(j<6&&k<2)faces.push(i,i+3,i+1,i+1,i+3,i+4)
    }
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces);geo.computeVertexNormals();return geo
  }
  const n=248,m=46;
  const flowers=bundle(layer,shape(false),material(0xfffaf2,false,{vertexColors:true,side:T.DoubleSide,emissive:0x4b2503}),n,'风起 · 金桂');
  const leaves=bundle(layer,shape(true),material(0xfffbe9,false,{vertexColors:true,side:T.DoubleSide}),m,'风起 · 黄叶');
  const drifts=Array.from({length:n+m},(_,i)=>{
   const phi=TAU*gen(),r=.31+gen()*2.32,sign=gen()<.72?1:-1;
   if(i<n)flowers.setColorAt(i,new T.Color([0xfffce9,0xffd271,0xfff2cd,0xffe79b][i%4]));
   return {phi,r,side:sign,l:gen(),q:gen(),base:gen()*2.52,size:i<n?.025+gen()*.043:.079+gen()*.115,delay:gen()*.94}
  });
  let start=-100,done=0,gusting=false;
  function subside(t){if(gusting){gusting=false;done=max(start+1.22,t);rush(2640,.83,.032,.2)}}
  return {
   start(){start=done=-100;gusting=false},
   pose(){return inFrame(V(0,2.05,-6.83),.64)&&S.z> -5.4&&abs(S.x)<1.71?null:[0,-3.22,-.054,.081]},
   press(t){
    start=t;done=Infinity;gusting=true;busy=t+.62;
    rush(661,2.24,.113,.55);rush(2420,1.25,.046,.46,.16)
   },
   release:subside,
   cancel(t){gusting=false;done=t;if(t-start<.4)start=done=-100},
   tick(t,dt){
    const a=t-start,after=t-done;
    present(gusting?'风中摇桂':a<1.23?'风穿月门':after<4.5?'落桂成径':'摇落金桂',gusting?'松手 · 看花落':'按住 · 引风入院',gusting?til(a,0,1.46):a<1.24?til(a,0,1.24):0);
    flowers.visible=leaves.visible=after<12&&start>=0;
    if(!flowers.visible)return;
    if(a>.52&&!did&&(gusting||done-start>1.2))collect();
    for(let i=0;i<n+m;i++){
     const {phi,r,side,l,q,base,size,delay}=drifts[i];
     const age=max(0,a-delay),rel=max(0,after-.3*q),hang=til(rel,0,3.17+l*1.27);
     const rt=age-rel+min(rel,4.5)*(.86-.098*min(rel,4.5)),theta=phi-rt*(1.61-.39*q);
     const flow=til(age,.03,.95+.55*q),xStart=side*(3.52+.86*sin(phi)),zStart=side>0?-7.19+r*.42:-4.45-r*.32;
     const x=lerp(xStart,r*cos(theta)*(1.12-.39*hang)+sin(rt*3+q*7)*.14,flow);
     const z=lerp(zStart,-5.97+r*.83*sin(theta)-.33*sin(rt*.88+phi+q*7),flow);
     const glide=lerp(4.81+.51*sin(phi*3),1.18+base+.41*sin(1.6*theta+q*2.33)+.35*sin(4*rt+phi),flow);
     const floor=hang>.01?(activeSite?.waterOK?.(x,z) ? .019 : max(.033,foot(x,z)+.029)):0;
     const y=lerp(glide,floor,hang);
     const sz=size*til(age,-.05,.3)*(1-til(after,7.4+l*2,11.12));
     const lean=(1-hang)*(1.1+.48*sin(theta*3.57+phi));
     (i<n?flowers:leaves).put(i<n?i:i-n,x,y,z,lean,theta*1.52,lean*.7*cos(theta*2),sz)
    }
    flowers.done();leaves.done()
   }
  }
 }

function teaGame(layer){
  const table=g(layer,'访友 · 茶席');
  const liquid=movingTube(table,material(0xffbd4d,false,{emissive:0x6a330c,transparent:true,opacity:.865,side:T.DoubleSide}),26,10);
  liquid.name='注水 · 茶汤';
  const sheen=line(table,17,0xfff6c1,.93),cupRings=[0,1].map(i=>{
   const ring=mesh(table,new T.TorusGeometry(.04,.002,5,24),material(0xffefad,true,{transparent:true}));ring.rotation.x=PI/2;return ring
  });
  const vapor=Array.from({length:8},(_,i)=>orb(table,material(0xffd883,true),[0,0,0],[.004,.005,.004]));
  const dir=-1.061,tip0=V(-.197*cos(dir),.204,.197*sin(dir)),axis=V(sin(dir),0,cos(dir));
  let pot,startPos,cups,steam,level,at,returnAt,idx,minimum,auto,soundAt;
  function water(){
   cups.forEach((s,i)=>{
    s.visible=level[i]>.005;
    s.position.y=startPos.y+.047+.046*level[i];
    s.scale.x=s.scale.z=.657+.343*pow(level[i],.59);steam[i].visible=level[i]>.16
   })
  }
  function reset(){
   at=returnAt=-15;idx=0;level=[0,0];soundAt=-1;pot=activeSite.arch.getObjectByName('紫砂·提壶');
   startPos=pot.position.clone();
   cups=['主','客'].map(k=>activeSite.arch.getObjectByName('杯中茶·'+k));
   steam=['主','客'].map(k=>activeSite.arch.getObjectByName('热茶 · '+k));
   pot.parent.updateWorldMatrix(true,false);pot.parent.matrixWorld.decompose(table.position,table.quaternion,table.scale);
   water();liquid.visible=sheen.visible=false;vapor.concat(cupRings).forEach(v=>v.visible=false)
  }
  function park(){
   if(!pot)return;
   pot.position.copy(startPos);pot.quaternion.identity();
   cups.forEach((s,i)=>{s.visible=steam[i].visible=true;s.position.y=startPos.y+.09;s.scale.setScalar(1)});
   pot=null
  }
  function release(t,d){
   if(d<.24){auto=true;minimum=at+2.56}
   else minimum=max(at+1.17,t)
  }
  return {
   start:reset,end:park,
   pose(){
     const focus=table.localToWorld(V(2.4,1.03,0));
     return inFrame(focus,.49)&&inFrame(table.localToWorld(V(2.71,1.27,.57)),.93)&&inFrame(table.localToWorld(V(2.4,1,-.34)),.9)&&focus.distanceTo(camera.position)<2.03&&focus.distanceTo(camera.position)>.61&&camera.position.y>focus.y+.094?null:camera.aspect<.73?[2.46,-14.52,1.344,-.263,.098]:[2.88,-14.71,1.298,-.287,.183]
   },
   press(t){
    if(level[0]>=1&&level[1]>=1){level=[0,0];water()}
    idx=level[1]<1?1:0;at=t;minimum=at+1.17;returnAt=Infinity;auto=false;busy=Infinity;
    rush(850,.28,.023);tickle(1267,.3,.023,1240)
   },
   release,
   cancel(t){if(at<0||returnAt!==Infinity)return;minimum=t;auto=false;returnAt=t;busy=t+.68},
   tick(t,dt){
    const a=t-at,focus=cups[idx].position;
    let flow=0;
    const dispensing=returnAt===Infinity&&a>=.76;
    if(dispensing){
      if((!held&&t>minimum&&!auto)||level[idx]>=1){
       returnAt=t;busy=t+.77;
       if(level[idx]>=1){collect();tickle(1532,.46,.024,1507,.59);rush(688,.16,.047,.015,.58)}
      }else{
       level[idx]=min(1,level[idx]+dt*.62*til(a,.755,.89));water();
       if(soundAt<t){
        soundAt=t+.095;
        const f=665+level[idx]*359+rg()*106;
        rush(1650+rg()*1010,.28,.045,.02);tickle(f,.101,.019+.007*rg(),f*1.19)
       }
      }
    }
    if(a<0||t-returnAt>=.73){
     pot.position.copy(startPos);pot.quaternion.identity();liquid.visible=sheen.visible=false;
     cupRings.concat(vapor).forEach(o=>o.visible=false);
     const values=level[1]>=1?level[0]:level[1];
     present(level[0]>=1?'再斟一壶':values>.01?'续茶':level[1]>=1?'为主斟茶':'为客斟茶',level[0]>=1?'两杯已满 · 再按':values>.01?'按住续满 · 松开停':'轻按一杯 · 按住控量',values);
     return
    }
    const back=t-returnAt,lift=til(a,0,.51)*(1-til(back,.17,.71)),tilt=til(a,.39,.789)*(1-til(back,0,.31));
    pot.quaternion.setFromAxisAngle(axis,.995*tilt);
    const tip=tip0.clone().applyQuaternion(pot.quaternion);
    const to=V(focus.x-tip.x,1.143+.012*sin(a*3.6),focus.z-tip.z);
    pot.position.lerpVectors(startPos,to,lift);
    pot.position.y+=.086*sin(PI*lift);
    const out=tip.add(pot.position);
    flow=til(a,.652,.814)*(1-til(back,0,.174));
    liquid.visible=sheen.visible=flow>.004;
    const fall=til(a,.653,.826);
    function point(u){
     const k=fall*u,w=.0023*sin(u*14+29*t)*k,localR=(.0133-.0056*k+.0011*cos(u*16+31*t))*flow;
     return [lerp(out.x,focus.x,k)+w-.003*sin(PI*k),lerp(out.y,focus.y-.002,k*(.59+.41*k)),lerp(out.z,focus.z,k)+.0028*sin(PI*k),localR]
    }
    if(liquid.visible){
     liquid.refresh(point);
     updateLine(sheen,u=>{const [x,y,z,r]=point(u);return [x-r*.88,y,z+r*.49]})
    }
    const on=flow>.69&&a>.8;
    cupRings.forEach((o,i)=>{
      o.visible=on;const f=(t*3.6+i*.5)%1;
      o.position.set(focus.x,focus.y+.003,focus.z);o.scale.setScalar(f*(.9+.66*level[idx]));o.material.opacity=.94*(1-f)
    });
    vapor.forEach((o,i)=>{
      o.visible=on;const u=(i*.127+t*3)%1;
      o.position.set(focus.x+.053*u*cos(i*2.41),focus.y+.024*sin(PI*u),focus.z+.053*u*sin(i*2.41))
    });
    present(t-returnAt>=0?level[idx]>=1?'茶已斟好':'收壶':a<.65?'提壶':idx?'为客斟茶':'为主斟茶',a<.65?'移至杯口':level[idx]===1?'看茶气升起':held?'松手停斟':'已斟 '+Math.round(level[idx]*100)+'%',level[idx])
   }
  }
 }

function kiteGame(layer){
  // Painted swallow with a bowed bamboo crosspiece and three cloth tails.
  const sail=canvasTexture(1100,780,(c,w,h)=>{
    c.translate(w/2,16);c.lineJoin='round';c.lineCap='round';
    const dark='#203339',gold='#f1bd5d',silk='#fff2c8',red='#b83920',blue='#286d84',mint='#74bea3';
    function path(s,fill,st=null,d=5){
      const sh=new Path2D(s);if(fill){c.fillStyle=fill;c.fill(sh)}if(st){c.lineWidth=d;c.strokeStyle=st;c.stroke(sh)}
    }
    function oval(x,y,rx,ry,col,edge,lw=7){
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
    }
    function sides(fn){for(const i of [1,-1]){c.save();c.scale(i,1);fn();c.restore()}}
    sides(()=>{
     const wing='M-8 200 C82 189 328 74 532 69 Q491 173 493 310 Q336 337 192 294 L117 393 L314 549 Q275 600 249 729 Q104 701 0 578 Z';
     path(wing,dark,dark,13);path(wing,dark,silk,6);
     path('M123 212 Q299 128 507 93 L478 150 Q267 162 123 212',gold);
     path('M140 225 Q324 149 483 177 Q461 218 470 285 Q318 311 160 270Z',blue,gold,5);
     path('M191 234 Q314 214 421 200 Q430 247 454 266 Q357 224 307 250 Q248 286 191 234',silk);
     path('M201 231 Q307 258 392 208 Q310 287 201 231',red);
     oval(367,222,41,42,red,gold,6);
     for(let k=0;k<5;k++){
       c.save();c.translate(367,222);c.rotate(k*TAU/5);oval(0,-15,7,13,silk);c.restore()
     }
     oval(367,222,8,8,gold);
     path('M67 447 Q181 456 292 556 Q254 612 239 699 Q107 669 32 563 Z',red,gold,7);
     path('M70 493 Q148 475 232 569 Q153 501 104 553 C71 589 168 631 195 583 C227 518 98 504 136 562 Q152 580 171 557',null,silk,12);
     path('M93 595 Q137 652 229 663 Q210 641 229 616 Q150 644 93 595Z',mint);
     path('M64 307 Q163 287 176 349 Q151 344 126 375 L183 466 Q105 443 44 374',mint,gold,4)
    });
    path('M0 14 C-143 35 -182 144 -140 265 C-91 395 -64 477 0 594 Q93 468 142 259 C174 133 142 41 0 14 Z',dark,gold,10);
    path('M0 250 C-150 236 -86 442 0 529 C91 434 139 230 0 250Z',silk,red,9);
    path('M0 35 Q68 40 98 113 Q35 89 0 173 Q-32 91 -98 113 Q-71 40 0 35Z',red,silk,6);
    sides(()=>{
      oval(75,185,54,61,silk,red,7);oval(70,186,35,39,dark,gold);oval(58,170,11,13,silk);
      path('M23 286 Q81 288 66 357 Q59 407 12 427 Q66 371 32 343 Q-1 318 23 286',blue)
    });
    path('M-40 225 L0 195 L40 225 L0 292Z',gold,dark,6);
    path('M-31 228L0 252 L30 228 L0 275Z',red);
    path('M0 349 C-57 426 -24 453 0 481 C25 455 57 426 0 349',red,gold,5);
    path('M0 32 L0 572',null,'rgba(255,227,157,.57)',3)
  });
  const swallow=g(layer,'沙燕 · 纸鸢'),face=new T.PlaneGeometry(2.51,1.7798,28,16);
  const p=face.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,-.127*p.getX(i)**2-.067*p.getY(i)**2);
  const flying=mesh(swallow,face,material(0xffffff,true,{map:sail,alphaTest:.37,side:T.DoubleSide}));flying.name='彩绘燕面';
  const bamboo=material(0xdfb471);
  rod(swallow,bamboo,[0,-.444,-.006],[0,.789,-.044],.011);
  const bow=line(swallow,23,0xf5c683,.69);updateLine(bow,u=>{const x=2.24*(u-.5),y=.33+.198*x*x;return [x,y,-.127*x*x-.067*y*y+.008]});
  for(const side of [-1,1])rod(swallow,bamboo,[side*.036,-.031,-.012],[side*.545,-.68,-.08],.008);
  const tails=[-1,0,1].map(side=>{
    const geo=new T.PlaneGeometry(1,1,1,40),cloth=material(!side?0xfbc958:side<0?0xd13d2a:0x267772,true,{side:T.DoubleSide});
    const o=mesh(swallow,geo,cloth);o.frustumCulled=false;
    const edge=line(swallow,41,0xffdda2,.94);return {o,edge,side}
  });
  const leader=line(layer,43,0x493420,.77),silk=line(layer,43,0xffefc0,.89);
  const bridle=V(0,.12,.028),eye=V(),tip=V();
  let state,at,amount,reel,initial,heldSince,high;
  function vanish(){
   state=0;amount=0;high=0;leader.visible=silk.visible=swallow.visible=false
  }
  function launch(t){
   at=t;heldSince=t;initial=0;state=1;high=0;
   rush(1360,1.45,.06,.24);leader.visible=silk.visible=swallow.visible=true
  }
  function retrieve(t){if(state===2){state=3;reel=t;initial=amount;busy=t+1.41;rush(916,.89,.085,.29)}}
  return {
   start:vanish,
   pose(){return inFrame(V(-.35,4.15,-9.3),.49)&&Math.hypot(S.x,S.z+3.22)<2.3&&S.pitch>.14?null:[0,-3.22,-.036,.335]},
   press(t){
    if(!state)launch(t);
    else if(state===2){heldSince=t;rush(965,.45,.034)}
   },
   release(t,d){if(state===2&&d<.285&&t-at>1.32&&heldSince-at>1.32)retrieve(t)},
   tick(t,dt){
    if(!state){present('放飞纸鸢','轻按起飞 · 按住放线');return}
    const a=t-at;
    if(state===1&&a>1.33){state=2;collect()}
    if(state===2&&held&&t-heldSince>.235)high=min(1,high+dt*.345);
    if(state===3&&t-reel>1.39){vanish();present('放飞纸鸢','再按 · 送燕上天');return}
    amount=state===3?initial*(1-til(t-reel,0,1.39)):til(a,.013,1.31)*(.64+.36*high);
    const lift=sat(amount/.64),wind=t*.922,h=amount/.64;
    const swing=(sin(wind)*.827+sin(2.5*wind)*.177)*lift;
    swallow.position.set(-.31+swing+(1-lift)*.39,1.1+3.08*h+.264*sin(wind*1.48)*lift+.62*sin(PI*lift),-3.99-5.06*h+.33*lift*sin(1.3*wind));
    swallow.rotation.set(-.355-.09*cos(wind),.2*sin(wind),-.19*cos(wind)-.078*sin(3.1*wind));
    swallow.scale.setScalar(.19+lift*.79);
    for(const {o,edge,side} of tails){
      const pos=o.geometry.attributes.position;
      for(let j=0;j<=40;j++){
        const u=j/40,k=u*(side?1.98:2.32),w=(.042+.022*sin(PI*u))*(1-.77*pow(u,5)),f=u*7.5-5.07*t+side*.29;
        const x=side*(.538+.155*u)+u*(.32*sin(f)+.18*sin(1.78*f)-.28),y=(side?-.697:-.456)-k*(.9+.049*cos(f)),z=-.051-.36*u+.17*u*cos(f);
        pos.setXYZ(j*2,x-w,y,z+.63*w*cos(f));pos.setXYZ(j*2+1,x+w,y,z-.63*w*cos(f))
      }
      pos.needsUpdate=true;updateLine(edge,(u,j)=>[pos.getX(2*j),pos.getY(2*j),pos.getZ(2*j)])
    }
    swallow.updateMatrixWorld(true);tip.copy(bridle).applyMatrix4(swallow.matrixWorld);
    eye.set(.231,-.358,-.605).applyQuaternion(camera.quaternion).add(camera.position);
    function strand(u,off){
      const sag=sin(PI*u),x=lerp(eye.x,tip.x,u)+.081*sag*sin(t*3.95+3*u);
      return [x+off,lerp(eye.y,tip.y,u)-sag*(.24+.026*cos(t)),lerp(eye.z,tip.z,u)]
    }
    updateLine(leader,u=>strand(u,0));updateLine(silk,u=>strand(u,.005));
    present(state===3?'收线归燕':state===1?'送燕升空':held?'随风放线':'纸鸢凌风',state===3?'等燕归来':state===1?'按住 · 飞得更高':high>=1?'线已尽 · 轻按收回':'按住放线 · 轻按收回',amount)
   }
  }
 }

function scrollGame(layer){
  const stand=g(layer,'楼居 · 案头'),page=g(stand,'展卷 · 绢面',2.633,.851,-2.18);
  const texts=['江山入梦','白云深处','坐看云起','山水有情'];
  const sheets=Array.from({length:4},(_,k)=>canvasTexture(1472,632,(c,w,h)=>{
    const r=rnd(4231+k),img=paintings[k].image;
    c.fillStyle='#dbc196';c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=22)for(let j=0;j<h;j+=22){
      c.beginPath();c.arc(i,j,9,0,TAU);c.strokeStyle='rgba(126,82,24,.22)';c.lineWidth=1.6;c.stroke()
    }
    c.fillStyle='#695431';c.fillRect(54,30,w-108,h-60);
    c.fillStyle='#f9edcc';c.fillRect(60,36,w-120,h-72);
    const sw=img.width,sh=img.height;
    c.drawImage(img,0,sh*.096,sw,sh*.81,218,47,w-291,h-94);
    const wash=c.createLinearGradient(170,0,443,0);
    wash.addColorStop(0,'#f9edcc');wash.addColorStop(.2,'#f9edcc');wash.addColorStop(1,'#f9edcc00');
    c.fillStyle=wash;c.fillRect(170,45,280,h-90);
    for(let i=0;i<13000;i++){c.fillStyle=r()<.5?'#ffffff21':'#5a381513';c.fillRect(w*r(),h*r(),1+r()*2.1,.7+r()*2)}
    c.font='bold 71px KaiTi, STKaiti, serif';c.fillStyle='#423528';c.textAlign='center';
    [...texts[k]].forEach((s,i)=>c.fillText(s,185,151+80*i));
    c.strokeStyle='#b2553844';c.lineWidth=3;c.strokeRect(129,435,110,110)
  }));
  const inkTex=canvasTexture(384,384,(c,w,h)=>{
    const r=rnd(8656);c.fillStyle='#b5311b';c.fillRect(4,4,376,376);
    c.strokeStyle='#fff0ce';c.lineWidth=5;c.strokeRect(16,16,352,352);
    c.font='bold 157px KaiTi, serif';c.fillStyle='#fff3d8';c.textAlign='center';c.textBaseline='middle';
    ['借','景','入','画'].forEach((s,i)=>c.fillText(s,i<2?274:111,121+(i%2)*163));
    c.globalCompositeOperation='destination-out';c.fillStyle='#000';
    for(let n=0;n<520;n++)c.fillRect(w*r(),h*r(),r()*5,r()*5)
  });
  const sheet=new T.PlaneGeometry(1.34,.577,54,1),paper=mesh(page,sheet,material(0xffffff,true,{map:sheets[0],side:T.DoubleSide}));
  paper.name='案头手卷';paper.rotation.x=-PI/2;
  const stampX=-.502,stampZ=.159;
  const mark=mesh(page,new T.PlaneGeometry(.111,.111),material(0xffffff,true,{map:inkTex,transparent:true,depthWrite:false}),stampX,.003,stampZ,'朱文 · 借景入画');mark.rotation.x=-PI/2;mark.rotation.z=.025;
  const stick=material(0x632919),gilt=material(0xc69241),silk=material(0xf1ddb3);
  const ends=[-1,1].map(sign=>{
    const roller=g(page,'卷轴');
    rod(roller,stick,[0,0,-.414],[0,0,.414],.02,.02,14);
    rod(roller,silk,[0,0,-.343],[0,0,.343],.053,.053,22);
    for(const side of [-1,1]){
     rod(roller,gilt,[0,0,side*.324],[0,0,side*.345],.055,.055,22);
     rod(roller,stick,[0,0,side*.347],[0,0,side*.383],.031,.031,14)
    }
    return roller
  });
  const seal=g(page,'钤印 · 青田石',stampX,0,stampZ);
  const jade=material(0x688d77,false,{emissive:0x051c12}),cream=material(0xeece91);
  box(seal,material(0xba321b),[0,.005,0],[.113,.009,.113]);
  box(seal,jade,[0,.082,0],[.117,.15,.117]);box(seal,cream,[0,.026,0],[.119,.006,.119]);
  box(seal,gilt,[0,.148,0],[.12,.015,.12]);box(seal,jade,[0,.167,0],[.099,.025,.099]);
  const knob=mesh(seal,new T.TorusGeometry(.036,.014,9,26),jade,0,.211,0);knob.rotation.y=.24;
  for(let i=0;i<4;i++)box(seal,gilt,[0,.052+.021*i,.059],[i%2?.053:.028,.005,.002]);
  const shadow=mesh(page,new T.PlaneGeometry(.245,.222),material(0x421c0c,true,{map:rayMap,transparent:true,opacity:.5,depthWrite:false}),stampX,.002,stampZ);shadow.rotation.x=-PI/2;
  let old,stage=0,at=0,queued=false,book=-1,stamped;
  function hide(on){old.forEach(o=>o.visible=!on);page.visible=on}
  function openScroll(t){
    hide(true);stage=1;queued=false;at=t;stamped=false;book=(book+1)%4;mark.visible=false;
    paper.material.map=sheets[book];paper.material.needsUpdate=true;busy=t+.205;
    rush(1740,1.33,.063,.42);rush(367,.69,.05,.11,.74)
  }
  function print(t){stage=3;at=t;busy=t+1.18;rush(781,.29,.039)}
  return {
   start(){
     old=[];activeSite.arch.traverse(o=>{if(o.name==='原卷轴'||o.name==='手卷')old.push(o)});
     const frame=old.find(o=>o.name==='手卷').parent;
     frame.updateWorldMatrix(true,false);frame.matrixWorld.decompose(stand.position,stand.quaternion,stand.scale);
     hide(false);stage=0;stamped=false;queued=false
   },
   end(){hide(false)},
   pose(){
    const a=stand.localToWorld(V(2.633,.85,-2.18)),b=a.distanceTo(camera.position);
    return inFrame(a,.35)&&inFrame(a.clone().add(V(stampX,0,.16)),.83)&&b<(camera.aspect<.78?2.66:1.95)&&b>.64?null:camera.aspect<.78?[5.09,camera.aspect<.435?-18.415:-18.746,.052,-.318,0]:[5.211,-19.698,.023,-.558,0]
   },
   canQueue(waiting){return !!waiting||stage===1||stage===2},
   press(t){if(stage===1){queued=true;busy=t+.25}else if(stage===2)print(t);else if(stage!==3)openScroll(t)},
   tick(t,dt){
    if(stage===0){present('展开画卷','轻按 · 前往书案');return}
    let a=t-at;
    if(stage===1&&a>1.29){stage=2;if(queued){print(t);a=0}}
    const u=stage===1?til(a,.055,1.24):1,half=.062+.607*u;
    const pos=sheet.attributes.position,uv=sheet.attributes.uv;
    for(let k=0;k<pos.count;k++){
      const i=k%55,f=i/27-1,x=f*half;
      pos.setX(k,x);pos.setZ(k,.0005+.021*pow(abs(f),17)+.014*(1-u)*sin(PI*(x+.65)));
      uv.setX(k,.5+x/1.338)
    }
    pos.needsUpdate=uv.needsUpdate=true;
    ends.forEach((e,i)=>{e.position.set((i?1:-1)*(half+.049),.049,0);e.rotation.z=(i?1:-1)*u*11});
    seal.visible=shadow.visible=stage===2||stage===3||stage===1&&a>.96;
    if(stage===1){
      const f=til(a,.96,1.29);seal.position.set(stampX-.04*(1-f),.37-.161*f,stampZ);
      seal.scale.setScalar(f);shadow.material.opacity=f*.28;seal.rotation.y=-.22*(1-f);
      present(queued?'已备印':'徐徐展卷',queued?'展开即落印':'再按 · 落下朱印',u)
    }else if(stage===2){
      seal.scale.setScalar(1);seal.rotation.y=.025;seal.position.set(stampX,.211+.009*sin(t*2.9),stampZ);shadow.material.opacity=.28;
      present('钤印入画','再按 · 盖下朱印',.66)
    }else if(stage===3){
      const hit=.402,rise=til(a,.54,1.23);
      seal.position.set(stampX-.31*rise,.212*(1-til(a,0,hit))+.356*rise,stampZ+.055*rise);
      seal.scale.setScalar(1-til(a,.91,1.22));seal.rotation.y=.025+.21*rise;
      shadow.material.opacity=(.23+.54*til(a,0,.4))*(1-rise);
      if(a>=hit&&!stamped){
       mark.visible=true;stamped=true;collect();rush(318,.223,.19,.01);tickle(223,.156,.07,86)
      }
      if(a>1.23){stage=4;busy=t+.1;seal.visible=shadow.visible=false}
      present('落印',stamped?'印成 · '+texts[book]:'蘸朱轻按',til(a,.01,hit))
    }else present('再展一卷',texts[book]+' · '+(book+1)+'/4',0)
   }
  }
 }

function glowGame(layer){
  const gen=rnd(31575),count=139,trail=5,n=count*trail;
  const points=new T.BufferGeometry(),p=new T.Float32BufferAttribute(new Float32Array(3*n),3),l=new T.Float32BufferAttribute(new Float32Array(n),1),v=new T.Float32BufferAttribute(new Float32Array(n),1);
  points.setAttribute('position',p);points.setAttribute('radiance',l);points.setAttribute('colorPhase',v);
  const uniforms={pixels:{value:600}};
  const mat=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute float radiance,colorPhase;
    uniform float pixels;
    varying float intensity,hue;
    void main(){
     vec4 mv=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*mv;
     intensity=radiance;hue=colorPhase;
     gl_PointSize=clamp(pixels*(.062+.078*min(radiance,1.6))/max(-mv.z,.4),1.,116.);
    }`,
   fragmentShader:`
    varying float intensity,hue;
    void main(){
     float d=length(gl_PointCoord-.5)*2.;
     float halo=.25*exp(-d*4.6)+.5*exp(-d*12.);
     float body=1.-smoothstep(.055,.17,d);
     vec3 gold=mix(vec3(.43,1.,.24),vec3(1.,.75,.14),hue);
     gl_FragColor=vec4(gold*halo+mix(gold,vec3(1.,1.,.67),body)*body,1.);
     gl_FragColor.rgb*=intensity*(1.-smoothstep(.78,1.,d));
    }`
  });
  const cloud=new T.Points(points,mat);cloud.name='流萤 · 海棠漏窗';cloud.frustumCulled=false;cloud.renderOrder=8;layer.add(cloud);
  const motes=Array.from({length:count},(_,i)=>{
   const u=i/94*TAU,r=.67+.148*cos(4*u),inner=i>=94;
   for(let k=0;k<trail;k++)v.setX(i*trail+k,.22+.78*gen());
   return {phi:gen()*TAU,lag:gen()*.43,width:.78+gen()*1.23,dx:r*cos(u),dy:r*sin(u),inner,rho:gen(),home:V(),pos:V(),origin:V(),past:Array.from({length:trail},()=>V())}
  });
  let at,fade,pulled,aim=V(),wings=new T.Quaternion();
  function call(t){
    const has=cloud.visible;
    cloud.visible=true;at=t;fade=Infinity;pulled=true;busy=t+.27;rush(1790,.99,.043,.3);
    aim.set(0,.04,-2.43).applyQuaternion(camera.quaternion).add(camera.position);wings.copy(camera.quaternion);
    motes.forEach((m,i)=>{
      const k=m.rho*3+1.12;
      m.home.set(k*cos(m.phi),-.74+gen()*1.84,-.52+sin(m.phi)*k*.66).applyQuaternion(camera.quaternion).add(aim);
      if(!has){m.pos.copy(m.home);m.past.forEach(p=>p.copy(m.pos))}
      m.origin.copy(m.pos)
    })
  }
  function free(t){fade=max(at+2.36,t);pulled=false;rush(1514,.61,.023)}
  return {
    start(){at=-40;fade=-31;pulled=false;cloud.visible=false},
    press:call,release:free,cancel(t){pulled=false;fade=t},
    tick(t,dt){
     const age=t-at,out=t-fade;
     if(out>4.72)cloud.visible=false;
     present(pulled?'引萤随行':out<0?'海棠萤窗':out<2.32?'萤归林间':'引萤随行',pulled?'转身引路 · 松开放归':out<0?'转动视角 · 萤火相随':'按住聚萤 · 松开放归',out<0?til(age,.08,1.46):1-til(out,0,1.21));
     if(!cloud.visible)return;
     if(age>1.37&&out<0&&!did)collect();
     const target=V(0,.053,-2.43).applyQuaternion(camera.quaternion).add(camera.position);
     if(out<0){
      aim.lerp(target,1-exp(-dt*8.3));wings.slerp(camera.quaternion,1-exp(-dt*7.64))
     }
     const scale=clamp(camera.aspect*1.62,.68,1.13);
     const temp=V(),offset=V();
     motes.forEach((m,i)=>{
       const {phi,lag,width,dx,dy,inner,rho}=m;
       const u=til(age,lag,1.2+lag),w=til(out,lag*.53,2.91+lag),a=phi+t*(inner?.95:.56),jitter=.022+.52*(1-u)+.146*w;
       if(inner){
        const stretch=.085+.36*abs(cos(2*a));
        offset.set(stretch*cos(a),stretch*sin(a),.41*sin(a+phi))
       }else offset.set(dx+.015*cos(a*2),dy+.015*sin(3*a),.108*sin(phi+t*1.6));
       offset.multiplyScalar(scale*(1+.042*cos(t*1.94))).applyQuaternion(wings);
       temp.copy(aim).add(offset).lerp(m.origin,1-u).lerp(m.home,w);
       temp.x+=jitter*sin(a*3+age*2)+w*cos(phi)*width;
       temp.y+=jitter*cos(phi+age*4)+w*(.4+rho*1.22);
       temp.z+=jitter*sin(3*age+phi)-w*rho*3.3;
       m.pos.lerp(temp,1-exp(-dt*(13+3*sin(phi))));
       const strength=(.58+.92*sq(sin(4.32*t+phi)))*til(age,0,.43)*(1-til(out,1.94+lag,4.61));
       for(let k=0;k<trail;k++){
        const at=i*trail+k,z=m.past[k];if(k===0)z.copy(m.pos);else z.lerp(m.past[k-1],1-exp(-dt*16));
        p.setXYZ(at,z.x,z.y,z.z);l.setX(at,strength*(k?.244*pow(.62,k-1):1))
       }
     });
     p.needsUpdate=l.needsUpdate=true;uniforms.pixels.value=canvas.height
    }
  }
 }
 function lotusGame(layer){
  const choices=[[0xea4871,0xffc997,0xff9328],[0xff8a27,0xffeb9c,0xffb634],[0x439d9f,0xffefa8,0x83ffc3],[0xb8679c,0xffcec2,0xff9c73]];
  // Creased silk petals radiate from the wick. Each vertex has a warm inner face.
  function petal(length,width,color,heart){
   const pos=[],indices=[],colors=[],G=new T.BufferGeometry();
   for(let j=0;j<=10;j++)for(let i=0;i<=6;i++){
     const u=j/10,v=i/3-1,w=pow(sin(PI*u),.69)*width;
     const tint=new T.Color(heart).lerp(new T.Color(color),.98*pow(u,.93)).multiplyScalar(1+.155*(1-abs(v))-.086*v*v);
     pos.push(v*w,length*u,-.034*sin(PI*u)+.025*v*v+.04*u*u);
     colors.push(tint.r,tint.g,tint.b);
     const k=j*7+i;if(j<10&&i<6)indices.push(k,k+1,k+7,k+1,k+8,k+7)
   }
   G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('color',new T.Float32BufferAttribute(colors,3));G.setIndex(indices);G.computeVertexNormals();return G
  }
  const cover=material(0xffffff,true,{side:T.DoubleSide,vertexColors:true});
  const paper=choices.map(([a,b])=>[petal(.292,.122,a,b),petal(.232,.103,a,b),petal(.184,.071,a,b)]);
  const pod=material(0x905338),rimMat=material(0xf5bc59,true),flameMat=material(0xfff9be,true);
  const boats=Array.from({length:6},(_,i)=>{
    const root=g(layer,'掌心莲灯 '+(i+1)),bud=g(root,'花开 · 灯船');
    mesh(bud,new T.CylinderGeometry(.193,.144,.065,24),pod,0,.03,0);
    mesh(bud,new T.CylinderGeometry(.196,.196,.014,24),rimMat,0,.063,0);
    const petals=[];
    for(let ring=0;ring<3;ring++)for(let j=0;j<9-ring;j++){
      const row=g(bud,'莲瓣');row.rotation.y=(j+.5*ring)*TAU/(9-ring);
      const obj=mesh(row,paper[0][ring],cover,0,.065+ring*.021,.119-.028*ring);
      petals.push({obj,ring,phase:j*.37+ring})
    }
    mesh(bud,new T.CylinderGeometry(.061,.07,.145,18),rimMat,0,.162,0);
    const flame=orb(bud,flameMat,[0,.28,0],[.028,.075,.027]);
    const light=glow(bud,0xffac37,0,.28,0,1.19,1.26,.96);
    const halo=glow(root,0xffa146,0,.071,0,1.51,.16,.74);
    const shimmer=glow(root,0xff8f46,0,.018,.104,.78,.082,.78);
    root.visible=false;return {root,bud,petals,flame,light,halo,shimmer,life:0,state:0}
  });
  let serial,current,pick;
  function reset(){
   serial=0;current=null;pick=null;boats.forEach(b=>{b.root.visible=false;b.state=0})
  }
  function safe(x,z,r=.37){
    if(!activeSite.waterOK(x,z))return false;
    for(let i=0;i<8;i++){const a=TAU*i/8;if(!activeSite.waterOK(x+r*cos(a),z+r*sin(a)))return false}
    return true
  }
  function start(t){
    const b=boats[serial%boats.length];current=b;
    const hue=serial++%choices.length,tones=choices[hue];b.hue=hue;
    b.petals.forEach(({obj,ring})=>obj.geometry=paper[hue][ring]);
    for(const o of [b.light,b.shimmer,b.halo])o.material.color.setHex(tones[2]);
    b.root.visible=true;b.root.scale.setScalar(1);
    b.state=1;b.at=t;b.life=0;b.serial=serial;
    b.source=V(0,-.19,-1.27).applyQuaternion(camera.quaternion).add(camera.position);b.source.y=max(.48,b.source.y);
    b.root.position.copy(b.source);
    b.to=(pick||V(1.91,0,-6.32)).clone();
    if(!safe(b.to.x,b.to.z)){
      let best=Infinity;
      for(let i=-10;i<=10;i++)for(let j=-8;j<=9;j++){
        const x=1.91+i*.21,z=-6.32+j*.21,price=i*i+j*j;
        if(price<best&&safe(x,z)){best=price;b.to.set(x,0,z)}
      }
    }
    b.to.y=.01;b.root.rotation.y=serial*.84;
    const direction=V(b.to.x-S.x,0,b.to.z-S.z).normalize();
    b.targetAngle=Math.atan2(direction.x,direction.z);
    b.release=Infinity;b.open=0;rush(1140,.48,.034)
  }
  function cast(t,d){
    if(!current)return;
    current.release=max(t,current.at+.624);current.open=til(d,0,1.35);busy=current.release+.71;
    current=null
  }
  return {
    start:reset,
    pose(){
     const p=aimWater();pick=null;
     if(p&&p.distanceTo(camera.position)>2.32&&p.distanceTo(camera.position)<5.75&&safe(p.x,p.z)){pick=p;return null}
     return [0,-3.46,.54,-.311,.19]
    },
    press:start,release:cast,
    cancel(){if(current){current.state=0;current.root.visible=false;current=null}},
    tick(t,dt,now){
     
     let still=false;
     for(const b of boats){
      if(!b.state)continue;
      const {root,flame,light,halo,bud}=b,a=t-b.at,f=t-b.release;
      const u=til(f,0,1.03),spread=til(a,.055,1.4)+.13*sin(t*1.44+b.serial)*u;
      if(b.state===1){
       if(current===b&&held){
         const hand=V(.03,-.173,-1.27).applyQuaternion(camera.quaternion).add(camera.position);hand.y=max(.49,hand.y);b.source.lerp(hand,1-exp(-dt*12));
         const p=aimWater();if(p&&p.distanceTo(camera.position)>2.22&&p.distanceTo(camera.position)<5.9&&safe(p.x,p.z))b.to.set(p.x,.01,p.z)
       }
       root.position.lerpVectors(b.source,b.to,u);root.position.y+=.22*sin(PI*u)-.32*(1-til(a,0,.59));
       root.scale.setScalar((.58+.42*til(a,.04,.79))*lerp(clamp(camera.aspect*1.68,.69,1),1,u));
       b.life=0;
       if(u>=1){
         b.state=2;
         pond.drop(b.to.x,b.to.z,now);splash(.69);collect()
       }
      }else{
       b.life+=dt;const life=b.life,damp=.29+.89*exp(-life*.256)+.019*b.open;
       let dx=sin(b.targetAngle)*.49*damp+.032*sin(t*.86+b.serial),dz=cos(b.targetAngle)*.49*damp;
       for(const other of boats)if(other!==b&&other.state===2){
        const x=root.position.x-other.root.position.x,z=root.position.z-other.root.position.z;
        const dist=Math.hypot(x,z);
        if(dist<.89){const rep=(.89-dist)*.83/max(.035,dist);dx+=rep*x;dz+=rep*z}
       }
       let x=root.position.x+dx*dt,z=root.position.z+dz*dt;
       if(safe(x,z,.39)){root.position.x=x;root.position.z=z}
       else b.targetAngle+=dt*1.56;
       root.position.y=.009+.0095*sin(t*2.32+b.serial);
       root.rotation.y+=dt*(.15+.04*cos(1.1*t));
       root.scale.setScalar(1-til(life,40,49));if(life>49){root.visible=false;b.state=0;continue}
      }
      bud.rotation.x=.034*sin(2.13*t)+.068*sin(PI*u);bud.rotation.z=.041*sin(1.84*t+b.serial);
      b.petals.forEach(({obj,ring,phase})=>obj.rotation.x=.153+.069*sin(phase+1.1*t)+(.997-.32*ring)*spread);
      flame.scale.y=.072+.018*sin(15.4*t+b.serial)+.009*sin(31*t);flame.rotation.z=.153*cos(t*12);
      light.material.opacity=.76+.125*sin(12*t)+.083*cos(6.6*t);halo.material.opacity=.67*u;b.shimmer.material.opacity=(.5+.26*sin(t*5.1))*u;
      if(b.state===1)still=true
     }
     const charge=current?til(t-current.at,0,1.41):0;
     present(current?'松手放灯':still?'送灯入水':'放一盏灯',current?'看花开 · 松手放灯':still?'灯落水面随波远':'按住花开 · 松开放灯',charge)
    }
  }
 }

let pending=null,ptr=null,doubleAt=-1;
 function canPlay(){return world===S.world&&world>=0&&S.mode==='walk'&&!playing&&!album.open&&!command&&menu.hidden&&!document.hidden}
 function activate(src){
   if(world===5&&!held&&!playing&&S.mode==='walk'&&(pending||clock<busy||command)&&active?.canQueue?.(pending)){
     doubleAt=clock+.59;return
   }
   if(held||pending||!canPlay()||busy>clock)return;
   held=src;did=false;downAt=clock;
   button.classList.add('engaged');
   const pose=active.pose?.(),target=active;
   const perform=()=>{
    if(!pending||active!==target||S.world!==world||playing||S.mode!=='walk'){pending=null;return}
    const request=pending;pending=null;
    if(pose){
      aim=null;setWalk(...pose);
      camera.position.set(S.x,foot(S.x,S.z)+1.55-.99*(S.low||0),S.z);
      camera.rotation.set(S.pitch,-S.yaw,0,'YXZ');camera.updateMatrixWorld(true)
    }
    downAt=clock;busy=clock+.115;
    target.press?.(clock);
    if(!held)target.release?.(clock,request.length)
   };
   pending={length:0};
   if(pose&&valid(pose[0],pose[1])){
    moveTo(perform,true,true)
   }else if(!pose)perform();
   else{console.error('Invalid encounter position',world,pose);stopHold()}
 }
 function lift(src){
  if(held!==src)return;
  const duration=max(0,clock-downAt);held=null;button.classList.remove('engaged');
  if(pending)pending.length=duration;else active?.release?.(clock,duration)
 }
 function stopHold(){
  pending=null;doubleAt=-1;
  if(held)active?.cancel?.(clock);
  held=null;ptr=null;button.classList.remove('engaged')
 }
 function key(e){
   if(e.ctrlKey||e.altKey||e.metaKey)return false;
   const k=e.code;
   if(album.open){
    if(k==='Escape'||k==='KeyQ'){e.preventDefault();if(!e.repeat)closePage()}
    return true
   }
   if(k==='KeyQ'&&S.mode==='window'){
    if(!e.repeat)openPage();e.preventDefault();return true
   }
   if(S.mode!=='walk'||playing)return false;
   if(k==='KeyE'||k==='Key'+specs[S.world][5]){
    e.preventDefault();if(!e.repeat)activate(k);return true
   }
   return false
 }
 function keyUp(e){lift(e.code)}
 button.onpointerdown=e=>{
   if(e.button!==0||ptr!==null||held||!canPlay())return;
   e.preventDefault();ptr=e.pointerId;button.setPointerCapture(ptr);activate('point')
 };
 button.onpointerup=e=>{if(e.pointerId===ptr){ptr=null;lift('point')}};
 button.onpointercancel=button.onlostpointercapture=e=>{if(e.pointerId===ptr)stopHold()};
 button.onclick=e=>{if(e.detail===0&&!e.pointerType){activate('a11y');lift('a11y')}};
 button.oncontextmenu=e=>e.preventDefault();
 function leave(){
  stopHold();active?.end?.();if(active)active.group.visible=false;
  active=null;world=-1;previous=-1;notice=busy=clock=0;did=false;
  announce.classList.remove('show');stopFx();button.removeAttribute('data-phase')
 }
 function draw(t){
   if(S.mode!=='walk'||playing){
     if(world!==-1)leave();base.visible=false;return
   }
   if(S.world!==world){
    if(world!==-1)leave();world=S.world;
    if(!cache[world]){
     const layer=g(base,'游印 · '+specs[world][0]);
     cache[world]=Object.assign(registry[world](layer),{group:layer})
    }
    active=cache[world];base.visible=true;active.group.visible=true;active.start?.();
    button.title=locale(gestureText(world),specs[world][2])+'  [E / '+specs[world][5]+']';button.dataset.world=''+world;
    icon.innerHTML=stamp(world);icon.classList.toggle('inked',has(world));meter.style.transform='scaleX(0)';
    previous=t
   }
   const dt=clamp(t-previous,0,.08);previous=t;clock+=dt;
   if(notice&&clock>=notice){announce.classList.remove('show');notice=0}
   if(doubleAt>=0&&clock>=doubleAt){
    doubleAt=-1;
    if(active.canQueue?.(false)&&canPlay())active.press(clock)
   }
   active.tick(clock,dt,t);
   if(!audible&&sounding)stopFx();
 }
 function localize(){
   updatePages();paintCount();
   if(world>=0){
     button.title=locale(gestureText(world),specs[world][2])+'  [E / '+specs[world][5]+']';
     if(lastAction){say(name,actionText(lastAction[0]));say(hint,guidance(lastAction[1],!!held))}
     if(notice)updateNotice()
   }
 }
 return {draw,key,keyUp,stopHold,localize}
})();

// A continuous, live approach to the seventh painting. No video textures, no
// synthetic input. The transient lights are separate from the playable gesture.
const intro=$('#opening'),runway=$('#runway'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const openingLength=4.18,arrival=1.12,grove=6;
let openingActive=false,openingTime=0,openingEcho=-1,echoStop=-1;
const wantsOpening=args.get('intro')==='1'||(!fixed&&!clean&&args.get('intro')!=='0'&&!reduced.matches);
const glints=(()=>{
 const n=178,shape=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(n*3),3),lamp=new T.Float32BufferAttribute(new Float32Array(n),1);
 shape.setAttribute('position',pos);shape.setAttribute('brightness',lamp);
 const shine=new T.ShaderMaterial({
  uniforms:{height:{value:720}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
    attribute float brightness;
    uniform float height;
    varying float lum,warm;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.0);
      lum=brightness;
      warm=sin(position.x*5.21+position.y*7.15)*.5+.5;
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(height*(.109+.084*lum)/max(.8,-p.z),6.,112.);
    }`,
  fragmentShader:`
    varying float lum,warm;
    void main(){
      float d=2.0*distance(gl_PointCoord,vec2(.5));
      float a=(.265*exp(-5.4*d)+.73*exp(-17.*d))*(1.-smoothstep(.7,1.,d));
      vec3 glimmer=mix(vec3(.37,1.,.48),vec3(1.,.70,.17),warm);
      vec3 core=vec3(1.,1.,.67)*(1.-smoothstep(.036,.115,d));
      gl_FragColor=vec4((glimmer*a+core)*lum,1.);
    }`
 });
 const stars=new T.Points(shape,shine);stars.name='Window tracery · opening';stars.visible=false;stars.renderOrder=8;stars.frustumCulled=false;
 garden.add(stars);
 const outline=document.createElementNS('http://www.w3.org/2000/svg','path');
 outline.setAttribute('d','M -49 -43 C -27 -78 27 -78 49 -43 C 109 -53 119 42 49 43 C 27 78 -27 78 -49 43 C -119 42 -109 -53 -49 -43 Z');
 const length=outline.getTotalLength();
 let seed=312001;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const pts=Array.from({length:n},(_,i)=>{
  const orbit=i<114?i/114:((i-114)/64),p=outline.getPointAtLength(orbit*length);
  const r=i<114?.010:.0079;
  return {x:p.x*r,y:-p.y*r,z:(rand()-.5)*.22,lag:rand()*.42+(i<114?0:.19),
    phi:rand()*tau,root:rand()*3.7+1.3,free:rand(),speed:.7+rand(),scale:i<114?1:.73}
 });
 const spin=new T.Quaternion().setFromEuler(new T.Euler(.044,-.025,0,'YXZ')),home=V(0,1.55+foot(0,-3.22),-3.22),u=V();
 const smooth=(t,a,b)=>ease((t-a)/(b-a));
 return function(t){
  const a=t-openingEcho;
  if(openingEcho<0||S.world!==grove||playing||S.mode==='window'&&!openingActive||S.mode==='study'||a>8.6||echoStop>=0&&t-echoStop>.39){
   stars.visible=false;openingEcho=-1;return
  }
  stars.visible=true;shine.uniforms.height.value=canvas.height;
  home.y=1.55+foot(0,-3.22);
  const ratio=Math.min(1.22,aspect<.93?1.95*aspect:1.17);
  for(let i=0;i<n;i++){
    const p=pts[i],phase=p.phi+a*p.speed;
    const ink=smooth(a,3.00+p.lag,4.64+p.lag),out=smooth(a,5.54+p.lag,7.92+p.lag);
    const rest=1-ink,flight=rest+out;
    const dx=p.root*Math.cos(p.phi-.58*rest+.43*out),dy=p.root*.55*Math.sin(p.phi+.51*rest);
    u.set(p.x*ratio+flight*dx+.024*Math.sin(phase*2.3),p.y*ratio+.06+rest*(dy-.22)+out*(dy+.37)+.024*Math.sin(phase*1.64),-2.86+p.z+Math.sin(phase*1.5)*.05-flight*1.58*p.free).applyQuaternion(spin).add(home);
    pos.setXYZ(i,u.x,u.y,u.z);
    const intensity=(.54+.82*Math.pow(Math.sin(phase*2.15),2)+.18*ink)*p.scale;
    lamp.setX(i,intensity*smooth(a,2.57+p.lag,3.83+p.lag)*(1-smooth(a,6.37+p.lag,7.93+p.lag))*(echoStop<0?1:1-smooth(t,echoStop,echoStop+.385)))
  }
  pos.needsUpdate=lamp.needsUpdate=true
 }
})();
function meltEcho(){
 if(openingEcho>=0&&echoStop<0)echoStop=now
}
function setIntroPhase(stage){
 if(body.dataset.opening!==stage)body.dataset.opening=stage
}
function openSequence(){
 if(playing||command||S.mode!=='window'||albumInView())return;
 cancelView();body.classList.remove('quiet');document.activeElement?.blur();
 openingActive=true;openingTime=0;openingEcho=now;echoStop=-1;
 chooseWorld(grove,true);S.mode='window';S.view=S.target=grove;progress=0;
 intro.hidden=false;$('#hud').inert=true;setIntroPhase('paper');last=performance.now();runSequence(0)
}
function albumInView(){return $('#album').open}
function handover(windowInstead=false,dropLight=false){
 if(!openingActive)return;
 openingActive=false;intro.hidden=true;$('#hud').inert=false;delete body.dataset.opening;
 document.activeElement?.blur();S.view=S.target=grove;progress=0;
 document.querySelector('.veil').style.opacity='1';
 if(dropLight)openingEcho=-1;
 if(windowInstead){S.mode='window';lastView=-1;openingEcho=-1}
 else {land();updateMouseUI();if(!clean&&!dropLight)body.dataset.welcome='1'}
 render(now);last=performance.now()
}
function runSequence(dt){
 now+=dt;openingTime+=dt;
 const t=openingTime;
 if(t+1e-6>=openingLength){handover();return}
 const paper=t<arrival,travel=ease(t/1.65);
 S.view=grove+.76*(1-travel);S.target=grove;
 S.mode=paper?'window':'enter';progress=paper?0:(t-arrival)/(openingLength-arrival);
 setIntroPhase(t<1.63?'paper':t<2.34?'cross':'moon');
 runway.style.transform='scaleX('+Math.min(1,t/openingLength)+')';
 $('#introLine').style.opacity=String(ease(t/.46)*(1-ease((t-1.32)/.74)));
 render(now)
}
function goNow(e){
 if(!openingActive)return;
 handover(false,true);
 if(followMouse&&e?.pointerType!=='touch'&&e?.pointerType!=='pen'&&!isTouchDevice())grabMouse()
}
$('#chooseViews').onclick=()=>handover(true,true);
$('#skipIntro').onclick=goNow;
$('#replay').onclick=openSequence;
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 const k=e.code;
 if(k==='KeyI'){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)setLanguage(!english,true);return
 }
 if(!openingActive){
   if(S.mode==='walk'&&['KeyL','KeyE','KeyR','KeyX'].includes(k))meltEcho();
   return
 }
 if(k==='Tab'||k==='Space'&&e.target.closest('button')||k==='Enter'&&e.target.closest('button'))return;
 if(k==='KeyH'){/* Keep instructions visible through the opening. */}
 else if(k==='KeyM'){if(!e.repeat)listen.click()}
 else if(k==='Escape'||k==='KeyR'){handover(true,true)}
 else if(k==='Enter'||k==='Space'){goNow(e)}
 else if(/^Digit[1-8]$/.test(k)||['KeyQ','KeyX','ArrowRight','ArrowLeft'].includes(k)){handover(true,true);return}
 else if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyL','ArrowUp','ArrowDown'].includes(k)){handover(false,true);return}
 else return;
 e.stopImmediatePropagation();e.preventDefault()
},true);
canvas.addEventListener('pointerdown',e=>{
 if(!openingActive||e.button!==0)return;
 if(openingTime<arrival){
   handover(true,true);return
 }
 // Never request pointer lock from the autoplay or from a touch.
 goNow(e);e.stopImmediatePropagation()
},true);
$('#engage').addEventListener('pointerdown',meltEcho,true);
canvas.addEventListener('wheel',()=>{if(openingActive)handover(true,true)},{capture:true,passive:true});
reduced.addEventListener?.('change',()=>{if(reduced.matches&&openingActive)handover(true,true)});
document.addEventListener('visibilitychange',()=>{last=performance.now()});
setLanguage(english);
window.g2.opening={get active(){return openingActive},get time(){return openingTime},get language(){return document.documentElement.lang},replay:openSequence};

// Precompile common leaf, river and interactive ink passes while the cover is still visible.
if(wantsOpening){
  // Warm only the visible world before revealing it. Other scenes are loaded on demand.
  chooseWorld(grove);S.view=S.target=grove;land();openingEcho=0;render(0);await progressInk(87);
  S.mode='enter';progress=.24;render(0);S.mode='window';progress=0;openSequence();
}else{
  chooseWorld(7);S.view=S.target=7;land();render(0);S.mode='enter';progress=.24;render(0);
  chooseWorld(0);S.view=S.target=0;land();render(0);progress=0;S.mode='window';render(0)
}
performance.mark('garden-100');$('#loading').style.display='none';last=performance.now();
if(!fixed)requestAnimationFrame(tick);else if(+args.get('t'))film(+args.get('t'));

})().catch(e=>{document.body.dataset.error='yes';document.getElementById('loading').textContent='Please open in a WebGL 2 browser · 请使用支持 WebGL 2 的浏览器 · '+e.message;console.error(e)})
