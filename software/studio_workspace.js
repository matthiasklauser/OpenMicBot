/* Offline navigation. Keep the existing controls mounted so edits survive view changes. */
window.StudioWorkspace=(()=>{
 "use strict";
 const $=id=>document.getElementById(id);
 const {tr}=window.StudioLanguage;
 const grid=document.querySelector(".grid"),panel=document.querySelector(".console"),preview=document.querySelector(".preview"),settings=document.querySelector("aside");
 const nav=document.querySelector(".studio-jumps");
 let mode="front",full=false,guide=-1;
 const steps=[
  ["cab-map","Choose a speaker in the little cabinet.","Välj en högtalare i den lilla lådan."],
  ["aim-map","Drag the green dot where you want to aim.","Dra den gröna punkten dit du vill sikta."],
  ["aim-map","Drag the orange handle to change the angle.","Dra det orange handtaget för att vinkla mikrofonen."],
  ["slide-z","Slide to change the distance.","Dra reglaget för att ändra avståndet."],
  ["quick-save","Save your position and give it a name.","Spara positionen och ge den ett namn."]
 ];
 function highlight(index){
  document.querySelectorAll(".lesson").forEach(n=>n.classList.remove("lesson"));
  guide=index;
  $("tour").hidden=!steps[index];
  if($("tour").hidden)return;
  let [id,en,se]=steps[index];
  if(id==="cab-map"&&!$(id).offsetWidth)id="target";
  if(index===1||index===2)selectMode(index===1?"front":"top");
  $("tour-step").textContent=(index+1)+"/5 · "+tr(en,se);
  $(id).classList.add("lesson");
  $(id).scrollIntoView({block:"center"});
 }
 function selectMode(next){
  mode=next;
  document.body.dataset.mode=mode;
  for(const button of $("view-tabs").children)button.setAttribute("aria-pressed",String(button.dataset.mode===mode));
  $("view").dispatchEvent(new Event("change"));
 }
 for(const button of $("view-tabs").children)button.onclick=()=>selectMode(button.dataset.mode);
 function route(){
  const locked=document.body.classList.contains("record-locked");
  let target=$(location.hash.slice(1));
  if(locked&&!target?.closest(".status-section"))target=null;
  full=!locked&&location.hash==="#workspace";
  const page=target?.closest("#positions")?"positions":target?.closest("aside")?"settings":"control";
  panel.hidden=preview.hidden=!full&&page!=="control";
  settings.hidden=!full&&page!=="settings";
  $("positions").hidden=!full&&page!=="positions";
  grid.classList.toggle("single",!full&&page!=="control");
  grid.classList.toggle("expanded",full);
  for(const a of nav.children){
   const active=a.hash===({positions:"#positions",settings:"#setup-title",control:"#position-title"})[page];
   if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  }
  $("welcome").hidden=true;
  if(page!=="control")highlight(-1);
  if(target?.closest(".preview"))mode="scene";
  else if(!full)mode="front";
  if(full){
   mode="both";
   $("camera-options").open=true;
   document.querySelector(".status-section").open=true;
   $("library-tools").open=true;
  }
  if(!full&&mode==="both")mode="front";
  selectMode(mode);
  for(let n=target;n;n=n.parentElement)if(n.tagName==="DETAILS")n.open=true;
  if(target?.id==="engineering"||target?.closest("#engineering")||target?.closest(".status-section")||target?.id==="profiles-title"){
   target.scrollIntoView({block:"start"});
  }else window.scrollTo(0,0);
  if(target&&document.activeElement?.tagName!=="A")target.focus({preventScroll:true});
 }
 function go(id){
  if(location.hash==="#"+id)route();else location.hash=id;
 }
 $("full-mode").onclick=()=>go("workspace");
 window.addEventListener("hashchange",route);
 nav.addEventListener("click",e=>{if(e.target.hash===location.hash){e.preventDefault();route();}});
 $("tour-start").onclick=$("try-demo").onclick=()=>{
  history.replaceState(null,"","#position-title");route();highlight(0);
 };
 $("tour-next").onclick=()=>highlight(guide+1);
 $("tour-stop").onclick=()=>highlight(-1);
 $("skip-start").onclick=()=>{$("welcome").hidden=true;};
 window.addEventListener("load",()=>{
  route();
  if(location.hash==="#start"&&!document.body.classList.contains("record-locked")){
   let first=true;
   try{first=!localStorage.getItem("omb.visited");localStorage.setItem("omb.visited","1");}catch{}
   $("welcome").hidden=!first;
  }
 });
 return {tr,go,highlight,route,selectMode,get mode(){return mode;}};
})();