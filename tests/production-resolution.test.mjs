import test from 'node:test';
import assert from 'node:assert/strict';
import config from '../src/config/index.mjs';
import {stickerProductionSize} from '../src/production/raster.mjs';
import {normalizeStickerBuilderManifest} from '../src/production/manifest.mjs';
import {createJob} from '../src/production/job.mjs';
const contour={curveVersion:3,paths:[[[0,0],[1,0],[1,1],[0,1]]]};
const raw={width:4,height:4,quantity:50,renderWidth:2400,renderHeight:2400,perimeterInches:0,contour,processing:{productionRasterVersion:1}};

test('production targets 600 DPI separately from the lightweight proof',()=>{
 assert.equal(config.output.targetDpi,600);assert.equal(config.output.maxRasterSide,1200);
 assert.deepEqual(stickerProductionSize(4,8),{width:2400,height:4800,dpi:600,limited:false});
 assert.deepEqual(stickerProductionSize(.25,.25),{width:150,height:150,dpi:600,limited:false});
 for(const [w,h] of [[24,24],[24,1],[.25,24],[11.7,9.3]]){
  const s=stickerProductionSize(w,h);assert(s.width<=12000&&s.height<=12000);assert(s.width*s.height<=36000000);assert(s.dpi<=600);
 }
 for(const n of [0,-1,NaN,Infinity])assert.throws(()=>stickerProductionSize(n,4),/size/);
});
test('high-resolution jobs retain vector cut geometry and report actual output limits',async()=>{
 const a=normalizeStickerBuilderManifest(raw);assert.equal(a.processing.productionRasterVersion,1);assert.equal(a.renderWidth,2400);
 const blob=new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'}),input={original:blob,printImage:blob,proof:blob,mask:blob};
 const job=await createJob(raw,input);assert.equal(job.production,undefined);assert.equal(job.manifest.production.targetRasterDpi,600);assert.equal(job.manifest.production.outputDpi,600);assert.equal(job.manifest.production.artworkRenderSource,'original-upload');assert.equal(job.manifest.production.rasterResolutionLimited,false);
 const size=stickerProductionSize(24,24),limited=await createJob({...raw,width:24,height:24,renderWidth:size.width,renderHeight:size.height},input);
 assert.equal(limited.manifest.production.outputDpi,250);assert.equal(limited.manifest.production.rasterResolutionLimited,true);assert.equal(limited.manifest.manualReviewRecommended,true);assert(limited.manifest.warningFlags.some(s=>/memory limits/.test(s)));
 assert.deepEqual(job.manifest.contour.paths,limited.manifest.contour.paths);assert.match(await job.artifacts.find(a=>a.kind==='production-pdf').blob.text(),/\/Separation \/CutContour/);
 assert.throws(()=>normalizeStickerBuilderManifest({...raw,renderWidth:12000,renderHeight:12000}),/dimensions/);
 const legacy=normalizeStickerBuilderManifest({...raw,renderWidth:1200,renderHeight:1200,processing:{}});assert.equal(legacy.processing.productionRasterVersion,0);
});
