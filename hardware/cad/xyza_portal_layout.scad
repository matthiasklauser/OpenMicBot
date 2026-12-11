// OpenMicBot v0.3 – complete XYZA GANTRY ENVELOPE, not production hardware.
// Coordinates: X across grille, Y vertical UP, Z away from grille.
// This model illustrates two stacked 12" cones, in-box portal, travel axes,
// compact Z stage, yaw cassette and optional microphone / XLR bounding proxy.
// All dimensions are provisional until isolation cabinet is measured.
$fn=48;
part="assembly"; // assembly | portal | moving_stage | microphone
microphone="SM57"; // SM57 | MD421 | e906
connector="right-angle"; // right-angle | straight
x_pos=0; y_pos=175; z_pos=50; yaw_deg=0;
cabinet_width=460;cabinet_height=720;cabinet_depth=300;
speaker_d=305;speaker_y=175;wall_margin=10;
frame_x=190;frame_top_y=332;frame_bottom_y=-332;
profile=20;frame_depth=52;
bridge_width=410;bridge_depth=20;
z_stage_length=180;z_stage_width=96;z_stage_height=38;
pivot_width=75;pivot_depth=75;pivot_height=60;
holder_width=42;holder_length=180;holder_height=8;
mic_len=microphone=="SM57"?157:microphone=="MD421"?215:134;
mic_w=microphone=="SM57"?32:microphone=="MD421"?49:55;
mic_thick=microphone=="SM57"?32:microphone=="MD421"?46:34;
is_side=microphone=="e906";
xlr_len=connector=="straight"?80:28;
assert(abs(x_pos)<=120&&abs(y_pos)<=240&&z_pos>=30&&z_pos<=96,"Travel pose outside illustrative limits");
assert(abs(yaw_deg)<=60,"Yaw outside illustrative range");
assert(frame_x+profile/2<cabinet_width/2-wall_margin,"Front frame exceeds cabinet width");
assert(frame_top_y+profile/2<cabinet_height/2-wall_margin,"Portal exceeds enclosure height");
module beam(x,y,z,w,h,d,col=[.52,.60,.67]){
 color(col)translate([x-w/2,y-h/2,z])cube([w,h,d]);
}
module enclosure(){
 color([.45,.53,.58,.09]) translate([-cabinet_width/2,-cabinet_height/2,0])
   cube([cabinet_width,cabinet_height,cabinet_depth]);
 color([.6,.68,.74,.5])beam(0,0,0,cabinet_width,cabinet_height,2);
 for(s=[-1,1]){
  color([.18,.21,.26,.7])
   translate([0,s*speaker_y,3])rotate([-90,0,0])cylinder(d=speaker_d,h=2);
  color([.3,.35,.39,.9])translate([0,s*speaker_y,4])
   sphere(d=90);
 }
}
module portal(){
 for(xx=[-frame_x,frame_x])
   beam(xx,0,frame_depth,profile,frame_top_y-frame_bottom_y+profile,profile);
 for(yy=[frame_bottom_y,frame_top_y])
   beam(0,yy,frame_depth,2*frame_x+profile,profile,profile);
 // X bridge moves up/down the two vertical guideways, not a fixed crossbar.
 beam(0,y_pos,frame_depth+profile,bridge_width,profile,bridge_depth,[.63,.69,.74]);
 for(xx=[-frame_x,frame_x])
   beam(xx,y_pos,frame_depth-8,43,65,20,[.21,.55,.49]);
 beam(x_pos,y_pos,frame_depth+profile+bridge_depth,70,55,18,[.30,.64,.55]);
}
module moving_stage(){
 // Stage long axis Z (normal to grille), not physically joined to base yet.
 stage_y=y_pos;
 beam(x_pos,stage_y,frame_depth+profile+bridge_depth,z_stage_width,z_stage_height,z_stage_length,[.45,.52,.62]);
 // Rod envelopes point along Z
 for(dx=[-20,20]){
 color([.80,.82,.83])translate([x_pos+dx,stage_y,frame_depth+profile+bridge_depth])
  cylinder(d=8,h=z_stage_length);
 }
 // Pivot positioned at commanded Z away from grille; assumes stage can reach.
 color([.43,.57,.60])beam(x_pos,stage_y,z_pos,pivot_width,pivot_height,pivot_depth);
 // Visible yaw hinge and holder rail, currently reference only.
 color([.78,.65,.38])translate([x_pos,stage_y,z_pos+30])
   rotate([90,0,0])cylinder(d=8,h=30,center=true);
}
module mic_proxy(){
 // Microphone local forward axis -Z, yaw about vertical Y.
 translate([x_pos,y_pos,z_pos])
 rotate([0,yaw_deg,0]){
   if(is_side){
     color([.33,.38,.43,.85])beam(0,0,0,mic_w,mic_len,mic_thick);
     color([.84,.64,.35,.85])beam(0,-mic_len/2-xlr_len/2,0,22,xlr_len,26);
   }else{
     color([.35,.41,.47,.85])beam(0,0,-18,mic_w,mic_thick,mic_len);
     color([.79,.65,.40,.85])beam(0,0,mic_len-18,22,22,xlr_len);
     if(connector=="right-angle")
       color([.80,.61,.29,.8])beam(37.5,0,mic_len-7,75,22,20);
   }
 }
}
if(part=="portal")portal();
else if(part=="moving_stage")moving_stage();
else if(part=="microphone")mic_proxy();
else {enclosure();portal();moving_stage();mic_proxy();}
