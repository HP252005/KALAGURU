/**
 * Kala Guru - Trace on Paper (AR Trace Controller)
 *
 * Uses the smooth Canvas + Gesture + Sobel Sketch + Grid AR Trace engine
 * and automatically selects the active Maharashtra regional art form image.
 */

class TraceOnPaperController {
  constructor() {
    this.isInitialized = false;
    this.isActive = false;
    this.returnHash = '#home';

    this.facingMode = 'environment';
    this.activeStream = null;
    this.videoDevices = [];
    this.currentDeviceIndex = 0;

    this.state = {
      cityId: 'nagpur',
      artLabel: 'Nagpur • Chitari',
      hasImage: false,
      x: 0,
      y: 0,
      scale: 1,
      baseScale: 1,
      rotation: 0,
      flipped: false,
      opacity: 0.55,
      locked: false,
      sketchMode: false,
      gridVisible: false,
      gridRows: 3,
      gridCols: 3,
      uiHidden: false
    };

    this.originalCanvas = document.createElement('canvas');
    this.sketchCanvas = null;
    this.toastTimer = null;

    this.wakeLock = null;
    this.wakeWanted = true;

    this.pointers = new Map();
    this.prevSingle = null;
    this.prevPinch = null;
  }

  init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    this.cacheElements();
    this.populateRegionalArtsGrid();
    this.bindEvents();
    this.updateWakeUI();
    this.renderGrid();
  }

  cacheElements() {
    this.pageEl = document.getElementById('page-trace');
    this.video = document.getElementById('traceCameraVideo');
    this.stage = document.getElementById('traceStage');
    this.traceLayer = document.getElementById('traceLayer');
    this.traceCanvas = document.getElementById('traceCanvas');
    this.traceCtx = this.traceCanvas ? this.traceCanvas.getContext('2d') : null;
    this.gridOverlay = document.getElementById('traceGridOverlay');
    this.gridPanel = document.getElementById('traceGridPanel');
    this.emptyPrompt = document.getElementById('traceEmptyPrompt');

    this.exitBtn = document.getElementById('traceExitBtn');
    this.artBadgeBtn = document.getElementById('traceArtBadgeBtn');
    this.artTitleEl = document.getElementById('traceArtTitle');
    this.checkBtn = document.getElementById('traceCheckBtn');
    this.switchCamBtn = document.getElementById('traceSwitchCamBtn');

    this.imageInput = document.getElementById('traceImageInput');
    this.uploadBtn = document.getElementById('traceUploadBtn');
    this.emptyUploadBtn = document.getElementById('traceEmptyUploadBtn');
    this.uploadLabel = document.getElementById('traceUploadLabel');

    this.opacitySlider = document.getElementById('traceOpacitySlider');
    this.opacityVal = document.getElementById('traceOpacityVal');

    this.lockBtn = document.getElementById('traceLockBtn');
    this.lockIcon = document.getElementById('traceLockIcon');
    this.lockText = document.getElementById('traceLockText');
    this.lockIndicator = document.getElementById('traceLockIndicator');

    this.sketchBtn = document.getElementById('traceSketchBtn');
    this.gridBtn = document.getElementById('traceGridBtn');
    this.flipBtn = document.getElementById('traceFlipBtn');
    this.resetBtn = document.getElementById('traceResetBtn');

    this.rowsMinus = document.getElementById('traceRowsMinus');
    this.rowsPlus = document.getElementById('traceRowsPlus');
    this.rowsVal = document.getElementById('traceRowsVal');
    this.colsMinus = document.getElementById('traceColsMinus');
    this.colsPlus = document.getElementById('traceColsPlus');
    this.colsVal = document.getElementById('traceColsVal');

    this.wakeBtn = document.getElementById('traceWakeBtn');
    this.wakeLabel = document.getElementById('traceWakeLabel');
    this.hideUiBtn = document.getElementById('traceHideUiBtn');
    this.showUiBtn = document.getElementById('traceShowUiBtn');

    this.artModal = document.getElementById('traceArtModal');
    this.regionalArtsGrid = document.getElementById('traceRegionalArtsGrid');
    this.closeArtModalBtn = document.getElementById('traceCloseArtModalBtn');
    this.customUploadBtn = document.getElementById('traceCustomUploadBtn');

    this.feedbackModal = document.getElementById('traceFeedbackModal');
    this.closeFeedbackBtn = document.getElementById('traceCloseFeedbackBtn');
    this.keepTracingBtn = document.getElementById('traceKeepTracingBtn');
    this.scoreValEl = document.getElementById('traceScoreVal');
    this.scoreBadgeEl = document.getElementById('traceScoreBadge');
    this.scoreSubEl = document.getElementById('traceScoreSubmetrics');
    this.diagImgEl = document.getElementById('traceDiagImg');
    this.diagLegendEl = document.getElementById('traceDiagLegend');
    this.fbRightList = document.getElementById('traceFbRightList');
    this.fbWrongList = document.getElementById('traceFbWrongList');
    this.fbNextText = document.getElementById('traceFbNextText');

    this.cameraBanner = document.getElementById('traceCameraBanner');
    this.cameraErrTitle = document.getElementById('traceCameraErrTitle');
    this.cameraErrMsg = document.getElementById('traceCameraErrMsg');
    this.cameraErrHint = document.getElementById('traceCameraErrHint');
    this.retryCamBtn = document.getElementById('traceRetryCamBtn');
    this.dismissCamBtn = document.getElementById('traceDismissCamBtn');

    this.toastEl = document.getElementById('traceToast');
  }

  // ============================
  // Lifecycle: Enter / Leave
  // ============================
  enter(cityId = null, returnHash = null) {
    this.init();
    this.isActive = true;
    if (returnHash) {
      this.returnHash = returnHash;
    }

    document.documentElement.classList.add('trace-mode-active');
    document.body.classList.add('trace-mode-active');

    if (this.pageEl) {
      this.pageEl.classList.remove('hidden');
    }

    const targetCityId = cityId || this.state.cityId || 'nagpur';
    this.selectRegionalArt(targetCityId);

    this.startCamera();
    if (this.wakeWanted) {
      this.ensureWakeLock();
    }
  }

  leave() {
    this.isActive = false;
    this.stopCamera();
    this.releaseWakeLock();
    this.pointers.clear();
    this.prevSingle = null;
    this.prevPinch = null;
    this.closeArtModal();
    this.closeFeedbackModal();

    document.documentElement.classList.remove('trace-mode-active');
    document.body.classList.remove('trace-mode-active');
    if (this.pageEl) {
      this.pageEl.classList.add('hidden');
    }
  }

  showToast(msg) {
    if (!this.toastEl) return;
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.remove('visible');
    }, 1800);
  }

  // ============================
  // Regional Art Selection
  // ============================
  populateRegionalArtsGrid() {
    if (!this.regionalArtsGrid || typeof KALA_GURU_DATA === 'undefined') return;
    this.regionalArtsGrid.innerHTML = '';

    KALA_GURU_DATA.activeCities.forEach(city => {
      const photos = (Array.isArray(city.galleryImages) && city.galleryImages.length > 0)
        ? city.galleryImages
        : [{ src: city.imagePath, label: city.artName }];

      photos.forEach((photo, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'trace-regional-item';
        btn.setAttribute('data-trace-art-id', city.id);
        btn.setAttribute('data-trace-art-src', photo.src);
        const photoTag = photos.length > 1 ? ` (${idx + 1}/${photos.length})` : '';
        btn.innerHTML = `
          <div class="trace-regional-thumb">
            <img src="${photo.src}" alt="${city.cityName} ${city.artName}${photoTag}">
          </div>
          <span class="trace-regional-art">${city.artName}${photoTag}</span>
          <span class="trace-regional-city">${city.cityName}</span>
        `;
        btn.addEventListener('click', () => {
          this.selectRegionalArt(city.id, photo.src, photoTag);
          this.closeArtModal();
        });
        this.regionalArtsGrid.appendChild(btn);
      });
    });
  }

  selectRegionalArt(cityId, customSrc = null, photoTag = '') {
    if (typeof KALA_GURU_DATA === 'undefined') return;
    const city = KALA_GURU_DATA.activeCities.find(c => c.id === cityId) || KALA_GURU_DATA.activeCities[0];
    if (!city) return;

    const chosenSrc = customSrc || city.selectedImagePath || city.imagePath;
    city.selectedImagePath = chosenSrc;

    this.state.cityId = city.id;
    this.state.artLabel = `${city.cityName} • ${city.artName}${photoTag}`;
    if (this.artTitleEl) {
      this.artTitleEl.textContent = this.state.artLabel;
    }

    if (this.regionalArtsGrid) {
      this.regionalArtsGrid.querySelectorAll('.trace-regional-item').forEach(el => {
        const matchesCity = el.getAttribute('data-trace-art-id') === city.id;
        const matchesSrc = el.getAttribute('data-trace-art-src') === chosenSrc;
        el.classList.toggle('selected', matchesCity && matchesSrc);
      });
    }

    this.loadImageFromSrc(chosenSrc, false);
  }

  openArtModal() {
    if (this.artModal) this.artModal.classList.add('visible');
  }

  closeArtModal() {
    if (this.artModal) this.artModal.classList.remove('visible');
  }

  // ============================
  // Drawing Accuracy Check (Paper vs Reference)
  // ============================
  checkPaperAccuracy() {
    if (!this.state.hasImage) {
      this.showToast('Choose an art form first');
      return;
    }
    if (!window.KalaVisionEngine) {
      this.showToast('Vision engine unavailable');
      return;
    }

    const result = window.KalaVisionEngine.evaluateTracePaper({
      videoEl: this.video,
      originalCanvas: this.originalCanvas,
      traceState: this.state,
      artId: this.state.cityId,
      artName: this.state.artLabel
    });

    this.renderFeedbackModal(result);
  }

  renderFeedbackModal(fb) {
    if (!this.feedbackModal || !fb) return;

    const score = fb.accuracyScore || 0;
    if (this.scoreValEl) this.scoreValEl.textContent = `${score}%`;
    if (this.scoreBadgeEl) {
      this.scoreBadgeEl.textContent =
        score >= 75 ? 'Accurate Match' :
        score >= 45 ? 'Good Progress' :
        score > 0 ? 'Needs Adjustment' : 'No Drawing Yet';
      this.scoreBadgeEl.className = 'trace-score-badge ' + (score >= 75 ? 'good' : score > 0 ? 'warn' : '');
    }
    if (this.scoreSubEl) {
      this.scoreSubEl.textContent = `Precision: ${fb.precision || 0}% • Coverage: ${fb.recall || 0}%`;
    }

    if (this.diagImgEl && this.diagLegendEl) {
      if (fb.diagnosticDataUrl) {
        this.diagImgEl.src = fb.diagnosticDataUrl;
        this.diagImgEl.classList.remove('hidden');
        this.diagLegendEl.classList.remove('hidden');
      } else {
        this.diagImgEl.classList.add('hidden');
        this.diagLegendEl.classList.add('hidden');
      }
    }

    if (this.fbRightList) {
      this.fbRightList.innerHTML = (fb.whatIsRight || [])
        .map(item => `<li>${item}</li>`)
        .join('');
    }

    if (this.fbWrongList) {
      this.fbWrongList.innerHTML = (fb.whatIsWrong || [])
        .map(item => {
          const parts = item.split('->');
          if (parts.length === 2) {
            return `<li><div>${parts[0].trim()}</div><div><strong>Change:</strong> ${parts[1].trim()}</div></li>`;
          }
          return `<li>${item}</li>`;
        })
        .join('');
    }

    if (this.fbNextText) {
      this.fbNextText.textContent = fb.nextSuggestedStep || 'Keep tracing along the contours.';
    }

    this.feedbackModal.classList.add('visible');
  }

  closeFeedbackModal() {
    if (this.feedbackModal) this.feedbackModal.classList.remove('visible');
  }

  // ============================
  // 1. Camera Setup & Switch
  // ============================
  async startCamera(preferredDeviceId = null, exactFacing = false) {
    if (!this.video) return;
    if (this.cameraBanner) this.cameraBanner.classList.remove('visible');

    if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      this.showCameraError(
        'HTTPS Required',
        'Chrome only allows rear camera access on secure (HTTPS) websites.',
        'Open this page over HTTPS (or localhost for testing) to enable the live camera.'
      );
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.showCameraError(
        'Camera Not Supported',
        'This browser does not support live camera access.',
        'Try opening Trace on Paper in the latest Chrome browser on Android.'
      );
      return;
    }

    this.stopCamera();

    const constraintsList = preferredDeviceId
      ? [
          { video: { deviceId: { exact: preferredDeviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false },
          { video: true, audio: false }
        ]
      : [
          {
            video: {
              facingMode: exactFacing ? { exact: this.facingMode } : { ideal: this.facingMode },
              width: { ideal: 1920 },
              height: { ideal: 1080 }
            },
            audio: false
          },
          { video: { facingMode: { ideal: this.facingMode } }, audio: false },
          { video: true, audio: false }
        ];

    let lastError = null;
    for (const constraints of constraintsList) {
      try {
        this.activeStream = await navigator.mediaDevices.getUserMedia(constraints);
        this.video.srcObject = this.activeStream;
        await this.video.play().catch(() => {});

        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          this.videoDevices = devices.filter(d => d.kind === 'videoinput');
          const track = this.activeStream.getVideoTracks()[0];
          const settings = track && track.getSettings ? track.getSettings() : {};
          if (settings.facingMode) {
            this.facingMode = settings.facingMode;
          }
          const idx = this.videoDevices.findIndex(d => d.deviceId === settings.deviceId);
          if (idx >= 0) this.currentDeviceIndex = idx;
        } catch (_) {}

        return;
      } catch (err) {
        lastError = err;
        if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
          break;
        }
      }
    }

    this.handleCameraError(lastError);
  }

  stopCamera() {
    if (this.activeStream) {
      this.activeStream.getTracks().forEach(t => {
        try { t.stop(); } catch (_) {}
      });
      this.activeStream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
  }

  async switchCamera() {
    const prevTrack = this.activeStream ? this.activeStream.getVideoTracks()[0] : null;
    const prevDevId = prevTrack && prevTrack.getSettings ? prevTrack.getSettings().deviceId : null;

    this.facingMode = this.facingMode === 'environment' ? 'user' : 'environment';
    await this.startCamera(null, true);

    const newTrack = this.activeStream ? this.activeStream.getVideoTracks()[0] : null;
    const newDevId = newTrack && newTrack.getSettings ? newTrack.getSettings().deviceId : null;

    if (prevDevId && newDevId === prevDevId && this.videoDevices && this.videoDevices.length > 1) {
      this.currentDeviceIndex = (this.currentDeviceIndex + 1) % this.videoDevices.length;
      const nextDev = this.videoDevices[this.currentDeviceIndex];
      await this.startCamera(nextDev.deviceId, false);
      this.showToast(`Switched to ${nextDev.label || 'next camera'}`);
      return;
    }

    this.showToast(this.facingMode === 'environment' ? 'Rear camera' : 'Front camera');
  }

  handleCameraError(err) {
    const name = err ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      this.showCameraError(
        'Camera Permission Denied',
        'Trace on Paper cannot show your paper without access to the rear camera.',
        'In Chrome on Android: tap the icon next to the address bar → Permissions → allow Camera, then tap "Try Camera Again".'
      );
    } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      this.showCameraError(
        'No Camera Found',
        'No rear or front camera was detected on this device.',
        'Make sure your device has a working camera, or continue without camera to preview an image.'
      );
    } else if (name === 'NotReadableError' || name === 'TrackStartError') {
      this.showCameraError(
        'Camera Is Busy',
        'Another app or tab might currently be using the camera.',
        'Close any other camera apps and tap "Try Camera Again".'
      );
    } else {
      this.showCameraError(
        'Unable to Start Camera',
        'Something prevented the camera from starting.',
        'Check your browser camera permissions and ensure you are visiting over HTTPS or localhost.'
      );
    }
  }

  showCameraError(title, message, hint) {
    if (!this.cameraBanner) return;
    if (this.cameraErrTitle) this.cameraErrTitle.textContent = title;
    if (this.cameraErrMsg) this.cameraErrMsg.textContent = message;
    if (this.cameraErrHint) this.cameraErrHint.textContent = hint;
    this.cameraBanner.classList.add('visible');
  }

  // ============================
  // 2. Screen Wake Lock
  // ============================
  updateWakeUI() {
    if (!this.wakeBtn || !this.wakeLabel) return;
    if (!('wakeLock' in navigator)) {
      this.wakeBtn.classList.remove('wake-active');
      this.wakeLabel.textContent = 'No Wake';
      this.wakeBtn.title = 'Screen Wake Lock is not supported in this browser';
      return;
    }
    if (this.wakeLock && this.wakeWanted) {
      this.wakeBtn.classList.add('wake-active');
      this.wakeLabel.textContent = 'Awake';
    } else {
      this.wakeBtn.classList.remove('wake-active');
      this.wakeLabel.textContent = this.wakeWanted ? 'Awake...' : 'Sleep OK';
    }
  }

  async ensureWakeLock() {
    if (!('wakeLock' in navigator) || !this.wakeWanted) {
      this.updateWakeUI();
      return;
    }
    if (this.wakeLock) return;
    try {
      this.wakeLock = await navigator.wakeLock.request('screen');
      this.wakeLock.addEventListener('release', () => {
        this.wakeLock = null;
        this.updateWakeUI();
      });
    } catch (_) {}
    this.updateWakeUI();
  }

  async releaseWakeLock() {
    if (this.wakeLock) {
      try {
        await this.wakeLock.release();
      } catch (_) {}
      this.wakeLock = null;
    }
    this.updateWakeUI();
  }

  // ============================
  // 3. Image Loading & Sketch Edge Detection
  // ============================
  loadImageFile(file) {
    const url = URL.createObjectURL(file);
    const cleanName = file.name ? file.name.replace(/\.[^/.]+$/, '').slice(0, 24) : 'Custom Image';
    if (this.artTitleEl) {
      this.artTitleEl.textContent = cleanName;
    }
    if (this.regionalArtsGrid) {
      this.regionalArtsGrid.querySelectorAll('.trace-regional-item').forEach(el => el.classList.remove('selected'));
    }
    this.loadImageFromSrc(url, true);
  }

  loadImageFromSrc(src, revokeOnLoad = false) {
    const img = new Image();
    if (src.startsWith('http')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (revokeOnLoad) URL.revokeObjectURL(src);
      if (!this.traceCanvas || !this.traceCtx) return;

      const MAX_DIM = 1280;
      let w = img.naturalWidth || 800;
      let h = img.naturalHeight || 800;
      if (w < 600 && h < 600) {
        const up = 800 / Math.max(w, h);
        w = Math.round(w * up);
        h = Math.round(h * up);
      } else if (w > MAX_DIM || h > MAX_DIM) {
        const ratio = Math.min(MAX_DIM / w, MAX_DIM / h);
        w = Math.round(w * ratio);
        h = Math.round(h * ratio);
      }

      this.originalCanvas.width = w;
      this.originalCanvas.height = h;
      const oCtx = this.originalCanvas.getContext('2d', { willReadFrequently: true });
      oCtx.clearRect(0, 0, w, h);
      oCtx.drawImage(img, 0, 0, w, h);

      this.traceCanvas.width = w;
      this.traceCanvas.height = h;
      this.sketchCanvas = null; // invalidate cached edge-detected canvas

      this.state.hasImage = true;
      if (this.state.locked) this.setLocked(false);

      this.renderActiveImage();
      this.resetTransform();

      if (this.traceLayer) this.traceLayer.classList.add('visible');
      if (this.emptyPrompt) this.emptyPrompt.classList.add('hidden');
      if (this.uploadLabel) this.uploadLabel.textContent = 'Arts';
      this.ensureWakeLock();
    };
    img.onerror = () => {
      if (revokeOnLoad) URL.revokeObjectURL(src);
      this.showToast('Could not load that image');
    };
    img.src = src;
  }

  renderActiveImage() {
    if (!this.state.hasImage || !this.traceCtx || !this.traceCanvas) return;
    if (this.state.sketchMode) {
      if (!this.sketchCanvas) {
        this.sketchCanvas = this.generateSketchCanvas(this.originalCanvas);
      }
      this.traceCtx.clearRect(0, 0, this.traceCanvas.width, this.traceCanvas.height);
      this.traceCtx.drawImage(this.sketchCanvas, 0, 0);
    } else {
      this.traceCtx.clearRect(0, 0, this.traceCanvas.width, this.traceCanvas.height);
      this.traceCtx.drawImage(this.originalCanvas, 0, 0);
    }
  }

  generateSketchCanvas(source) {
    const w = source.width;
    const h = source.height;
    const sCtx = source.getContext('2d', { willReadFrequently: true });
    const srcData = sCtx.getImageData(0, 0, w, h).data;

    // 1. Grayscale (composite transparent areas over white so edges stay clean)
    const gray = new Float32Array(w * h);
    for (let i = 0, p = 0; i < srcData.length; i += 4, p++) {
      const a = srcData[i + 3] / 255;
      const lum = 0.299 * srcData[i] + 0.587 * srcData[i + 1] + 0.114 * srcData[i + 2];
      gray[p] = lum * a + 255 * (1 - a);
    }

    // 2. Mild 3x3 Gaussian blur to suppress sensor grain / JPEG noise
    const blur = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const y0 = y > 0 ? y - 1 : 0;
      const y2 = y < h - 1 ? y + 1 : h - 1;
      for (let x = 0; x < w; x++) {
        const x0 = x > 0 ? x - 1 : 0;
        const x2 = x < w - 1 ? x + 1 : w - 1;
        const sum =
          gray[y0 * w + x0] + 2 * gray[y0 * w + x] + gray[y0 * w + x2] +
          2 * gray[y * w + x0] + 4 * gray[y * w + x] + 2 * gray[y * w + x2] +
          gray[y2 * w + x0] + 2 * gray[y2 * w + x] + gray[y2 * w + x2];
        blur[y * w + x] = sum * 0.0625;
      }
    }

    // 3. Sobel edge gradient -> black ink (0,0,0) with alpha on transparent background
    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');
    const outImg = outCtx.createImageData(w, h);
    const out = outImg.data;

    const noiseFloor = 24;
    const gain = 1.5;

    for (let y = 1; y < h - 1; y++) {
      const r0 = (y - 1) * w;
      const r1 = y * w;
      const r2 = (y + 1) * w;
      for (let x = 1; x < w - 1; x++) {
        const p00 = blur[r0 + x - 1], p01 = blur[r0 + x], p02 = blur[r0 + x + 1];
        const p10 = blur[r1 + x - 1],                      p12 = blur[r1 + x + 1];
        const p20 = blur[r2 + x - 1], p21 = blur[r2 + x], p22 = blur[r2 + x + 1];

        const gx = -p00 + p02 - 2 * p10 + 2 * p12 - p20 + p22;
        const gy = -p00 - 2 * p01 - p02 + p20 + 2 * p21 + p22;
        const mag = Math.sqrt(gx * gx + gy * gy);

        if (mag > noiseFloor) {
          const alpha = Math.min(255, Math.round((mag - noiseFloor) * gain));
          const idx = (r1 + x) * 4;
          out[idx + 3] = alpha;
        }
      }
    }

    outCtx.putImageData(outImg, 0, 0);
    return outCanvas;
  }

  // ============================
  // 4. Transform, Drag, Pinch & Rotate
  // ============================
  computeFitScale() {
    if (!this.state.hasImage || !this.traceCanvas) return 1;
    const vw = window.innerWidth * 0.84;
    const vh = window.innerHeight * 0.72;
    return Math.min(vw / this.traceCanvas.width, vh / this.traceCanvas.height);
  }

  resetTransform() {
    this.state.baseScale = this.computeFitScale();
    this.state.scale = this.state.baseScale;
    this.state.x = 0;
    this.state.y = 0;
    this.state.rotation = 0;
    this.state.flipped = false;
    if (this.flipBtn) {
      this.flipBtn.classList.remove('active');
      this.flipBtn.setAttribute('aria-pressed', 'false');
    }
    this.applyTransform();
  }

  applyTransform() {
    if (!this.traceLayer || !this.traceCanvas) return;
    this.traceLayer.style.opacity = this.state.opacity;
    this.traceLayer.style.transform =
      `translate3d(calc(-50% + ${this.state.x.toFixed(2)}px), calc(-50% + ${this.state.y.toFixed(2)}px), 0) ` +
      `rotate(${this.state.rotation.toFixed(2)}deg) ` +
      `scale(${this.state.scale.toFixed(4)})`;
    this.traceCanvas.classList.toggle('flipped', this.state.flipped);
  }

  getPinchMetrics() {
    const pts = Array.from(this.pointers.values());
    const p1 = pts[0];
    const p2 = pts[1];
    const mx = (p1.x + p2.x) * 0.5;
    const my = (p1.y + p2.y) * 0.5;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    return { mx, my, dist, angle };
  }

  setLocked(locked) {
    this.state.locked = locked;
    this.pointers.clear();
    this.prevSingle = null;
    this.prevPinch = null;

    if (this.stage) this.stage.classList.toggle('locked', locked);
    if (this.lockBtn) {
      this.lockBtn.classList.toggle('lock-active', locked);
      this.lockBtn.setAttribute('aria-pressed', String(locked));
    }
    if (this.lockIndicator) this.lockIndicator.classList.toggle('visible', locked);
    if (this.lockText) this.lockText.textContent = locked ? 'Locked' : 'Lock';

    if (this.flipBtn) this.flipBtn.disabled = locked;
    if (this.resetBtn) this.resetBtn.disabled = locked;

    if (this.lockIcon) {
      this.lockIcon.innerHTML = locked
        ? '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
        : '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>';
    }
  }

  // ============================
  // 5. Grid Overlay
  // ============================
  renderGrid() {
    const rows = this.state.gridRows;
    const cols = this.state.gridCols;
    if (this.rowsVal) this.rowsVal.textContent = String(rows);
    if (this.colsVal) this.colsVal.textContent = String(cols);

    if (!this.state.gridVisible) {
      if (this.gridOverlay) this.gridOverlay.classList.remove('visible');
      if (this.gridPanel) this.gridPanel.classList.remove('visible');
      return;
    }

    if (this.gridOverlay) {
      const SVG_NS = 'http://www.w3.org/2000/svg';
      const frag = document.createDocumentFragment();

      const addLine = (x1, y1, x2, y2, stroke, width) => {
        const line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('stroke', stroke);
        line.setAttribute('stroke-width', width);
        frag.appendChild(line);
      };

      for (let c = 1; c < cols; c++) {
        const x = ((c / cols) * 100).toFixed(4) + '%';
        addLine(x, '0%', x, '100%', 'rgba(0,0,0,0.4)', '2.5');
        addLine(x, '0%', x, '100%', 'rgba(255,255,255,0.68)', '1');
      }
      for (let r = 1; r < rows; r++) {
        const y = ((r / rows) * 100).toFixed(4) + '%';
        addLine('0%', y, '100%', y, 'rgba(0,0,0,0.4)', '2.5');
        addLine('0%', y, '100%', y, 'rgba(255,255,255,0.68)', '1');
      }

      this.gridOverlay.replaceChildren(frag);
      this.gridOverlay.classList.add('visible');
    }
    if (this.gridPanel) this.gridPanel.classList.add('visible');
  }

  adjustGrid(type, delta) {
    if (type === 'rows') {
      this.state.gridRows = Math.min(16, Math.max(1, this.state.gridRows + delta));
    } else {
      this.state.gridCols = Math.min(16, Math.max(1, this.state.gridCols + delta));
    }
    this.renderGrid();
  }

  setUiHidden(hidden) {
    this.state.uiHidden = hidden;
    if (this.pageEl) {
      this.pageEl.classList.toggle('ui-hidden', hidden);
    }
  }

  // ============================
  // 6. Bind Events
  // ============================
  bindEvents() {
    if (this.exitBtn) {
      this.exitBtn.addEventListener('click', () => {
        window.location.hash = this.returnHash || '#home';
      });
    }

    if (this.artBadgeBtn) {
      this.artBadgeBtn.addEventListener('click', () => this.openArtModal());
    }
    if (this.uploadBtn) {
      this.uploadBtn.addEventListener('click', () => this.openArtModal());
    }
    if (this.emptyUploadBtn) {
      this.emptyUploadBtn.addEventListener('click', () => this.openArtModal());
    }
    if (this.closeArtModalBtn) {
      this.closeArtModalBtn.addEventListener('click', () => this.closeArtModal());
    }
    if (this.artModal) {
      this.artModal.addEventListener('click', (e) => {
        if (e.target === this.artModal) this.closeArtModal();
      });
    }
    if (this.customUploadBtn && this.imageInput) {
      this.customUploadBtn.addEventListener('click', () => this.imageInput.click());
    }

    if (this.imageInput) {
      this.imageInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        this.loadImageFile(file);
        this.imageInput.value = '';
        this.closeArtModal();
      });
    }

    if (this.checkBtn) {
      this.checkBtn.addEventListener('click', () => this.checkPaperAccuracy());
    }
    if (this.closeFeedbackBtn) {
      this.closeFeedbackBtn.addEventListener('click', () => this.closeFeedbackModal());
    }
    if (this.keepTracingBtn) {
      this.keepTracingBtn.addEventListener('click', () => this.closeFeedbackModal());
    }
    if (this.feedbackModal) {
      this.feedbackModal.addEventListener('click', (e) => {
        if (e.target === this.feedbackModal) this.closeFeedbackModal();
      });
    }

    if (this.switchCamBtn) {
      this.switchCamBtn.addEventListener('click', () => this.switchCamera());
    }

    if (this.retryCamBtn) {
      this.retryCamBtn.addEventListener('click', () => {
        this.startCamera();
        this.ensureWakeLock();
      });
    }
    if (this.dismissCamBtn && this.cameraBanner) {
      this.dismissCamBtn.addEventListener('click', () => {
        this.cameraBanner.classList.remove('visible');
      });
    }

    if (this.wakeBtn) {
      this.wakeBtn.addEventListener('click', async () => {
        if (!('wakeLock' in navigator)) {
          this.showToast('Screen Wake Lock unavailable on this browser');
          return;
        }
        this.wakeWanted = !this.wakeWanted;
        if (this.wakeWanted) {
          await this.ensureWakeLock();
          this.showToast(this.wakeLock ? 'Screen will stay awake' : 'Wake lock requested');
        } else {
          await this.releaseWakeLock();
          this.showToast('Screen auto-sleep allowed');
        }
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (this.isActive && document.visibilityState === 'visible' && this.wakeWanted) {
        this.ensureWakeLock();
      }
    });

    window.addEventListener('pointerdown', () => {
      if (this.isActive && this.wakeWanted && !this.wakeLock) {
        this.ensureWakeLock();
      }
    });

    // Stage multi-touch & wheel gestures
    if (this.stage) {
      this.stage.addEventListener('pointerdown', (e) => {
        if (!this.state.hasImage || this.state.locked) return;
        try { this.stage.setPointerCapture(e.pointerId); } catch (_) {}
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (this.pointers.size === 1) {
          this.prevSingle = { x: e.clientX, y: e.clientY };
          this.prevPinch = null;
        } else if (this.pointers.size === 2) {
          this.prevSingle = null;
          this.prevPinch = this.getPinchMetrics();
        }
      });

      this.stage.addEventListener('pointermove', (e) => {
        if (!this.state.hasImage || this.state.locked || !this.pointers.has(e.pointerId)) return;
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (this.pointers.size === 1 && this.prevSingle) {
          const dx = e.clientX - this.prevSingle.x;
          const dy = e.clientY - this.prevSingle.y;
          this.state.x += dx;
          this.state.y += dy;
          this.prevSingle = { x: e.clientX, y: e.clientY };
          this.applyTransform();
        } else if (this.pointers.size >= 2) {
          const curr = this.getPinchMetrics();
          if (this.prevPinch && this.prevPinch.dist > 8 && curr.dist > 8) {
            const ds = curr.dist / this.prevPinch.dist;
            let da = curr.angle - this.prevPinch.angle;
            while (da > Math.PI) da -= 2 * Math.PI;
            while (da < -Math.PI) da += 2 * Math.PI;

            const minScale = this.state.baseScale * 0.15;
            const maxScale = this.state.baseScale * 12;
            const targetScale = Math.min(maxScale, Math.max(minScale, this.state.scale * ds));
            const appliedDs = targetScale / this.state.scale;

            const cx = window.innerWidth * 0.5;
            const cy = window.innerHeight * 0.5;
            const vx = this.prevPinch.mx - (cx + this.state.x);
            const vy = this.prevPinch.my - (cy + this.state.y);

            const cosA = Math.cos(da);
            const sinA = Math.sin(da);
            const rvx = (vx * cosA - vy * sinA) * appliedDs;
            const rvy = (vx * sinA + vy * cosA) * appliedDs;

            this.state.x = curr.mx - cx - rvx;
            this.state.y = curr.my - cy - rvy;
            this.state.scale = targetScale;
            this.state.rotation += (da * 180) / Math.PI;
            this.applyTransform();
          }
          this.prevPinch = curr;
        }
      });

      const onPointerEnd = (e) => {
        if (!this.pointers.has(e.pointerId)) return;
        this.pointers.delete(e.pointerId);
        if (this.pointers.size === 1) {
          const remaining = Array.from(this.pointers.values())[0];
          this.prevSingle = { x: remaining.x, y: remaining.y };
          this.prevPinch = null;
        } else if (this.pointers.size < 1) {
          this.prevSingle = null;
          this.prevPinch = null;
        } else {
          this.prevPinch = this.getPinchMetrics();
        }
      };

      this.stage.addEventListener('pointerup', onPointerEnd);
      this.stage.addEventListener('pointercancel', onPointerEnd);

      this.stage.addEventListener('wheel', (e) => {
        if (!this.isActive || !this.state.hasImage || this.state.locked) return;
        e.preventDefault();
        if (e.shiftKey) {
          this.state.rotation += e.deltaY * 0.08;
          this.applyTransform();
          return;
        }
        const factor = Math.exp(-e.deltaY * 0.0015);
        const minScale = this.state.baseScale * 0.15;
        const maxScale = this.state.baseScale * 12;
        const targetScale = Math.min(maxScale, Math.max(minScale, this.state.scale * factor));
        const ds = targetScale / this.state.scale;

        const cx = window.innerWidth * 0.5;
        const cy = window.innerHeight * 0.5;
        const vx = e.clientX - (cx + this.state.x);
        const vy = e.clientY - (cy + this.state.y);

        this.state.x = e.clientX - cx - vx * ds;
        this.state.y = e.clientY - cy - vy * ds;
        this.state.scale = targetScale;
        this.applyTransform();
      }, { passive: false });
    }

    if (this.opacitySlider) {
      this.opacitySlider.addEventListener('input', () => {
        const pct = Number(this.opacitySlider.value);
        this.state.opacity = pct / 100;
        if (this.opacityVal) this.opacityVal.textContent = `${pct}%`;
        this.applyTransform();
      });
    }

    if (this.lockBtn) {
      this.lockBtn.addEventListener('click', () => {
        this.setLocked(!this.state.locked);
        this.showToast(this.state.locked ? 'Image locked for drawing' : 'Image unlocked');
      });
    }

    if (this.sketchBtn) {
      this.sketchBtn.addEventListener('click', () => {
        this.state.sketchMode = !this.state.sketchMode;
        this.sketchBtn.classList.toggle('active', this.state.sketchMode);
        this.sketchBtn.setAttribute('aria-pressed', String(this.state.sketchMode));
        if (this.state.hasImage) {
          this.renderActiveImage();
        }
        this.showToast(this.state.sketchMode ? 'Sketch outlines enabled' : 'Original artwork restored');
      });
    }

    if (this.flipBtn) {
      this.flipBtn.addEventListener('click', () => {
        if (this.state.locked) return;
        this.state.flipped = !this.state.flipped;
        this.flipBtn.classList.toggle('active', this.state.flipped);
        this.flipBtn.setAttribute('aria-pressed', String(this.state.flipped));
        this.applyTransform();
      });
    }

    if (this.resetBtn) {
      this.resetBtn.addEventListener('click', () => {
        if (this.state.locked || !this.state.hasImage) return;
        this.resetTransform();
        this.showToast('Position & rotation reset');
      });
    }

    if (this.gridBtn) {
      this.gridBtn.addEventListener('click', () => {
        this.state.gridVisible = !this.state.gridVisible;
        this.gridBtn.classList.toggle('active', this.state.gridVisible);
        this.gridBtn.setAttribute('aria-pressed', String(this.state.gridVisible));
        this.renderGrid();
      });
    }

    if (this.rowsMinus) this.rowsMinus.addEventListener('click', () => this.adjustGrid('rows', -1));
    if (this.rowsPlus) this.rowsPlus.addEventListener('click', () => this.adjustGrid('rows', 1));
    if (this.colsMinus) this.colsMinus.addEventListener('click', () => this.adjustGrid('cols', -1));
    if (this.colsPlus) this.colsPlus.addEventListener('click', () => this.adjustGrid('cols', 1));

    if (this.hideUiBtn) this.hideUiBtn.addEventListener('click', () => this.setUiHidden(true));
    if (this.showUiBtn) this.showUiBtn.addEventListener('click', () => this.setUiHidden(false));

    document.addEventListener('keydown', (e) => {
      if (!this.isActive) return;
      if (e.key === 'Escape') {
        this.closeArtModal();
        this.closeFeedbackModal();
        return;
      }
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const key = e.key.toLowerCase();
      if (key === 'l' && this.lockBtn) {
        e.preventDefault();
        this.lockBtn.click();
      } else if (key === 'g' && this.gridBtn) {
        e.preventDefault();
        this.gridBtn.click();
      } else if (key === 'h') {
        e.preventDefault();
        this.setUiHidden(!this.state.uiHidden);
      }
    });

    window.addEventListener('resize', () => {
      if (!this.isActive || !this.state.hasImage) return;
      this.state.baseScale = this.computeFitScale();
    });
  }
}

window.TraceOnPaper = new TraceOnPaperController();
