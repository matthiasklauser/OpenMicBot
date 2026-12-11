// OpenMicBot v0.2.1 – parametric pivot mock-up (NOT production CAD)
// Units: mm. All fit dimensions and bearing clearances MUST be verified.
// OpenSCAD: choose part = "assembly", "rotor", "rail", "carriage", "housing".
$fn=80;
part="assembly";
exploded=true;
bearing_od=22;      // illustrative 608 bearing; not a parts selection
bearing_id=8;
bearing_width=7;
seat_clearance=0.25; // illustrative; depends on printer/material
shaft_clearance=0.3;
housing_side=76;
housing_thickness=12;
housing_corner_radius=5;
housing_mount_pitch=58;
rotor_diameter=64;
rotor_thickness=10;
rotor_centre_diameter=12; // bearing-supported shaft interface placeholder
rail_length=180;
rail_width=42;
rail_thickness=8;
slot_width=5.5;
slot_length=105;
slot_spacing=22;
carriage_length=54;
carriage_width=42;
carriage_thickness=9;
holder_hole_diameter=10.4; // clearance for 3/8-16; actual stud/washer TBD
clamp_pitch=22;
envelope=1; // 1 shows mic body and connector clearance proxies
mic="MD421"; // "SM57", "MD421", "e906"
xlr="angle"; // "straight" or "angle"; illustrative proxies
angle=0;
manual_slide=18; // distance of carriage from nominal center (preview only)
function miclen(m)=m=="SM57"?157:m=="MD421"?215:134;
function micwidth(m)=m=="SM57"?32:m=="MD421"?49:55;
function micdepth(m)=m=="SM57"?32:m=="MD421"?46:34;
function is_side(m)=m=="e906";
module rounded_plate(w,l,h,r){
  linear_extrude(height=h)
    offset(r=r) offset(delta=-r) square([w,l],center=true);
}
module capsule_cross(){
  color([1,.7,.12]) {
    cylinder(d=5,h=1.5,center=true);
    cube([16,1.5,1.5],center=true);
    cube([1.5,16,1.5],center=true);
  }
}
module housing(){
  color([.45,.53,.58]) difference(){
    rounded_plate(housing_side,housing_side,housing_thickness,housing_corner_radius);
    translate([0,0,-1]) cylinder(d=bearing_od+seat_clearance,h=bearing_width+1);
    translate([0,0,bearing_width-.01]) cylinder(d=bearing_id+shaft_clearance,h=housing_thickness+2);
    for(x=[-1,1],y=[-1,1])
      translate([x*housing_mount_pitch/2,y*housing_mount_pitch/2,-1])
        cylinder(d=5.5,h=housing_thickness+2);
  }
}
module rotor(){
  color([.67,.70,.73]) difference(){
    union(){
      cylinder(d=rotor_diameter,h=rotor_thickness);
      translate([0,0,rotor_thickness]) cylinder(d=rotor_centre_diameter,h=4);
    }
    translate([0,0,-1]) cylinder(d=bearing_id+shaft_clearance,h=rotor_thickness+6);
    for(y=[-slot_spacing/2,slot_spacing/2])
      translate([0,y,-1]) cylinder(d=5.5,h=rotor_thickness+2);
  }
}
module rail(){
  color([.63,.69,.74]) difference(){
    rounded_plate(rail_width,rail_length,rail_thickness,3);
    for(x=[-slot_spacing/2,slot_spacing/2])
      hull(){
        for(y=[-slot_length/2,slot_length/2])
          translate([x,y,-1]) cylinder(d=slot_width,h=rail_thickness+2);
      }
    for(y=[-slot_spacing/2,slot_spacing/2])
      translate([0,y,-1]) cylinder(d=5.5,h=rail_thickness+2);
  }
}
module carriage(){
  color([.16,.52,.45]) difference(){
    rounded_plate(carriage_width,carriage_length,carriage_thickness,4);
    translate([0,0,-1]) cylinder(d=holder_hole_diameter,h=carriage_thickness+2);
    for(x=[-clamp_pitch/2,clamp_pitch/2])
      translate([x,0,-1]) cylinder(d=5.5,h=carriage_thickness+2);
  }
}
module mic_proxy(){
  // Black box for clearance illustration, NOT manufacturer CAD or capsule datum.
  if(is_side(mic)){
    color([.13,.16,.18,.55]) translate([-micwidth(mic)/2,-miclen(mic)*.25,-micdepth(mic)/2])
      cube([micwidth(mic),miclen(mic),micdepth(mic)]);
    color([.85,.56,.15,.65]) translate([0,-miclen(mic)*.25-45,0])
      cube([20,70,26],center=true); // downward cable
  }else{
    color([.13,.16,.18,.55]) translate([-micwidth(mic)/2,-micdepth(mic)/2,-18])
      cube([micwidth(mic),micdepth(mic),miclen(mic)]);
    if(xlr=="straight"){
      color([.85,.56,.15,.65]) translate([0,0,miclen(mic)-18+40])
        cylinder(d=20,h=80,center=true);
    }else{
      color([.85,.56,.15,.65]){
        translate([0,0,miclen(mic)-18+13]) cylinder(d=23,h=26,center=true);
        translate([34,0,miclen(mic)-18+14]) cube([68,20,20],center=true);
      }
    }
  }
}
module assembly(){
  housing();
  translate([0,0,housing_thickness+(exploded?10:0)]) rotor();
  rotate([0,0,angle])
    translate([0,0,housing_thickness+rotor_thickness+(exploded?22:0)]){
      rail();
      translate([0,manual_slide,rail_thickness+(exploded?6:0)]){
        carriage();
        if(envelope) translate([0,0,carriage_thickness+4]){
          mic_proxy();
          capsule_cross();
        }
      }
    }
}
if(part=="housing") housing();
else if(part=="rotor") rotor();
else if(part=="rail") rail();
else if(part=="carriage") carriage();
else assembly();
