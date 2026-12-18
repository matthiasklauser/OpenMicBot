#!/usr/bin/env python3
"""Conservative *rectangular proxy* clearance sampler; NOT a safety check.

Horizontal X, depth D from grille, vertical H down. The yaw axis is vertical.
Only exterior microphone and XLR proxy boxes are sampled; flexible cable
sweep, original holders, arm, fasteners, and collision with speakers are absent.
"""
import argparse
import json
import math
from pathlib import Path

MICROPHONES = {
    # (horizontal width, length or vertical height, depth)
    "sm57": (32, 157, 32, False),
    "md421": (49, 215, 46, False),
    "e906": (55.1, 134.1, 34, True),
}

def rectangle(x0, x1, d0, d1, h0, h1):
    return [(x,d,h) for x in (x0,x1) for d in (d0,d1) for h in (h0,h1)]

def proxy_parts(microphone, connector, slide):
    """Illustrative bounding boxes in millimeters, referenced to nominal capsule."""
    width, length, thick, side = MICROPHONES[microphone]
    if side:
        # Long e906 body is vertical and its XLR is below it.
        return {
            "mic_body": rectangle(-width/2,width/2,-thick/2+slide,thick/2+slide,-length/2,length/2),
            "xlr_proxy": rectangle(-11,11,-13+slide,13+slide,length/2,length/2+65),
        }
    rear = length-18
    result = {"mic_body": rectangle(-width/2,width/2,-18+slide,rear+slide,-thick/2,thick/2)}
    if connector == "straight":
        result["xlr_proxy"] = rectangle(-10,10,rear+slide,rear+80+slide,-10,10)
    else:
        result["xlr_proxy"] = rectangle(-11,80,rear+slide,rear+28+slide,-11,11)
    return result

def rotate(vertex, degrees, pivot_x, pivot_height, pivot_distance):
    x,depth,height = vertex
    angle = math.radians(degrees)
    return (pivot_x+x*math.cos(angle)-depth*math.sin(angle),
            pivot_distance+x*math.sin(angle)+depth*math.cos(angle),
            pivot_height+height)

def sample(config):
    p = proxy_parts(config["microphone"],config["connector"],config["manual_slide_mm"])
    ext = {"x":[float("inf"),float("-inf")],"depth":[float("inf"),float("-inf")],
           "height":[float("inf"),float("-inf")]}
    hits=set()
    samples=config["angle_samples"]
    for i in range(samples+1):
        angle=config["angle_min_deg"]+(config["angle_max_deg"]-config["angle_min_deg"])*i/samples
        for part,vertices in p.items():
            for vert in vertices:
                x,d,h=rotate(vert,angle,config["pivot_x_mm"],config["pivot_height_mm"],config["pivot_distance_mm"])
                for key,val in (("x",x),("depth",d),("height",h)):
                    ext[key][0]=min(ext[key][0],val)
                    ext[key][1]=max(ext[key][1],val)
                margin=config["margin_mm"]
                if abs(x)>config["cabinet_width_mm"]/2-margin: hits.add("left/right enclosure: "+part)
                if d<margin: hits.add("speaker grille: "+part)
                if d>config["cabinet_depth_mm"]-margin: hits.add("rear wall: "+part)
                if abs(h)>config["cabinet_height_mm"]/2-margin: hits.add("top/bottom: "+part)
    return {
        "microphone":config["microphone"],"connector":config["connector"],
        "sweep_deg":[config["angle_min_deg"],config["angle_max_deg"]],
        "enclosure_bounds_mm":{k:[round(v,1) for v in bounds] for k,bounds in ext.items()},
        "proxy_boundary_warnings":sorted(hits),
        "clearance_certified":False,
        "limitations":["manufacturer nominal mic bounding boxes","approximate XLR proxies",
                       "unknown capsule center and original clip geometry",
                       "no flexible cable path or arm/pivot collisions",
                       "sampled angles only; no continuous swept-volume guarantee"],
    }

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--microphone",choices=MICROPHONES,default="md421")
    parser.add_argument("--connector",choices=["straight","angle"],default="angle")
    parser.add_argument("--cabinet-width-mm",type=float,default=460)
    parser.add_argument("--cabinet-height-mm",type=float,default=720)
    parser.add_argument("--cabinet-depth-mm",type=float,default=300)
    parser.add_argument("--pivot-x-mm",type=float,default=0)
    parser.add_argument("--pivot-height-mm",type=float,default=0)
    parser.add_argument("--pivot-distance-mm",type=float,default=35)
    parser.add_argument("--manual-slide-mm",type=float,default=0)
    parser.add_argument("--margin-mm",type=float,default=10)
    parser.add_argument("--angle-min-deg",type=float,default=-60)
    parser.add_argument("--angle-max-deg",type=float,default=60)
    parser.add_argument("--angle-samples",type=int,default=120)
    parser.add_argument("--output",type=Path)
    args=parser.parse_args()
    c=vars(args)
    if any(c[k]<=0 for k in ("cabinet_width_mm","cabinet_height_mm","cabinet_depth_mm","angle_samples")):
        parser.error("cabinet dimensions and angle_samples must be positive")
    if c["margin_mm"]<0 or c["angle_min_deg"]>c["angle_max_deg"]:
        parser.error("invalid margin or yaw range")
    report=sample(c)
    result=json.dumps(report,indent=2)
    if args.output:
        args.output.write_text(result+"\n",encoding="utf-8")
    print(result)

if __name__=="__main__":
    main()
