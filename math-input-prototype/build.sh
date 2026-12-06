#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}
platform="$sdk/platforms/android-36/android.jar"
bt="$sdk/build-tools/36.0.0"
test -f "$platform"
bash prepare-assets.sh
work=$(mktemp -d "$PWD/build/tmp.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/classes" "$work/dex"
"$bt/aapt2" link -I "$platform" --manifest src/main/AndroidManifest.xml -A build/assets -o "$work/resources.apk"
mapfile -d '' -t sources < <(find src/main/java -name '*.java' -print0)
javac --release 8 -classpath "$platform" -d "$work/classes" "${sources[@]}"
jar cf "$work/classes.jar" -C "$work/classes" .
"$bt/d8" --lib "$platform" --min-api 26 --output "$work/dex" "$work/classes.jar"
cp "$work/resources.apk" "$work/unsigned.apk"
zip -q -j "$work/unsigned.apk" "$work/dex"/classes*.dex
"$bt/zipalign" -f 4 "$work/unsigned.apk" "$work/aligned.apk"
key="$HOME/.android/kittens-math-input-prototype.keystore"
mkdir -p "$(dirname "$key")"
if [[ ! -f "$key" ]]; then
 (umask 077; keytool -genkeypair -keystore "$key" -alias prototype -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Kittens Math Input Prototype' -storepass android -keypass android)
fi
"$bt/apksigner" sign --ks "$key" --ks-key-alias prototype --ks-pass pass:android --key-pass pass:android --out build/kittens-math-input-prototype.apk "$work/aligned.apk"
"$bt/apksigner" verify --verbose build/kittens-math-input-prototype.apk
"$bt/zipalign" -c 4 build/kittens-math-input-prototype.apk
"$bt/aapt2" dump permissions build/kittens-math-input-prototype.apk | tee "$work/permissions.txt"
if grep -q 'android.permission.INTERNET' "$work/permissions.txt"; then exit 1; fi
unzip -tq build/kittens-math-input-prototype.apk
unzip -l build/kittens-math-input-prototype.apk | grep -E 'assets/vendor/mathlive/(mathlive.min.js|fonts/.*woff2)' 
