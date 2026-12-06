#!/usr/bin/env python3
"""Build unsigned Alpha48 from a verified baseline plus an asset overlay.
Use Android SDK zipalign and apksigner afterward, never an ad hoc signer."""
import argparse, hashlib, pathlib, struct, zipfile
BASE_SHA="8ec45784c48afaa3096d4c404dea4a115223d08fa86abe0174bc48c70cb2141d"
p=argparse.ArgumentParser()
p.add_argument("baseline",type=pathlib.Path)
p.add_argument("overlay",type=pathlib.Path)
p.add_argument("output",type=pathlib.Path)
a=p.parse_args()
assert hashlib.sha256(a.baseline.read_bytes()).hexdigest()==BASE_SHA,"Wrong Alpha47 baseline"
def manifest(data):
    b=bytearray(data);o=8;hits=0
    while o<len(b):
        t,h,z=struct.unpack_from('<HHI',b,o)
        assert z>=8 and o+z<=len(b)
        if t==0x102:
            ns,name,astart,asize,count,*_=struct.unpack_from('<IIHHHHHH',b,o+16)
            for i in range(count):
                pos=o+16+astart+i*asize
                ns,attr,raw,sz,zero,typ,val=struct.unpack_from('<IIIHBBI',b,pos)
                if attr==18 and val==1006148:
                    struct.pack_into('<I',b,pos+16,1006149);hits+=1
        o+=z
    assert hits==1,"Unexpected binary manifest"
    return bytes(b)
overlay={"assets/public/"+f.relative_to(a.overlay).as_posix():f for f in a.overlay.rglob("*") if f.is_file()}
assert "assets/public/lib/mathlive/mathlive.min.js" in overlay
assert "assets/public/mobile/jsx/widgets/widgets.jsx.js" in overlay
a.output.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.baseline) as src,zipfile.ZipFile(a.output,"w") as dst:
    assert src.testzip() is None
    for info in src.infolist():
        name=info.filename
        if name.startswith("META-INF/") and name.upper().endswith((".SF",".RSA",".DSA",".EC","MANIFEST.MF")):continue
        data=src.read(name)
        if name=="AndroidManifest.xml":data=manifest(data)
        elif name in overlay:data=overlay.pop(name).read_bytes()
        new=zipfile.ZipInfo(name,info.date_time)
        new.compress_type=info.compress_type;new.external_attr=info.external_attr;new.create_system=info.create_system
        dst.writestr(new,data)
    for name,file in sorted(overlay.items()):
        dst.writestr(name,file.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(a.output) as z:assert z.testzip() is None
print("Unsigned package prepared; requires zipalign and original development signing key.")
