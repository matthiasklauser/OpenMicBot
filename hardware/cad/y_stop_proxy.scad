// Review-only geometry. No fabrication defaults. Units mm, Y up.
module y_stop_proxy(lower_contact,upper_contact,below,above,center_x,center_z,carriage_width,carriage_depth,stop_width,stop_depth,stop_thickness){
 assert(upper_contact>lower_contact && below>=0 && above>=0);
 assert(carriage_width>0 && carriage_depth>0 && below+above>0);
 assert(stop_width>0 && stop_depth>0 && stop_thickness>0);
 for(y=[lower_contact,upper_contact])
 color([0.3,0.6,0.9,0.25]) translate([center_x-carriage_width/2,y-below,center_z-carriage_depth/2]) cube([carriage_width,below+above,carriage_depth]);
 color("orange") translate([center_x-stop_width/2,lower_contact-below-stop_thickness,center_z-stop_depth/2]) cube([stop_width,stop_thickness,stop_depth]);
 color("orange") translate([center_x-stop_width/2,upper_contact+above,center_z-stop_depth/2]) cube([stop_width,stop_thickness,stop_depth]);
}
// Intentionally no top-level instance: supply measured dimensions.
