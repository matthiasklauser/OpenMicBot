/* Offline reference geometry. Coordinates: X right, Y down, Z away from grille. */
(function(root){
const profiles={SM57:{length:157,width:32,depth:32,front:15,side:false},'MD 421 II':{length:215,width:49,depth:46,front:20,side:false},e906:{length:134.1,width:55.1,depth:34,front:17,side:true}};
function geometry(s){const m=profiles[s.mic], side=m.side, rear=m.length-m.front, a=s.angle*Math.PI/180, c=Math.cos(a),q=Math.sin(a), offset=s.offset, y=s.speakerY-s.y;
const parts=[];function add(name,x,y,z,w,h,d,color,shift=true){parts.push({name,x,y,z:z+(shift?offset:0),w,h,d,color});}
if(side){const bottom=m.length/2;add('Microphone',-m.width/2,-bottom,-m.front,m.width,m.length,m.depth,'#58636e');add('XLR',-10,bottom,-10,20,s.plug==='Straight'?65:28,20,'#b3bec8');if(s.plug!=='Straight')add('XLR elbow',0,bottom+8,-10,30,20,20,'#b3bec8');add('Cable allowance',s.plug==='Straight'?-10:30,bottom+(s.plug==='Straight'?65:8),-10,s.plug==='Straight'?20:s.cable,s.plug==='Straight'?s.cable:20,20,'#d7a35f');}
else{add('Microphone',-m.width/2,-m.depth/2,-m.front,m.width,m.depth,m.length,'#58636e');add('XLR',-10,-10,rear,20,20,s.plug==='Straight'?65:28,'#b3bec8');if(s.plug!=='Straight')add('XLR elbow',0,-10,rear+8,30,20,20,'#b3bec8');add('Cable allowance',s.plug==='Straight'?-10:30,-10,rear+(s.plug==='Straight'?65:8),s.plug==='Straight'?20:s.cable,20,s.plug==='Straight'?s.cable:20,'#d7a35f');}
add('Pivot plate',-20,48,0,40,8,s.plate,'#8495a4',false);add('Holder proxy',-18,15,side?0:rear*.55,36,33,25,'#4e8d83');
function transform(x,v,z){return [s.x+x*c+z*q,y+v,s.z-x*q+z*c];}
const boxes=parts.map(p=>({...p,vertices:[0,1,2,3,4,5,6,7].map(i=>transform(p.x+(i&1?p.w:0),p.y+(i&2?p.h:0),p.z+(i&4?p.d:0)))}));
const violations=[];for(const b of boxes){for(const [x,y,z] of b.vertices){if(Math.abs(x)>s.width/2-s.margin||Math.abs(y)>s.height/2-s.margin||z<s.margin||z>s.depth-s.margin){violations.push(b.name);break;}}}
return {boxes,violations:[...new Set(violations)],pivot:transform(0,0,0),capsule:transform(0,0,offset),maxDepth:Math.max(...boxes.flatMap(b=>b.vertices.map(v=>v[2])))};}
function sweep(s,target){const hits=new Set();for(let i=0;i<=120;i++){const t=i/120;const g=geometry({...s,x:s.x+(target.x-s.x)*t,y:s.y+(target.y-s.y)*t,z:s.z+(target.z-s.z)*t,angle:s.angle+(target.angle-s.angle)*t});g.violations.forEach(v=>hits.add(v));}return [...hits];}
const api={profiles,geometry,sweep};if(typeof module!=='undefined')module.exports=api;else root.OMB=api;
})(this);
