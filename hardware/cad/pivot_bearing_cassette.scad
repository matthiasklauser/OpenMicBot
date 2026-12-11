// OpenMicBot — dual-bearing yaw cassette concept v0.2.2
// All dimensions mm. Provisional geometry, NOT a proven load-bearing assembly.
// Z is the vertical pivot shaft axis. Upper end supports the microphone plate.
// Show metal shaft, 2x illustrative 608 bearings, two shaft collar PROXIES,
// two retaining rings, and a pulley ENVELOPE without GT2 teeth.
// part = "assembly" | "body" | "lid" | "bottom_retainer" |
//        "shaft_proxy" | "collar_proxy" | "pulley_proxy";
$fn=96;
part="assembly";
exploded=true;
show_bearings=true;
show_hardware=true;
bearing_od=22;
bearing_id=8;
bearing_width=7;
bearing_separation=28; // distance between nominal bearing center planes
shaft_d=8; // example precision-ground steel shaft; NOT printed
shaft_length=120;
shaft_bottom_z=-10; // allows upper hub mount while limiting lower shaft overhang
seat_diametral_clearance=0.20; // trial value, print/fit test mandatory
shaft_diametral_clearance=0.25;
housing_width=75;
housing_height=60;
housing_wall=7;
mount_pitch=56;
mount_d=5.5;
cover_thickness=4;
retainer_spigot_od=bearing_od-0.2;
retainer_spigot_id=19; // outer race lip only; verify exact bearing
cover_fastener_pitch=18;
cover_fastener_d=3.4;
cover_recess_d=7.0;
collar_od=18;
collar_thickness=6;
pulley_tooth_count=60;
belt_pitch=2;
pulley_pitch_d=pulley_tooth_count*belt_pitch/PI; // GT2 pitch diameter ONLY
pulley_od_proxy=pulley_pitch_d+2;
pulley_thickness=9;
axial_stack_gap=0.4; // illustration, not a validated preload
lower_center=(housing_height-bearing_separation)/2;
upper_center=(housing_height+bearing_separation)/2;
lower_seat_z=lower_center-bearing_width/2;
upper_seat_z=upper_center-bearing_width/2;
assert(housing_height>2*bearing_width+bearing_separation-2,"Bearing stack does not fit");
assert(lower_seat_z>cover_thickness && upper_seat_z+bearing_width<housing_height-cover_thickness,
  "Bearing recess interferes with cover/recess");
assert(bearing_od/2+housing_wall<housing_width/2,"Not enough bearing wall");
assert(mount_pitch<housing_width,"Mount pitch exceeds housing");
assert(shaft_d<=bearing_id,"Shaft larger than bearing bore");
assert(shaft_bottom_z < lower_center-bearing_width/2,
  "Shaft must extend below lower bearing");
assert(shaft_bottom_z+shaft_length >= housing_height+48,
  "Insufficient shaft extension for proposed pulley and clamp hub");
assert(retainer_spigot_id>collar_od+0.5,"Retainer spigot rubs against inner collar");
assert(retainer_spigot_od<bearing_od+seat_diametral_clearance,"Retainer spigot cannot fit bearing aperture");
assert(lower_seat_z-collar_thickness-axial_stack_gap>=cover_thickness,
  "Insufficient clearance between lower shaft collar and bottom retainer");
assert(upper_seat_z+bearing_width+collar_thickness+axial_stack_gap<=housing_height-cover_thickness,
  "Insufficient clearance between upper shaft collar and top retainer");
assert(cover_fastener_pitch-cover_fastener_d/2>bearing_od/2+1,
  "Cover fastener holes overlap the bearing aperture");
assert(cover_fastener_pitch+cover_fastener_d/2<(bearing_od+22)/2-1,
  "Cover fastener holes too close to cover edge");
module bearing_envelope(){
 color([.69,.75,.80,.75]) difference(){
    cylinder(d=bearing_od,h=bearing_width,center=true);
    cylinder(d=bearing_id,h=bearing_width+1,center=true);
 }
}
module body(){
 color([.46,.56,.63])
 difference(){
   translate([-housing_width/2,-housing_width/2,0])
      cube([housing_width,housing_width,housing_height]);
   // Continuous shaft path; bearing OD bores ONLY at the two support planes.
   translate([0,0,-1]) cylinder(d=shaft_d+shaft_diametral_clearance,
      h=housing_height+2);
   for(z=[lower_seat_z,upper_seat_z])
     translate([0,0,z]) cylinder(d=bearing_od+seat_diametral_clearance,
       h=bearing_width+0.02);
   // Lower and upper removable access recesses allow outer ring retention.
   translate([0,0,-.01]) cylinder(d=bearing_od+seat_diametral_clearance,
      h=lower_seat_z+0.02);
   translate([0,0,upper_seat_z+bearing_width-.01])
      cylinder(d=bearing_od+seat_diametral_clearance,
        h=housing_height-(upper_seat_z+bearing_width)+.02);
   // Main cassette mounting pattern
   for(x=[-mount_pitch/2,mount_pitch/2],y=[-mount_pitch/2,mount_pitch/2])
      translate([x,y,-1]) cylinder(d=mount_d,h=housing_height+2);
   // Cover fasteners; bore through housing, nuts/inserts TBD
   for(t=[0:3]) rotate([0,0,90*t])
      translate([cover_fastener_pitch,0,-1])
        cylinder(d=cover_fastener_d,h=housing_height+2);
 }
}
module outer_retainer(spigot_length=0){
 color([.64,.72,.79]) difference(){
    union(){
      cylinder(d=bearing_od+22,h=cover_thickness);
      if(spigot_length>0)
        translate([0,0,cover_thickness])
          cylinder(d=retainer_spigot_od,h=spigot_length);
    }
    // Narrow spigot should contact the OUTER race only.
    translate([0,0,-1]) cylinder(d=retainer_spigot_id,
      h=cover_thickness+spigot_length+2);
    // 4 fasteners in housing, at pitch radius 30 mm
    for(t=[0:3]) rotate([0,0,t*90])
      translate([cover_fastener_pitch,0,-1])
        cylinder(d=cover_fastener_d,h=cover_thickness+2);
 }
}
module shaft_proxy(){
 color([.72,.75,.79]) cylinder(d=shaft_d,h=shaft_length,center=true);
}
module collar_proxy(){
 // Illustrative split-clamp shaft collar, *without* clamping screw or strength.
 color([.86,.68,.37]) difference(){
   cylinder(d=collar_od,h=collar_thickness);
   translate([0,0,-1]) cylinder(d=shaft_d+shaft_diametral_clearance,
     h=collar_thickness+2);
   // Cut makes clamp split visible; do NOT 3D print as a retaining collar.
   translate([shaft_d/2,0,-1]) cube([collar_od,1.2,collar_thickness+2]);
 }
}
module pulley_proxy(){
 color([.30,.58,.52]) difference(){
   cylinder(d=pulley_od_proxy,h=pulley_thickness);
   translate([0,0,-1]) cylinder(d=shaft_d+shaft_diametral_clearance,
     h=pulley_thickness+2);
 }
}
module assembly(){
   body();
   if(show_hardware){
     // Illustrative outer-ring retention: annular cover spigots.
     // Covers sit OUTSIDE housing to prevent CAD solid overlap.
     // Each narrow annular spigot reaches the adjacent outer race.
     translate([0,0,exploded?-14:-cover_thickness])
       outer_retainer(lower_seat_z);
     translate([0,0,exploded?housing_height+14:housing_height+cover_thickness])
       rotate([180,0,0]) outer_retainer(housing_height-(upper_seat_z+bearing_width));
   }
   for(z=[lower_center,upper_center]){
      if(show_bearings) translate([0,0,z]) bearing_envelope();
   }
   if(show_hardware){
     // Inner-ring support: opposed collar proxies. Exact bearing/shaft
     // clamping and preload are NOT established by this illustration.
     translate([0,0,lower_center-bearing_width/2-collar_thickness-axial_stack_gap])
        collar_proxy();
     translate([0,0,upper_center+bearing_width/2+axial_stack_gap])
        collar_proxy();
     // Drive pulley envelope ABOVE the upper bearing; shaft coupling TBD.
     translate([0,0,housing_height+cover_thickness+(exploded?12:0)])
        pulley_proxy();
   }
   translate([0,0,shaft_bottom_z+shaft_length/2]) shaft_proxy();
}
if(part=="body") body();
else if(part=="lid"||part=="bottom_retainer") outer_retainer();
else if(part=="shaft_proxy") shaft_proxy();
else if(part=="collar_proxy") collar_proxy();
else if(part=="pulley_proxy") pulley_proxy();
else assembly();
