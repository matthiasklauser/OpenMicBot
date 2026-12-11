/* Offline named scene manager for OpenMicBot issue #25.
 * Storage adapter injected, typically localStorage; zero network or motor I/O.
 * Every store write requires explicit overwrite/delete confirmation.
 */
(function(root){"use strict";
const clone=o=>JSON.parse(JSON.stringify(o));
const nameOf=v=>{
 if(typeof v!=="string")throw Error("Profile name must be a string");
 const n=v.trim();if(!n||n.length>80||/[<>\x00-\x1f]/.test(n))
   throw Error("Profile name must have 1–80 printable characters");
 return n;
};
class Manager{
 constructor(storage,profileModule,rigLibrary,key="openmicbot.scenes.v09"){
  if(!storage||typeof storage.getItem!=="function"||
     typeof storage.setItem!=="function")throw Error("Storage is unavailable");
  if(!profileModule||typeof profileModule.normalize!=="function")
   throw Error("Scene validator is required");
  this.store=storage;this.profiles=profileModule;this.rigLibrary=rigLibrary;this.key=key;
 }
 _read(){
  const raw=this.store.getItem(this.key);
  if(raw===null)return {schema:"openmicbot.saved_scenes.v0.9",entries:[]};
  const data=JSON.parse(raw);
  if(data.schema!=="openmicbot.saved_scenes.v0.9"||!Array.isArray(data.entries)||
     data.entries.length>50)throw Error("Saved scene index is malformed");
  return data;
 }
 _write(index){
  if(index.entries.length>50)throw Error("Local scene limit reached (50)");
  this.store.setItem(this.key,JSON.stringify(index));
 }
 list(){return this._read().entries.map(e=>({name:e.name,scene_schema:e.scene.schema}));}
 load(name){
  const n=nameOf(name),entry=this._read().entries.find(e=>e.name===n);
  if(!entry)throw Error("Saved profile not found");
  return this.profiles.normalize(clone(entry.scene),this.rigLibrary).scene;
 }
 save(name,scene,{overwrite=false}={}){
  const n=nameOf(name),normalized=this.profiles.normalize(scene,this.rigLibrary).scene;
  const index=this._read(),found=index.entries.findIndex(e=>e.name===n);
  if(found>=0&&!overwrite)throw Error("Name already exists; confirm overwrite");
  if(found>=0)index.entries[found].scene=normalized;
  else index.entries.push({name:n,scene:normalized});
  this._write(index);return n;
 }
 duplicate(name,newName){
  const value=this.load(name);
  return this.save(newName,value);
 }
 rename(oldName,newName){
  const original=nameOf(oldName),next=nameOf(newName),index=this._read();
  const entry=index.entries.find(e=>e.name===original);
  if(!entry)throw Error("Saved profile not found");
  if(index.entries.some(e=>e.name===next&&e!==entry))
   throw Error("Destination profile name already exists");
  entry.name=next;this._write(index);return next;
 }
 remove(name,{confirmed=false}={}){
  if(!confirmed)throw Error("Deletion requires explicit confirmation");
  const n=nameOf(name),index=this._read();
  const length=index.entries.length;
  index.entries=index.entries.filter(e=>e.name!==n);
  if(index.entries.length===length)throw Error("Saved profile not found");
  this._write(index);return n;
 }
}
const api={Manager,nameOf};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBSceneManagerV09=api;
})(this);
