/* OpenMicBot offline editor undo/redo history. Never touches localStorage,
 * GitHub, controller hardware, saved profiles or motor state.
 */
(function(root){"use strict";
const clone=value=>JSON.parse(JSON.stringify(value));
class History{
 constructor(limit=60){
  if(!Number.isInteger(limit)||limit<1||limit>500)throw Error("Invalid history limit");
  this.limit=limit;this.past=[];this.future=[];
 }
 record(snapshot){
  const copy=clone(snapshot),json=JSON.stringify(copy);
  if(this.past.length&&JSON.stringify(this.past[this.past.length-1])===json)return false;
  this.past.push(copy);
  if(this.past.length>this.limit)this.past.shift();
  this.future=[];
  return true;
 }
 undo(current){
  if(!this.past.length)return null;
  this.future.push(clone(current));
  return clone(this.past.pop());
 }
 redo(current){
  if(!this.future.length)return null;
  this.past.push(clone(current));
  if(this.past.length>this.limit)this.past.shift();
  return clone(this.future.pop());
 }
 canUndo(){return this.past.length>0;}
 canRedo(){return this.future.length>0;}
 clear(){this.past=[];this.future=[];}
}
const api={History};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.OMBEditHistoryV09=api;
})(this);
