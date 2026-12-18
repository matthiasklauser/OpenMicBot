#!/usr/bin/env python3
"""Internal proxy collision sampler for the single-microphone yaw pivot.

Exact 2D oriented-rectangle overlap (SAT), with Z-height overlap.
Bodies are hypothetical boxes; real holder/drive geometry is not included.
A clear report is NOT a safe motion approval.
"""
import argparse
import json
import math

STATIC={
    "bearing_cassette":(0,0,75,75,0,60),
    "driven_pulley_bounding_box":(0,0,40.2,40.2,64,73),
    "fixed_motor_body":(85,0,42,42,21,61),
    "motor_pulley_bounding_box":(85,0,14.73,14.73,64,73)
}

def moved_rect(cx,cy,width,depth,angle):
    a=math.radians(angle)
    c,s=math.cos(a),math.sin(a)
    return [(cx+u*c-v*s,cy+u*s+v*c)
            for u,v in ((-width/2,-depth/2),(width/2,-depth/2),
                        (width/2,depth/2),(-width/2,depth/2))]

def aabb_rect(cx,cy,width,depth):
    return moved_rect(cx,cy,width,depth,0)

def poly_overlap(poly1,poly2):
    # Separating-axis theorem. Touching edges are not counted as penetration.
    for poly in (poly1,poly2):
        for i in range(len(poly)):
            x1,y1=poly[i]
            x2,y2=poly[(i+1)%len(poly)]
            axis=(y1-y2,x2-x1)
            p=[a*axis[0]+b*axis[1] for a,b in poly1]
            q=[a*axis[0]+b*axis[1] for a,b in poly2]
            if min(max(p),max(q))<=max(min(p),min(q)):
                return False
    return True

def rotate_center(x,y,angle):
    a=math.radians(angle)
    return x*math.cos(a)-y*math.sin(a), x*math.sin(a)+y*math.cos(a)

def mic_boxes(mic,connector,slide,z_capsule=144):
    if mic=="e906":
        # e906 has body height 134.1 mm centered on capsule datum.
        half_height=134.1/2
        bottom=z_capsule-half_height
        boxes={"mic_body":(0,slide,55.1,34,bottom,z_capsule+half_height)}
        if connector=="straight":
            boxes["xlr_proxy"]=(0,slide,20,24,bottom-55,bottom)
        else:
            boxes["xlr_proxy"]=(0,slide,22,24,bottom-28,bottom)
            boxes["angled_cable_exit"]=(37.5,slide,75,20,bottom-28,bottom-6)
        return boxes
    length=157 if mic=="sm57" else 215
    width=32 if mic=="sm57" else 49
    thick=32 if mic=="sm57" else 46
    boxes={"mic_body":(0,slide+length/2-18,width,length,
                        z_capsule-thick/2,z_capsule+thick/2)}
    if connector=="straight":
        boxes["xlr_proxy"]=(0,slide+length-18+40,20,80,
                            z_capsule-11,z_capsule+11)
    else:
        boxes["xlr_proxy"]=(0,slide+length-18+14,22,28,
                            z_capsule-11,z_capsule+11)
        boxes["angled_cable_exit"]=(37.5,slide+length-6,75,20,
                                     z_capsule-11,z_capsule+11)
    return boxes

def evaluate(mic="e906",connector="angle",slide=0,angle_min=-60,
             angle_max=60,samples=120,z_capsule=144,height_lift=0):
    if mic not in ("e906","sm57","md421") or connector not in ("angle","straight"):
        raise ValueError("invalid microphone or connector")
    if samples<1 or angle_max<angle_min:
        raise ValueError("invalid angular sampling")
    boxes=mic_boxes(mic,connector,slide,z_capsule+height_lift)
    warnings=set()
    examples=[]
    for i in range(samples+1):
        angle=angle_min+(angle_max-angle_min)*i/samples
        for moving_name,(cx,cy,w,d,z1,z2) in boxes.items():
            a,b=rotate_center(cx,cy,angle)
            moving=moved_rect(a,b,w,d,angle)
            for fixed_name,(sx,sy,sw,sd,fz1,fz2) in STATIC.items():
                if min(z2,fz2)<=max(z1,fz1):continue
                if poly_overlap(moving,aabb_rect(sx,sy,sw,sd)):
                    tag=moving_name+" intersects "+fixed_name
                    if tag not in warnings:
                        examples.append({"collision":tag,"yaw_deg":round(angle,2)})
                    warnings.add(tag)
            # Rail follows yaw angle with the microphone, at Z=109..117 mm.
            rail=moved_rect(0,0,42,180,angle)
            if min(z2,117)>max(z1,109) and poly_overlap(moving,rail):
                tag=moving_name+" intersects rotating_adjustment_rail"
                if tag not in warnings:
                    examples.append({"collision":tag,"yaw_deg":round(angle,2)})
                warnings.add(tag)
    return {"mic":mic,"connector":connector,"angle_deg":[angle_min,angle_max],
            "samples":samples+1,"z_capsule_mm":z_capsule,
            "height_lift_mm":height_lift,
            "internal_proxy_clashes":sorted(warnings),
            "first_detected_samples":examples,
            "certified":False,
            "limitations":["only rectangular body approximations",
                           "holder, GT2 belt, guide bearings, wires, original XLR and cabin not modeled",
                           "not a continuous sweep, no clearance margin",
                           "no validated reference datums or physically measured parts"]}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--mic",choices=["sm57","md421","e906"],default="e906")
    p.add_argument("--connector",choices=["straight","angle"],default="angle")
    p.add_argument("--slide",type=float,default=0)
    p.add_argument("--angle-min",type=float,default=-60)
    p.add_argument("--angle-max",type=float,default=60)
    p.add_argument("--samples",type=int,default=120)
    p.add_argument("--z-capsule",type=float,default=144)
    p.add_argument("--height-lift",type=float,default=0)
    args=p.parse_args()
    print(json.dumps(evaluate(**{k.replace("-","_"):v for k,v in vars(args).items()}),indent=2))

if __name__=="__main__":
    main()
