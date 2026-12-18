// OpenMicBot v0.5 — candidate coaxial yaw packaging (NOT a printable assembly)
// World X right, Y up, Z depth away from grille. Pivot shaft remains at X/Z
// of nominal capsule; ONLY motor and bearing support shift vertically/sideways.
// A simply rear-shifted yaw AXIS would make capsule sweep an arc. Do not do it.
// Units mm; all parts are bounding proxies, not physically connected.
//
// candidate = "legacy", "slim2", "slim3"
// mic = "SM57", "MD421", "e906"
// connector = "right-angle", "straight"
$fn=72;
candidate="slim2";mic="SM57";connector="right-angle";
pivot_z=30;pivot_x=0;pivot_y=175;yaw_deg=0;
show_enclosure=true;show_motor=true;show_mic=true;
enclosure_width=460;enclosure_height=720;enclosure_depth=300;
clearance_margin=10;
speaker_y=175;
bearing_d=candidate=="legacy"?75:24;
bearing_center_below=candidate=="legacy"?0:90;
bearing_h=candidate=="legacy"?75:28;
pulley_od=candidate=="slim2"?28:42;
pulley_center_below=candidate=="legacy"?0:65;
pulley_h=9;
motor_x_offset=80;motor_z_offset=60;motor_y_below=65;
mic_length=mic=="SM57"?157:mic=="MD421"?215:134.1;
mic_width=mic=="SM57"?32:mic=="MD421"?49:55.1;
mic_height=mic=="SM57"?32:mic=="MD421"?46:34;
is_side=mic=="e906";
connector_length=connector=="straight"?80:28;
assert(pivot_z>=0,"Positive grille depth only");
module bbox(w,h,d){translate([-w/2,-h/2,-d/2])cube([w,h,d]);}
module bearing_support(){
  color([.45,.75,.70,.85])
    translate([0,-bearing_center_below,0])
      rotate([90,0,0])cylinder(d=bearing_d,h=bearing_h,center=true);
  // Very thin shaft axis cue only; no complete coupling.
  color([.84,.85,.86,.75])
    translate([0,-35,0])rotate([90,0,0])
      cylinder(d=8,h=120,center=true);
}
module driven_pulley(){
  color([.78,.57,.30,.8])
    translate([0,-pulley_center_below,0])
      rotate([90,0,0])cylinder(d=pulley_od,h=pulley_h,center=true);
}
module motor(){
  color([.40,.49,.59,.78])
    translate([motor_x_offset,-motor_y_below,motor_z_offset])
      bbox(42,42,42);
  color([.77,.57,.31,.8])
    translate([motor_x_offset,-pulley_center_below,motor_z_offset])
      rotate([90,0,0])cylinder(d=15,h=9,center=true);
}
module reference_mic(){
 rotate([0,yaw_deg,0]){
   if(is_side){
     color([.21,.27,.34,.72])bbox(mic_width,mic_length,mic_height);
     color([.85,.61,.34,.9])
       translate([0,-mic_length/2-connector_length/2,0])
         bbox(22,connector_length,24);
   }else{
     // Front end at Z=-18 relative to nominal capsule, rear toward +Z.
     color([.21,.27,.34,.72])
       translate([0,0,(mic_length-36)/2])bbox(mic_width,mic_height,mic_length);
     color([.85,.61,.34,.9])
       translate([0,0,mic_length-18+connector_length/2])
         bbox(22,22,connector_length);
   }
 }
}
module enclosure(){
  color([.7,.79,.84,.09])
    translate([-enclosure_width/2,-enclosure_height/2,0])
      cube([enclosure_width,enclosure_height,enclosure_depth]);
  color([.67,.75,.82,.6])
    translate([-enclosure_width/2,-enclosure_height/2,-2])
      cube([enclosure_width,enclosure_height,2]);
  color([.32,.37,.45,.4])
    translate([0,speaker_y,1])cylinder(d=305,h=2);
  // Grille clearance plane
  color([1,.35,.3,.2])
    translate([-enclosure_width/2,-enclosure_height/2,clearance_margin])
      cube([enclosure_width,enclosure_height,.6]);
}
if(show_enclosure)enclosure();
translate([pivot_x,pivot_y,pivot_z]){
 bearing_support();
 driven_pulley();
 if(show_motor)motor();
 if(show_mic)reference_mic();
 // The missing Z-stage-to-bearing bracket, actual mic clip, belt and
 // cable service loop are deliberately NOT drawn as solved components.
}
