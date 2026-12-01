#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}
platform="$sdk/platforms/android-36/android.jar"
bt="$sdk/build-tools/36.0.0"
test -f "$platform"
mkdir -p build
work=$(mktemp -d "$PWD/build/tmp.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/generated" "$work/classes" "$work/dex" "$work/tests"
javac -d "$work/tests" src/main/java/com/kittensphysics/trackerprototype/Forecast.java tests/ForecastTest.java
java -cp "$work/tests" com.kittensphysics.trackerprototype.ForecastTest
"$bt/aapt2" compile --dir src/main/res -o "$work/res.zip"
"$bt/aapt2" link -I "$platform" --manifest src/main/AndroidManifest.xml --java "$work/generated" -o "$work/resources.apk" "$work/res.zip"
mapfile -d '' -t sources < <(find src/main/java "$work/generated" -name '*.java' -print0)
javac -source 8 -target 8 -bootclasspath "$platform" -d "$work/classes" "${sources[@]}"
jar cf "$work/classes.jar" -C "$work/classes" .
"$bt/d8" --lib "$platform" --min-api 26 --output "$work/dex" "$work/classes.jar"
cp "$work/resources.apk" "$work/unsigned.apk"
zip -q -j "$work/unsigned.apk" "$work/dex"/classes*.dex
"$bt/zipalign" -f 4 "$work/unsigned.apk" "$work/aligned.apk"
key="$HOME/.android/resource-tracker-prototype.keystore"
mkdir -p "$(dirname "$key")"
if [[ ! -f "$key" ]]; then
 (umask 077; keytool -genkeypair -keystore "$key" -alias prototype -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Resource Tracker Prototype' -storepass android -keypass android)
fi
"$bt/apksigner" sign --ks "$key" --ks-key-alias prototype --ks-pass pass:android --key-pass pass:android --out build/resource-tracker-prototype.apk "$work/aligned.apk"
"$bt/apksigner" verify --verbose build/resource-tracker-prototype.apk
"$bt/zipalign" -c 4 build/resource-tracker-prototype.apk
