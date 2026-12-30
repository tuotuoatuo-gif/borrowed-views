// A procedural wall with an opening, recessed contours and tiled roof.
function createGardenWall(){
const T=THREE, PI=Math.PI;
// Four-petal window for the public edition. All coordinates are local scene units.
const facade=[],mats=[],side=[],sm=[];
function triangle(out,attr,k,points){out.push(...points);attr.push(k,k,k)}
{
  // The scene creates the garden-facing half by turning this wall around.
  // Keep the center empty throughout the camera's passage.
  const plaster=0, inkTile=1, tile=2, stone=4, rail=6, jade=9;
  const face=(k,a,b,c,repeat=false)=>{
    triangle(facade,mats,k,[...a,...b,...c]);
    if(repeat)triangle(side,sm,k,[...a,...b,...c]);
  };
  function quad(k,a,b,c,d,repeat=false){
    face(k,a,b,c,repeat);face(k,a,c,d,repeat);
  }

  // Stroke a single petal shoulder. Reflect it to keep the four valleys soft.
  const shoulder=[];
  function bezier(start,c1,c2,end,n){
    for(let i=0;i<n;i++){
      const t=i/n, u=1-t;
      shoulder.push([0,1].map(j=>u**3*start[j]+3*u*u*t*c1[j]+3*u*t*t*c2[j]+t**3*end[j]));
    }
  }
  bezier([1,0],[1,.37],[.818,.67],[.553,.572],20);
  bezier([.553,.572],[.510,.556],[.480,.584],[.462,.650],4);
  bezier([.462,.650],[.402,.870],[.236,1],[0,1],16);
  const backward=[[0,1],...shoulder.slice(1).reverse()];
  const loop=[...shoulder,...backward.map(([x,y])=>[-x,y]),
    ...shoulder.map(([x,y])=>[-x,-y]),...backward.map(([x,y])=>[x,-y])];
  const point=(i,r,z)=>{
    const [x,y]=loop[(i+loop.length)%loop.length];
    return [30.6*x*r,21.6*y*r,z];
  };

  const edgeZ=4.04, outer=1.134;
  const border=[[-50,-38],[50,-38],[50,36.2],[-50,36.2]].map(([x,y])=>new T.Vector2(x,y));
  const opening=loop.map((_,i)=>new T.Vector2(...point(i,outer,edgeZ).slice(0,2)));
  const plate=[...border,...opening].map(p=>[p.x,p.y,edgeZ]);
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(border,[opening])){
    face(plaster,plate[a],plate[b],plate[c]);
  }

  // Sweep two independent mouldings, with clear air between them.
  function moulding(r,z,steps){
    for(const [radius,depth,k] of steps){
      for(let i=0;i<loop.length;i++){
        quad(k,point(i,r,z),point(i,radius,depth),point(i+1,radius,depth),point(i+1,r,z));
      }
      r=radius;z=depth;
    }
  }
  moulding(.839,0,[
    [.839,1.42,rail],[.847,1.79,jade],[.867,1.79,rail],
    [.876,1.54,jade],[.876,0,rail]
  ]);
  moulding(1,0,[
    [1,3.65,rail],[1.015,4.38,jade],[1.033,4.38,rail],
    [1.037,4.15,rail],[1.052,4.15,stone],[1.061,4.57,jade],
    [1.079,4.89,stone],[1.103,4.89,stone],[1.122,4.67,jade],
    [outer,4.38,rail],[outer,edgeZ,rail]
  ]);

  // Open diamonds connect the recessed inner rail to the stone reveal.
  function bar(a,b,width,z,k,repeat=false){
    const dx=b[0]-a[0],dy=b[1]-a[1],q=width/(2*Math.hypot(dx,dy));
    const corner=(p,s)=>[p[0]-s*q*dy,p[1]+s*q*dx,z];
    const cap=[corner(a,-1),corner(b,-1),corner(b,1),corner(a,1)];
    quad(k,...cap,repeat);
    for(let i=0;i<4;i++){
      const u=cap[i],v=cap[(i+1)%4];
      quad(k,u,[u[0],u[1],0],[v[0],v[1],0],v,repeat);
    }
  }
  for(let i=0;i<loop.length;i+=8){
    const p=point(i,.865,0),q=point(i,1.009,0);
    bar(p,q,.50,1.18,rail);
    for(const j of [i-4,i+4]){
      const tip=point(j,.935,0);
      bar(p,tip,.31,1.03,jade);
      bar(tip,q,.31,1.03,jade);
    }
  }

  // Repeated cap tiles and sill courses carry across the adjoining wall bays.
  const course=(y,h,z,k)=>bar([-50,y],[50,y],h,z,k,true);
  course(-32.6,10.9,4.19,stone);
  course(-27.5,1.25,4.74,jade);
  course(-26.7,.48,4.49,stone);
  course(27.3,.85,4.95,stone);
  course(28.26,1.16,5.46,inkTile);
  course(29.24,.93,6.25,tile);
  course(31.19,3.02,6.46,inkTile);
  course(34.02,2.70,5.52,tile);
  course(35.81,.94,5.83,inkTile);
  for(let j=0;j<25;j++){
    const x=-48+j*4;
    const tileEdge=(i,top)=>{
      const a=i*PI/10;
      return [x+1.78*Math.cos(a),(top?33.65:29.85)+1.54*Math.sin(a),top?5.58:7.28];
    };
    for(let i=0;i<10;i++){
      const a=tileEdge(i,false),b=tileEdge(i+1,false);
      quad(tile,a,tileEdge(i,true),tileEdge(i+1,true),b,true);
      face(jade,[x,29.85,7.28],a,b,true);
    }
    bar([x-1.76,29.82],[x+1.76,29.82],.23,7.33,inkTile,true);
  }
}
return {facade,mats,side,sm,triangle};
}
