// OpenMicBot compact Z-distance stage – parametric ENVELOPE v0.2.5
// X left/right, Y from grille toward room, Z up. Motor alongside screw.
// This is a concept, NOT a working printed linear stage.
$fn=64;
part="assembly";  // assembly | base | carriage | rod_clamp
travel=85;         // command range proxy, not verified usable stroke
position=30;       // 0..travel distance from home
base_length=180;   // Y depth envelope
base_width=96;     // X width with side motor
base_thickness=8;
rod_spacing=40;
rod_d=8;           // candidate salvaged Prusa steel rods
rod_length=160;
lead_d=8;          // candidate printer lead screw
lead_x=0;
rod_axis_height=23;
carriage_length=55;
carriage_width=62;
carriage_thickness=10;
carriage_height=30;
motor_side=42;     // NEMA17 bounding box, verify real motor
motor_length=40;
motor_x=69;        // motor body outside slide, parallel to Y
motor_y=135;       // illustrative far-end mount
limit_switch_size=[20,11,7]; // no connector or mount modeled
rod_clamp_side=17;
rod_clamp_width=17;
stop_margin=10;
assert(position>=0 && position<=travel,"Position outside visual reference stroke");
assert(rod_length>travel+carriage_length+2*stop_margin,
  "Rod insufficient for target stroke + carriage + stops");
assert(base_length>=rod_length+10,"Base does not contain reference rod");
assert(rod_spacing>rod_d+10,"Rods too close");
assert(abs(motor_x)-motor_side/2>carriage_width/2,
  "Side motor overlaps moving carriage width");
assert(motor_y-motor_length>rod_length/2,
  "Motor housing must remain outside the rod endpoint at this layout");
module rect(w,l,h){translate([-w/2,-l/2,0])cube([w,l,h]);}
module base(){
  color([.6,.67,.73])rect(base_width,base_length,base_thickness);
  for(x=[-rod_spacing/2,rod_spacing/2]){
    color([.40,.47,.54]) translate([x,0,base_thickness])
      rect(rod_clamp_width,rod_length+12,3);
  }
}
module rod_clamp(){
  color([.18,.52,.45])
   difference(){
     rect(rod_clamp_side,rod_clamp_width,rod_axis_height-base_thickness+rod_d/2+3);
     translate([0,0,rod_axis_height-base_thickness]) rotate([90,0,0])
       cylinder(d=rod_d+0.3,h=rod_clamp_width+2,center=true);
   }
}
module slide(){
  for(x=[-rod_spacing/2,rod_spacing/2]){
    color([.75,.79,.83])translate([x,-rod_length/2,rod_axis_height])
      rotate([-90,0,0]) cylinder(d=rod_d,h=rod_length);
    for(y=[-rod_length/2+6,rod_length/2-6])
      translate([x,y,base_thickness])rod_clamp();
  }
  color([.84,.70,.42]) translate([lead_x,-rod_length/2,rod_axis_height])
    rotate([-90,0,0]) cylinder(d=lead_d,h=rod_length);
}
module carriage(){
  color([.16,.52,.45]) translate([0,-rod_length/2+carriage_length/2+
    stop_margin+position,rod_axis_height+rod_d/2])
      rect(carriage_width,carriage_length,carriage_thickness);
  // screw nut proxy; no exact threads/bearings
  color([.84,.70,.42])translate([0,-rod_length/2+carriage_length/2+
    stop_margin+position,rod_axis_height])
       sphere(d=14);
}
module motor(){
  // NEMA17 envelope side-by-side, parallel to guide axis
  color([.32,.37,.45])translate([motor_x,motor_y,rod_axis_height])
    rotate([90,0,0]) rect(motor_side,motor_side,motor_length);
  color([.75,.76,.78]) translate([motor_x,motor_y-motor_length,
    rod_axis_height]) rotate([90,0,0]) cylinder(d=5,h=16);
  // The motor axle and lead-screw would need pulleys in the same X-Z plane.
  // Belt, driven screw bearing, nut and tensioner are NOT modeled.
  color([.29,.57,.53,.6]) translate([motor_x,motor_y-motor_length-13,
    rod_axis_height]) rotate([90,0,0]) cylinder(d=15,h=8);
  color([.29,.57,.53,.6]) translate([0,rod_length/2+5,
    rod_axis_height]) rotate([90,0,0]) cylinder(d=28,h=8);
}
module home_switch(){
 color([.8,.33,.31]) translate([rod_spacing/2+5,
  -rod_length/2+16,base_thickness])
   cube(limit_switch_size);
}
module assembly(){
 base();
 slide();
 carriage();
 motor();
 home_switch();
}
if(part=="base") base();
else if(part=="carriage") carriage();
else if(part=="rod_clamp") rod_clamp();
else assembly();
