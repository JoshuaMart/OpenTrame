#!/bin/sh
# Creates the key that signs the published Android app. Run it once, then keep a copy of both files:
# without them, no update can be installed over a published app.
set -eu
umask 077
folder="$HOME/.android"
store="$folder/opentrame-release.keystore"
properties="$folder/opentrame-release.properties"
if [ -e "$store" ] || [ -e "$properties" ]; then
  echo "Une clé existe déjà dans $folder. Rien n’a changé." >&2
  exit 1
fi
mkdir -p "$folder"
password=$(openssl rand -hex 24)
export password
"${JAVA_HOME:+$JAVA_HOME/bin/}keytool" -genkeypair -keystore "$store" -storetype PKCS12 -storepass:env password \
  -alias opentrame -keyalg RSA -keysize 4096 -validity 10950 -dname "CN=OpenTrame"
printf 'storeFile=%s\nstorePassword=%s\nkeyAlias=opentrame\n' "$store" "$password" > "$properties"
echo "Clé créée. Gardez une copie de ces deux fichiers ailleurs que sur cet ordinateur :"
echo "$store"
echo "$properties"
