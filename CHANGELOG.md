# Changelog

## 0.2.0

- Render production artwork from the original raster/SVG upload or original PDF page at a target 600 DPI, separately from the lightweight proof and analysis mask.
- Bound production memory by both side length and total pixels; report the actual output DPI and a review warning when limits reduce it. Configure these limits independently of proof resolution.
- Preserve automatic removal, manual erasures, recovered details, clipping, placement and vector CutContour paths in high-resolution exports.
- Add **Recover original** with a faint original-image guide to restore source details missed by automatic removal. Restore still resets brush changes to the automatic cutout; Undo, Cancel and reset remain available.
- Improve opaque Keep original artwork: fit-to-edge behavior, rectangular die-cut envelope and placement controls without unnecessary bleed magnification. Preserve the background choice when replacing artwork.
- Ignore stale asynchronous processing results after a newer render or upload.
- Export manifest v3 with production renderer and recovery metadata; continue accepting older manifests without claiming that their artwork was rendered from the original source.
- Preserve optional interior cutouts, generic example pricing, all eight artifacts, static/subdirectory hosting and download-only default operation.
- Remove originating-store references from current project documentation. No private storefront, account, customer data, credentials or production endpoints are included.

## Earlier releases

- Reversible artwork erasing, outer-outline-only contours and optional interior cuts.
- Transparent PDF import with intentional white artwork preserved.
- Initial standalone configurator, static exports and generic integration adapters.
