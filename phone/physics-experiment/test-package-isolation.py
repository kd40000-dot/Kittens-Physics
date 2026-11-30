#!/usr/bin/env python3
"""CI smoke test for isolated Android identity and idempotent JS patch."""
from pathlib import Path
import tempfile
import json
import sys
from patch import patch, EXPERIMENT_ID, BASE_ID, SCRIPT_TAG

with tempfile.TemporaryDirectory() as t:
    p=Path(t)
    (p/'assets/public/phone').mkdir(parents=True)
    (p/'res/values').mkdir(parents=True)
    (p/'AndroidManifest.xml').write_text('<manifest package="'+BASE_ID+'"><application>'+
        '<activity android:name="'+BASE_ID+'.MainActivity"/>'+
        '<provider android:authorities="'+BASE_ID+'.fileprovider"/>'+
        '<provider android:authorities="'+BASE_ID+'.localnotifications.provider"/>'+
        '<provider android:authorities="'+BASE_ID+'.androidx-startup"/>'+
        '<permission android:name="'+BASE_ID+'.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"/>'+
        '</application></manifest>')
    (p/'res/values/strings.xml').write_text('<resources><string name="app_name">Kittens Game</string>'+
        '<string name="title_activity_main">Kittens Game</string></resources>')
    (p/'assets/capacitor.config.json').write_text(json.dumps({'appId':BASE_ID,'appName':'Kittens Game','plugins':{'CapacitorUpdater':{'autoUpdate':True}}}))
    html='<html><body><script type="text/javascript" src="phone/resource-event-eta.js"></script></body></html>'
    for n in ('index.html','index-mobile.html'):(p/'assets/public'/n).write_text(html)
    (p/'assets/public/phone/plan-a-phone.js').write_text('function getToken(){return (localStorage.getItem(TOKEN_KEY)||\'\').trim();}\n'
        'function setToken(token){ token=(token||\'\').trim(); localStorage.setItem(TOKEN_KEY,token); }\n'
        '  function request(req){throw new Error(\'offline\');}')
    source=Path(__file__).resolve().parent
    patch(p,source)
    patch(p,source)
    m=(p/'AndroidManifest.xml').read_text()
    assert 'package="'+EXPERIMENT_ID+'"' in m
    assert BASE_ID+'.MainActivity' in m
    assert EXPERIMENT_ID+'.fileprovider' in m and BASE_ID+'.fileprovider' not in m
    assert BASE_ID+'.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION' not in m
    for n in ('index.html','index-mobile.html'):
        assert (p/'assets/public'/n).read_text().count(SCRIPT_TAG)==1
    assert json.loads((p/'assets/capacitor.config.json').read_text())['appId']==EXPERIMENT_ID
    assert (p/'res/values/strings.xml').read_text().count('Physics Kittens Lab')==2
    assert "function getToken(){return '';" in (p/'assets/public/phone/plan-a-phone.js').read_text()
    assert 'Live Sync is disabled' in (p/'assets/public/phone/live-sync-phone.js').read_text()
print('PASS: new Android package, original Java classes, unique providers, app name, both script entry points, sync safeguards, idempotent patch')
