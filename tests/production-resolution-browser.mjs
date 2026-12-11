import assert from 'node:assert/strict';
import {pdfImportFixture} from './pdf-import.mjs';

export async function checkProductionResolution(page,ready,change){
 await page.locator('[name=backgroundMode][value=keep]').check({force:true});
 const png=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=c.height=2400;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,2400,2400);x.fillStyle='#000';for(let i=400;i<800;i+=2)x.fillRect(i,400,1,400);x.fillStyle='#0066cc';x.fillRect(1200,400,600,600);return c.toDataURL().split(',')[1];
 });
 await page.locator('#builder-file').setInputFiles({name:'synthetic-2400-pixel-detail.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await ready();
 assert.equal(await page.locator('#builder-preview-toolbar').isVisible(),true,'opaque keep-original artwork supports placement controls');
 await change(()=>page.locator('#builder-custom-size').click());await change(()=>page.locator('#builder-width').fill('4'));
 const paths=await page.evaluate(()=>window.__stickonfigDebug.contourPaths);await page.locator('#builder-add').click();await page.locator('#downloads').waitFor({state:'visible'});
 const output=await page.evaluate(async()=>{const link=name=>document.querySelector(`a[download="${name}"]`),manifest=await(await fetch(link('job-manifest.json').href)).json();const image=new Image();image.src=link('normalized-print.jpg').href;await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const x=c.getContext('2d');x.drawImage(image,0,0);const pixels=x.getImageData(450,500,200,1).data,levels=[];for(let i=0;i<pixels.length;i+=4)levels.push(pixels[i]);return {manifest,width:image.width,height:image.height,dark:levels.filter(v=>v<50).length,light:levels.filter(v=>v>205).length};});
 assert.equal(output.width,2400);assert.equal(output.height,2400);assert(output.dark>50&&output.light>50,'original one-pixel details survive production rendering');assert.equal(output.manifest.production.targetRasterDpi,600);assert.equal(output.manifest.production.outputDpi,600);assert.deepEqual(output.manifest.contour.paths,paths);
 // Re-render original PDF objects at production scale; the proof stays lightweight.
 await page.locator('#builder-file').setInputFiles({name:'synthetic-production-detail.pdf',mimeType:'application/pdf',buffer:pdfImportFixture()});await ready();await change(()=>page.locator('#builder-custom-size').click());await change(()=>page.locator('#builder-height').fill('8'));
 const pdfPaths=await page.evaluate(()=>window.__stickonfigDebug.contourPaths);await page.locator('#builder-add').click();await page.locator('#downloads').waitFor({state:'visible',timeout:120000});
 const pdf=await page.evaluate(async()=>{const link=name=>document.querySelector(`a[download="${name}"]`);return {manifest:await(await fetch(link('job-manifest.json').href)).json(),text:await(await fetch(link('production-CutContour.pdf').href)).text()};});
 assert.equal(pdf.manifest.renderHeight,4800);assert(pdf.manifest.renderWidth>4800);assert.deepEqual(pdf.manifest.contour.paths,pdfPaths);assert.match(pdf.text,/\/Separation \/CutContour/);assert.match(pdf.text,/0\.25 w/);
 console.log('Production: original raster one-pixel detail, original PDF at 600 DPI, unchanged contours and spot-color CutContour passed.');
}

export async function checkRecoverOriginal(browser,base){
 const context=await browser.newContext(),page=await context.newPage();page.setDefaultTimeout(45000);
 try{
  // Deterministic missing-detail matte; the main suite separately exercises the real ONNX model.
  await page.route('**/assets/vendor/sticker-processing.mjs',route=>route.fulfill({contentType:'text/javascript',body:`export {clipper} from './sticker-processing.mjs?test-real-geometry';export async function segmentForegroundToCanvas(source){const c=document.createElement('canvas');c.width=source.width;c.height=source.height;const x=c.getContext('2d');x.drawImage(source,0,0);const p=x.getImageData(0,0,c.width,c.height);for(let y=0;y<c.height;y++)for(let a=0;a<c.width;a++)if(a<c.width*.25||a>c.width*.75||y<c.height/6||y>c.height*5/6)p.data[(y*c.width+a)*4+3]=0;x.putImageData(p,0,0);return c;}`}));
  await page.goto(base+'/?debug=1');await page.locator('#sticker-builder-app[data-ready=true]').waitFor();
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="white"/><rect x="150" y="100" width="300" height="400" fill="#1748aa"/><rect x="470" y="450" width="60" height="80" fill="#ff0020"/></svg>';
  await page.locator('#builder-file').setInputFiles({name:'synthetic-recovery.svg',mimeType:'image/svg+xml',buffer:Buffer.from(svg)});await page.waitForFunction(()=>window.__stickonfigDebug?.geometry&&!document.querySelector('#builder-add').disabled);
  await page.locator('#builder-edit-artwork').click();await page.locator('#builder-editor-recover').click();await page.locator('#builder-editor-size').fill('16');await page.locator('#builder-editor-size').dispatchEvent('input');
  const point=await page.locator('#builder-editor-canvas').evaluate(c=>{const r=c.getBoundingClientRect();return {x:r.x+r.width*5/6,y:r.y+r.height*.82};});await page.mouse.click(point.x,point.y);await page.locator('#builder-editor-apply').click();await page.waitForFunction(()=>window.__stickonfigDebug?.processing.manualRecoverPixels>100&&!document.querySelector('#builder-add').disabled);
  assert.equal(await page.evaluate(()=>window.__stickonfigDebug.processing.manualArtworkEdits),true);
  await page.locator('#builder-add').click();await page.locator('#downloads').waitFor({state:'visible'});
  const recovery=await page.evaluate(async()=>{const link=name=>document.querySelector(`a[download="${name}"]`),manifest=await(await fetch(link('job-manifest.json').href)).json();const i=new Image();i.src=link('normalized-print.jpg').href;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const p=x.getImageData(0,0,c.width,c.height).data;let red=0;for(let a=0;a<p.length;a+=4)if(p[a]>170&&p[a+1]<70&&p[a+2]<100)red++;return {red,manifest};});
  assert(recovery.red>100);assert(recovery.manifest.processing.manualRecoverPixels>100);assert.equal(recovery.manifest.processing.productionRasterVersion,1);console.log('Recovery: paint back automatically removed source pixels and retain recovered color in 600-DPI exports passed.');
 }finally{await context.close();}
}
