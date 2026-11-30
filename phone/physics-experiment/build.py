#!/usr/bin/env python3
"""Rebuild the side-by-side physics APK from an authorized custom phone APK.

Example:
  PHYSICS_LAB_SIGN_PASS=... python3 phone/physics-experiment/build.py \
    --base-apk /path/to/current-signed-phone.apk \
    --apktool /path/to/apktool.jar \
    --zipalign /path/to/zipalign \
    --apksigner /path/to/apksigner.jar \
    --keystore /private/kittens-custom.p12 \
    --output /tmp/Physics-Kittens-Lab.apk

The signing key and password must NOT be committed to GitHub or put in args.
No dependency on the watch project.
"""
from __future__ import annotations
import argparse
import hashlib
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from PIL import Image, ImageDraw
from patch import patch, EXPERIMENT_ID, BASE_ID

VERSION_CODE = 1007001
CERT_SHA256 = 'cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5'


def cmd(*args, **kwargs):
    subprocess.run([str(v) for v in args], check=True, **kwargs)


def icons(decoded):
    for folder in (decoded / 'res').glob('mipmap-*dpi'):
        for target in folder.glob('ic_launcher*.png'):
            width, height = Image.open(target).size
            W, H = width * 4, height * 4
            center = (W // 2, H // 2)
            if 'background' in target.stem:
                img = Image.new('RGBA', (W, H), (40, 42, 54, 255))
            else:
                img = Image.new('RGBA', (W, H), (40, 42, 54, 255)) if target.stem in ('ic_launcher', 'ic_launcher_round') else Image.new('RGBA', (W, H), (0,0,0,0))
                orbit = Image.new('RGBA', (W, H), (0,0,0,0))
                d = ImageDraw.Draw(orbit)
                rx, ry = int(W * .32), int(H * .14)
                d.ellipse((center[0]-rx, center[1]-ry, center[0]+rx, center[1]+ry), outline=(189,147,249,255), width=max(2,W//34))
                for a in (0,60,-60):
                    img.alpha_composite(orbit.rotate(a, resample=Image.Resampling.BICUBIC, center=center))
                d = ImageDraw.Draw(img)
                r = max(3, W//13)
                d.ellipse((center[0]-r,center[1]-r,center[0]+r,center[1]+r),fill=(80,250,123,255))
                r2=max(2,W//35);x=int(W*.76);y=int(H*.76)
                d.ellipse((x-r2,y-r2,x+r2,y+r2), fill=(255,184,108,255))
            if 'round' in target.stem:
                mask=Image.new('L',(W,H),0)
                ImageDraw.Draw(mask).ellipse((0,0,W-1,H-1),fill=255)
                img.putalpha(mask)
            img.resize((width,height),Image.Resampling.LANCZOS).save(target)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('base-apk','apktool','zipalign','apksigner','keystore','output'):
        p.add_argument('--'+arg,required=True,type=Path)
    p.add_argument('--key-alias', default='kittens-custom')
    a=p.parse_args()
    secret=os.getenv('PHYSICS_LAB_SIGN_PASS')
    if not secret:raise SystemExit('Set PHYSICS_LAB_SIGN_PASS from secure private source, not command-line args')
    with tempfile.TemporaryDirectory(prefix='physics-lab-build-') as temp:
        temp=Path(temp); decoded=temp/'decoded'
        cmd('java','-jar',a.apktool,'d','-s','-f','-o',decoded,a.base_apk)
        patch(decoded,Path(__file__).resolve().parent)
        meta=decoded/'apktool.yml'
        body=meta.read_text()
        body,n=re.subn(r'(?m)^  versionCode: \d+$', f'  versionCode: {VERSION_CODE}', body)
        if n!=1:raise ValueError('Missing versionCode in apktool.yml')
        meta.write_text(body)
        icons(decoded)
        unsigned=temp/'unsigned.apk';aligned=temp/'aligned.apk'
        cmd('java','-jar',a.apktool,'b',decoded,'-o',unsigned)
        cmd(a.zipalign,'-p','-f','4',unsigned,aligned)
        env=os.environ.copy();env['PHYSICS_LAB_SIGN_PASS']=secret
        cmd('java','-jar',a.apksigner,'sign','--ks',a.keystore,'--ks-type','PKCS12',
            '--ks-key-alias',a.key_alias,'--ks-pass','env:PHYSICS_LAB_SIGN_PASS',
            '--key-pass','env:PHYSICS_LAB_SIGN_PASS','--out',a.output,aligned,env=env)
        verify=subprocess.run(['java','-jar',str(a.apksigner),'verify','--print-certs','--verbose',str(a.output)],
            capture_output=True,text=True,check=True)
        if CERT_SHA256 not in verify.stdout or 'Verified using v2 scheme (APK Signature Scheme v2): true' not in verify.stdout:
            raise RuntimeError('Signer did not match the required private key / v2 signature')
        cmd(a.zipalign,'-c','-p','4',a.output)
    print('Produced signed physics experiment:',a.output)
    print('SHA256:',hashlib.sha256(a.output.read_bytes()).hexdigest())


if __name__=='__main__':
    main()
