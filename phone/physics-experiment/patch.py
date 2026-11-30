#!/usr/bin/env python3
"""Patch a decoded Kittens Game PHONE APK into a standalone physics experiment.

Run: python3 phone/physics-experiment/patch.py <decoded-apk-directory>
Requires the two tracked sibling JS files. Input should be apktool d -s output.
Does not sign APKs. Keep signing material private; preserve original DEX class names.
"""
from pathlib import Path
import json
import re
import sys

BASE_ID = 'com.nuclearunicorn.kittensgame'
EXPERIMENT_ID = 'com.balthazar.physicskittenslab'
SCRIPT_TAG = '<script type="text/javascript" src="phone/physics-lab.js"></script>'


def patch(decoded: Path, source_dir: Path):
    decoded = Path(decoded)
    manifest_path = decoded / 'AndroidManifest.xml'
    manifest = manifest_path.read_text(encoding='utf-8')
    if f'package="{BASE_ID}"' in manifest:
        manifest = manifest.replace(f'package="{BASE_ID}"', f'package="{EXPERIMENT_ID}"', 1)
    elif f'package="{EXPERIMENT_ID}"' not in manifest:
        raise ValueError('Unknown input APK package. Refusing potentially destructive patch.')
    # Never rename android:name="com.nuclearunicorn.kittensgame.MainActivity"
    # etc: those Java classes remain in the unchanged, precompiled DEX files.
    for suffix in ('.fileprovider', '.localnotifications.provider', '.androidx-startup',
                   '.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION'):
        manifest = manifest.replace(BASE_ID + suffix, EXPERIMENT_ID + suffix)
    manifest_path.write_text(manifest, encoding='utf-8')

    public = decoded / 'assets/public'
    config = decoded / 'assets/capacitor.config.json'
    cfg = json.loads(config.read_text(encoding='utf-8'))
    if cfg.get('appId') not in (BASE_ID, EXPERIMENT_ID):
        raise ValueError('Unknown Capacitor application ID')
    cfg['appId'] = EXPERIMENT_ID
    cfg['appName'] = 'Physics Kittens Lab'
    if 'CapacitorUpdater' in cfg.get('plugins', {}):
        cfg['plugins']['CapacitorUpdater']['autoUpdate'] = False
    config.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    strings_path = decoded / 'res/values/strings.xml'
    strings = strings_path.read_text(encoding='utf-8')
    for field in ('app_name','title_activity_main'):
        pattern = r'(<string name="' + field + r'">)[^<]*(</string>)'
        strings, count = re.subn(pattern, r'\g<1>Physics Kittens Lab\g<2>', strings, count=1)
        if count != 1: raise ValueError('Missing Android label: ' + field)
    strings_path.write_text(strings, encoding='utf-8')

    pdir = public / 'phone'
    pdir.mkdir(exist_ok=True)
    for name in ('physics-lab.js', 'no-live-sync.js'):
        (pdir / name).write_bytes((source_dir / name).read_bytes())
    # Replace production sync client with safe no-op implementation. It continues
    # exposing the normal JS interface but cannot pair/control the main save.
    (pdir / 'live-sync-phone.js').write_bytes((source_dir / 'no-live-sync.js').read_bytes())
    # Plan A is a separate GitHub mailbox path. Keep its in-game UI guards,
    # but disable all credentials/network synchronization in this clone too.
    plan_a_path = pdir / 'plan-a-phone.js'
    plan_a = plan_a_path.read_text(encoding='utf-8')
    prior = "function getToken(){return (localStorage.getItem(TOKEN_KEY)||'').trim();}"
    safe = "function getToken(){return ''; /* physics experiment: GitHub sync disabled */}"
    if prior in plan_a:
        plan_a = plan_a.replace(prior, safe, 1)
    elif safe not in plan_a:
        raise ValueError('Plan A token guard anchor changed; refusing unsafe build')
    prior_start = "function setToken(token){"
    if prior_start in plan_a:
        start = plan_a.index(prior_start)
        end = plan_a.index('  function request(req){', start)
        plan_a = plan_a[:start] + "function setToken(token){emit('GitHub sync is disabled in Physics Kittens Lab.',{verified:false});}\n  " + plan_a[end:]
    elif "function setToken(token){emit('GitHub sync is disabled" not in plan_a:
        raise ValueError('Plan A token setter missing')
    plan_a_path.write_text(plan_a, encoding='utf-8')
    for index_name in ('index.html','index-mobile.html'):
        p = public / index_name
        html = p.read_text(encoding='utf-8')
        if SCRIPT_TAG not in html:
            anchor = '<script type="text/javascript" src="phone/resource-event-eta.js"></script>'
            if html.count(anchor) != 1: raise ValueError('Missing event ETA script tag in '+index_name)
            html = html.replace(anchor, anchor + '\n    ' + SCRIPT_TAG, 1)
            p.write_text(html, encoding='utf-8')
        if html.count(SCRIPT_TAG) != 1: raise ValueError('Duplicate physics entry point: '+index_name)
    # Ensure all manifest providers/permissions no longer collide with base app.
    if f'package="{EXPERIMENT_ID}"' not in manifest: raise ValueError('Package not changed')
    for suffix in ('.fileprovider','.localnotifications.provider','.androidx-startup',
                   '.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION'):
        if BASE_ID + suffix in manifest: raise ValueError('Conflicting Android component: '+suffix)
    print('Patched experimental app ID, labels, provider authorities, isolated physics UI and sync guard')


if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit('Usage: patch.py <decoded-apk-directory>')
    patch(Path(sys.argv[1]), Path(__file__).resolve().parent)
