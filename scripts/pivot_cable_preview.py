#!/usr/bin/env python3
"""Illustrative cable path preview across yaw positions; NOT cable physics.

Uses cubic Bezier centerlines constrained by *invented* tangent guides.
Bend-radius values are geometric diagnostics of this invented curve, not
evidence that a flexible real XLR cable assumes the path or is safe.
Coordinates: x horizontal, depth away from grille, z vertical.
"""
import argparse
import json
import math

def add(a,b): return tuple(x+y for x,y in zip(a,b))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def mult(a,k): return tuple(x*k for x in a)
def length(a): return math.sqrt(sum(x*x for x in a))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],
                        a[2]*b[0]-a[0]*b[2],
                        a[0]*b[1]-a[1]*b[0])

def bezier(a,b,c,d,t):
    v=1-t
    return tuple(v**3*a[i]+3*v*v*t*b[i]+3*v*t*t*c[i]+t**3*d[i]
                 for i in range(3))

def radius_estimate(a,b,c,d,t):
    v=1-t
    one=tuple(3*(v*v*(b[i]-a[i])+2*v*t*(c[i]-b[i])+t*t*(d[i]-c[i]))
              for i in range(3))
    two=tuple(6*(v*(c[i]-2*b[i]+a[i])+t*(d[i]-2*c[i]+b[i]))
              for i in range(3))
    k=length(cross(one,two))
    return math.inf if k<1e-10 else length(one)**3/k

def route_at_angle(angle_deg, mic="md421", connector="angle",
                   pivot_distance=35, fixed=(135,160,20), slide=0,
                   first_handle=55, last_handle=55):
    # Approximate connector-port positions relative to capsule datum;
    # neither manufacturer's real mating/strain-relief envelope nor actual
    # holder orientation is represented.
    if mic=="e906": exit=(0,0,-134.1/2-65); tangent=(0,0,-1)
    else:
        rear=(157 if mic=="sm57" else 215)-18
        exit=((75 if connector=="angle" else 0),rear+(16 if connector=="angle" else 80),0)
        tangent=((1,0,0) if connector=="angle" else (0,1,0))
    rad=math.radians(angle_deg)
    def rot(p):
        return (p[0]*math.cos(rad)-p[1]*math.sin(rad),
                pivot_distance+p[0]*math.sin(rad)+p[1]*math.cos(rad),
                p[2])
    a=rot((exit[0],exit[1]+slide,exit[2]))
    t=(tangent[0]*math.cos(rad)-tangent[1]*math.sin(rad),
       tangent[0]*math.sin(rad)+tangent[1]*math.cos(rad),tangent[2])
    b=add(a,mult(t,first_handle))
    # Heuristic approach direction to fixed cable guide.
    d=fixed
    c=add(d,(0,-last_handle,0))
    return a,b,c,d

def evaluate(mic="md421",connector="angle",pivot_distance=35,slide=0,
             cabinet_width=460,cabinet_depth=300,cabinet_height=720,
             min_bend_radius=35,margin=10,angle_min=-60,angle_max=60,
             angle_samples=24,curve_samples=40,fixed_x=135,
             fixed_depth=160,fixed_height=20):
    if mic not in ("sm57","md421","e906") or connector not in ("angle","straight"):
        raise ValueError("invalid microphone or connector type")
    if min(angle_samples,curve_samples)<=0 or angle_max<angle_min:
        raise ValueError("invalid sampling")
    if min(cabinet_width,cabinet_depth,cabinet_height,min_bend_radius)<=0 or margin<0:
        raise ValueError("invalid geometry input")
    hits=set();minimum=math.inf; min_at=None;max_length=0
    for i in range(angle_samples+1):
        angle=angle_min+(angle_max-angle_min)*i/angle_samples
        control=route_at_angle(angle,mic,connector,pivot_distance,
                               (fixed_x,fixed_depth,fixed_height),slide)
        points=[bezier(*control,t/curve_samples) for t in range(curve_samples+1)]
        path_length=sum(length(sub(q,p)) for p,q in zip(points,points[1:]))
        max_length=max(max_length,path_length)
        for j,(x,depth,z) in enumerate(points):
            if abs(x)>cabinet_width/2-margin:hits.add("side enclosure")
            if depth<margin:hits.add("grille plane")
            if depth>cabinet_depth-margin:hits.add("rear enclosure")
            if abs(z)>cabinet_height/2-margin:hits.add("top/bottom enclosure")
            r=radius_estimate(*control,j/curve_samples)
            if r<minimum:minimum=r;min_at=[round(angle,2),j]
            if r<min_bend_radius:hits.add("radius below requested minimum")
    return {
        "mic":mic,"connector":connector,
        "sampled_yaw_range_deg":[angle_min,angle_max],
        "samples":(angle_samples+1)*(curve_samples+1),
        "approximate_max_centerline_length_mm":round(max_length,1),
        "approximate_min_geometric_radius_mm":round(minimum,1) if math.isfinite(minimum) else None,
        "min_radius_at_yaw_and_sample":min_at,
        "warnings":sorted(hits),
        "certified":False,
        "limitations":[
            "Hypothetical Bezier centerline, not a cable deformation model",
            "Actual XLR port orientations and original clip datum unknown",
            "Cable outside diameter and connector/strain-relief volumes excluded",
            "Only enclosure outer planes tested; drive, mic, clip and frame are excluded",
            "Bend radius is centerline curvature, NOT manufacturer cable bend rating",
            "No physical motion can be authorized from this output"],
    }

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mic",choices=["sm57","md421","e906"],default="md421")
    parser.add_argument("--connector",choices=["angle","straight"],default="angle")
    for name,val in [
        ("pivot-distance",35),("slide",0),("cabinet-width",460),
        ("cabinet-depth",300),("cabinet-height",720),
        ("min-bend-radius",35),("margin",10),("angle-min",-60),
        ("angle-max",60),("fixed-x",135),("fixed-depth",160),
        ("fixed-height",20)]:
        parser.add_argument("--"+name,type=float,default=val)
    parser.add_argument("--angle-samples",type=int,default=24)
    parser.add_argument("--curve-samples",type=int,default=40)
    v=vars(parser.parse_args())
    result=evaluate(**{k.replace("-","_"):q for k,q in v.items()})
    print(json.dumps(result,indent=2))

if __name__=="__main__":
    main()
