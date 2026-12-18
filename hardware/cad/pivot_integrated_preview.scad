// OpenMicBot — integrated pivot drive and microphone clearance VIEW v0.2.4
// OpenSCAD editable reference scene, *not an assembly for manufacturing*.
// X: cabinet horizontal, Y: depth away from speaker grille, Z: vertical yaw.
// Integrates existing cassette and metal hub reference geometry using 'use'.
// Shaft/hub/pulley clearances are governed by scripts/pivot_stack.py.
// Flexible cable shown as a STATIC GUIDE only; NOT mechanically solved.
// e906 needs a taller original-clip support and angled XLR; both unverified.
use <pivot_bearing_cassette.scad>
use <pivot_split_clamp_hub.scad>
$fn=72;
mic="MD421";          // "SM57", "MD421", "e906"
connector="angle";   // "straight", "angle"
yaw_deg=25;          // -60 to +60 for preview
manual_slide_mm=0;   // zero is UNCALIBRATED nominal capsule alignment
e906_lift_mm=70;      // illustrative extra clip height to clear XLR/rail, NOT engineered
show_cable=true;
show_motor=true;
show_enclosure=false;
show_upper_rail=true;
cabinet_width=460;   // reference placeholder, NOT measured enclosure
cabinet_depth=300;
cabinet_height=720;
grille_y=-35;        // relative to nominal yaw-axis (illustrative)
pivot_x=0;
pivot_z=0;
motor_pitch_center_mm=85;
motor_teeth=20;
rotor_teeth=60;
pitch_mm=2;
shaft_bottom=-10;
shaft_length=112;
housing_height=60;
pulley_z=64;
pulley_height=9;
hub_z=76;
hub_height=20;
hub_flange_height=6;
plate_z=hub_z+hub_height+hub_flange_height; // 102
plate_height=7;
rail_z=plate_z+plate_height;
rail_length_mm=180;
rail_width_mm=42;
rail_thickness=8;
carriage_z=rail_z+rail_thickness;
carriage_length_mm=54;
carriage_height=9;
cable_visual_d=5;
motor_side=42;
motor_body_height=40;
function pitch_d(teeth)=teeth*pitch_mm/PI;
function mic_length(m)=m=="SM57"?157:m=="MD421"?215:134.1;
function mic_width(m)=m=="SM57"?32:m=="MD421"?49:55.1;
function mic_thick(m)=m=="SM57"?32:m=="MD421"?46:34;
function is_side(m)=m=="e906";
function near(a,b,epsilon=0.01)=abs(a-b)<epsilon;
assert(near(plate_z+plate_height,rail_z),"Rail/plate stack inconsistent");
assert(shaft_bottom+shaft_length>=hub_z+16,"Shaft misses hub");
assert(shaft_bottom+shaft_length<=plate_z,"Shaft protrudes into top plate");
assert(hub_z-(pulley_z+pulley_height)>=2,"Pulley-to-hub gap <2mm");
assert(motor_pitch_center_mm>(pitch_d(rotor_teeth)-pitch_d(motor_teeth))/2,
  "No external tangent for belt");
assert(rail_length_mm>carriage_length_mm+2*abs(manual_slide_mm),
  "Manual-slide carriage would exceed rail; still check fasteners");
module capsule_mark(col=[.98,.65,.14]){
  color(col){ cylinder(d=6,h=2,center=true);cube([18,1,1],center=true);cube([1,18,1],center=true);}
}
module rod(a,b,d,col){
  color(col) hull(){
    translate(a) sphere(d=d,$fn=16);
    translate(b) sphere(d=d,$fn=16);
  }
}
module reference_cabinet(){
  color([.29,.34,.40,.10]) translate([-cabinet_width/2,grille_y,-cabinet_height/2])
    cube([cabinet_width,cabinet_depth,cabinet_height]);
  color([.85,.89,.92,.4])
    translate([-cabinet_width/2,grille_y-2,-cabinet_height/2])
      cube([cabinet_width,2,cabinet_height]);
}
module belt_reference(){
  r1=pitch_d(rotor_teeth)/2;
  r2=pitch_d(motor_teeth)/2;
  // pitch-circle open belt, not a 3D toothed printable belt.
  beta=asin((r1-r2)/motor_pitch_center_mm);
  // tangent point vectors, angle in OpenSCAD degrees
  q1=[r1*sin(beta),r1*cos(beta)];
  q2=[motor_pitch_center_mm+r2*sin(beta),r2*cos(beta)];
  z=pulley_z+pulley_height/2;
  rod([q1[0],q1[1],z],[q2[0],q2[1],z],1.5,[.9,.63,.24]);
  rod([q1[0],-q1[1],z],[q2[0],-q2[1],z],1.5,[.9,.63,.24]);
  for(i=[0:10:350]){
    a=[r1*cos(i),r1*sin(i),z];
    b=[r1*cos(i+10),r1*sin(i+10),z];
    rod(a,b,1.3,[.9,.63,.24]);
    a2=[motor_pitch_center_mm+r2*cos(i),r2*sin(i),z];
    b2=[motor_pitch_center_mm+r2*cos(i+10),r2*sin(i+10),z];
    rod(a2,b2,1.3,[.9,.63,.24]);
  }
}
module carriage_and_mic(){
  rotate([0,0,yaw_deg]){
    color([.56,.69,.74]) translate([-rail_width_mm/2,-rail_length_mm/2,rail_z])
      cube([rail_width_mm,rail_length_mm,rail_thickness]);
    translate([0,manual_slide_mm,0]){
      color([.17,.54,.48]) translate([-rail_width_mm/2,-carriage_length_mm/2,carriage_z])
        cube([rail_width_mm,carriage_length_mm,carriage_height]);
      // Original mic holder envelope not available; NOT a real clip.
      color([.85,.67,.40,.7]) translate([-14,-14,carriage_z+carriage_height])
        cube([28,28,12]);
      translate([0,0,carriage_z+carriage_height+18+(is_side(mic)?e906_lift_mm:0)]){
        capsule_mark();
        if(is_side(mic)){
          // e906 long dimension is vertical, XLR exits DOWN (z-).
          color([.16,.19,.23,.7])
            translate([-mic_width(mic)/2,-mic_thick(mic)/2,-mic_length(mic)/2])
              cube([mic_width(mic),mic_thick(mic),mic_length(mic)]);
          if(connector=="straight")
            color([.72,.74,.77,.8])
              translate([-10,-12,-mic_length(mic)/2-55])
                cube([20,24,55]);
          else color([.72,.74,.77,.8]){
            translate([-11,-12,-mic_length(mic)/2-28])
              cube([22,24,28]);
            translate([0,-10,-mic_length(mic)/2-28])
              cube([75,20,22]);
          }
        }else{
          color([.16,.19,.23,.7])
            translate([-mic_width(mic)/2,-18,-mic_thick(mic)/2])
              cube([mic_width(mic),mic_length(mic),mic_thick(mic)]);
          if(connector=="straight")
            color([.75,.77,.79,.8])
              translate([-11,mic_length(mic)-18,-11]) cube([22,80,22]);
          else color([.75,.77,.79,.8]){
            translate([-11,mic_length(mic)-18,-11])cube([22,28,22]);
            translate([0,mic_length(mic)-6,-11])cube([75,20,22]);
          }
        }
      }
    }
  }
}
module cable_illustration(){
  // Unverified control points, purely visual. Do not infer valid bend radius.
  a=yaw_deg;
  mic_r=mic_length(mic);
  ex=is_side(mic)?(connector=="straight"?0:75):(connector=="straight"?0:75);
  ey=is_side(mic)?0:(connector=="straight"?mic_r-18+80:mic_r+2);
  ez=is_side(mic)?-mic_r/2-(connector=="straight"?55:28):0;
  base_z=carriage_z+carriage_height+18+(is_side(mic)?e906_lift_mm:0);
  p0=[ex*cos(a)-ey*sin(a),manual_slide_mm+ex*sin(a)+ey*cos(a),base_z+ez];
  p1=[p0[0]+22,p0[1]+35,p0[2]+10];
  p2=[motor_pitch_center_mm+48,115,rail_z+50];
  p3=[motor_pitch_center_mm+67,140,rail_z+15];
  rod(p0,p1,cable_visual_d,[.94,.55,.18]);
  rod(p1,p2,cable_visual_d,[.94,.55,.18]);
  rod(p2,p3,cable_visual_d,[.94,.55,.18]);
  color([1,.76,.35])translate(p0)sphere(d=9);
  color([.35,.8,.93])translate(p3)sphere(d=9);
}
if(show_enclosure) reference_cabinet();
cassette_assembly_placeholder=1; // calls to imported modules are explicit
body();
color([.7,.76,.83])translate([0,0,shaft_bottom])cylinder(d=8,h=shaft_length);
for(zz=[16,44])translate([0,0,zz])bearing_envelope();
translate([0,0,-4])outer_retainer(12.5);
translate([0,0,64])rotate([180,0,0])outer_retainer(12.5);
translate([0,0,64])pulley_proxy();
translate([0,0,hub_z])hub();
translate([0,0,plate_z])top_plate();
if(show_upper_rail) carriage_and_mic();
if(show_motor){
  color([.32,.37,.45])translate([motor_pitch_center_mm-motor_side/2,-motor_side/2,pulley_z-motor_body_height-3])
    cube([motor_side,motor_side,motor_body_height]);
  color([.67,.70,.74])translate([motor_pitch_center_mm,0,pulley_z-3])
    cylinder(d=5,h=15);
  color([.31,.58,.54])translate([motor_pitch_center_mm,0,pulley_z])
    cylinder(d=pitch_d(motor_teeth)+2,h=pulley_height);
  belt_reference();
}
if(show_cable) cable_illustration();
