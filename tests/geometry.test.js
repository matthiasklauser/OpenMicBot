const assert=require('assert'), G=require('../software/geometry.js');const s={mic:'MD 421 II',plug:'Straight',x:0,y:0,z:30,angle:0,offset:0,speakerY:-175,width:460,height:720,depth:300,margin:10,plate:180,cable:35};assert(G.geometry(s).violations.includes('Cable allowance'));assert(G.geometry({...s,plug:'Right-angle'}).maxDepth<G.geometry(s).maxDepth);assert.deepStrictEqual(G.geometry(s).pivot,G.geometry(s).capsule);assert(G.geometry({...s,offset:20}).capsule[2]===50);assert(G.geometry({...s,mic:'e906',speakerY:175,y:-140}).violations.includes('Microphone'));assert(G.sweep(s,{...s,angle:60}).length>0);for(const plug of ['Straight','Right-angle']){
 const [body,xlr,...rest]=G.geometry({...s,plug,mic:'e906'}).boxes;
 assert.equal(body.h,134.1);
 assert.equal(body.w,55.1);
 assert.equal(body.y+body.h,xlr.y);
 assert.equal(rest[0].y,xlr.y+(plug==='Straight'?65:8));
}
