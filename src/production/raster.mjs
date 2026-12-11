import config from '../config/index.mjs';

// Preview/segmentation resolution is independent of the production raster.
export function stickerProductionSize(width,height){
 if(![width,height].every(value=>Number.isFinite(value)&&value>0))throw Error('Invalid sticker production size.');
 const {targetDpi,maxProductionSide,maxProductionPixels}=config.output;
 const wantedWidth=width*targetDpi,wantedHeight=height*targetDpi;
 const scale=Math.min(1,maxProductionSide/Math.max(wantedWidth,wantedHeight),Math.sqrt(maxProductionPixels/(wantedWidth*wantedHeight)));
 const pixelWidth=Math.max(5,Math.floor(wantedWidth*scale)),pixelHeight=Math.max(5,Math.floor(wantedHeight*scale));
 return {width:pixelWidth,height:pixelHeight,dpi:Math.min(pixelWidth/width,pixelHeight/height),limited:scale<1};
}
