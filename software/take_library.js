"use strict";
// Recording notes travel with preset JSON. Audio stays in this browser.
window.createTakeLibrary=function({tr,read,store,redraw,download}){
 const $=id=>document.getElementById(id);
 const dialog=$("save-dialog"),player=$("clip-player");
 const fields=["project","song","track","notes","tags","rating"];
 const controls=Object.fromEntries(fields.map(k=>[k,$("take-"+k)]));
 const project=$("filter-project"),song=$("filter-song"),search=$("find-position");
 let editing=null,audio=null,url=null,revision=0,shown=[],busy=false;
 let lastProject="",lastSong="";
 const clips=new Map();
 function stop(){
  player.pause();player.removeAttribute("src");player.load();player.hidden=true;
  if(url)URL.revokeObjectURL(url);
  url=null;
 }
 $("clear-clips").onclick=async()=>{
  if(!confirm(tr("Remove all cached audio copies on this device? Original files and positions stay.","Radera alla sparade ljudkopior på enheten? Originalfiler och positioner finns kvar.")))return;
  try{
   await dbRequest("readwrite",null);
   clips.clear();stop();
   $("position-status").textContent=tr("Audio copies removed.","Ljudkopior borttagna.");
  }catch{$("position-status").textContent=tr("Could not clear audio storage.","Kunde inte rensa ljudlagringen.");}
 };
 function showClip(blob){
  stop();
  if(!blob)return;
  url=URL.createObjectURL(blob);player.src=url;player.hidden=false;
 }
 function dbRequest(mode,id,blob){
  return new Promise((resolve,reject)=>{
   const open=indexedDB.open("openmicbot.local-clips",1);
   open.onupgradeneeded=()=>open.result.createObjectStore("clips");
   open.onerror=()=>reject(open.error);
   open.onsuccess=()=>{
    const db=open.result,tx=db.transaction("clips",mode);
    const table=tx.objectStore("clips");
    const req=id===null?table.clear():blob?table.put(blob,id):table.get(id);
    tx.oncomplete=()=>{db.close();resolve(req.result);};
    tx.onabort=()=>{db.close();reject(tx.error);};
   };
  });
 }
 function audioLabel(){
  $("clip-name").textContent=audio?.name||"";
  $("unlink-clip").hidden=!audio;
 }
 function begin(p=null){
  const token=++revision;
  editing=p;audio=p?.take?.audio||null;
  stop();audioLabel();
  $("clip-file").value="";$("keep-clip").checked=false;
  $("save-extra").open=!!p;
  $("save-image").hidden=!!p;
  $("save-favorite").parentElement.hidden=!!p;
  $("save-heading").textContent=p?tr("Recording notes","Inspelningsanteckningar"):tr("Save position","Spara position");
  $("save-error").textContent="";
  for(const key of fields)controls[key].value=p?.take?.[key]||"";
  if(!p){
   controls.project.value=project.value||lastProject;
   controls.song.value=song.value||(controls.project.value===lastProject?lastSong:"");
  }
  if(audio){
   const load=clips.has(audio.id)?Promise.resolve(clips.get(audio.id)):dbRequest("readonly",audio.id);
   load.catch(()=>null).then(blob=>{
    if(token!==revision)return;
    if(blob)showClip(blob);
    else $("clip-name").textContent+=tr(" · Reattach the local file"," · Välj den lokala filen igen");
   });
  }
  if(p){
   $("save-name").value=p.name;
   dialog.showModal();
  }
 }
 $("clip-file").onchange=()=>{
  const file=$("clip-file").files[0];
  if(!file)return;
  if(!file.type.startsWith("audio/")||file.size>25*1024*1024||!file.size){
   $("clip-file").value="";
   $("save-error").textContent=tr("Choose an audio file up to 25 MB.","Välj en ljudfil på högst 25 MB.");
   return;
  }
  revision++;
  $("save-error").textContent="";
  audio={id:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join(""),name:file.name};
  showClip(file);audioLabel();
 };
 $("unlink-clip").onclick=()=>{
  revision++;audio=null;stop();audioLabel();$("clip-file").value="";
 };
 dialog.addEventListener("close",()=>{revision++;stop();editing=null;});
 dialog.addEventListener("cancel",e=>{if(busy)e.preventDefault();});
 async function commit(base){
  if(busy)return;
  busy=true;
  $("confirm-save").disabled=$("cancel-save").disabled=true;
  $("save-extra").inert=true;
  try{
   const data=Object.fromEntries(fields.map(k=>[k,controls[k].value.trim()]));
   if(audio)data.audio=audio;
   const file=$("clip-file").files[0];
   const current=editing?{...editing,name:base.name}:base;
   const updated=OMBPositionPresetsV09.upsert(read(),{...current,take:data});
   if(file&&audio){
    if($("keep-clip").checked){
     try{await dbRequest("readwrite",audio.id,file);}
     catch{throw Error(tr("Audio storage failed. Uncheck local storage to keep it for this tab.","Ljudet kunde inte lagras. Avmarkera lagring för att använda ljudet i fliken."));}
    }
    clips.set(audio.id,file);
   }
   project.value=song.value=search.value="";
   store(updated);
   lastProject=data.project;lastSong=data.song;
   return current.id;
  }finally{
   busy=false;$("confirm-save").disabled=$("cancel-save").disabled=false;
   $("save-extra").inert=false;
  }
 }
 function choices(select,values,label){
  const previous=select.value;
  select.replaceChildren(new Option(label,""),...values.map(v=>new Option(v,v)));
  if(values.includes(previous))select.value=previous;
 }
 function distinct(rows,k){
  return [...new Set(rows.map(p=>p.take?.[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 }
 function filter(rows){
  const projects=distinct(rows,"project"),songs=distinct(rows.filter(p=>!project.value||p.take?.project===project.value),"song");
  choices(project,projects,tr("All projects","Alla projekt"));
  choices(song,songs,tr("All songs","Alla låtar"));
  choices($("projects-known"),projects,"");choices($("songs-known"),distinct(rows,"song"),"");
  $("library-filters").hidden=!rows.length;
  const query=search.value.toLocaleLowerCase().trim();
  shown=rows.filter(p=>(!project.value||project.value===p.take?.project)&&(!song.value||song.value===p.take?.song)&&
   [p.name,...fields.map(k=>p.take?.[k]),p.take?.audio?.name].join(" ").toLocaleLowerCase().includes(query));
  $("take-count").textContent=shown.length+" / "+rows.length;
  $("take-export").disabled=!shown.length;
  return shown;
 }
 project.onchange=()=>{song.value="";redraw();};
 song.onchange=search.oninput=redraw;
 function decorate(card,p){
  const entry=document.createElement("article");
  entry.className="take-entry";
  const info=document.createElement("button");
  info.className="take-info";
  const t=p.take||{};
  info.textContent=[t.project,t.song,t.track,t.rating?"★ "+t.rating+"/5":"",t.audio?"♫ "+t.audio.name:""].filter(Boolean).join(" · ")||tr("Add notes or audio","Lägg till anteckningar eller ljud");
  info.setAttribute("aria-label",tr("Edit recording: ","Redigera inspelning: ")+p.name);
  info.onclick=()=>begin(p);
  entry.append(card,info);
  if(t.notes||t.tags){
   const desc=document.createElement("p");desc.textContent=[t.notes,t.tags].filter(Boolean).join(" · ");entry.append(desc);
  }
  return entry;
 }
 $("take-export").onclick=()=>{
  const entries=shown.map(p=>{
   let mic="";
   try{mic=JSON.parse(p.context)?.microphone||"";}catch{}
   const {audio,...meta}=p.take||{};
   return {id:p.id,name:p.name,...meta,microphone:mic,speaker:p.speaker===undefined?null:p.speaker+1,pose:p.pose,audio_file:audio?.name||null};
  });
  const payload={schema:"openmicbot.session-notes.v1",hardware_enabled:false,units:{x:"mm",y:"mm",z:"mm",a:"degrees"},entries};
  download(JSON.stringify(payload,null,2),"OpenMicBot-session-notes.json","application/json");
 };
 return {begin,commit,filter,decorate,get editing(){return editing;}};
};