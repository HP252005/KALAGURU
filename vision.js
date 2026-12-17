/**
 * Kala Guru - Pixel-Accurate Vision Comparison Engine
 *
 * Compares a student's drawing (from Digital Canvas or Real Paper camera)
 * against the exact reference artwork / guide contours on HTML5 Canvas.
 *
 * Computes:
 * - Chamfer-tolerant Precision & Recall -> true Accuracy Score (0% - 98%)
 * - 3x3 Spatial Zone Breakdown (missing areas, accurate areas, off-target strokes)
 * - Center-of-mass shift & proportion scale checks
 * - Actionable coaching: What is right, Where you went wrong -> What to change, Next step
 * - Visual Diagnostic Map (Green = matched, Red = off-target, Blue = missing lines)
 */

(function (global) {
  const GRID = 128;

  const ZONE_LABELS = [
    'top-left', 'top-center', 'top-right',
    'middle-left', 'center', 'middle-right',
    'bottom-left', 'bottom-center', 'bottom-right'
  ];

  // Art-specific motif hints per zone when available
  const ART_MOTIFS = {
    nagpur: {
      top: 'royal Kalgi crest and head',
      center: 'peacock S-curve neck and body',
      right: 'radiating fan tail feathers',
      bottom: 'sacred lotus throne base',
      left: 'beak and chest curve'
    },
    amravati: {
      top: 'Sun God (Gomaj) and rays',
      center: 'hourglass geometric warrior torso',
      right: 'warrior spear and chevron border',
      bottom: 'lower tribal stance and base',
      left: 'left shield / arm geometry'
    },
    akola: {
      top: 'upward-sweeping bullock horns',
      center: 'sculpted bullock face and forehead Bashinga',
      bottom: 'festive bell necklace and lower base',
      left: 'left horn curve and ear',
      right: 'right horn curve and ear'
    },
    chandrapur: {
      top: 'Mahua tree canopy and branches',
      center: 'sacred deer body and Gond dot infills',
      bottom: 'forest ground and lower roots',
      left: 'left deer head and antlers',
      right: 'right branch foliage'
    },
    yavatmal: {
      top: 'upper radial compass points',
      center: 'central protective mirror medallion',
      bottom: 'lower mandala points and cowrie shells',
      left: 'left symmetric petals',
      right: 'right symmetric petals'
    },
    washim: {
      top: 'royal hair bun and pearl crown',
      center: 'serene profile and lotus-petal eye',
      bottom: 'slender mudra hand and lotus blossom',
      left: 'left facial contour',
      right: 'golden creeper border'
    },
    buldhana: {
      top: 'radiant sun and tree canopy',
      center: 'sacred Pithora steed body and harvest dots',
      bottom: 'four sturdy horse legs and earth line',
      left: 'horse head and perky ears',
      right: 'flowing tail and festive saddle'
    },
    ratnagiri: {
      top: 'zigzag Kaavi border and floral creepers',
      center: 'central lotus rosette and facing peacocks',
      bottom: 'sacred Kalash pot and lower zigzag frame',
      left: 'left peacock fan tail',
      right: 'right peacock fan tail'
    },
    dharashiv: {
      top: 'Sohrai triangle border and tree canopy',
      center: 'spotted deer / ceremonial elephant body',
      bottom: 'lower triangle frame and blossoms',
      left: 'left deer or elephant trunk & flower',
      right: 'right deer or decorated saddle'
    },
    nashik: {
      top: 'village huts, palms and Chowk border',
      center: 'two-triangle Warli dancers and ceremony',
      bottom: 'lower procession figures and harvest work',
      left: 'left hut and drumming figures',
      right: 'right wedding procession and dancers'
    },
    pune: {
      top: 'Maratha cusped arch and hanging bells',
      center: 'Peshwai Pagadi, deity face and flute/trunk',
      bottom: 'seated lotus posture, cows and oil lamps',
      left: 'left pillar, floral vine and lamp',
      right: 'right pillar, floral vine and lamp'
    },
    sambhajinagar: {
      top: 'golden halo and high hair crown',
      center: 'meditative Bodhisattva face and mudra lotus',
      bottom: 'saffron robe folds and pond lotus waves',
      left: 'left green creeper vine and pink lotus',
      right: 'right carved Ajanta temple pillar'
    }
  };

  function getZoneMotif(artId, zoneIndex) {
    const map = ART_MOTIFS[artId];
    if (!map) return ZONE_LABELS[zoneIndex] + ' area';
    const row = Math.floor(zoneIndex / 3);
    const col = zoneIndex % 3;
    if (zoneIndex === 4 && map.center) return `${map.center} (center)`;
    if (row === 0 && map.top) return `${map.top} (${ZONE_LABELS[zoneIndex]})`;
    if (row === 2 && map.bottom) return `${map.bottom} (${ZONE_LABELS[zoneIndex]})`;
    if (col === 0 && map.left) return `${map.left} (${ZONE_LABELS[zoneIndex]})`;
    if (col === 2 && map.right) return `${map.right} (${ZONE_LABELS[zoneIndex]})`;
    return `${ZONE_LABELS[zoneIndex]} section`;
  }

  function dilateMask(mask, size, radius) {
    const out = new Uint8Array(size * size);
    const r2 = radius * radius;
    for (let y = 0; y < size; y++) {
      const yMin = Math.max(0, y - radius);
      const yMax = Math.min(size - 1, y + radius);
      for (let x = 0; x < size; x++) {
        if (!mask[y * size + x]) continue;
        const xMin = Math.max(0, x - radius);
        const xMax = Math.min(size - 1, x + radius);
        for (let ny = yMin; ny <= yMax; ny++) {
          const dy = ny - y;
          const dy2 = dy * dy;
          const row = ny * size;
          for (let nx = xMin; nx <= xMax; nx++) {
            const dx = nx - x;
            if (dx * dx + dy2 <= r2) {
              out[row + nx] = 1;
            }
          }
        }
      }
    }
    return out;
  }

  function extractEdgesFromCanvas(canvas, threshold = 26) {
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const data = ctx.getImageData(0, 0, w, h).data;
    const gray = new Float32Array(w * h);

    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      const a = data[i + 3] / 255;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      gray[p] = lum * a + 255 * (1 - a);
    }

    const mask = new Uint8Array(w * h);
    // Ignore 3px outer border so decorative SVG frame borders don't dominate tracing alignment
    const margin = 3;
    for (let y = margin; y < h - margin; y++) {
      const r0 = (y - 1) * w;
      const r1 = y * w;
      const r2 = (y + 1) * w;
      for (let x = margin; x < w - margin; x++) {
        const gx =
          -gray[r0 + x - 1] + gray[r0 + x + 1] -
          2 * gray[r1 + x - 1] + 2 * gray[r1 + x + 1] -
          gray[r2 + x - 1] + gray[r2 + x + 1];
        const gy =
          -gray[r0 + x - 1] - 2 * gray[r0 + x] - gray[r0 + x + 1] +
          gray[r2 + x - 1] + 2 * gray[r2 + x] + gray[r2 + x + 1];
        if (Math.sqrt(gx * gx + gy * gy) > threshold) {
          mask[r1 + x] = 1;
        }
      }
    }
    return mask;
  }

  function renderSvgPathToMask(svgPath, canvasW, canvasH) {
    const c = document.createElement('canvas');
    c.width = GRID;
    c.height = GRID;
    const ctx = c.getContext('2d', { willReadFrequently: true });

    // Match #canvas-guide-overlay (p-4 = 16px padding, preserveAspectRatio="xMidYMid meet" on 400x400 viewBox)
    const cw = Math.max(260, canvasW || 400);
    const ch = Math.max(260, canvasH || 400);
    const pad = 16;
    const availW = Math.max(20, cw - pad * 2);
    const availH = Math.max(20, ch - pad * 2);
    const svgScale = Math.min(availW / 400, availH / 400);
    const ox = (cw - 400 * svgScale) / 2;
    const oy = (ch - 400 * svgScale) / 2;
    const kx = GRID / cw;
    const ky = GRID / ch;

    ctx.clearRect(0, 0, GRID, GRID);
    ctx.save();
    ctx.translate(ox * kx, oy * ky);
    ctx.scale(svgScale * kx, svgScale * ky);
    try {
      const path2d = new Path2D(svgPath);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(8, 3.2 / svgScale);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(path2d);
    } catch (_) {}
    ctx.restore();

    const data = ctx.getImageData(0, 0, GRID, GRID).data;
    const mask = new Uint8Array(GRID * GRID);
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      if (data[i + 3] > 30) mask[p] = 1;
    }
    return mask;
  }

  function loadImageToCanvas(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (src.startsWith('http')) img.crossOrigin = 'anonymous';
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = GRID;
        c.height = GRID;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, GRID, GRID);
        const w = img.naturalWidth || GRID;
        const h = img.naturalHeight || GRID;
        const s = Math.min(GRID / w, GRID / h);
        const dw = w * s;
        const dh = h * s;
        ctx.drawImage(img, (GRID - dw) / 2, (GRID - dh) / 2, dw, dh);
        resolve(c);
      };
      img.onerror = () => reject(new Error('Failed to load reference image'));
      img.src = src;
    });
  }

  function extractUserCanvasMask(practiceCanvasEl, cityPalette = []) {
    const c = document.createElement('canvas');
    c.width = GRID;
    c.height = GRID;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(practiceCanvasEl, 0, 0, GRID, GRID);
    const data = ctx.getImageData(0, 0, GRID, GRID).data;

    const mask = new Uint8Array(GRID * GRID);
    let userPixels = 0;
    let paletteMatchedPixels = 0;

    const paletteRgb = (cityPalette || []).map(hex => {
      const clean = hex.replace('#', '');
      return [
        parseInt(clean.slice(0, 2), 16) || 0,
        parseInt(clean.slice(2, 4), 16) || 0,
        parseInt(clean.slice(4, 6), 16) || 0
      ];
    });

    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Background parchment is #FAF7F2 (250, 247, 242)
      const diff = Math.abs(r - 250) + Math.abs(g - 247) + Math.abs(b - 242);
      if (diff > 34) {
        mask[p] = 1;
        userPixels++;

        if (paletteRgb.length > 0) {
          for (const [pr, pg, pb] of paletteRgb) {
            const cDist = Math.hypot(r - pr, g - pg, b - pb);
            if (cDist < 95) {
              paletteMatchedPixels++;
              break;
            }
          }
        }
      }
    }

    const paletteRatio = userPixels > 0 ? paletteMatchedPixels / userPixels : 0;
    return { mask, userPixels, paletteRatio };
  }

  // Adaptive local contrast stroke detector for real paper photos
  function extractPaperDrawingMask(alignedPaperCanvas) {
    const c = document.createElement('canvas');
    c.width = GRID;
    c.height = GRID;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(alignedPaperCanvas, 0, 0, GRID, GRID);
    const data = ctx.getImageData(0, 0, GRID, GRID).data;

    const gray = new Float32Array(GRID * GRID);
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      gray[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }

    // Integral image for fast 17x17 local background mean
    const stride = GRID + 1;
    const integral = new Float64Array(stride * stride);
    for (let y = 1; y <= GRID; y++) {
      let rowSum = 0;
      for (let x = 1; x <= GRID; x++) {
        rowSum += gray[(y - 1) * GRID + (x - 1)];
        integral[y * stride + x] = integral[(y - 1) * stride + x] + rowSum;
      }
    }

    const mask = new Uint8Array(GRID * GRID);
    let userPixels = 0;
    const radius = 8;

    // Skip 3px outer border
    for (let y = 3; y < GRID - 3; y++) {
      const y0 = Math.max(0, y - radius);
      const y1 = Math.min(GRID - 1, y + radius);
      for (let x = 3; x < GRID - 3; x++) {
        const x0 = Math.max(0, x - radius);
        const x1 = Math.min(GRID - 1, x + radius);
        const area = (x1 - x0 + 1) * (y1 - y0 + 1);
        const sum =
          integral[(y1 + 1) * stride + (x1 + 1)] -
          integral[y0 * stride + (x1 + 1)] -
          integral[(y1 + 1) * stride + x0] +
          integral[y0 * stride + x0];
        const localMean = sum / area;
        const val = gray[y * GRID + x];

        // Pixel is darker than surrounding paper by at least 15 luminance levels
        if (localMean - val > 15 && val < 215) {
          mask[y * GRID + x] = 1;
          userPixels++;
        }
      }
    }

    return { mask, userPixels };
  }

  function compareMasks(refMask, userMask, options = {}) {
    const {
      artId = 'nagpur',
      artName = 'Folk Art',
      source = 'canvas',
      tolerance = 5,
      paletteRatio = null
    } = options;

    let refTotal = 0;
    let userTotal = 0;
    let refSumX = 0, refSumY = 0;
    let userSumX = 0, userSumY = 0;
    let refMinX = GRID, refMaxX = 0, refMinY = GRID, refMaxY = 0;
    let userMinX = GRID, userMaxX = 0, userMinY = GRID, userMaxY = 0;

    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const idx = y * GRID + x;
        if (refMask[idx]) {
          refTotal++;
          refSumX += x;
          refSumY += y;
          if (x < refMinX) refMinX = x;
          if (x > refMaxX) refMaxX = x;
          if (y < refMinY) refMinY = y;
          if (y > refMaxY) refMaxY = y;
        }
        if (userMask[idx]) {
          userTotal++;
          userSumX += x;
          userSumY += y;
          if (x < userMinX) userMinX = x;
          if (x > userMaxX) userMaxX = x;
          if (y < userMinY) userMinY = y;
          if (y > userMaxY) userMaxY = y;
        }
      }
    }

    if (userTotal < 20) {
      return {
        accuracyScore: 0,
        precision: 0,
        recall: 0,
        whatIsRight: [
          source === 'paper'
            ? 'Camera feed is ready for your paper drawing.'
            : 'Canvas is ready for your artwork.'
        ],
        whatIsWrong: [
          source === 'paper'
            ? 'No clear pencil or pen lines detected yet -> Place blank paper under the camera with good lighting and trace the reference lines, then tap Check again'
            : 'No drawing strokes detected yet -> Follow the dashed reference outline with the Brush or Pen tool'
        ],
        nextSuggestedStep: `Start by sketching the main ${getZoneMotif(artId, 4)} in the center.`,
        diagnosticDataUrl: null
      };
    }

    const refDilated = dilateMask(refMask, GRID, tolerance);
    const userDilated = dilateMask(userMask, GRID, tolerance);

    let matchedUser = 0;
    let matchedRef = 0;

    // 3x3 zone statistics
    const zones = Array.from({ length: 9 }, (_, i) => ({
      index: i,
      label: ZONE_LABELS[i],
      refCount: 0,
      refMatched: 0,
      userCount: 0,
      userStray: 0
    }));

    // Build visual diagnostic canvas (Green = aligned, Red = stray/off-line, Cyan = missing)
    const diagCanvas = document.createElement('canvas');
    diagCanvas.width = GRID;
    diagCanvas.height = GRID;
    const diagCtx = diagCanvas.getContext('2d');
    const diagImg = diagCtx.createImageData(GRID, GRID);
    const dOut = diagImg.data;

    for (let y = 0; y < GRID; y++) {
      const zr = Math.min(2, Math.floor((y * 3) / GRID));
      for (let x = 0; x < GRID; x++) {
        const zc = Math.min(2, Math.floor((x * 3) / GRID));
        const z = zones[zr * 3 + zc];
        const idx = y * GRID + x;
        const p = idx * 4;

        const isRef = refMask[idx] === 1;
        const isUser = userMask[idx] === 1;
        const nearRef = refDilated[idx] === 1;
        const nearUser = userDilated[idx] === 1;

        if (isRef) {
          z.refCount++;
          if (nearUser) {
            matchedRef++;
            z.refMatched++;
          } else if (!isUser) {
            // Missing reference outline -> soft sky blue
            dOut[p] = 56;
            dOut[p + 1] = 189;
            dOut[p + 2] = 248;
            dOut[p + 3] = 185;
          }
        }

        if (isUser) {
          z.userCount++;
          if (nearRef) {
            matchedUser++;
            // Accurate stroke -> bright green
            dOut[p] = 34;
            dOut[p + 1] = 197;
            dOut[p + 2] = 94;
            dOut[p + 3] = 235;
          } else {
            z.userStray++;
            // Off-target stroke -> red
            dOut[p] = 239;
            dOut[p + 1] = 68;
            dOut[p + 2] = 68;
            dOut[p + 3] = 230;
          }
        }
      }
    }

    diagCtx.putImageData(diagImg, 0, 0);

    const precision = userTotal > 0 ? matchedUser / userTotal : 0;
    const recall = refTotal > 0 ? matchedRef / refTotal : 0;
    const f1 = (precision + recall) > 0 ? (2 * precision * recall) / (precision + recall) : 0;

    // Combined honest score (0% - 98%)
    let rawScore = f1 * 82 + precision * 12 + (paletteRatio !== null ? paletteRatio * 6 : recall * 6);
    if (recall < 0.08 && precision < 0.25) {
      rawScore = Math.min(rawScore, 18);
    }
    const accuracyScore = Math.max(2, Math.min(98, Math.round(rawScore)));

    // Analyze zones for clear instructions
    const strongZones = zones
      .filter(z => z.refCount >= 18 && (z.refMatched / z.refCount) >= 0.58)
      .sort((a, b) => (b.refMatched / b.refCount) - (a.refMatched / a.refCount));

    const missingZones = zones
      .filter(z => z.refCount >= 22 && (z.refMatched / z.refCount) < 0.38)
      .sort((a, b) => (b.refCount - b.refMatched) - (a.refCount - a.refMatched));

    const strayZones = zones
      .filter(z => z.userCount >= 18 && (z.userStray / z.userCount) >= 0.52)
      .sort((a, b) => b.userStray - a.userStray);

    // 1. What is right
    const whatIsRight = [];
    if (precision >= 0.72) {
      whatIsRight.push(`Very steady line accuracy (${Math.round(precision * 100)}% of your strokes stay right on the ${artName} contour).`);
    } else if (precision >= 0.5) {
      whatIsRight.push(`Good alignment along key contours (${Math.round(precision * 100)}% on-target strokes).`);
    }

    if (strongZones.length > 0) {
      const top1 = strongZones[0];
      const pct1 = Math.round((top1.refMatched / top1.refCount) * 100);
      whatIsRight.push(`Accurate work in the ${getZoneMotif(artId, top1.index)} (${pct1}% matched).`);
      if (strongZones.length > 1) {
        const top2 = strongZones[1];
        const pct2 = Math.round((top2.refMatched / top2.refCount) * 100);
        whatIsRight.push(`Well-placed strokes in the ${getZoneMotif(artId, top2.index)} (${pct2}% matched).`);
      }
    }

    if (paletteRatio !== null && paletteRatio >= 0.6) {
      whatIsRight.push(`Authentic ${artName} traditional color harmony detected.`);
    }

    if (whatIsRight.length === 0) {
      whatIsRight.push(`Initial strokes started (${Math.round(recall * 100)}% of the guide covered so far).`);
    }

    // 2. Where you went wrong -> What to change
    const whatIsWrong = [];

    // Check global shift
    const refCx = refTotal > 0 ? refSumX / refTotal : GRID / 2;
    const refCy = refTotal > 0 ? refSumY / refTotal : GRID / 2;
    const userCx = userSumX / userTotal;
    const userCy = userSumY / userTotal;
    const dx = userCx - refCx;
    const dy = userCy - refCy;

    if (Math.abs(dx) > 13 && precision < 0.65) {
      const dir = dx < 0 ? 'left' : 'right';
      const fixDir = dx < 0 ? 'right' : 'left';
      whatIsWrong.push(
        `Your drawing is shifted too far to the ${dir} -> Align your strokes slightly toward the ${fixDir} to match the reference center`
      );
    }
    if (Math.abs(dy) > 13 && precision < 0.65) {
      const dir = dy < 0 ? 'high' : 'low';
      const fixDir = dy < 0 ? 'downward' : 'upward';
      whatIsWrong.push(
        `Your drawing sits too ${dir} in the frame -> Shift your next strokes slightly ${fixDir} along the guide`
      );
    }

    // Check proportion span
    const refSpan = Math.max(refMaxX - refMinX, refMaxY - refMinY);
    const userSpan = Math.max(userMaxX - userMinX, userMaxY - userMinY);
    if (recall > 0.2 && userSpan < refSpan * 0.62) {
      whatIsWrong.push(
        `Drawing scale is smaller than the reference guide -> Extend the outer outlines wider to fill the full proportion`
      );
    }

    // Check stray marks
    if (strayZones.length > 0) {
      const sz = strayZones[0];
      const strayPct = Math.round((sz.userStray / sz.userCount) * 100);
      whatIsWrong.push(
        `${strayPct}% of strokes in the ${getZoneMotif(artId, sz.index)} drift outside the reference line -> Keep lines closer to the outline${source === 'canvas' ? ' or tidy stray marks with the Eraser' : ''}`
      );
    }

    // Check missing areas
    if (missingZones.length > 0) {
      const mz = missingZones[0];
      const missPct = Math.round((1 - mz.refMatched / mz.refCount) * 100);
      whatIsWrong.push(
        `Missing detail in the ${getZoneMotif(artId, mz.index)} (${missPct}% incomplete) -> Draw the missing contours in that section to complete the shape`
      );
    }

    if (paletteRatio !== null && paletteRatio < 0.35 && userTotal > 120) {
      whatIsWrong.push(
        `Colors differ from traditional ${artName} pigments -> Try using the traditional palette swatches above the canvas`
      );
    }

    if (whatIsWrong.length === 0) {
      whatIsWrong.push(
        `Minor thickness and corner variations (${Math.round(recall * 100)}% outline coverage) -> Reinforce any light edges so every contour looks crisp`
      );
    }

    // 3. Next suggested step
    let nextSuggestedStep = '';
    if (missingZones.length > 0) {
      nextSuggestedStep = `Focus next on the ${getZoneMotif(artId, missingZones[0].index)} shown in blue on the comparison map.`;
    } else if (strayZones.length > 0) {
      nextSuggestedStep = `Refine the ${getZoneMotif(artId, strayZones[0].index)} (highlighted in red) so every curve hugs the guide cleanly.`;
    } else if (accuracyScore >= 85) {
      nextSuggestedStep = `Excellent precision! Add fine decorative ${artName} inner details or capture/download your finished artwork.`;
    } else {
      nextSuggestedStep = `Continue building steady strokes across all sections until the full ${artName} silhouette is crisp.`;
    }

    return {
      accuracyScore,
      precision: Math.round(precision * 100),
      recall: Math.round(recall * 100),
      whatIsRight,
      whatIsWrong: whatIsWrong.slice(0, 3),
      nextSuggestedStep,
      diagnosticDataUrl: diagCanvas.toDataURL('image/png')
    };
  }

  async function evaluatePracticeCanvas(practiceCanvasEl, cityData) {
    if (!practiceCanvasEl || !cityData) return null;

    let refMask = null;
    if (cityData.referenceGuideSvgPath) {
      const dpr = window.devicePixelRatio || 1;
      refMask = renderSvgPathToMask(
        cityData.referenceGuideSvgPath,
        practiceCanvasEl.width / dpr,
        practiceCanvasEl.height / dpr
      );
    } else if (cityData.imagePath) {
      const refCanvas = await loadImageToCanvas(cityData.imagePath);
      refMask = extractEdgesFromCanvas(refCanvas, 26);
    }

    const palette = cityData.traditionalPalette || (cityData.palette || []).map(p => p.hex);
    const { mask: userMask, paletteRatio } = extractUserCanvasMask(practiceCanvasEl, palette);

    return compareMasks(refMask, userMask, {
      artId: cityData.id,
      artName: cityData.artName,
      source: 'canvas',
      tolerance: 5,
      paletteRatio
    });
  }

  function evaluateTracePaper({ videoEl, originalCanvas, traceState, artId = 'nagpur', artName = 'Folk Art' }) {
    if (!videoEl || !originalCanvas || videoEl.videoWidth <= 0 || videoEl.videoHeight <= 0) {
      return {
        error: 'no-camera',
        accuracyScore: 0,
        whatIsRight: ['Reference overlay is positioned on screen.'],
        whatIsWrong: ['Live camera is not active -> Enable the camera and point it at your paper drawing before checking accuracy'],
        nextSuggestedStep: 'Tap Retry Camera or allow camera permission to evaluate your paper drawing.',
        diagnosticDataUrl: null
      };
    }

    const viewW = Math.max(320, window.innerWidth);
    const viewH = Math.max(320, window.innerHeight);

    // 1. Render current camera frame matching object-fit: cover
    const screenCam = document.createElement('canvas');
    screenCam.width = viewW;
    screenCam.height = viewH;
    const sCtx = screenCam.getContext('2d');

    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const videoAspect = vw / vh;
    const viewAspect = viewW / viewH;

    let sx = 0, sy = 0, sw = vw, sh = vh;
    if (videoAspect > viewAspect) {
      sw = vh * viewAspect;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / viewAspect;
      sy = (vh - sh) / 2;
    }
    sCtx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, viewW, viewH);

    // 2. Inverse-transform screen camera frame into originalCanvas coordinate space
    const W = originalCanvas.width;
    const H = originalCanvas.height;
    const alignedPaper = document.createElement('canvas');
    alignedPaper.width = W;
    alignedPaper.height = H;
    const aCtx = alignedPaper.getContext('2d');
    aCtx.fillStyle = '#FFFFFF';
    aCtx.fillRect(0, 0, W, H);

    aCtx.save();
    aCtx.translate(W / 2, H / 2);
    aCtx.scale(traceState.flipped ? -1 : 1, 1);
    aCtx.scale(1 / traceState.scale, 1 / traceState.scale);
    aCtx.rotate((-traceState.rotation * Math.PI) / 180);
    aCtx.translate(-(viewW / 2 + traceState.x), -(viewH / 2 + traceState.y));
    aCtx.drawImage(screenCam, 0, 0, viewW, viewH);
    aCtx.restore();

    // 3. Downscale reference & aligned paper to GRID and compare
    const refSmall = document.createElement('canvas');
    refSmall.width = GRID;
    refSmall.height = GRID;
    refSmall.getContext('2d').drawImage(originalCanvas, 0, 0, GRID, GRID);

    const refMask = extractEdgesFromCanvas(refSmall, 24);
    const { mask: userMask } = extractPaperDrawingMask(alignedPaper);

    return compareMasks(refMask, userMask, {
      artId,
      artName,
      source: 'paper',
      tolerance: 6,
      paletteRatio: null
    });
  }

  global.KalaVisionEngine = {
    evaluatePracticeCanvas,
    evaluateTracePaper,
    compareMasks
  };
})(window);
