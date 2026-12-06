#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
npm pack mathlive@0.111.4 --ignore-scripts --pack-destination "$work" --json > "$work/package.json"
cat "$work/package.json" | node -e 'let s="";process.stdin.on("data",d=>s+=d);process.stdin.on("end",()=>{const p=JSON.parse(s)[0];if(p.name!=="mathlive"||p.version!=="0.111.4"||!p.integrity)process.exit(1);console.log("Pinned package integrity:",p.integrity);});'
tar -xzf "$work/mathlive-0.111.4.tgz" -C "$work"
node -e 'const p=require(process.argv[1]);if(p.version!=="0.111.4"||p.license!=="MIT")process.exit(1)' "$work/package/package.json"
mkdir -p build/assets
cp -R src/main/assets/. build/assets/
vendor=build/assets/vendor/mathlive
mkdir -p "$vendor"
test -f "$work/package/mathlive.min.js"
test -d "$work/package/fonts"
cp "$work/package/mathlive.min.js" "$vendor/"
cp -R "$work/package/fonts" "$vendor/"
if [[ -d "$work/package/sounds" ]]; then cp -R "$work/package/sounds" "$vendor/"; fi
find "$work/package" -maxdepth 1 -iname 'license*' -exec cp '{}' "$vendor/" \;
test -n "$(find "$vendor" -maxdepth 1 -iname 'license*' -print -quit)"
test -n "$(find "$vendor/fonts" -name '*.woff2' -print -quit)"
node --check build/assets/app.js
