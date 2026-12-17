/* Offline navigation. Keep the existing controls mounted so edits survive view changes. */
window.StudioWorkspace=(()=>{
 "use strict";
 const $=id=>document.getElementById(id);
 let sv=navigator.language.startsWith("sv");
 try{sv=(localStorage.getItem("omb.lang")||(sv?"sv":"en"))==="sv";}catch{}
 const tr=(en,se)=>sv?se:en;
 const words={
 "Project, song and audio":"Projekt, låt och ljud","Project":"Projekt","Song":"Låt","Track":"Spår","Notes":"Anteckningar","Tags":"Taggar","Rating":"Betyg",
 "Audio reference (max 25 MB)":"Ljudreferens (högst 25 MB)","Keep a copy of the selected file in this browser":"Spara en kopia av ljudfilen i den här webbläsaren",
 "Otherwise reattach after reload. Exports contain the filename only.":"Annars behöver du välja filen igen efter omladdning. Bara filnamnet ingår i exporten.",
 "Unlink audio":"Koppla loss ljudfilen","Clear local audio copies":"Rensa lokala ljudkopior","Search positions and notes":"Sök bland positioner och anteckningar",
 "Export session notes (JSON)":"Exportera inspelningsanteckningar (JSON)","For use alongside Cubase. This file contains notes, not audio or a Cubase project.":"För användning med Cubase. Filen innehåller anteckningar. Ljud och Cubase-projekt sparas separat.",
 "Previous position":"Föregående läge","Recent positions":"Historik","Fullscreen":"Helskärm","Clear history":"Rensa historik",
 "Restore the microphone and equipment from your last 20 edits.":"Återställ mikrofon och utrustning från de 20 senaste ändringarna.",
 "Lock position":"Lås position","Position locked":"Positionen är låst","Unlock microphone?":"Lås upp mikrofonen?",
 "You will be able to move the microphone and edit equipment again.":"Du kan då flytta mikrofonen och ändra utrustningen igen.",
 "Keep locked":"Behåll låst","Unlock":"Lås upp",
 "On this device":"På den här enheten","Save equipment in this browser or export a backup file. This does not calibrate hardware.":"Spara utrustningen i webbläsaren eller exportera en säkerhetskopia. Ingen kalibrering görs.",
 "Measure your cabinet before replacing the example values.":"Mät din högtalarlåda innan du ändrar exempelmåtten.",
 "Edit each speaker center X/Y and diameter. Add up to 16 speakers.":"Ange högtalarnas mittpunkter och diameter i mm. Du kan lägga till upp till 16 högtalare.",
 "+ Add speaker":"+ Lägg till högtalare","Export JSON profile":"Exportera säkerhetskopia","Import a profile (.json)":"Läs in säkerhetskopia (.json)",
 "3D camera and inspection":"3D-kamera och granskning","Use Whole rig to inspect mechanical envelopes and conflicts.":"Välj Visa allt för att granska mekanik och möjliga kollisioner.",
 "Recording studio":"Inspelningsstudio","Textured product":"Produktvy","Side":"Från sidan","Isometric":"Isometrisk","Adjustable 3D orbit":"Roterbar 3D-vy",
 "XLR connector":"XLR-kontakt","Right-angle":"Vinklad","Wireframe camera controls":"Kamera för trådmodell","Static cable clearance experiment":"Kontroll av kabelutrymme",
 "Clearance warnings":"Varningar om utrymme","What the warnings mean":"Förklaring av varningarna",
 "Review, virtual queue and library management":"Granskning, virtuell kö och sparade positioner",
 "Reference only. The green dot marks the nominal yaw datum; microphone/XLR bodies and structural volumes share one parameter source, but internal collisions and cable dynamics are not verified.":"Endast simulering. Den gröna punkten visar rotationscentrum. Kollisioner och kabelrörelser är inte fullständigt verifierade.",
 "Microphone":"Mikrofon","Positions":"Positioner","Settings":"Inställningar","Simulation only":"Simulering","Guide":"Guide",
 "Try moving the microphone":"Prova att flytta mikrofonen",
 "Explore a sample cabinet or choose your own equipment. Nothing moves outside this preview.":"Prova en exempellåda eller välj din utrustning. Ingen riktig mikrofon flyttas.",
 "Try the example":"Prova exemplet","Set up equipment":"Välj utrustning","Skip":"Hoppa över","Next":"Nästa","End guide":"Avsluta",
 "Speaker":"Högtalare","Center mic":"Centrera mikrofon","Snap to rings":"Fäst vid riktpunkter",
 "Front":"Framifrån","Top":"Uppifrån","Aim at center":"Sikta i mitten","Inner ring":"Inre ring","Cone":"Kon","Edge":"Kant",
 "Distance":"Avstånd","Near":"Nära","Far":"Långt bort","Left":"Vänster","Right":"Höger","Straight":"Rakt",
 "Fine adjustments":"Finjustera","Step":"Steglängd","Undo":"Ångra","Redo":"Gör om","Save position":"Spara position",
 "Use nearest position in range":"Välj närmaste möjliga position","Position name":"Namn på position","Add to favorites":"Favoritmarkera",
 "Cancel":"Avbryt","Save":"Spara","Saved positions":"Sparade positioner","Compare positions":"Jämför positioner",
 "Save a position from the microphone view to see it here.":"Spara en position i mikrofonvyn så visas den här.",
 "Assign two saved positions below to compare their previews. No motion or audio.":"Välj A och B på två positioner och växla sedan mellan dem. Inget ljud eller fysisk rörelse.",
 "Manage and export positions":"Hantera och exportera positioner","Preset name":"Namn","Save current pose":"Spara aktuell position",
 "Equipment":"Utrustning","1. Choose a cabinet":"1. Välj högtalarlåda","2. Choose a microphone":"2. Välj mikrofon",
 "3. Check your setup":"3. Kontrollera utrustningen","Use this setup":"Använd utrustningen","Custom dimensions":"Egna mått",
 "Examples are for simulation only.":"Exemplen är endast för simulering.","Cabinet details and speakers":"Mått och högtalare",
 "Save or load a complete setup":"Spara eller öppna utrustning","Save or load equipment":"Spara eller öppna utrustning",
 "Advanced settings and tools":"Avancerade inställningar och verktyg","All offline tools":"Alla verktyg","Show full workspace":"Visa alla paneler",
 "Live preview":"Förhandsvisning","Mic close-up":"Närbild","Whole rig":"Visa allt","Aim on preview":"Sikta i bilden",
 "Camera and connector":"Kamera och kontakt","Camera view":"Kameravy","Check clearances and movement":"Kontrollera utrymme och rörelse",
 "Save or reuse a design":"Spara eller öppna utrustning","Design name":"Namn","Saved designs":"Sparad utrustning",
 "Save named design":"Spara utrustning","Load saved design":"Öppna utrustning","Rename":"Byt namn","Delete":"Ta bort","Duplicate":"Kopiera",
 "Example layout":"Exempel","Restore selected example":"Återställ exemplet","Edit speakers":"Ändra högtalare",
 "Inner enclosure dimensions (mm)":"Invändiga mått (mm)","Customize aim shortcuts":"Anpassa riktpunkter",
 "Normal · 1 mm / 1°":"Normal · 1 mm / 1°","Fine · 0.1 mm / 0.1°":"Fin · 0,1 mm / 0,1°","Coarse · 10 mm / 5°":"Grov · 10 mm / 5°"
 };
 document.documentElement.lang=sv?"sv":"en";
 $("language").textContent=sv?"EN":"SV";
 $("language").onclick=()=>{
  try{localStorage.setItem("omb.lang",sv?"en":"sv");}catch{}
  history.replaceState(null,"","#resume");location.reload();
 };
 if(sv){
  const walker=document.createTreeWalker(document.querySelector("main"),NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const node=walker.currentNode,text=node.data.trim();
   if(Object.hasOwnProperty.call(words,text))node.data=node.data.replace(text,words[text]);
  }
 }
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