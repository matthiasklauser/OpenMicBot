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
const api={pixels,pattern,materials};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.OMBStudioMaterialsV09=api;
})(this);
