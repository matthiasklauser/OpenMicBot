// Concept only; Y is thickness axis. All inputs required.
module y_stop_mount_proxy(w,d,t,sx,sz,hole,edge){
 assert(min(w,d,t,sx,sz,hole,edge)>0);
 assert(sx>hole && sz>hole && sx+hole+2*edge<=w && sz+hole+2*edge<=d);
 difference(){translate([-w/2,0,-d/2])cube([w,t,d]);for(x=[-sx/2,sx/2])for(z=[-sz/2,sz/2])translate([x,-1,z])rotate([-90,0,0])cylinder(h=t+2,d=hole,$fn=48);}
}
