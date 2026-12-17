(function(root){
"use strict";
const materials={tolex:[29,30,31],cone:[57,54,49],metal:[105,109,112],wood:[135,94,58],fabric:[48,45,43]};
function noise(x,y){let n=Math.imul(x+1,374761393)^Math.imul(y+1,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function pixels(kind,size=128){
 if(!Object.prototype.hasOwnProperty.call(materials,kind)||!Number.isInteger(size)||size<16||size>512)throw Error("Invalid material");
 const data=new Uint8ClampedArray(size*size*4),base=materials[kind];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const n=noise(x,y)-.5;let v=n*18;
  if(kind==="tolex")v+=8*Math.sin(x*2.1)*Math.cos(y*2.4);
  if(kind==="wood")v+=12*Math.sin(y*.35+3*Math.sin(x*.025))+5*Math.sin(y*1.7);
  if(kind==="metal")v+=5*Math.sin(y*2.5);
  if(kind==="fabric")v+=10*((x%4<2)===(y%4<2)?1:-1);
  if(kind==="cone")v+=5*Math.sin(Math.hypot(x-size/2,y-size/2)*1.5);
  const i=(y*size+x)*4;for(let c=0;c<3;c++)data[i+c]=base[c]+v;data[i+3]=255;
 }
 return data;
}
function pattern(ctx,kind,size=128){
 const canvas=document.createElement("canvas");canvas.width=canvas.height=size;
 const c=canvas.getContext("2d"),im=c.createImageData(size,size);im.data.set(pixels(kind,size));c.putImageData(im,0,0);
 return ctx.createPattern(canvas,"repeat");
}
// One shared, seamless 4096 x 2048 mm floor. Draw each board in its own
// coordinates so a board crossing the texture boundary keeps its grain.
let oakTile;
function oakFloor(){
 if(oakTile)return oakTile;
 const tile=document.createElement("canvas");
 tile.width=2048;tile.height=1024;
 const ctx=tile.getContext("2d");
 let seed=84613;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const offsets=[0,318,679,146,534,822,383,736,231,624,90,456];
 for(let row=0;row<12;row++){
  const y=Math.round(row*tile.height/12),h=Math.round((row+1)*tile.height/12)-y;
  const cut=860+Math.floor(random()*320);
  for(const [x,w] of [[offsets[row],cut],[offsets[row]+cut,tile.width-cut]]){
   const tone=113+Math.floor(34*random()),warm=4*random();
   const knots=Array.from({length:3},()=>[random()*w,random()*h,12+random()*30]);
   const start=seed;
   for(const left of [x,x-tile.width]){
    if(left+w<=0)continue;
    seed=start;
    ctx.save();ctx.translate(left,y);
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    ctx.fillStyle="rgb("+tone+","+Math.floor(tone*.77+warm)+","+Math.floor(tone*.56+warm)+")";
    ctx.fillRect(0,0,w,h);
    const phase=random()*6;
    for(let i=-8;i<h+8;i+=.6+random()*1.3){
     ctx.beginPath();
     for(let u=0;u<=w+10;u+=10){
      let v=i+2*Math.sin(u*.012+phase+i*.025)+random()*.65;
      for(const [kx,ky,r] of knots){
       const dy=i-ky;
       v+=Math.sign(dy)*7*Math.exp(-(((u-kx)/r)**2)-Math.abs(dy)/10);
      }
      ctx.lineTo(u,v);
     }
     ctx.strokeStyle=random()<.6?"rgba(45,23,9,.15)":"rgba(255,230,182,.12)";
     ctx.lineWidth=.4+random();ctx.stroke();
    }
    for(const [kx,ky,r] of knots){
     ctx.fillStyle="rgba(57,29,12,.29)";ctx.beginPath();
     ctx.ellipse(kx,ky,r*.28,2.1,0,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle="rgba(38,20,10,.72)";
    ctx.fillRect(0,0,w,1.3);ctx.fillRect(0,0,1.3,h);
    ctx.fillStyle="rgba(255,235,190,.32)";
    ctx.fillRect(0,1.3,w,.85);ctx.fillRect(1.3,0,.85,h);
    ctx.restore();
   }
  }
 }
 oakTile=tile;return tile;
}
const api={pixels,pattern,materials,oakFloor};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBStudioMaterialsV09=api;
})(this);
