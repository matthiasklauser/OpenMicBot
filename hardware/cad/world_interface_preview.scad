// OpenMicBot v0.4 — WORLD-AXIS interface assembly REFERENCE, not build CAD.
// Global: X right, Y up, Z depth away from grille.
// Old pivot-only SCAD was Z-up; -90 deg rotation around global X maps +Z to +Y.
// Measured hardware dimensions, fasteners, clip, cable and strain relief absent.
// View 'part' = "assembly" | "angle_bracket" | "pivot" | "z_stage".
use <pivot_bearing_cassette.scad>
$fn=56;
part="assembly";
x=0; y=175; z=50; yaw=0; // illustrative pose
housing_width=75;
housing_height=60;
housing_depth=75;
cassette_width=75;
angle_plate_width=100;
angle_plate_length=106; // from front to back (along world Z)
angle_plate_thickness=8;
angle_plate_base_y=-34; // relative to pivot center; sits beneath cassette
back_web_z=60;  // +Z relative to pivot; behind cassette
back_web_height=90;
back_web_thickness=8;
stage_mount_z=90; // provisional at rear of moving pivot; see .md
rod_x_spacing=40;
rod_d=8;
rod_length=160;
nominal_grille_z=0;
margin=10;
assert(z>=0,"depth coordinate must be nonnegative");
assert(angle_plate_width>housing_width,"insufficient lateral support reference");
module box_center(xc,yc,zc,w,h,d){
  translate([xc-w/2,yc-h/2,zc-d/2])cube([w,h,d]);
}
module angle_bracket(){
  // L-bracket *envelope*. Web meets stage support; horizontal plate carries
  // yaw cassette underside. An engineered design needs gussets & metal screws.
  color([.72,.56,.27,.68]){
    translate([0,angle_plate_base_y,0])
      box_center(0,0,(back_web_z-10)/2,angle_plate_width,
                 angle_plate_thickness,angle_plate_length);
    box_center(0,0,back_web_z,angle_plate_width,
               back_web_height,back_web_thickness);
  }
  // Virtual gussets are intended ONLY for collision review, not true parts.
  for(s=[-1,1])color([.44,.68,.52,.45])
    translate([s*(angle_plate_width/2-9),angle_plate_base_y+20,back_web_z-17])
      cube([8,30,30],center=true);
}
module old_pivot_local_to_world(){
  // Local cassette face 75x75 XY and 60 mm shaft height Z.
  // Local Z -> world Y, local Y -> world -Z.
  translate([0,-housing_height/2,0])rotate([-90,0,0]){
    color([.42,.59,.65,.60]) body();
    // metal shaft reference (not a printed component).
    color([.86,.87,.89,.75])
      translate([0,0,-10]) cylinder(d=8,h=112);
  }
}
module depth_stage_envelope(){
 color([.45,.52,.59,.45])box_center(0,0,stage_mount_z+90,
                  96,38,180);
 for(s=[-1,1]){
  color([.83,.87,.89])translate([s*rod_x_spacing/2,0,stage_mount_z])
    cylinder(d=rod_d,h=rod_length);
 }
 color([.47,.66,.59])box_center(0,0,stage_mount_z,
                       62,55,18);
}
module mic_reference(){
  rotate([0,yaw,0]){
   // No manufacturer clip geometry: mic body and connector boxes only.
   color([.23,.29,.35,.80])
     box_center(0,0,60,49,46,215);
   color([.85,.61,.32,.72])
     box_center(0,0,215,22,22,28);
  }
}
module assembly(){
 translate([x,y,z]){
  if(part!="pivot"&&part!="z_stage")angle_bracket();
  if(part!="angle_bracket"&&part!="z_stage")old_pivot_local_to_world();
  if(part!="angle_bracket"&&part!="pivot")depth_stage_envelope();
  if(part=="assembly")mic_reference();
 }
 // Speaker grille plane, for visual detection of front overhang
 color([.66,.72,.75,.30])
   translate([-230,y-350,nominal_grille_z-1])
     cube([460,700,1]);
}
if(part=="angle_bracket") angle_bracket();
else if(part=="pivot") old_pivot_local_to_world();
else if(part=="z_stage") depth_stage_envelope();
else assembly();
