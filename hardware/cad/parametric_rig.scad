// OpenMicBot v0.7 — dimension-independent parametric cabinet/portal preview.
// All variables can be overridden with OpenSCAD -D or generated from a profile.
// Coordinates X horizontal, Y up, Z behind grille. No manufacturing approval.
// Speaker count, centers and diameter are fully configurable.
// These *illustrative geometry proxies* are NOT true speakers or linear guides.
$fn=56;
cab_width=460;
cab_height=720;
cab_depth=300;
clearance=10;
speaker_layout=[[0,-175,305],[0,175,305]];
portal_profile=20;
side_inset=18;
top_inset=18;
gantry_z=52;
bridge_depth=20;
carriage_width=70;
carriage_height=55;
stage_width=96;
stage_height=38;
stage_length=180;
cassette_width=75;
cassette_height=75;
cassette_depth=75;
x_pose=0;
y_pose=0;
z_pose=60;
a_pose=0;
show_box=true;
show_portal=true;
show_speakers=true;
show_moving_stage=true;
part="assembly";  // assembly | enclosure | portal | moving_stage
assert(cab_width>0&&cab_height>0&&cab_depth>0,"Enclosure must be positive");
assert(clearance>=0&&2*clearance<min(cab_width,min(cab_height,cab_depth)),"Invalid clearance margin");
assert(len(speaker_layout)>0,"At least one speaker required");
function portal_x()=cab_width/2-side_inset-portal_profile/2;
function portal_y()=cab_height/2-top_inset-portal_profile/2;
assert(portal_x()>portal_profile&&portal_y()>portal_profile,"Insufficient portal span");
module solid_box(center,size){
 translate([center[0]-size[0]/2,center[1]-size[1]/2,center[2]-size[2]/2])
  cube(size);
}
module walls(){
 color([.45,.52,.62,.08])solid_box([0,0,cab_depth/2],[cab_width,cab_height,cab_depth]);
 color([.60,.70,.78,.35])solid_box([0,0,0],[cab_width,cab_height,1]);
}
module speakers(){
 for(p=speaker_layout){
  color([.25,.31,.36,.78])translate([p[0],p[1],1])
   cylinder(d=p[2],h=2);
  color([.51,.64,.72,.72])translate([p[0],p[1],3])
   cylinder(d=p[2]*.32,h=2);
 }
}
module portal(){
 for(xx=[-portal_x(),portal_x()])
  color([.63,.69,.76])solid_box([xx,0,gantry_z],
   [portal_profile,2*portal_y()+portal_profile,portal_profile]);
 for(yy=[-portal_y(),portal_y()])
  color([.63,.69,.76])solid_box([0,yy,gantry_z],
   [2*portal_x()+portal_profile,portal_profile,portal_profile]);
 color([.27,.62,.55])solid_box([0,y_pose,gantry_z+portal_profile+bridge_depth/2],
  [2*portal_x()+portal_profile,portal_profile,bridge_depth]);
}
module moving_stage(){
 color([.39,.58,.67])
  solid_box([x_pose,y_pose,gantry_z+2*portal_profile+bridge_depth+portal_profile/2],
   [carriage_width,carriage_height,portal_profile]);
 color([.50,.65,.69,.65])
  solid_box([x_pose,y_pose,gantry_z+2*portal_profile+bridge_depth+stage_length/2],
   [stage_width,stage_height,stage_length]);
 color([.81,.61,.32,.7])
  solid_box([x_pose,y_pose,z_pose],
   [cassette_width,cassette_height,cassette_depth]);
 // Minimal datum arrow, not a fully mated mic or clip
 color([.48,.91,.72])translate([x_pose,y_pose,z_pose])sphere(d=9);
}
if(part=="enclosure"){walls();if(show_speakers)speakers();}
else if(part=="portal")portal();
else if(part=="moving_stage")moving_stage();
else{
 if(show_box)walls();
 if(show_speakers)speakers();
 if(show_portal)portal();
 if(show_moving_stage)moving_stage();
}
