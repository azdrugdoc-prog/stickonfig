import config from '../../stickonfig.config.mjs';
// Older installations can retain their existing preview-only output settings.
config.output={targetDpi:600,maxProductionSide:12000,maxProductionPixels:36000000,...config.output};
// Fail early rather than silently creating incorrect physical output.
if (!(config.sizing.min > 0 && config.sizing.max >= config.sizing.min)) throw Error('Invalid sizing limits');
if (!(config.dpi.recommended >= config.dpi.warning && config.dpi.warning >= config.dpi.poor && config.dpi.poor > 0)) throw Error('Invalid DPI tiers');
if (!config.quantities.options.includes(config.quantities.default) || !config.quantities.options.every(n=>Number.isInteger(n)&&n>0&&n<=5000)) throw Error('Invalid quantity options');
if (!['vinyl','holographic'].includes(config.products.defaultMaterial) || (!config.products.holographicEnabled && config.products.defaultMaterial==='holographic')) throw Error('Invalid default material');
if (!(config.output.maxRasterSide >= 300 && config.output.maxRasterSide <= 2400)) throw Error('Output raster cap must be 300–2400 pixels');
if (!Number.isInteger(config.output.targetDpi)||config.output.targetDpi<72||config.output.targetDpi>1200)throw Error('Production target DPI must be 72–1200');
if (!Number.isInteger(config.output.maxProductionSide)||config.output.maxProductionSide<300||config.output.maxProductionSide>12000)throw Error('Production side cap must be 300–12000 pixels');
if (!Number.isInteger(config.output.maxProductionPixels)||config.output.maxProductionPixels<90000||config.output.maxProductionPixels>36000000)throw Error('Production pixel cap must be 90000–36000000 pixels');
if (!(config.processing.analysisMaxSide >= 320 && config.processing.analysisMaxSide <= 1200)) throw Error('Analysis raster cap must be 320–1200 pixels');
if (!(config.upload.maxMegabytes > 0 && config.upload.maxMegabytes <= 48)) throw Error('Upload limit must be 1–48 MB');
if (!['download','rest','webhook','callback'].includes(config.submission.mode)) throw Error('Unknown submission mode');
export default config;
