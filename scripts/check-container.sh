#!/bin/sh
# Exercise an already built image with no host ports, network access or secrets.
set -eu
container=$(docker run -d --network none --read-only --cap-drop ALL --security-opt no-new-privileges -e PORT=3100 "${1:-portfolio:local}")
cleanup() {
  if [ "$?" -ne 0 ]; then docker logs "$container"; fi
  docker stop -t 3 "$container" >/dev/null
  docker rm "$container" >/dev/null
}
trap cleanup EXIT
docker exec -i "$container" node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {setTimeout as delay} from "node:timers/promises";
assert.notEqual(process.getuid(),0);
for(const path of [".env.local",".git","src","node_modules/playwright"])assert(!existsSync(path),path);
const origin="http://127.0.0.1:"+process.env.PORT;
for(let attempt=0;attempt<30;attempt++){
  if(await fetch(origin+"/robots.txt").then(r=>r.ok).catch(()=>false))break;
  await delay(500);
}
for(const [path,marker] of [
  ["/gui","Texas Precious Metals"],["/cli","Welcome to willos"],["/resume","Senior Software Engineer"],
  ["/diagrams","Architecture diagrams"],["/projects/billing","Synthetic benchmark"],
  ["/resume.pdf","%PDF"],["/images/portrait/will-400.webp","RIFF"],["/sitemap.xml","/journal"]
]){
  const response=await fetch(origin+path);
  assert.equal(response.status,200,path);
  assert((await response.text()).includes(marker),path);
  console.log("OK",path);
}
NODE
