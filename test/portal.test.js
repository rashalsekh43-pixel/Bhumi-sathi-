import test from "node:test";
import assert from "node:assert/strict";
import { publicLink } from "../functions/api/portal.js";
import { readFileSync } from "node:fs";
const base="https://banglarbhumi.gov.in/BanglarBhumi/Home.action";
test("only recognized public official landing pages",()=>{
  assert.deepEqual(publicLink("RORRequest.action",base),["ror","/BanglarBhumi/RORRequest.action"]);
  for(const href of ["https://example.com/BanglarBhumi/RORRequest.action","javascript:void(0)","RORRequest.action?session=1","Submit.action","http://banglarbhumi.gov.in/BanglarBhumi/RORRequest.action","RORRequest.action;jsessionid=123"])
    assert.equal(publicLink(href,base),undefined);
});
test("install icons match the app manifest",()=>{
 const manifest=JSON.parse(readFileSync("web/app.webmanifest"));
 for(const icon of manifest.icons){
   const bytes=readFileSync("web/"+icon.src);
   assert.equal(bytes.readUInt32BE(16)+"x"+bytes.readUInt32BE(20),icon.sizes);
 }
});
