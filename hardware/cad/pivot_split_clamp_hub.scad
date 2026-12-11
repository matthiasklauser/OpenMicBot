// Universal Capsule Pivot — split clamp hub envelope v0.2.3
// REFERENCE CAD ONLY. The real hub must be metal and rated for torsion.
// Demonstrates clamp interface + rotor plate bolt circle. NO motor is connected.
// SHAFT AXIS = Z. A shaft clamp cannot be manufactured safely by exporting
// this preview to a 3D printer. Fasteners and axial retention are unresolved.
$fn=96;
part="assembly"; // assembly | hub | top_plate | shaft | screw_proxy
exploded=true;
shaft_d=8; // example precision shaft (inventory unverified)
shaft_length=130;
shaft_diametral_clearance=0.15; // tolerance proxy, NOT a machining drawing
hub_od=32;
hub_height=20;
split_width=1.5;
split_radial_depth=hub_od/2-shaft_d/2+1;
hub_lug_width=16;
hub_lug_length=14;
bolt_d=4.5;
bolt_offset=5.5;
plate_od=64;
plate_t=7;
plate_hole_d=4.4;
plate_bolt_radius=22;
hub_flange_od=54;
hub_flange_thickness=6;
hub_flange_bolt_d=4.2;
shaft_z=0;
assert(hub_od>shaft_d+12,"Hub too thin for split");
assert(hub_flange_od>2*plate_bolt_radius+plate_hole_d+4,"Flange edge too thin");
assert(hub_height>=14,"Hub length too short for conceptual envelope");
module shaft_proxy(){
 color([.72,.74,.78]) cylinder(d=shaft_d,h=shaft_length,center=true);
}
module hub(){
 color([.58,.65,.72]) difference(){
   union(){
     cylinder(d=hub_od,h=hub_height);
     translate([0,0,hub_height])
       cylinder(d=hub_flange_od,h=hub_flange_thickness);
     // Two clamp lugs flank split; dimensions are illustrative.
     for(s=[-1,1])
       translate([hub_od/2-5,s*(split_width/2+hub_lug_width/4),hub_height/2])
         cube([hub_lug_length,hub_lug_width/2,hub_height],center=true);
   }
   translate([0,0,-1])
     cylinder(d=shaft_d+shaft_diametral_clearance,h=hub_height+hub_flange_thickness+2);
   translate([0,-split_width/2,-1])
     cube([hub_od+hub_lug_length,split_width,hub_height+2]);
   // Clamp bolts cross the slit, illustrated as clearance holes only.
   for(z=[hub_height/3,hub_height*2/3])
     translate([hub_od/2+3,0,z]) rotate([90,0,0])
       cylinder(d=bolt_d,h=hub_lug_width+4,center=true);
   for(t=[0:3]) rotate([0,0,t*90])
     translate([plate_bolt_radius,0,hub_height-1])
       cylinder(d=hub_flange_bolt_d,h=hub_flange_thickness+3);
 }
}
module top_plate(){
 color([.24,.55,.49]) difference(){
   cylinder(d=plate_od,h=plate_t);
   for(t=[0:3]) rotate([0,0,t*90])
     translate([plate_bolt_radius,0,-1])
       cylinder(d=plate_hole_d,h=plate_t+2);
   // No shaft bore needed in top plate: mounting occurs via flange.
 }
}
module screw_proxy(){
 color([.84,.72,.44]) cylinder(d=4,h=hub_lug_width+3,center=true);
}
module assembly(){
 translate([0,0,0]) shaft_proxy();
 translate([0,0,18]) hub();
 translate([0,0,18+hub_height+hub_flange_thickness+(exploded?10:0)])
   top_plate();
 if(part=="assembly"){
   for(z=[18+hub_height/3,18+hub_height*2/3])
     translate([hub_od/2+3,0,z])
       rotate([90,0,0]) screw_proxy();
 }
}
if(part=="hub") hub();
else if(part=="top_plate") top_plate();
else if(part=="shaft") shaft_proxy();
else if(part=="screw_proxy") screw_proxy();
else assembly();
