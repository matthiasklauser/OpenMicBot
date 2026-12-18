(function(root){
"use strict";
// Visual shells only. Dimensions in mm, end-address profiles measured from the nose.
// The capsule transform, collision boxes and connector datum remain independent.
function microphoneShell(add,m,name){
 const L=m.length;
 if(m.address==="side"){
  // Photo-derived sections [height, half width, half depth, exponent].
  // The head and barrel are visual only. Keep the XLR plane at -L/2.
  const height=86,cy=(L-height)/2,face=m.height/2;
  const plate=(id,x,y,z,w,h,d,r,material,bevel)=>
   add(id,"box",[x,y,z],[w,h,d],material,{round:r,bevel});
  const shoulder=[[0,27.5,16.2,2.65],[27,27.5,16.2,2.65],[30,27.25,16,2.65],
   [33,26.5,15.6,2.6],[36,25,14.7,2.55],[38,23.5,13.4,2.5],
   [40,21.2,11.3,2.45],[41.4,18.7,8.8,2.4],[42.2,16,6.1,2.3],
   [42.6,13,3,2.2],[42.7,0,0,2]];
  add("microphone-visual","box",[0,cy,0],[m.width,height,m.height-1.6],"basket",
   {rings:[...shoulder.slice(1).reverse().map(([y,...r])=>[-y,...r]),...shoulder]});
  // One uninterrupted centre casting, from the cylindrical grip over the crown.
  add("mic-front-frame","box",[0,cy,0],[21.4,height+12,33.6],"graphite",{rings:[
   [-55,0,0,2],[-55,10.7,10.7,2],[-52,10.8,11,2.3],[-49,10.9,12.4,2.8],
   [-46,11,14.8,3.8],[-44,11,16,5],[-41,10.7,16.7,8],[-37,10.6,16.48,12],
   [36,10.6,16.48,12],[39,10.5,16.5,9],[41,10.3,15.4,7],[42.4,10,12.6,5],
   [43,9.3,9,4],[43,0,0,2]]});
  plate("mic-inset",0,cy+5,-face+.46,17.1,57.4,.36,4.1,"recess",.14);
  plate("mic-front-screen",0,cy+5,-face+.2,15.8,56,.24,3.6,"steelMesh",.06);
  plate("mic-model",0,cy+26,-face+.015,13.7,4.5,.03,.2,"ePrint",.01);
  plate("mic-front",0,cy-26,-face+.05,12.2,3.3,.1,.25,"frontPrint",.03);
  plate("mic-brand",0,cy-33,-face+.05,6.2,4.5,.1,.2,"badgePrint",.03);
  for(const sign of [-1,1]){
   const yy=cy+sign*21.5;
   plate("mic-rim"+sign,0,yy,face-.48,16.8,28.5,.34,4,"recess",.12);
   plate("mic-screen"+sign,0,yy,face-.23,15.5,27.2,.22,3.6,"steelMesh",.05);
   for(let i=-3;i<=3;i++)
    plate("mic-slot"+i+"-"+sign,i*1.52,yy,face-.02,.5,17,.04,.24,"recess",.012);
  }
  plate("mic-switch",-2,cy,face-.36,6,12,.46,1,"recess",.09);
  plate("mic-selector",-2,cy,face-.09,4,3.4,.18,.35,"gunmetal",.04);
  plate("mic-index",4,cy,face-.28,4.4,11,.56,.3,"filterPrint",.03);
  add("mic-handle","lathe",[0,-L/2,0],null,"graphite",{axis:1,profile:[
   [0,0],[10,0],[10.6,.4],[10.75,1],[10.75,36],[10.68,38],[0,38]]});
  add("mic-base-seam","lathe",[0,-L/2+1.5,0],null,"recess",{axis:1,profile:[[10.76,0],[10.76,.35]]});
  return;
 }
 const front=-m.capsule_front_offset,md=name==="MD421";
 function shell(id,profile,material,section){
  const mid=id==="microphone-visual"?L/2:0;
  add(id,"lathe",[0,0,front+mid],null,material,{axis:2,section,
   profile:profile.map(([radius,z])=>[radius,z-mid])});
 }
 function band(id,start,end,radius,material,section){
  shell(id,[[0,start],[radius,start],[radius,end],[0,end]],material,section);
 }
 if(md){
  // MD 421-II: softened rectangular basket, molded taper and bass selector.
  const section=[m.width/m.height,3.8];
  shell("mic-grille",[[0,0],[12,.6],[18,2],[21,4.6],[22,8],[22.8,15],[23,73],[22.8,76],[0,76]],"darkMesh",section);
  band("mic-trim",75,78,23,"gunmetal",section);
  shell("microphone-visual",[[0,78],[22.9,78],[22.8,83],[21.5,101],[19.8,119],[17.4,146],[15.2,170],[14,185],[13,193],[0,194]],"graphite",section);
  for(const sign of [-1,1]){
   add("mic-spine-"+sign,"box",[sign*24.2,0,front+45],[.8,1.6,60],"gunmetal");
  }
  add("mic-rail","box",[0,-19.2,front+118],[13,5,68],"rubber");
  add("mic-catch","box",[0,-22.4,front+135],[9,3,14],"gunmetal");
  add("mic-nameplate","box",[0,22.9,front+50],[17,1.4,44],"graphite");
  add("mic-mark","box",[0,23.7,front+50],[13,.35,39],"mdPrint",{labelAxis:1});
  band("mic-seam",78,79.8,23,"rubber",section);
  band("mic-base-seam",191,193,13.4,"rubber");
  for(let i=0;i<5;i++){
   const a=(i-2)*.49;
   add("mic-scale-"+i,"box",[13.1*Math.sin(a),13.1*Math.cos(a),front+195],[.65,.3,2.8],"silver",{roll:-a});
  }
  band("mic-base",193,198,13,"gunmetal");
  band("mic-selector",198,212,13.3,"selector");
  band("mic-tail",212,L,12.7,"graphite");
 }else{
  // SM57: shallow end screen, vented cap, identification collar and tapered body.
  shell("mic-grille",[[0,0],[11,0],[13,.6],[14,2],[14,8],[0,8]],"darkMesh");
  shell("mic-cap",[[12.6,.4],[14.5,.4],[15.4,1.5],[15.4,7],[14,8],[12.6,8]],"graphite");
  band("mic-neck",7,20,14.4,"recess");
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12;
   add("mic-vent-"+i,"box",[14.85*Math.sin(a),14.85*Math.cos(a),front+13],[1.55,1.55,12],"graphite",{roll:-a});
  }
  band("mic-trim",18,20,15.7,"graphite");
  band("mic-id",20,29,16,"smPrint");
  band("mic-lip",29,31,15.6,"rubber");
  band("mic-mesh",31,41,13.85,"mesh");
  shell("microphone-visual",[[0,41],[15.1,41],[15.6,42],[15.6,47],[11.8,146],[11.8,155.8],[11.1,L],[0,L]],"gunmetal");
  band("mic-seam",41,42,15.4,"rubber");
  band("mic-collar",30.6,31.5,15,"graphite");
  band("mic-base-ring",155,156,11.8,"rubber");
  add("mic-fastener","lathe",[12.05,0,front+145],null,"steel",{axis:0,profile:[[0,0],[1.25,0],[1.25,.25],[0,.25]]});
  add("mic-fastener-slot","box",[12.33,0,front+145],[.1,.42,2.1],"recess");
  add("mic-screw","lathe",[11.9,0,front+145],null,"rubber",{axis:0,profile:[[0,-.2],[1.9,-.2],[1.9,.2],[0,.2]]});
 }
}
// Illustrative clip interfaces only. Work in microphone-local millimetres and
// let the same capsule transform as the shell carry every part through yaw.
function microphoneMount(add,m,name){
 const side=m.address==="side",slide=name==="MD421";
 const mount=side?"MZQ 100":slide?"MZA 421":"A25D";
 const part=(suffix,type,offset,size,material,options={})=>
  add("mic-holder"+suffix,type,offset,size,material,{mount,...options});
 function pad(id,x,y,z,w,h,d,r,material="nylon",options={}){
  part(id,"box",[x,y,z],[w,h,d],material,{round:r,bevel:Math.min(.7,r*.55,d*.25),...options});
 }
 function turned(id,x,y,z,axis,profile,material="nylon"){
  part(id,"lathe",[x,y,z],null,material,{axis,profile});
 }
 const railZ=106;
 const y=side?-48:slide?-49:-36,z=side?38:slide?railZ+61:86;
 if(slide){
  // The MZA 421 has a narrow rail and a swept, recessed arm. Its swivel
  // is at the far end of that arm, not directly under the release key.
  const railY=-22;
  const contour=(id,x,width,points,material="nylon",bevel=.35)=>
   part(id,"box",[x,railY,railZ],[width,12,52],material,{contour:points,bevel});
  contour("",0,10,[[25,3],[25,-1],[20,-3],[-18,-3],[-23,-2],[-23,3],[-21,4],[22,4]]);
  for(const s of [-1,1]){
   pad("-guide"+s,4.8*s,-18.7,railZ,2,3.8,45,.55);
   pad("-lip"+s,5.7*s,-17,railZ,2.4,1.4,44,.4,"graphite");
  }
  // Coordinates in the side plane (rearward, up), relative to the rail.
  const arm=[[24,0],[32,-3],[42,-7],[52,-12],[61,-17],[67,-21],
   [69,-26],[66,-33],[59,-35],[53,-31],[42,-25],[31,-20],
   [20,-16],[8,-12],[-4,-9],[-11,-6],[-13,-1],[0,1]];
  contour("-arm",0,6.6,arm,"graphite",.55);
  const rim=[[23,-.5],[33,-4],[43,-8],[53,-13],[64,-19.7],[64,-22.3],
   [52,-15.3],[42,-10.4],[32,-6.2],[23,-3],[9,-2.8],[8,-.5]];
  for(const s of [-1,1]){
   contour("-rib"+s,3.55*s,1.05,rim,"nylon",.18);
   contour("-edge"+s,3.55*s,1.05,[[55,-30],[43,-23],[31,-17.8],[20,-13.7],
    [7,-9.6],[6,-11.2],[20,-15.5],[31,-19.5],[43,-24.8],[54,-31]],"nylon",.18);
   turned("-pin"+s,5.9*s,railY+1,railZ-20,0,[[0,-.3],[1.55,-.3],[1.55,.3],[0,.3]],"gunmetal");
  }
  // Raised release paddle and parallel transverse serrations.
  pad("-release",0,-29,railZ-7,13,9,13,1.2,"graphite");
  pad("-recess",0,-29,railZ-13.55,10,6,.35,.5,"recess");
  for(let i=0;i<8;i++)pad("-tab"+i,0,-33.5,railZ-1.5-i*1.55,12.6,1,1,.35);
  turned("-hinge",0,y,z,0,[[0,-4],[8.6,-4],[9,-3.6],[9,3.6],[8.6,4],[0,4]]);
  // The two fork ears and the tapered stem swivel together. Negative pitch
  // brings the socket toward the XLR end when the microphone is horizontal.
  const pitch=-40*Math.PI/180;
  const pivot=(id,x,type,size,extra,material="nylon")=>
   part(id,type,[x,y,z],size,material,{pitch,...extra});
  for(const s of [-1,1]){
   const arc=Array.from({length:17},(_,i)=>[9*Math.cos(i*Math.PI/16),9*Math.sin(i*Math.PI/16)]);
   pivot("-ear"+s,s*7.1,"box",[5.5,26,20],{contour:[...arc,[-9.8,-16],[9.8,-16]],bevel:.38});
   turned("-washer"+s,s*9.9,y,z,0,[[0,-.3],[5,-.3],[5,.3],[0,.3]],"recess");
   turned("-bolt"+s,s*10.25,y,z,0,[[0,-.3],[3.1,-.3],[3.1,.2],[2.5,.5],[0,.5]],s>0?"steel":"graphite");
  }
  pad("-slot",-10.78,y,z,.16,1,5,.06,"recess",{pitch:.35});
  const stem=(id,profile,material="nylon",section)=>pivot(id,0,"lathe",null,{axis:1,profile,section},material);
  stem("-socket",[[0,-36],[10.6,-36],[11.3,-35],[11.3,-33],[10,-15.4],[9.5,-15],[0,-15]],"nylon",[1,3.7]);
  stem("-bore",[[0,-36.15],[9,-36.15],[9,-35.9],[0,-35.9]],"recess");
  stem("-insert",[[5.2,-36.4],[8.1,-36.4],[8.1,-35.95],[5.2,-35.95],[5.2,-36.4]],"gunmetal");
  return;
 }
 if(side){
  // MZQ 100 spring cradle, tapered centre web and split swivel fork.
  part("","clip",[0,y,0],[11.15,35,3.8],"nylon",{pitch:-Math.PI/2,taper:.01,gap:.68});
  part("-web","box",[0,y,0],[10,34,48],"nylon",{bevel:.65,
   contour:[[10,-16],[17,-16],[34,-10],[40,-9],[40,9],[34,10],[17,16],[10,16]]});
  turned("-hinge",0,y,z,0,[[0,-5.7],[10,-5.7],[11,-5],[11,5],[10,5.7],[0,5.7]]);
  for(const sign of [-1,1]){
   pad("-lip"+sign,sign*11.1,y,-11.6,4.2,28,8.5,2,"nylon",{yawOffset:-sign*.52,bevel:1.55});
   pad("-liner"+sign,sign*10.8,y,0,1.1,31,5,.5,"rubber");
   const arc=Array.from({length:25},(_,i)=>[11*Math.cos(i*Math.PI/24),11*Math.sin(i*Math.PI/24)]);
   part("-ear"+sign,"box",[sign*8.6,y,z],[5.6,31,23],"nylon",
    {contour:[...arc,[-11,-6],[-10,-19],[10,-19],[11,-6]],bevel:.65});
   turned("-washer"+sign,sign*11.45,y,z,0,[[0,-.25],[7,-.25],[7,.25],[0,.25]],"recess");
   turned("-bolt"+sign,sign*11.85,y,z,0,[[0,-.3],[5.8,-.3],[5.8,.3],[0,.3]],sign>0?"steel":"graphite");
  }
  pad("-slot",12.19,y,z,.16,1.2,9,.07,"recess",{pitch:.32});
  part("-socket","lathe",[0,y,z],null,"nylon",{axis:1,section:[1,3.1],profile:[
   [0,-41],[10.5,-41],[11.3,-40.5],[11.6,-39],[11.6,-21],[11.1,-18],[10,-17],[0,-17]]});
  turned("-bore",0,y,z,1,[[0,-41.1],[9,-41.1],[9,-40.9],[0,-40.9]],"recess");
  turned("-insert",0,y,z,1,[[5,-41.35],[8,-41.35],[8,-41],[5,-41],[5,-41.35]],"steel");
  return;
 }
 part("","clip",[0,0,z],[13.35,42,4.2],"nylon",{taper:.038});
 pad("-root",0,-16,z,19,9,36,3);
 pad("-web",0,-26,z,14,22,22,4);
 // Fork, through bolt, slotted head and recessed threaded stand socket.
 const R=12;
 turned("-hinge",0,y,z,0,[[0,-11],[R-1,-11],[R,-10],[R,10],[R-1,11],[0,11]]);
 for(const s of [-1,1]){
  turned("-washer"+s,s*11,y,z,0,[[0,-.55],[8,-.55],[8,.55],[0,.55]],"rubber");
  turned("-bolt"+s,s*11.7,y,z,0,[[0,-.6],[5.3,-.6],[5.3,.6],[0,.6]],"steel");
  pad("-slot"+s,s*12.32,y,z,.24,1.2,8,.1,"rubber",{pitch:.65});
  pad("-fork"+s,s*8.6,y-8,z,4.6,18,17,2);
 }
 const bottom=-41;
 turned("-socket",0,y,z,1,[[8,bottom],[11,bottom],[12,bottom+1],[12,-19],[11,-16],
  [10,-13],[10,-9],[0,-9],[0,-20],[8,-20],[8,bottom]]);
 turned("-insert",0,y,z,1,[[5,bottom],[8,bottom],[8,-26],[5,-26],[5,bottom]],"brass");
 for(let i=0;i<3;i++)turned("-grip"+i,0,y+bottom+3+i*2.6,z,1,
  [[11.9,-.55],[12.35,-.3],[12.35,.3],[11.9,.55]],"graphite");
}
// Generic, mated 3-pole female XLR. The insertion barrel is inside the mic.
// These visual lengths do not replace the conservative engineering envelopes.
function connectorShell(add,m,p,angled){
 const side=m.address==="side",base=side?-m.length/2:m.length-m.capsule_front_offset;
 const at=d=>side?[0,base-d,0]:[0,0,base+d];
 const axis=side?1:2,dir=side?-1:1;
 const r=Math.min(p.plug_width,side?p.side_address_plug_z_size:p.plug_height)/2;
 const joint=side?20:15;
 const elbow=at(joint);
 const point=d=>angled?[d,elbow[1],elbow[2]]:at(d);
 function revolve(id,profile,material,exit=false,outlet=false){
  const mid=(profile[0][1]+profile[profile.length-1][1])/2;
  const sign=exit&&angled?1:dir;
  const section=profile.map(([radius,d])=>[radius,sign*(d-mid)]);
  if(sign<0)section.reverse();
  add(id,"lathe",exit?point(mid):at(mid),null,material,
   {axis:exit&&angled?0:axis,profile:section,outlet:outlet?profile[profile.length-1][1]-mid:undefined});
 }
 function band(id,d,w,radius,material,exit=false){
  revolve(id,[[0,d],[radius-.3,d],[radius,d+.25],[radius,d+w-.25],[radius-.3,d+w],[0,d+w]],material,exit);
 }
 const length=angled?joint+11:31;
 revolve("xlr-visual",[[0,0],[9.2,0],[9.2,1.3],[r-.5,1.3],[r,2.1],[r,5],
  [r-.35,5.5],[r-.35,length-2],[r-1,length],[0,length]],"nickel");
 band("xlr-seam",.2,1.2,9.6,"rubber");
 // Recessed spring catch with a raised thumb pad and three transverse ribs.
 function latch(id,d,width,len,height,lift,material){
  const c=at(d);c[side?2:1]=r+lift;
  add("xlr-"+id,"box",c,side?[width,len,height]:[width,height,len],material,
   {round:Math.min(height*.44,.9),bevel:Math.min(.25,height*.18)});
 }
 latch("recess",10,8.6,15,1,-.38,"recess");
 latch("latch",9.6,6.8,14,1.2,.38,"steel");
 latch("thumb",13,7.3,7,1.5,1.4,"nickel");
 for(let i=0;i<3;i++)latch("rib"+i,11+i*1.7,6.3,.82,.6,2.3,"gunmetal");
 if(angled){
  // The cast elbow wraps around the corner before the gland begins.
  band("xlr-cap",length-1.6,1.9,10.4,"gunmetal");
  band("xlr-cover",length-.2,1.3,9.7,"nickel");
  revolve("xlr_elbow-visual",[[0,0],[10,0],[10,6],[9.6,9],[9.6,19],[10,20],[10,25],[0,25]],"nickel",true);
  for(const s of [-1,1]){
   const c=at(length+1.1);c[0]+=s*6;
   add("xlr-screw"+s,"lathe",c,null,"gunmetal",{axis,profile:[[0,-.3],[1.6,-.3],[1.6,.3],[0,.3]]});
   c[side?1:2]+=.34*dir;
   add("xlr-slot"+s,"box",c,side?[2.3,.16,.48]:[2.3,.48,.16],"recess");
  }
 }else{
  band("xlr-rim",27,3,11.1,"steel");
  band("xlr-joint",26,.85,10.8,"gunmetal");
 }
 const start=angled?24:30;
 band("xlr-collar",start,2.3,10.4,"graphite",true);
 band("xlr-index",start+2.3,2,10.25,"gunmetal",true);
 revolve("xlr-boot",[[0,0],[9.9,0],[10.2,.5],[10.2,4],[9.3,9],[7.6,14],
   [6,17],[5.8,18],[5.8,23],[5.3,25],[4.5,26],[0,26]].map(([x,d])=>[x,d+start+4.3]),"nylon",true,true);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,offset=point(start+10);
  const c=Math.cos(a),s=Math.sin(a);
  // Longitudinal flutes on the tapered tightening sleeve.
  const forward=angled?[1,0,0]:side?[0,-1,0]:[0,0,1];
  const radial=angled?[0,c,s]:side?[s,0,c]:[s,c,0];
  const ends=[[-4.8,10.15],[4.8,8.8]].map(([d,r])=>offset.map((v,j)=>v+forward[j]*d+radial[j]*r));
  add("xlr-flute"+i,"lathe",ends[0].map((v,j)=>(v+ends[1][j])/2),null,"graphite",
   {direction:ends[1].map((v,j)=>v-ends[0][j]),axis:1,profile:[[0,-4.9],[.55,-4.5],[.55,4.5],[0,4.9]]});
 }
 for(let i=0;i<3;i++)band("xlr-flex"+i,start+22.5+i*1.9,1,6.05,"rubber",true);
}
function build(config,boxes,view={}){
 const e=config.enclosure, w=e.width,h=e.height,d=e.depth;
 const objects=[];
 function box(id,center,size,material,group){objects.push({id,type:"box",center,size,material,group});}
 const t=Math.min(18,w/10,h/10,d/10);
 box("cabinet-left",[-w/2+t/2,0,d/2],[t,h,d],"tolex","cabinet");
 box("cabinet-right",[w/2-t/2,0,d/2],[t,h,d],"tolex","cabinet");
 box("cabinet-top",[0,h/2-t/2,d/2],[w-2*t,t,d],"tolex","cabinet");
 box("cabinet-bottom",[0,-h/2+t/2,d/2],[w-2*t,t,d],"tolex","cabinet");
 box("cabinet-back",[0,0,d-t/2],[w-2*t,h-2*t,t],"tolex","cabinet");
 objects.push({id:"cabinet-baffle",type:"baffle",center:[0,0,0],size:[w-2*t,h-2*t,t],holes:config.speakers.map(s=>({x:s.x,y:s.y,r:s.diameter*.46})),material:"tolex",group:"cabinet"});
 config.speakers.forEach((s,i)=>{
 const r=s.diameter/2;
 objects.push({id:"speaker-"+i,type:"lathe",center:[s.x,s.y,0],profile:[[0,r*.08],[r*.23,r*.10],[r*.28,r*.17],[r*.73,r*.025],[r*.84,-r*.025],[r*.92,-r*.04],[r,0]],material:"cone",group:"speaker"});
 objects.push({id:"speaker-rim-"+i,type:"lathe",center:[s.x,s.y,-1],profile:[[r*.92,0],[r*.92,-3],[r,-3],[r,0],[r*.92,0]],material:"metal",group:"speaker"});
 for(let j=0;j<8;j++){const a=j*Math.PI/4;objects.push({id:"speaker-screw-"+i+"-"+j,type:"lathe",center:[s.x+r*.96*Math.cos(a),s.y+r*.96*Math.sin(a),-4],profile:[[0,-1],[r*.018,-1],[r*.022,0],[0,0]],material:"metal",group:"speaker"});}
 });
 for(const [id,b] of Object.entries(boxes||{})){
 const center=b.min.map((v,i)=>(v+b.max[i])/2),size=b.min.map((v,i)=>b.max[i]-v);
 box(id,center,size,"metal","reference");
 if(id==="microphone"||id==="xlr"){
  const axis=size.indexOf(Math.max(...size)),length=size[axis],radius=Math.min(...size.filter((_,i)=>i!==axis))/2;
  if(radius>0&&length>0){
   const profile=[[0,-length/2],[radius*.8,-length/2],[radius,-length*.38],[radius*.85,length*.3],[radius*.7,length/2],[0,length/2]];
   objects.push({id:id+"-visual",type:"lathe",center,profile,axis,material:id==="microphone"?"fabric":"metal",group:"decorative"});
  }
 }
}
 if(view.micProfile&&view.capsule&&Number.isFinite(view.angle)){
 const m=view.micProfile,a=view.angle*Math.PI/180;
 const center=(x,y,z)=>[view.capsule[0]+x*Math.cos(a)+z*Math.sin(a),view.capsule[1]+y,view.capsule[2]-x*Math.sin(a)+z*Math.cos(a)];
 for(const id of ["microphone","xlr"]){const i=objects.findIndex(o=>o.id===id+"-visual");if(i>=0)objects.splice(i,1);}
 const add=(id,type,offset,size,material,extra={})=>objects.push({id,type,center:center(...offset),size,material,group:"decorative",yaw:a,...extra});
 microphoneShell(add,m,view.micName);
 microphoneMount(add,m,view.micName);
 if(view.connectorProfile)connectorShell(add,m,view.connectorProfile,view.connector==="right-angle");
 }
 if(view.cable&&view.cable.points)for(let i=1;i<view.cable.points.length;i++){const a=view.cable.points[i-1],b=view.cable.points[i];if(Math.hypot(...b.map((v,j)=>v-a[j]))>0)objects.push({id:"cable-"+i,type:"segment",start:a,end:b,radius:view.cable.diameter/2,center:a.map((v,j)=>(v+b[j])/2),material:"tolex",group:"decorative"});}
 for(const p of view.plates||[])objects.push({id:p.id,type:"plate",center:p.display_center,size:[p.width,p.height,p.thickness],holes:p.holes.map(h=>({x:h[0],y:h[1],r:p.hole_diameter/2})),yaw:p.yaw*Math.PI/180,material:"metal",group:"mechanical"});
 for(const p of view.plates||[]){const f=p.fastener;if(!f)continue;const a=p.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  for(const [i,[x,y]] of p.holes.entries()){const center=z=>[p.display_center[0]+x*c+z*s,p.display_center[1]+y,p.display_center[2]-x*s+z*c],id=p.id+"-H"+(i+1),add=(suffix,z,r,h)=>objects.push({id:id+suffix,type:"lathe",center:center(z),profile:[[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],yaw:a,material:"metal",group:"mechanical",assemblyGroup:p.id});
   add("-bolt",p.thickness/2-f.length/2,f.diameter/2,f.length);add("-head",p.thickness/2+f.diameter*.3,f.diameter*.85,f.diameter*.6);
   if(f.washer)add("-washer",p.thickness/2+f.diameter*.08,f.diameter,f.diameter*.16);
   if(f.nut)add("-nut",-p.thickness/2-f.diameter*.35,f.diameter*.85,f.diameter*.7);
  }
 }
 for(const b of view.stopProxies||[]){if(!["stop_lower","stop_upper"].includes(b.id))continue;box("review-y-"+b.id,b.min.map((n,i)=>n+(b.max[i]-n)/2),b.min.map((n,i)=>b.max[i]-n),({metal:"metal",polymer:"tolex",wood:"wood"})[view.stopMaterial]||"metal","mechanical");}
 for(const h of view.stopMountGuides||[]){for(const y of [h.minY,h.maxY]){for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16,rad=h.radius,start=[h.x+rad*Math.cos(a),y,h.z+rad*Math.sin(a)],end=[h.x+rad*Math.cos(b),y,h.z+rad*Math.sin(b)];objects.push({id:h.id+"-"+y+"-"+i,type:"segment",start,end,radius:Math.min(.2,rad/8),center:start.map((v,j)=>(v+end[j])/2),material:"metal",group:"mechanical"});}}}
 for(const r of view.driveComponents||[])objects.push({id:r.id,type:"box",center:r.center,size:r.size,yaw:r.yaw*Math.PI/180,material:r.kind==="belt"?"fabric":"metal",group:"mechanical"});
 const gap=view.rigExplosion||0;
 if(Number.isFinite(gap)&&gap>0){
  const groups=new Map();
  for(const o of objects){if(o.group==="cabinet"||o.group==="speaker"||o.type==="segment")continue;
   const key=o.assemblyGroup|| (o.id.startsWith("mic-")||o.id.startsWith("microphone")?"microphone":o.id.startsWith("xlr")?"xlr":o.id);
   if(!groups.has(key))groups.set(key,groups.size+1);
   o.center=[o.center[0],o.center[1],o.center[2]+gap*groups.get(key)];
  }
 }
 // The cabinet extends behind the grille. Positive Z faces the microphone.
 for(const part of objects){
  if(part.group==="cabinet" || part.group==="speaker"){
   part.center[2]=-part.center[2] || 0;
  }
 }
 return {units:"mm",objects,physically_verified:false,safe_motion_approved:false};
}
function visibleObjects(model,cutaway=false){return model.objects.filter(o=>!cutaway||!['cabinet','speaker'].includes(o.group));}
function conflicts(boxes,warnings=[]){
 const ids=new Set();
 for(const warning of warnings){const parts=warning.split(":");if(parts[0]==="enclosure"&&Object.prototype.hasOwnProperty.call(boxes,parts[1]))ids.add(parts[1]);}
 return [...ids].map(id=>({id,center:boxes[id].min.map((v,i)=>(v+boxes[id].max[i])/2),size:boxes[id].min.map((v,i)=>boxes[id].max[i]-v)}));
}
function focusTargets(model,cutaway=false){
 return visibleObjects(model,cutaway).filter(o=>(!o.id.startsWith("mic-")||o.id==="mic-holder")&&o.id!=="xlr_elbow-visual"&&(!o.id.startsWith("xlr-")||o.id==="xlr-visual")&&!o.id.startsWith("speaker-screw-")&&!o.id.startsWith("speaker-rim-")&&!model.objects.some(v=>v.id===o.id+"-visual")).map(o=>({id:o.id,center:o.center.slice()}));
}
function conflictDescription(hit){
 const depth=hit.overlap_mm;
 if(!Array.isArray(depth)||depth.length!==3||!depth.every(n=>Number.isFinite(n)&&n>=0))
  return "Possible overlap: "+hit.id+". No axis overlap measurements available.";
 const axes=depth.map((n,i)=>"XYZ"[i]+" "+(n>0&&n<0.01?"<0.01":n.toFixed(2))+" mm");
 const kind=depth.includes(0)?"Bounding boxes touch":"Bounding boxes overlap";
 return kind+": "+hit.id+". "+axes.join(", ")+". Axis-aligned bounds at the current pose. Physical contact is unverified.";
}
function cableConflicts(boxes,cable,proxy){
 if(!cable||!proxy)return [];
 const r=cable.diameter/2;
 const segments=cable.points.slice(1).map((b,i)=>({min:b.map((v,j)=>Math.min(v,cable.points[i][j])-r),max:b.map((v,j)=>Math.max(v,cable.points[i][j])+r)}));
 return proxy.componentOverlaps(segments,boxes).warnings.map(w=>{const b=segments[w.segment-1];return {id:"cable-"+w.segment+":"+w.component,target:"cable-"+w.segment,
 overlap_mm:b.min.map((v,i)=>Math.min(b.max[i],boxes[w.component].max[i])-Math.max(v,boxes[w.component].min[i])),center:b.min.map((v,i)=>(v+b.max[i])/2),size:b.min.map((v,i)=>b.max[i]-v)};});
}
function componentPairs(boxes){
 const pairs=[];
 // Only non-mating components: adjacent mechanical joints intentionally excluded.
 for(const a of ["microphone","xlr","xlr_elbow"])for(const b of ["frame","bridge"]){
 const x=boxes[a],y=boxes[b];if(!x||!y)continue;
 const min=x.min.map((v,i)=>Math.max(v,y.min[i])),max=x.max.map((v,i)=>Math.min(v,y.max[i]));
 if(min.every((v,i)=>v<=max[i]))pairs.push({id:a+":"+b,overlap_mm:min.map((v,i)=>max[i]-v),center:min.map((v,i)=>(v+max[i])/2),size:min.map((v,i)=>Math.max(1,max[i]-v))});
 }
 return pairs;
}
function motionReview(scene,contract,start,end,geometry,steps=120,extraPairs=()=>[],extraBounds=()=>({})){
 if(!Number.isInteger(steps)||steps<1||steps>1000)throw new Error("Invalid sample count");
 const axes=["x","y","z","a"];
 if(!axes.every(k=>Number.isFinite(start[k])&&Number.isFinite(end[k])))throw new Error("Invalid pose");
 const samples=[],bounds={},warnings=new Map();
 for(let i=0;i<=steps;i++){
 const fraction=i/steps,pose=Object.fromEntries(axes.map(k=>[k,start[k]+(end[k]-start[k])*fraction]));
 const report=geometry.sceneCheck(scene,contract,pose);
 const pairs=[...componentPairs(report.aabbs_mm),...extraPairs(pose,report.aabbs_mm)],sampleWarnings=[...report.warnings,...pairs.map(p=>"component:"+p.id)];
 samples.push({fraction,pose,point:report.capsule_world_mm,warnings:sampleWarnings,pairs});
 for(const [id,b] of Object.entries({...report.aabbs_mm,...extraBounds(pose)})){
 if(!bounds[id])bounds[id]={min:b.min.slice(),max:b.max.slice()};
 else for(let j=0;j<3;j++){bounds[id].min[j]=Math.min(bounds[id].min[j],b.min[j]);bounds[id].max[j]=Math.max(bounds[id].max[j],b.max[j]);}
 }
 for(const warning of new Set(sampleWarnings)){if(!warnings.has(warning))warnings.set(warning,{warning,first_fraction:fraction,last_fraction:fraction,sample_count:0});const w=warnings.get(warning);w.last_fraction=fraction;w.sample_count++;}
 }
 return {samples,bounds,warnings:[...warnings.values()],physically_verified:false,safe_motion_approved:false};
}
const api={conflictDescription,build,visibleObjects,conflicts,focusTargets,cableConflicts,motionReview,componentPairs};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBDigitalTwinV09=api;
})(this);
