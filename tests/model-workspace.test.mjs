import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("application, Worker and local Blender importer are valid JavaScript", () => {
  const app = read("app.js");
  const worker = read("cloudflare/jpl-proxy.js");
  const importer = read("vendor/blend-importer.js");
  const parser = read("vendor/blend-parser.js");
  assert.doesNotThrow(() => new Function(app));
  assert.doesNotThrow(() => new Function(worker.replace("export default {", "return {")));
  const importerScript = importer
    .replace(/^import .*;$/gm, "")
    .replace(/export function /g, "function ")
    .replace(/export async function /g, "async function ")
    .replace(/export const /g, "const ");
  assert.doesNotThrow(() => new Function("THREE", "parser", importerScript));
  assert.doesNotThrow(() => new Function(parser.replace("export default return_object;", "return return_object;")));
  assert.doesNotMatch(parser, /\bdebugger\b/);
});

test("NASA Deep Impact and Wrench records point to model-specific sources", () => {
  const index = JSON.parse(read("data/nasa-model-index.json"));
  const deepImpact = index.files.filter(item => /deep impact|epoxi/i.test(item.name));
  assert.equal(deepImpact.length, 3);
  assert.ok(deepImpact.every(item => item.sourceUrl === "https://science.nasa.gov/3d-resources/deep-impact/"));

  const wrenches = index.files.filter(item => /wrench/i.test(item.name));
  const stl = wrenches.filter(item => item.format === "STL");
  const glb = wrenches.filter(item => item.format === "GLB");
  assert.equal(stl.length, 1, "duplicate Wrench STL records must not be listed twice");
  assert.equal(stl[0].name, "ISS 3D-printed Wrench");
  assert.equal(stl[0].sourceUrl, "https://science.nasa.gov/3d-resources/wrench-2/");
  assert.match(stl[0].file, /International%20Space%20Station%20Tools\/wrench\.stl$/);
  assert.equal(glb.length, 1);
  assert.equal(glb[0].name, "Wrench (GLB model)");
  assert.equal(glb[0].kind, "Tool / mission hardware");
  assert.equal(glb[0].sourceUrl, "https://science.nasa.gov/3d-resources/wrench-2/");
});

test("NASA source links use official NASA pages rather than GitHub repository folders", () => {
  const index = JSON.parse(read("data/nasa-model-index.json"));
  const byId = new Map(index.files.map(item => [item.id, item]));
  const expected = {
    "nasa-auto-6779e0fd7d41": "https://science.nasa.gov/3d-resources/curiosity-scarescrow-test-rover/",
    "nasa-auto-fae6c14137ae": "https://science.nasa.gov/3d-resources/g292-01-8-supernova-remnant/",
    "nasa-auto-7f1f2a785853": "https://science.nasa.gov/3d-resources/gateway-lunar-space-station/",
    "nasa-auto-62d260861742": "https://science.nasa.gov/3d-resources/pioneer/",
    "nasa-auto-164dd4594a7b": "https://science.nasa.gov/3d-resources/",
    "nasa-auto-3159443bc1e2": "https://science.nasa.gov/mission/sdo/",
    "nasa-auto-e3bd379865ff": "https://science.nasa.gov/earth/earth-observatory/solar-radiation-and-climate-experiment-sorce-fact-sheet/",
    "nasa-auto-f4f7e17d18c2": "https://science.nasa.gov/3d-resources/",
    "nasa-auto-e581425c8d36": "https://science.nasa.gov/mission/stereo/",
    "nasa-auto-ae543fdbdccb": "https://science.nasa.gov/3d-resources/solar-and-heliospheric-observatory-soho/",
    "nasa-auto-5f06eab80de7": "https://science.nasa.gov/3d-resources/x-57-maxwell/",
    "nasa-auto-1b9a809402d2": "https://science.nasa.gov/3d-resources/x-57-maxwell/",
    "nasa-auto-74bc0bbbc9d0": "https://science.nasa.gov/3d-resources/curiosity-landing-site/",
    "nasa-auto-64780f1e28d6": "https://science.nasa.gov/3d-resources/curiosity-rover-path/",
    "nasa-auto-598a68f4b58d": "https://science.nasa.gov/3d-resources/gale-crater/",
    "nasa-auto-ccb45d9c34c3": "https://science.nasa.gov/3d-resources/linne-crater/",
    "nasa-auto-439c1921ce5a": "https://science.nasa.gov/3d-resources/mars-trek-inside-gale-crater/",
    "nasa-auto-96407e3e20a6": "https://science.nasa.gov/3d-resources/mars-spirit-landing-site/",
    "nasa-auto-68dc14b2f6b0": "https://science.nasa.gov/3d-resources/mars-spirit-rover-path/",
    "nasa-auto-ce50399914d8": "https://science.nasa.gov/3d-resources/mars-tharsis/",
    "nasa-auto-94435a690d2b": "https://science.nasa.gov/3d-resources/mars-trek-valles-marineris/",
    "nasa-auto-c580ba647024": "https://science.nasa.gov/3d-resources/mars-valles-marineris-c/",
    "nasa-auto-385bd61c5494": "https://science.nasa.gov/3d-resources/mars-valles-marineris/",
    "nasa-auto-1e0e36115cea": "https://science.nasa.gov/3d-resources/mars-valles-marineris/",
    "nasa-auto-f75c3135019f": "https://science.nasa.gov/3d-resources/mars-valles-marineris/",
    "nasa-auto-ed59ef8f86ff": "https://science.nasa.gov/3d-resources/mars-trek-victoria-crater/",
    "nasa-auto-ee89f1e3db79": "https://science.nasa.gov/3d-resources/moon-aristarchus-region/",
    "nasa-auto-1290df0fc033": "https://science.nasa.gov/3d-resources/moon-copernicus-crater/",
    "nasa-auto-cd819130e643": "https://science.nasa.gov/3d-resources/moon-gassendi-crater/",
    "nasa-auto-6ba7dbf39798": "https://science.nasa.gov/3d-resources/moon-mount-hadley/",
    "nasa-auto-1c395de28d7a": "https://science.nasa.gov/3d-resources/moon-tycho/",
    "nasa-auto-df9141da74d9": "https://science.nasa.gov/3d-resources/opportunity-landing-site/"
  };
  for (const [id, url] of Object.entries(expected)) assert.equal(byId.get(id)?.sourceUrl, url, id);
});

test("STL conversion is launched from the View Details header, not collection cards", () => {
  const app = read("app.js");
  const html = read("index.html");
  assert.doesNotMatch(app, /data-convert-model|data-convert-archive/);
  assert.match(app, /detail-convert-stl/);
  assert.match(app, /supportsStlConversion\(model\.format\)/);
  assert.match(html, /class="detail-title-line"/);
  assert.match(html, /id="detail-convert-stl"/);
  assert.match(app, /archiveCardNote/);
  assert.match(app, /data-open-counterpart/);
  assert.match(app, /async function convertActiveModelToStl/);
  assert.match(app, /action","describe"/);
  assert.match(html, /id="scaling-convert-stl"/);
  assert.match(html, /id="scaling-model-description"/);
  assert.match(html, /\.blend/);
  assert.match(html, /\.step/);
});

test("compressed STEP format labels are normalized before loader dispatch", () => {
  const app = read("app.js");
  const start = app.indexOf("function normalizeConversionFormat(");
  const end = app.indexOf("\nfunction supportsStlConversion", start);
  assert.ok(start >= 0 && end > start, "format normalizer must be defined");
  const normalize = new Function(app.slice(start, end) + "\nreturn normalizeConversionFormat;")();
  assert.equal(normalize("STEP (GZIP)"), "STEP");
  assert.equal(normalize("STEP GZ"), "STEP");
  assert.equal(normalize("STEP"), "STEP");
  assert.equal(normalize("BLEND"), "BLEND");
});

test("failed OpenCascade initialization can be retried", () => {
  const app = read("app.js");
  assert.match(app, /occtPromise=attempt\.catch\(error=>\{occtPromise=null;occtScriptPromise=null;throw error;\}\)/);
});

test("Worker only proxies newly supported geometry extensions from approved hosts", () => {
  const worker = read("cloudflare/jpl-proxy.js");
  assert.match(worker, /\["blend", "application\/octet-stream"\]/);
  assert.match(worker, /\["step", "application\/step"\]/);
  assert.match(worker, /\["fbx", "application\/octet-stream"\]/);
  assert.match(worker, /\["gz", "application\/gzip"\]/);
  assert.match(worker, /const DESCRIPTION_HOSTS = new Set/);
  assert.match(worker, /action"\) === "describe"/);
  assert.match(worker, /file format does not establish the object\x27s real-world scale/);
});

test("BLEND importer supports Zstandard and gzip compressed projects", () => {
  const importer = read("vendor/blend-importer.js");
  assert.match(importer, /fzstd@0\.1\.1/);
  assert.match(importer, /DecompressionStream\(["\']gzip["\']\)/);
  assert.match(importer, /export function createObjects/);
});

test("BLEND header validation distinguishes valid, truncated, HTML and unsupported headers",()=>{
 const source=read("vendor/blend-importer.js"),start=source.indexOf("export function inspectBlendHeader("),end=source.indexOf("\nasync function readLimitedStream",start);
 assert.ok(start>=0&&end>start);
 const inspect=new Function(source.slice(start,end).replace("export function ","function ")+"\nreturn inspectBlendHeader;")();
 const valid=new TextEncoder().encode("BLENDER-v405").buffer;
 assert.deepEqual(inspect(valid),{version:"4.5",versionCode:"405",pointerSize:8,endian:"little"});
 const bigEndian=new TextEncoder().encode("BLENDER-V405").buffer;
 assert.equal(inspect(bigEndian).endian,"big");
 assert.throws(()=>inspect(new ArrayBuffer(8)),/BLEND_INVALID_HEADER/);
 assert.throws(()=>inspect(new TextEncoder().encode("<html>error!!").buffer),/BLEND_NOT_A_FILE/);
 assert.throws(()=>inspect(new TextEncoder().encode("NOTBLENDxxxx").buffer),/BLEND_INVALID_HEADER/);
});

test("BLEND decompression and parsing enforce bounded, validated input",()=>{
 const importer=read("vendor/blend-importer.js"),app=read("app.js"),parser=read("vendor/blend-parser.js");
 assert.match(importer,/MAX_BLEND_BYTES = 75 \* 1024 \* 1024/);
 assert.match(importer,/readLimitedStream\(new Blob\(\[buffer\]\)\.stream\(\)\.pipeThrough\(new DecompressionStream\("gzip"\)\), MAX_BLEND_BYTES\)/);
 assert.match(importer,/BLEND_DECOMPRESSION_FAILED/);
 assert.match(importer,/BLEND_UNSUPPORTED_ENDIAN/);
 assert.match(app,/Content-Length/);
 assert.match(app,/BLEND_TOO_LARGE/);
 assert.match(parser,/ERROR = null;/);
});

test("BLEND loader can skip invalid objects while preserving valid mesh objects",()=>{
 const importer=read("vendor/blend-importer.js"),app=read("app.js");
 assert.match(importer,/createObjects\(file, options = \{\}\)/);
 assert.match(importer,/options\.onMeshError\(diagnostic\)/);
 assert.match(app,/createObjects\(parsed\.file,\{onMeshError:diagnostic=>meshDiagnostics\.push\(diagnostic\),onAnnotationExcluded:diagnostic=>annotationDiagnostics\.push\(diagnostic\)\}\)/);
 assert.match(app,/loaded .* valid mesh\(es\); skipped .* invalid mesh object\(s\)/);
 assert.match(app,/BLEND_NO_VALID_MESH/);
 assert.match(app,/missing topology is never invented/);
});

test("source descriptions are included only when they identify the selected model", () => {
  const worker = read("cloudflare/jpl-proxy.js");
  const start = worker.indexOf("function sourceDescriptionMatchesModel(");
  const end = worker.indexOf("\nasync function describeArchiveModel", start);
  assert.ok(start >= 0 && end > start, "model identity matcher must exist");
  const matcher = new Function(worker.slice(start, end) + "\nreturn sourceDescriptionMatchesModel;")();

  const genericSpaceRadar = {
    title: "Space Radar",
    summary: "One of Space Radar's own 3D models of a spacecraft, to turn and zoom. Made to be embedded: see models.spaceradar.ai for the catalog."
  };
  assert.equal(matcher("Deep Impact", genericSpaceRadar), false);
  assert.equal(matcher("Apollo Csm", genericSpaceRadar), false);

  const deepImpactPage = {
    title: "Deep Impact / EPOXI",
    summary: "The Deep Impact spacecraft mission and its EPOXI extended mission."
  };
  assert.equal(matcher("Deep Impact", deepImpactPage), true);
  assert.equal(matcher("EPOXI", deepImpactPage), true);
  assert.equal(matcher("Didymos", deepImpactPage), false);
});

test("generated descriptions never append conflicting free-text model kinds", () => {
  const worker = read("cloudflare/jpl-proxy.js");
  assert.match(worker, /Do not mix free-text "kind" labels/);
  assert.match(worker, /Matching original source page summary/);
});

test("NASA satellite models are classified as spacecraft, not planetary surface features", () => {
 const index=JSON.parse(read("data/nasa-model-index.json"));const byId=new Map(index.files.map(item=>[item.id,item]));
 for(const id of ["nasa-auto-8bb9044d2bf0","nasa-auto-9939a1032569","nasa-auto-68ce25824a7a","nasa-auto-d0ea1fde4097","nasa-auto-311a2780b948","nasa-auto-420d5ed71dcd","nasa-auto-75cc8e54cb2c"])assert.equal(byId.get(id)?.category,"spacecraft",id);
});
test("NASA terrain cross-listings reuse the verified original source page", () => {
 const index=JSON.parse(read("data/nasa-model-index.json"));const byId=new Map(index.files.map(item=>[item.id,item]));
 for(const [id,url] of Object.entries({"nasa-auto-74bc0bbbc9d0":"https://science.nasa.gov/3d-resources/curiosity-landing-site/","nasa-auto-64780f1e28d6":"https://science.nasa.gov/3d-resources/curiosity-rover-path/","nasa-auto-598a68f4b58d":"https://science.nasa.gov/3d-resources/gale-crater/","nasa-auto-ccb45d9c34c3":"https://science.nasa.gov/3d-resources/linne-crater/","nasa-auto-439c1921ce5a":"https://science.nasa.gov/3d-resources/mars-trek-inside-gale-crater/","nasa-auto-96407e3e20a6":"https://science.nasa.gov/3d-resources/mars-spirit-landing-site/","nasa-auto-68dc14b2f6b0":"https://science.nasa.gov/3d-resources/mars-spirit-rover-path/","nasa-auto-ce50399914d8":"https://science.nasa.gov/3d-resources/mars-tharsis/","nasa-auto-94435a690d2b":"https://science.nasa.gov/3d-resources/mars-trek-valles-marineris/","nasa-auto-c580ba647024":"https://science.nasa.gov/3d-resources/mars-valles-marineris-c/","nasa-auto-385bd61c5494":"https://science.nasa.gov/3d-resources/mars-valles-marineris/","nasa-auto-1e0e36115cea":"https://science.nasa.gov/3d-resources/mars-valles-marineris/","nasa-auto-f75c3135019f":"https://science.nasa.gov/3d-resources/mars-valles-marineris/","nasa-auto-ed59ef8f86ff":"https://science.nasa.gov/3d-resources/mars-trek-victoria-crater/","nasa-auto-ee89f1e3db79":"https://science.nasa.gov/3d-resources/moon-aristarchus-region/","nasa-auto-1290df0fc033":"https://science.nasa.gov/3d-resources/moon-copernicus-crater/","nasa-auto-cd819130e643":"https://science.nasa.gov/3d-resources/moon-gassendi-crater/","nasa-auto-6ba7dbf39798":"https://science.nasa.gov/3d-resources/moon-mount-hadley/","nasa-auto-1c395de28d7a":"https://science.nasa.gov/3d-resources/moon-tycho/","nasa-auto-df9141da74d9":"https://science.nasa.gov/3d-resources/opportunity-landing-site/"})){assert.equal(byId.get(id)?.sourceUrl,url,id);const cross=byId.get(id+"-heightmap");if(cross)assert.equal(cross.sourceUrl,url,id+"-heightmap");}
});
test("NASA source resolver never substitutes a GitHub mirror folder for a source page", () => {
 const app=read("app.js");assert.match(app,/model\.sourcePageUrl=verifiedPage\|\|suppliedNasaPage\|\|"https:\/\/science\.nasa\.gov\/3d-resources\//);
});

test("NASA Pahrump Hills source records use the official NASA catalogue when no model detail page is verified", () => {
 const index=JSON.parse(read("data/nasa-model-index.json"));const byId=new Map(index.files.map(item=>[item.id,item]));
 for(const id of ["nasa-auto-054edfd18207","nasa-auto-d4c3298e3f16"])assert.equal(byId.get(id)?.sourceUrl,"https://science.nasa.gov/3d-resources/",id);
});

test("Pahrump Hills terrain cross-listings do not retain GitHub source folders", () => {
 const index=JSON.parse(read("data/nasa-model-index.json"));const byId=new Map(index.files.map(item=>[item.id,item]));
 for(const id of ["nasa-auto-054edfd18207-heightmap","nasa-auto-d4c3298e3f16-heightmap"])assert.equal(byId.get(id)?.sourceUrl,"https://science.nasa.gov/3d-resources/",id);
});


test("terrain collection uses its editorial public name and preserves its stable route key",()=>{const app=read("app.js"),html=read("index.html");assert.match(app,/"height-maps":\{title:"Terrain data & printable terrain"/);assert.match(html,/data-category="height-maps"[\s\S]*?Terrain data &amp; printable terrain/);});
test("NASA terrain cross-listings are visible on cards and detail pages",()=>{const app=read("app.js"),html=read("index.html");assert.match(app,/function findCrossListedModel\(model\)/);assert.match(app,/Also in:/);assert.match(app,/#detail-cross-listings/);assert.match(html,/id="detail-cross-listings"/);const start=app.indexOf("function findCrossListedModel("),end=app.indexOf("\nfunction describeOriginalScale",start);const find=new Function("MODELS",app.slice(start,end)+"\nreturn findCrossListedModel;")([{id:"nasa-auto-74bc0bbbc9d0",category:"planetary"},{id:"nasa-auto-74bc0bbbc9d0-heightmap",category:"height-maps"}]);assert.equal(find({id:"nasa-auto-74bc0bbbc9d0",category:"planetary"}).category,"height-maps");assert.equal(find({id:"nasa-auto-74bc0bbbc9d0-heightmap",category:"height-maps"}).category,"planetary");});
test("original scale explains whether the source file is larger or smaller than reality",()=>{const app=read("app.js"),start=app.indexOf("function describeOriginalScale("),end=app.indexOf("\nfunction normalizeConversionFormat",start);assert.ok(start>=0&&end>start);const describe=new Function(app.slice(start,end)+"\nreturn describeOriginalScale;")();assert.equal(describe(1/1.036),"Original file is 3.6% larger than the real-world reference");assert.equal(describe(1/0.964),"Original file is 3.6% smaller than the real-world reference");assert.match(describe(1),/matches the real-world reference/);});
test("beginner workflow starts at archive discovery and finishes in the users slicer",()=>{const html=read("index.html");assert.match(html,/<strong>Find a model<\/strong>/);assert.match(html,/<strong>Check the source and preview<\/strong>/);assert.match(html,/<strong>Prepare scale and size<\/strong>/);assert.match(html,/<strong>Finish in your slicer<\/strong>/);assert.doesNotMatch(html,/<strong>G-code<\/strong>/);});


test("STL conversion controls are visibly marked beta wherever conversion is offered",()=>{
 const html=read("index.html"),app=read("app.js"),css=read("styles.css");
 assert.match(html,/id="detail-convert-beta"[^>]*hidden>BETA/);
 assert.match(html,/id="scaling-convert-beta"[^>]*hidden>BETA/);
 assert.match(html,/Conversion may not work for all models or file formats/);
 assert.match(app,/convertBeta\.hidden=!canConvert/);
 assert.match(app,/convertBeta\)convertBeta\.hidden=!convertable/);
 assert.match(app,/convertBeta\)convertBeta\.hidden=true/);
 assert.match(css,/\.beta-badge\[hidden\]\{display:none\}/);
});

test("fit-to-build-plate calculation ignores astronomical scale, uses safety margins and applies proportional adjustment",()=>{
 const app=read("app.js"),start=app.indexOf("function calculateFitToBuildPlate("),end=app.indexOf("\nfunction calculateCustomScaleDenominator",start);
 assert.ok(start>=0&&end>start);
 const calculate=new Function(app.slice(start,end)+"\nreturn calculateFitToBuildPlate;")();
 const fit=calculate([100,50,20],[100,80,50],5,100);
 assert.equal(fit.valid,true);assert.equal(fit.maxFactor,0.9);assert.deepEqual(fit.printDimensions,[90,45,18]);assert.equal(fit.fits,true);assert.deepEqual(fit.usableBed,[90,70,40]);
 const reduced=calculate([100,50,20],[100,80,50],5,50);assert.equal(reduced.factor,0.45);assert.equal(reduced.fits,true);
 const enlarged=calculate([100,50,20],[100,80,50],5,150);assert.equal(enlarged.fits,false);
 assert.equal(calculate([10,10,10],[10,10,10],5,100).valid,false);
});
test("custom original dimensions map to a selected model axis and calculate proportional original scale",()=>{
 const app=read("app.js"),start=app.indexOf("function calculateCustomScaleDenominator("),end=app.indexOf("\nfunction describeOriginalScale",start);
 assert.ok(start>=0&&end>start);
 const calculate=new Function(app.slice(start,end)+"\nreturn calculateCustomScaleDenominator;")();
 assert.equal(calculate([200,100,50],400000,"longest"),2000);
 assert.equal(calculate([200,100,50],400000,"1"),4000);
 assert.equal(calculate([200,100,50],400000,"2"),8000);
 assert.equal(calculate([200,100,50],0,"longest"),null);
});
test("scaling workspace exposes original, fit-to-build-plate and custom-dimension modes",()=>{
 const html=read("index.html"),app=read("app.js");
 for(const id of ["scaling-mode","scaling-fit-margin","scaling-fit-adjustment","scaling-custom-dimension","scaling-custom-unit","scaling-custom-axis","scaling-custom-kind"])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(html,/value="fit">Fit to build plate/);assert.match(html,/value="custom">Custom original dimensions/);
 assert.match(app,/Astronomical scale ignored/);assert.match(app,/calculateCustomScaleDenominator/);assert.match(app,/currentExportReady/);assert.match(app,/exported STL keeps the source orientation/);
});

test("custom original dimensions convert mm, m and km to millimetres",()=>{
 const app=read("app.js"),start=app.indexOf("function convertCustomDimensionToMm("),end=app.indexOf("\nfunction calculateCustomScaleDenominator",start);
 assert.ok(start>=0&&end>start);
 const convert=new Function(app.slice(start,end)+"\nreturn convertCustomDimensionToMm;")();
 assert.equal(convert(25,"mm"),25);assert.equal(convert(1.5,"m"),1500);assert.equal(convert(2,"km"),2000000);
 assert.equal(convert(0,"m"),null);assert.equal(convert(1,"cm"),null);
});

test("GZIP decompression is streamed and stops before exceeding the 75 MB model limit",async()=>{
 const app=read("app.js"),start=app.indexOf("async function readStreamWithinLimit("),end=app.indexOf("\nfunction estimateBinaryStlBytes",start);
 assert.ok(start>=0&&end>start);
 const readLimited=new Function(app.slice(start,end)+"\nreturn readStreamWithinLimit;")();
 const allowed=await readLimited(new ReadableStream({start(controller){controller.enqueue(new Uint8Array([1,2,3]));controller.enqueue(new Uint8Array([4,5]));controller.close();}}),5,"too large");
 assert.deepEqual([...new Uint8Array(allowed)],[1,2,3,4,5]);
 await assert.rejects(()=>readLimited(new ReadableStream({start(controller){controller.enqueue(new Uint8Array([1,2,3]));controller.enqueue(new Uint8Array([4,5,6]));}}),5,"decompressed STEP exceeds limit"),/decompressed STEP exceeds limit/);
});
test("binary STL output size is rejected before allocating the export buffer",()=>{
 const app=read("app.js"),start=app.indexOf("function estimateBinaryStlBytes("),end=app.indexOf("\nfunction countMeshTriangles",start);
 assert.ok(start>=0&&end>start);
 const estimate=new Function(app.slice(start,end)+"\nreturn estimateBinaryStlBytes;")();
 const limit=75*1024*1024;
 assert.equal(estimate(0),84);
 assert.equal(estimate(100),5084);
 assert.ok(estimate(1572862)<=limit);
 assert.ok(estimate(1572863)>limit);
 assert.equal(estimate(-1),null);
 assert.equal(estimate(Infinity),null);
});
test("STL conversion performs triangle and estimated-byte checks before calling STLExporter",()=>{
 const app=read("app.js"),start=app.indexOf("async function convertActiveModelToStl"),end=app.indexOf("\n function syncScalingModeUI",start);
 assert.ok(start>=0&&end>start);
 const converter=app.slice(start,end);
 assert.ok(converter.indexOf("countMeshTriangles(root)")<converter.indexOf("new L.STLExporter()"));
 assert.ok(converter.indexOf("estimatedBytes>MAX_BROWSER_MODEL_BYTES")<converter.indexOf("new L.STLExporter()"));
});


test("Blender modern meshes select only canonical position and corner-vertex layers",()=>{
 const source=read("vendor/blend-importer.js"),start=source.indexOf("function findLayerData("),end=source.indexOf("\nfunction countLegacyTriangleIndices",start);
 assert.ok(start>=0&&end>start);
 const find=new Function(source.slice(start,end)+"\nreturn findLayerData;")();
 const position=[{x:1,y:2,z:3},{x:4,y:5,z:6},{x:7,y:8,z:9}];
 const layers=[{name:"orig_index",data:[{i:7},{i:8},{i:9}]},{name:"position",data:position}];
 assert.equal(find(layers,["position"],3,"vertex position"),position);
 assert.throws(()=>find([{name:"orig_index",data:position}],["position"],3,"vertex position"),/missing its vertex position attribute/);
 assert.throws(()=>find([{name:".corner_edge",data:[{i:0},{i:1},{i:2}]}],[".corner_vert"],3,"loop vertex-index"),/missing its loop vertex-index attribute/);
});
test("legacy Blender polygons allocate exactly three indices per triangle",()=>{
 const source=read("vendor/blend-importer.js"),start=source.indexOf("function countLegacyTriangleIndices("),end=source.indexOf("\nexport function triangulatePolygonIndices",start);
 assert.ok(start>=0&&end>start);
 const count=new Function(source.slice(start,end)+"\nreturn countLegacyTriangleIndices;")();
 assert.equal(count([{totloop:3}]),3);assert.equal(count([{totloop:4}]),6);assert.equal(count([{totloop:5}]),9);
 assert.equal(count([{totloop:3},{totloop:4},{totloop:6}]),21);
});
test("BLEND loader rejects files without actual mesh triangles instead of showing a substitute",()=>{
 const app=read("app.js");
 assert.match(app,/if\(!blendMeshCount\|\|!blendTriangleCount\)\{/);
 assert.match(app,/No substitute geometry was generated/);
});
test("all button-like controls receive a short click acknowledgement animation",()=>{
 const app=read("app.js"),css=read("styles.css");
 assert.match(app,/initButtonClickFeedback/);
 assert.match(app,/button, \[role="button"\], input\[type="button"\], input\[type="submit"\], \.upload-button, \.action-link/);
 assert.match(app,/is-click-feedback/);assert.match(css,/@keyframes spacemesher-button-press/);
 assert.match(css,/\.is-click-feedback\{animation:spacemesher-button-press 240ms/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.is-click-feedback\{animation:none!important\}\}/);
});

test("Blender annotation meshes are excluded by conservative whole-name matching",()=>{
 const source=read("vendor/blend-importer.js"),start=source.indexOf("const ANNOTATION_OBJECT_NAME"),end=source.indexOf("\nexport function createObjects",start);
 assert.ok(start>=0&&end>start,"annotation classifier must be defined before scene construction");
 const helper="const BLEND_OBJECT_TYPES={camera:11};\n"+source.slice(start,end).replace("export function isLikelyAnnotationObject","function isLikelyAnnotationObject");
 const classify=new Function(helper+"\nreturn isLikelyAnnotationObject;")();
 assert.equal(classify({aname:"Text",data:{aname:"Text"}}),true);
 assert.equal(classify({aname:"Text.001",data:{aname:"Text.001"}}),true);
 assert.equal(classify({aname:"Mission label",data:{aname:"Mission label"}}),false);
 assert.equal(classify({aname:"Solar Panel",data:{aname:"TexturedMesh"}}),false);
 assert.equal(classify({aname:"Cube",data:{aname:"Cube.001"}}),false);
});
test("Blender scene builder can explicitly retain annotation meshes when requested",()=>{
 const source=read("vendor/blend-importer.js");
 assert.ok(source.includes("options.excludeAnnotations !== false && isLikelyAnnotationObject(object)"));
 assert.ok(source.includes("options.onAnnotationExcluded?.(diagnostic)"));
 const app=read("app.js");
 assert.ok(app.includes("onAnnotationExcluded:diagnostic=>annotationDiagnostics.push(diagnostic)"));
 assert.ok(app.includes("likely text/label mesh(es)"));
});


test("Blender parser advances nested DNA structures by their compiled byte size",()=>{
 const source=read("vendor/blend-parser.js");
 const start=source.indexOf("function getBlenderStructByteLength(");
 const end=source.indexOf("\n}",start);
 assert.ok(start>=0&&end>start,"compiled SDNA byte-size helper must exist");
 const helper=source.slice(start,end+2);
 const getSize=new Function(helper+"\nreturn getBlenderStructByteLength;")();
 assert.equal(getSize({MVert:{byteLength:12},CustomDataLayer:{byteLength:24}},"MVert"),12);
 assert.equal(getSize({MVert:{byteLength:12}},"MVert"),12);
 assert.throws(()=>getSize({},"MissingType"),/BLEND_INVALID_DNA_SIZE/);
 assert.throws(()=>getSize({Broken:{byteLength:0}},"Broken"),/BLEND_INVALID_DNA_SIZE/);
 assert.ok(source.includes("const memberByteLength = getBlenderStructByteLength(current_SDNA_template.SDNA, type)"));
 assert.ok(source.includes("memberEnd > data_block_end"));
 assert.ok(source.includes("memberStart + memberByteLength"));
});


test("Blender SDNA nested structures use compiled TLEN byte sizes, including ID",()=>{
 const source=read("vendor/blend-parser.js");
 assert.ok(source.includes("byteLength: compiledByteLength"));
 assert.ok(source.includes("const compiled_struct_byte_length = lengths[struct_type_index]"));
 assert.ok(source.includes("getSDNAStructureConstructor(struct_name, obj, compiled_struct_byte_length)"));
 const start=source.indexOf("function getBlenderStructByteLength("),end=source.indexOf("\n}",start);
 assert.ok(start>=0&&end>start);
 const getSize=new Function(source.slice(start,end+2)+"\nreturn getBlenderStructByteLength;")();
 assert.equal(getSize({ID:{byteLength:24}},"ID"),24);
 assert.equal(getSize({MVert:{byteLength:12}},"MVert"),12);
 assert.throws(()=>getSize({ID:{length:24}},"ID"),/BLEND_INVALID_DNA_SIZE/);
 assert.throws(()=>getSize({ID:{byteLength:0}},"ID"),/BLEND_INVALID_DNA_SIZE/);
});

test("modern Blender n-gons use projected ear-clipping rather than a triangle fan",()=>{
 const source=read("vendor/blend-importer.js");
 assert.ok(source.includes("function triangulatePolygonIndices"));
 assert.ok(source.includes("THREE.ShapeUtils.triangulateShape(contour, [])"));
 assert.ok(source.includes("const faceVertices = Array.from({ length: count }"));
 assert.ok(!source.includes("for (let corner = 1; corner < count - 1; corner++) triangleIndices.push"));
});

test("Blender object transforms accept numeric-key vectors and apply parent inverse matrices",()=>{
 const source=read("vendor/blend-importer.js");
 assert.ok(source.includes("function safeNumericVector"));
 assert.ok(source.includes("function safeQuat"));
 assert.ok(source.includes("const parentInverse = object.parentinv"));
 assert.ok(source.includes("value(column, row)"));
 assert.ok(source.includes("obj.matrix.premultiply(parentInverseThree)"));
});

test("binary STL cleanup removes only zero-area triangles and rewrites the binary count",()=>{
 const source=read("vendor/stl-utils.js");
 const utils=new Function("window",source+"\nreturn window.SMA_STL_UTILS;")({});
 const input=new ArrayBuffer(84+4*50),bytes=new Uint8Array(input),view=new DataView(input);
 bytes.set(new TextEncoder().encode("SPACEMESHER TEST"),0);
 view.setUint32(80,4,true);
 const triangles=[
  [0,0,0, 1,0,0, 0,1,0],
  [0,0,0, 1,0,0, 2,0,0],
  [0,0,1, 1,0,1, 0,1,1],
  [2,2,2, 2,2,2, 3,3,3]
 ];
 triangles.forEach((v,index)=>v.forEach((value,i)=>view.setFloat32(84+index*50+12+i*4,value,true)));
 const result=utils.removeDegenerateBinaryStlTriangles(input);
 assert.equal(result.removedCount,2);
 assert.equal(result.triangleCount,2);
 assert.equal(result.buffer.byteLength,184);
 assert.equal(new DataView(result.buffer).getUint32(80,true),2);
 assert.deepEqual([...new Uint8Array(result.buffer).slice(0,16)],[...bytes.slice(0,16)]);
 assert.throws(()=>utils.removeDegenerateBinaryStlTriangles(new ArrayBuffer(80)),/84-byte header/);
});

test("GLB previews use the pinned Meshopt decoder matching the site-wide decoder version",()=>{
  const html=read("index.html");
  const app=read("app.js");
  assert.ok(html.includes('https://cdn.jsdelivr.net/npm/meshoptimizer@1.3.0/meshopt_decoder.cjs'));
  assert.ok(app.includes('https://cdn.jsdelivr.net/npm/meshoptimizer@1.3.0/meshopt_decoder.mjs'));
  assert.ok(app.includes('loader.setMeshoptDecoder(L.MeshoptDecoder)'));
  assert.equal(app.includes("examples/jsm/libs/meshopt_decoder.module.js"),false);
});

test("runtime assets retain their independent cache keys after the moon resolver repair",()=>{
 const index=read("index.html");
 const app=read("app.js");
 const importer=read("vendor/blend-importer.js");
 assert.ok(index.includes('app.js?v=20261209-meshopt-decoder-130-1'));
 assert.ok(app.includes('import("./vendor/blend-importer.js?v=20261208-blend-cache-fix-1")'));
 assert.ok(importer.includes('from "./blend-parser.js?v=20261208-blend-cache-fix-1"'));
});

test("BLEND exact bounds use the Three.js instance owned by the scaling workspace",()=>{
 const app=read("app.js");
 assert.match(app,/function exactMeshBounds\(root, THREE\)/);
 assert.match(app,/format==="BLEND"\?exactMeshBounds\(object,THREE\):new THREE\.Box3\(\)\.setFromObject\(object\)/);
 const start=app.indexOf("function exactMeshBounds("),end=app.indexOf("\n}\n",start)+2;
 assert.ok(start>=0&&end>start);
 const helper=app.slice(start,end);
 assert.match(helper,/new THREE\.Box3\(\)/);
 assert.match(helper,/new THREE\.Vector3\(\)/);
 assert.doesNotMatch(helper,/window\.THREE|globalThis\.THREE/);
});

test("3D Asteroid moon records resolve through their verified individual source pages", () => {
  const app = read("app.js");
  const index = JSON.parse(read("data/moon-catalogue-index.json"));
  const start = app.indexOf("const MOON_PAGE_SLUGS = {");
  const end = app.indexOf("\nasync function resolveRemoteCatalogueModel", start);
  assert.ok(start >= 0 && end > start, "moon resolver must be available");
  const resolver = new Function(app.slice(start, end) + "\nreturn { MOON_PAGE_SLUGS, remoteCatalogueRecord };")();
  assert.equal(index.files.length, 37);
  for (const record of index.files) {
    const model = { ...record, sourcePageUrl: record.sourceUrl };
    resolver.remoteCatalogueRecord(model);
    const suppliedSlug = String(record.sourceUrl || "").match(/^https:\/\/(?:www\.)?3d-asteroids\.space\/moons\/([^/?#]+)\/?$/i)?.[1] || "";
    const expectedSlug = suppliedSlug && !suppliedSlug.endsWith("-")
      ? suppliedSlug
      : resolver.MOON_PAGE_SLUGS[record.name];
    assert.equal(model.remoteCandidate, true, record.name + " must remain a remote candidate");
    assert.equal(model.downloadDirect, false, record.name + " must not treat the catalogue page as a mesh");
    assert.equal(model.remotePageUrl, "https://3d-asteroids.space/moons/" + expectedSlug, record.name);
  }

  const prefixed = {
    id: "test-moon-io",
    name: "J1 Io",
    category: "moons",
    source: "3D Asteroid Catalogue",
    file: "https://3d-asteroids.space/moons/",
    sourceUrl: null
  };
  resolver.remoteCatalogueRecord(prefixed);
  assert.equal(prefixed.remotePageUrl, "https://3d-asteroids.space/moons/J1-Io",
    "prefixed moon designations must normalize before slug fallback");
  assert.equal(
    resolver.MOON_PAGE_SLUGS.Callisto,
    "J4-Amalthea",
    "the source catalogue's J4-Amalthea page is the Callisto page"
  );
});


test("Space Radar map moon assets are GLB files and the Worker validates the binary container", () => {
  const index = JSON.parse(read("data/spaceradar-model-index.json"));
  const moons = index.files.filter(item => item.source === "Space Radar map assets" && item.category === "moons");
  assert.equal(moons.length, 11);
  assert.ok(moons.every(item => item.format === "GLB" && /^https:\/\/www\.spaceradar\.ai\/models\/.*\.glb$/i.test(item.file)));

  const worker = read("cloudflare/jpl-proxy.js");
  const start = worker.indexOf("function validateGlbBuffer(");
  const end = worker.indexOf("\nfunction limitedBody", start);
  assert.ok(start >= 0 && end > start, "Worker GLB validator must be defined before the asset proxy");
  const validate = new Function(worker.slice(start, end) + "\nreturn validateGlbBuffer;")();

  const json = new TextEncoder().encode(JSON.stringify({ asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [] }] }));
  const paddedLength = Math.ceil(json.length / 4) * 4;
  const totalLength = 20 + paddedLength;
  const valid = new Uint8Array(totalLength);
  const view = new DataView(valid.buffer);
  valid.set([0x67, 0x6c, 0x54, 0x46], 0);
  view.setUint32(4, 2, true);
  view.setUint32(8, totalLength, true);
  view.setUint32(12, paddedLength, true);
  view.setUint32(16, 0x4e4f534a, true);
  valid.set(json, 20);
  valid.fill(0x20, 20 + json.length);
  assert.deepEqual(validate(valid), { byteLength: totalLength, version: 2, jsonLength: paddedLength });

  const html = new TextEncoder().encode("<html>blocked</html>");
  assert.throws(() => validate(html), /GLB_INVALID_MAGIC/);
  assert.throws(() => validate(valid.subarray(0, 12)), /GLB_INVALID_HEADER/);
  const badLength = valid.slice();
  new DataView(badLength.buffer).setUint32(8, totalLength + 4, true);
  assert.throws(() => validate(badLength), /GLB_LENGTH_MISMATCH/);
  const badVersion = valid.slice();
  new DataView(badVersion.buffer).setUint32(4, 1, true);
  assert.throws(() => validate(badVersion), /GLB_UNSUPPORTED_VERSION/);
  const badJson = valid.slice();
  badJson.fill(0x20, 20);
  assert.throws(() => validate(badJson), /GLB_INVALID_JSON/);

  const proxy = worker.slice(worker.indexOf("async function fetchApprovedAsset("), worker.indexOf("\nasync function fetchCatalogueHtml"));
  assert.match(proxy, /const isGlb = assetExtension\(current\.toString\(\)\) === "glb"/);
  assert.match(proxy, /if \(range && !isGlb\) upstreamHeaders\.Range = range/);
  assert.match(proxy, /validateGlbBuffer\(bytes\)/);
  assert.match(proxy, /status: 502/);
  assert.match(proxy, /2026-12-09-glb-meshopt-filter-validation-2/);
  assert.match(worker, /Access-Control-Expose-Headers/);
});

test("remote preview errors preserve the Cloudflare proxy's GLB validation diagnostic", () => {
  const app = read("app.js");
  assert.match(app, /const detail=\(await response\.text\(\)\.catch/);
  assert.match(app, /viewer\.addEventListener\("error"/);
  assert.match(app, /Asset proxy returned HTTP/);
});

test("Space Radar GLB validation checks embedded buffer and buffer-view bounds", () => {
  const worker = read("cloudflare/jpl-proxy.js");
  const start = worker.indexOf("function validateGlbBuffer(");
  const end = worker.indexOf("\nfunction limitedBody", start);
  assert.ok(start >= 0 && end > start, "GLB validator must be present");
  const validate = new Function(worker.slice(start, end) + "\nreturn validateGlbBuffer;")();
  const encoder = new TextEncoder();

  function makeGlb(document, binaryBytes) {
    const json = encoder.encode(JSON.stringify(document));
    const jsonLength = Math.ceil(json.length / 4) * 4;
    const hasBinary = binaryBytes !== null;
    const binaryLength = hasBinary ? Math.ceil(binaryBytes.length / 4) * 4 : 0;
    const totalLength = 12 + 8 + jsonLength + (hasBinary ? 8 + binaryLength : 0);
    const bytes = new Uint8Array(totalLength);
    const view = new DataView(bytes.buffer);
    view.setUint32(0, 0x46546c67, true);
    view.setUint32(4, 2, true);
    view.setUint32(8, totalLength, true);
    view.setUint32(12, jsonLength, true);
    view.setUint32(16, 0x4e4f534a, true);
    bytes.fill(0x20, 20, 20 + jsonLength);
    bytes.set(json, 20);
    if (hasBinary) {
      const offset = 20 + jsonLength;
      view.setUint32(offset, binaryLength, true);
      view.setUint32(offset + 4, 0x004e4942, true);
      bytes.set(binaryBytes, offset + 8);
    }
    return bytes;
  }

  const validDocument = {
    asset: { version: "2.0" },
    buffers: [{ byteLength: 4 }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 4 }]
  };
  assert.doesNotThrow(() => validate(makeGlb(validDocument, new Uint8Array([1, 2, 3, 4]))));
  assert.throws(() => validate(makeGlb(validDocument, null)), /GLB_MISSING_BINARY_CHUNK/);
  assert.throws(() => validate(makeGlb({
    asset: { version: "2.0" }, buffers: [{ byteLength: 8 }]
  }, new Uint8Array([1, 2, 3, 4]))), /GLB_BUFFER_LENGTH_MISMATCH/);
  assert.throws(() => validate(makeGlb({
    asset: { version: "2.0" },
    buffers: [{ byteLength: 4 }],
    bufferViews: [{ buffer: 0, byteOffset: 2, byteLength: 4 }]
  }, new Uint8Array([1, 2, 3, 4]))), /GLB_BUFFER_VIEW_OUT_OF_RANGE/);
  assert.throws(() => validate(makeGlb({
    asset: { version: "2.0" },
    buffers: [{ byteLength: 4 }],
    bufferViews: [{ buffer: 1, byteOffset: 0, byteLength: 4 }]
  }, new Uint8Array([1, 2, 3, 4]))), /GLB_INVALID_BUFFER_VIEW/);
});


test("Space Radar GLB validator checks Meshopt compressed ranges and supports fallback buffers", () => {
  const worker = read("cloudflare/jpl-proxy.js");
  const start = worker.indexOf("function validateGlbBuffer(");
  const end = worker.indexOf("\nfunction limitedBody", start);
  const validate = new Function(worker.slice(start, end) + "\nreturn validateGlbBuffer;")();
  const encoder = new TextEncoder();

  function makeGlb(document, binaryBytes) {
    const json = encoder.encode(JSON.stringify(document));
    const jsonLength = Math.ceil(json.length / 4) * 4;
    const binaryLength = Math.ceil(binaryBytes.length / 4) * 4;
    const totalLength = 12 + 8 + jsonLength + 8 + binaryLength;
    const bytes = new Uint8Array(totalLength);
    const view = new DataView(bytes.buffer);
    view.setUint32(0, 0x46546c67, true);
    view.setUint32(4, 2, true);
    view.setUint32(8, totalLength, true);
    view.setUint32(12, jsonLength, true);
    view.setUint32(16, 0x4e4f534a, true);
    bytes.fill(0x20, 20, 20 + jsonLength);
    bytes.set(json, 20);
    const offset = 20 + jsonLength;
    view.setUint32(offset, binaryLength, true);
    view.setUint32(offset + 4, 0x004e4942, true);
    bytes.set(binaryBytes, offset + 8);
    return bytes;
  }

  const validMeshopt = {
    asset: { version: "2.0" },
    buffers: [
      { byteLength: 4 },
      { byteLength: 8, extensions: { EXT_meshopt_compression: { fallback: true } } }
    ],
    bufferViews: [{
      buffer: 1, byteOffset: 0, byteLength: 8,
      extensions: { EXT_meshopt_compression: {
        buffer: 0, byteOffset: 0, byteLength: 4,
        byteStride: 4, count: 2, mode: "ATTRIBUTES"
      } }
    }]
  };
  assert.doesNotThrow(() => validate(makeGlb(validMeshopt, new Uint8Array([1, 2, 3, 4]))));

  // EXT_meshopt_compression explicitly permits filter NONE on triangle and
  // arbitrary-index streams. The validator must not reject that legal form.
  const trianglesWithExplicitNone = structuredClone(validMeshopt);
  trianglesWithExplicitNone.buffers[1].byteLength = 6;
  trianglesWithExplicitNone.bufferViews[0].byteLength = 6;
  trianglesWithExplicitNone.bufferViews[0].extensions.EXT_meshopt_compression = {
    buffer: 0, byteOffset: 0, byteLength: 4,
    byteStride: 2, count: 3, mode: "TRIANGLES", filter: "NONE"
  };
  assert.doesNotThrow(() => validate(makeGlb(trianglesWithExplicitNone, new Uint8Array([1, 2, 3, 4]))));

  const indicesWithExplicitNone = structuredClone(trianglesWithExplicitNone);
  indicesWithExplicitNone.bufferViews[0].extensions.EXT_meshopt_compression.mode = "INDICES";
  assert.doesNotThrow(() => validate(makeGlb(indicesWithExplicitNone, new Uint8Array([1, 2, 3, 4]))));

  const trianglesWithAttributeFilter = structuredClone(trianglesWithExplicitNone);
  trianglesWithAttributeFilter.bufferViews[0].extensions.EXT_meshopt_compression.filter = "OCTAHEDRAL";
  assert.throws(() => validate(makeGlb(trianglesWithAttributeFilter, new Uint8Array([1, 2, 3, 4]))), /GLB_INVALID_MESHOPT_FILTER/);

  const attributesWithExtUnsupportedColorFilter = structuredClone(validMeshopt);
  attributesWithExtUnsupportedColorFilter.bufferViews[0].extensions.EXT_meshopt_compression.filter = "COLOR";
  assert.throws(() => validate(makeGlb(attributesWithExtUnsupportedColorFilter, new Uint8Array([1, 2, 3, 4]))), /GLB_INVALID_MESHOPT_FILTER/);

  const quaternionWithWrongStride = structuredClone(validMeshopt);
  quaternionWithWrongStride.bufferViews[0].extensions.EXT_meshopt_compression.filter = "QUATERNION";
  assert.throws(() => validate(makeGlb(quaternionWithWrongStride, new Uint8Array([1, 2, 3, 4]))), /GLB_INVALID_MESHOPT_FILTER_STRIDE/);

  const invalidRange = structuredClone(validMeshopt);
  invalidRange.bufferViews[0].extensions.EXT_meshopt_compression.byteLength = 8;
  assert.throws(() => validate(makeGlb(invalidRange, new Uint8Array([1, 2, 3, 4]))), /GLB_MESHOPT_BUFFER_VIEW_OUT_OF_RANGE/);
});

test("Space Radar model-viewer enables the Meshopt decoder before app creates preview elements", () => {
  const html = read("index.html");
  const config = html.indexOf("self.ModelViewerElement.meshoptDecoderLocation");
  const configScript = html.indexOf('config.js?v=20261125-3');
  const app = html.indexOf("app.js?v=20261209-meshopt-decoder-130-1");
  assert.ok(config >= 0 && configScript > config && app > configScript, "Meshopt decoder must be configured before config.js and app.js can load/create model-viewer elements");
  assert.match(html, /meshoptimizer@1\.3\.0\/meshopt_decoder\.cjs/);
});

test("Space Radar detail preview reports viewer parse failures even when the proxy returns HTTP 200", () => {
  const app = read("app.js");
  assert.match(app, /response\.headers\.get\("X-SMA-Asset-Proxy"\)/);
  assert.match(app, /proxy returned HTTP 200, but the 3D viewer could not parse the GLB data/);
  assert.match(app, /Check the source buffer lengths, buffer views and glTF extensions/);
});

test("scaled STL export warns that some source models are view-only and may need slicer repair",()=>{
 const html=read("index.html");
 const start=html.indexOf('<div class="scaling-export-row">');
 const end=html.indexOf("</div>",start);
 assert.ok(start>=0&&end>start,"scaled STL export row must exist");
 const row=html.slice(start,end);
 assert.ok(row.includes('id="scaling-download-scaled"'));
 assert.ok(row.includes("Exports the selected scale as a binary STL in millimetres."));
 assert.ok(row.includes("Some original models are intended for viewing only."));
 assert.ok(row.includes("“Fix Model” in your slicer"));
 assert.ok(row.includes('class="scaling-export-note"'));
});


test("About page displays the German AI-use disclosure as a persistent standalone section",()=>{
 const html=read("index.html");
 const css=read("styles.css");
 const start=html.indexOf('<section class="guide-ai-disclosure"');
 const end=html.indexOf("</section>",start);
 assert.ok(start>=0&&end>start,"AI-use disclosure section must exist in the About page");
 const section=html.slice(start,end);
 assert.ok(section.includes("Hinweis zur KI-Nutzung"));
 assert.ok(section.includes("KI wurde zur Unterstützung bei der Recherche, Erklärung technischer Zusammenhänge und sprachlichen Überarbeitung eingesetzt. Die inhaltliche Prüfung und Verantwortung für die Arbeit liegen beim Verfasser."));
 assert.doesNotMatch(section,/\\shidden(?:\\s|>|=)/);
 assert.match(css,/\\.guide-ai-disclosure\\{/);
});
