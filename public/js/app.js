/**
 * Kala Guru - Single Page Router & Application Controller
 * Manages transitions across:
 * - Page 1: Home Page
 * - Page 2: City Page (Reusable template for each city)
 * - Page 3: Learning Page (Steps, Video, AI Chat, Reference image)
 * - Page 4: Practice Mode (Canvas + Live AI Guidance)
 */

let canvasInstance = null;
let aiClientInstance = null;
let currentCityData = null;

document.addEventListener('DOMContentLoaded', () => {
  initDropdownMenu();
  initHomeCards();
  initCanvasAndAI();
  bindGlobalEvents();
  handleRouting();

  // Listen for hash changes
  window.addEventListener('hashchange', handleRouting);
});

// 1. Navigation Dropdown
function initDropdownMenu() {
  const dropdownContainer = document.getElementById('vidarbha-dropdown-menu');
  if (!dropdownContainer) return;

  dropdownContainer.innerHTML = '';

  // Active 7 Mandatory Cities
  const activeSection = document.createElement('div');
  activeSection.className = 'py-1';
  KALA_GURU_DATA.activeCities.forEach(city => {
    const item = document.createElement('a');
    item.href = `#city/${city.id}`;
    item.className = 'flex items-center justify-between px-4 py-2.5 text-xs text-stone-700 hover:bg-amber-50 hover:text-terracotta transition-colors group';
    item.innerHTML = `
      <div>
        <span class="font-bold block text-stone-900 group-hover:text-terracotta">${city.cityName}</span>
        <span class="text-[11px] text-stone-500">${city.artName}</span>
      </div>
      <span class="text-terracotta opacity-0 group-hover:opacity-100 transition-opacity font-bold">&rarr;</span>
    `;
    activeSection.appendChild(item);
  });
  dropdownContainer.appendChild(activeSection);

  // Divider
  const divider = document.createElement('div');
  divider.className = 'border-t border-stone-200 my-1 px-4 py-1.5 bg-stone-50 text-[10px] font-bold uppercase tracking-wider text-stone-400';
  divider.textContent = 'Other Vidarbha Cities';
  dropdownContainer.appendChild(divider);

  // Coming Soon Cities (Non-clickable)
  const comingSection = document.createElement('div');
  comingSection.className = 'py-1';
  KALA_GURU_DATA.comingSoonCities.forEach(cs => {
    const disabledItem = document.createElement('div');
    disabledItem.className = 'flex items-center justify-between px-4 py-2 text-xs text-stone-400 cursor-not-allowed bg-stone-50/50';
    disabledItem.innerHTML = `
      <div>
        <span class="font-medium text-stone-500">${cs.cityName}</span>
        <span class="text-[10px] block text-stone-400">${cs.artName}</span>
      </div>
      <span class="px-2 py-0.5 rounded text-[10px] bg-stone-200 text-stone-600 font-semibold">Coming soon</span>
    `;
    comingSection.appendChild(disabledItem);
  });
  dropdownContainer.appendChild(comingSection);

  // Dropdown toggle button click & outside click
  const dropdownBtn = document.getElementById('vidarbha-dropdown-btn');
  if (dropdownBtn) {
    dropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdownContainer.classList.toggle('hidden');
    });
  }

  document.addEventListener('click', () => {
    if (dropdownContainer && !dropdownContainer.classList.contains('hidden')) {
      dropdownContainer.classList.add('hidden');
    }
  });
}

// 2. Home Page City Cards
function initHomeCards() {
  const container = document.getElementById('home-city-cards');
  if (!container) return;

  container.innerHTML = '';
  KALA_GURU_DATA.activeCities.forEach(city => {
    const card = document.createElement('a');
    card.href = `#city/${city.id}`;
    card.className = 'group bg-white rounded-2xl overflow-hidden border-2 border-stone-200 shadow-sm hover:shadow-xl hover:border-terracotta transition-all duration-300 transform hover:-translate-y-1 flex flex-col';
    card.innerHTML = `
      <div class="aspect-video bg-amber-50/60 overflow-hidden relative border-b border-stone-200 p-3 flex items-center justify-center">
        <img src="${city.imagePath}" alt="${city.cityName} ${city.artName}" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300">
        <span class="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-stone-900/80 text-white text-[10px] font-semibold backdrop-blur-sm">
          ${city.cityName}
        </span>
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 class="font-bold text-lg text-stone-900 group-hover:text-terracotta transition-colors font-serif">
            ${city.artName}
          </h3>
          <p class="text-xs text-stone-500 font-medium">${city.cityName}, Vidarbha</p>
          <p class="text-xs text-stone-600 mt-2 line-clamp-3 leading-relaxed">
            ${city.shortDescription}
          </p>
        </div>
        <div class="pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-terracotta">
          <span>Explore Art &amp; Practice</span>
          <span class="group-hover:translate-x-1 transition-transform">&rarr;</span>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// 3. Initialize Canvas & AI Client
function initCanvasAndAI() {
  const canvasEl = document.getElementById('practice-canvas');
  const guideOverlayEl = document.getElementById('canvas-guide-overlay');

  if (canvasEl && guideOverlayEl) {
    canvasInstance = new DrawingCanvas(canvasEl, guideOverlayEl, () => {
      if (aiClientInstance) {
        aiClientInstance.scheduleAutoCheck();
      }
    });

    aiClientInstance = new KalaGuruAIClient(canvasInstance);
  }
}

// 4. Handle Routing (Home, City, Learn, Practice)
function handleRouting() {
  const hash = window.location.hash || '#home';
  const [page, param] = hash.slice(1).split('/');

  // Hide all pages
  document.querySelectorAll('.app-page').forEach(p => p.classList.add('hidden'));

  // Update Breadcrumb Flow
  updateBreadcrumb(page);

  if (page === 'home' || !page) {
    showPage('page-home');
  } else if (page === 'city' && param) {
    loadCityPage(param);
  } else if (page === 'learn' && param) {
    loadLearnPage(param);
  } else if (page === 'practice' && param) {
    loadPracticePage(param);
  } else {
    showPage('page-home');
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showPage(pageId) {
  const pageEl = document.getElementById(pageId);
  if (pageEl) {
    pageEl.classList.remove('hidden');
  }
}

function updateBreadcrumb(currentView) {
  const flowBar = document.getElementById('flow-breadcrumb');
  if (!flowBar) return;

  if (currentView === 'home' || !currentView) {
    flowBar.classList.add('hidden');
    return;
  }
  flowBar.classList.remove('hidden');

  const steps = ['city', 'learn', 'practice'];
  steps.forEach(s => {
    const el = document.getElementById(`flow-step-${s}`);
    if (!el) return;
    el.classList.remove('text-terracotta', 'font-bold', 'border-b-2', 'border-terracotta', 'text-stone-400');
    if (s === currentView) {
      el.classList.add('text-terracotta', 'font-bold', 'border-b-2', 'border-terracotta');
    } else {
      el.classList.add('text-stone-400');
    }
  });
}

// ==========================================
// PAGE 2: CITY PAGE CONTROLLER
// ==========================================
function loadCityPage(cityId) {
  const city = KALA_GURU_DATA.activeCities.find(c => c.id === cityId);
  if (!city) {
    window.location.hash = '#home';
    return;
  }
  currentCityData = city;

  document.getElementById('city-page-name').textContent = city.cityName;
  document.getElementById('city-page-art-name').textContent = city.artName;
  document.getElementById('city-page-tagline').textContent = city.tagline;
  document.getElementById('city-page-desc').textContent = city.shortDescription;

  const mainImg = document.getElementById('city-page-image');
  if (mainImg) {
    mainImg.src = city.imagePath;
    mainImg.alt = `${city.cityName} ${city.artName}`;
  }

  // Set action buttons
  const btnYes = document.getElementById('btn-learn-yes');
  const btnNotNow = document.getElementById('btn-learn-not-now');

  if (btnYes) btnYes.href = `#learn/${city.id}`;
  if (btnNotNow) btnNotNow.href = `#home`;

  showPage('page-city');
}

// ==========================================
// PAGE 3: LEARNING PAGE CONTROLLER
// ==========================================
function loadLearnPage(cityId) {
  const city = KALA_GURU_DATA.activeCities.find(c => c.id === cityId);
  if (!city) {
    window.location.hash = '#home';
    return;
  }
  currentCityData = city;

  document.getElementById('learn-city-title').textContent = `${city.cityName} • ${city.artName}`;
  document.getElementById('learn-art-desc').textContent = city.shortDescription;

  // Reference Image
  const refImg = document.getElementById('learn-reference-img');
  if (refImg) {
    refImg.src = city.imagePath;
    refImg.alt = `${city.artName} finished reference`;
  }

  // Render Teaching Steps
  const stepsContainer = document.getElementById('learn-steps-list');
  if (stepsContainer) {
    stepsContainer.innerHTML = city.teachingSteps.map(st => `
      <div class="p-4 rounded-xl bg-white border border-stone-200 shadow-sm space-y-1.5 hover:border-amber-400 transition-colors">
        <div class="flex items-center justify-between">
          <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">
            Step ${st.stepNumber} of ${city.teachingSteps.length}
          </span>
          <span class="text-xs font-semibold text-stone-500 font-serif">Kala Guru Method</span>
        </div>
        <h4 class="font-bold text-sm text-stone-900">${st.title}</h4>
        <p class="text-xs text-stone-600 leading-relaxed">${st.instruction}</p>
        <div class="p-2 rounded-lg bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900">
          💡 <strong>Tutor Tip:</strong> ${st.hint}
        </div>
      </div>
    `).join('');
  }

  // Video Section
  const videoWrapper = document.getElementById('learn-video-container');
  if (videoWrapper) {
    if (city.videoUrl) {
      videoWrapper.innerHTML = `
        <div class="video-wrapper shadow-md">
          <iframe src="${city.videoUrl}" title="${city.artName} video tutorial" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        <p class="text-[11px] text-stone-500 mt-2 italic text-center">
          Watch master artisans demonstrate the authentic strokes and pigment techniques.
        </p>
      `;
    } else {
      videoWrapper.innerHTML = `
        <div class="p-8 text-center bg-stone-100 border border-stone-300 rounded-xl text-stone-600 text-xs">
          🎥 Video tutorial coming soon for this art form. Please follow the step-by-step guide above!
        </div>
      `;
    }
  }

  // Setup Chatbot for this art
  const chatMessages = document.getElementById('learn-chat-messages');
  if (chatMessages) {
    chatMessages.innerHTML = `
      <div class="flex justify-start">
        <div class="max-w-[85%] bg-amber-50 border border-amber-200 text-stone-800 text-xs p-3 rounded-2xl rounded-tl-none leading-relaxed">
          Hello! I am your <strong>Kala Guru AI Tutor</strong>. Ask me anything in English about <strong>${city.artName}</strong> from <strong>${city.cityName}</strong> (materials, natural pigments, motifs, or historical traditions)!
        </div>
      </div>
    `;
  }

  // Go to practice mode button
  const practiceBtn = document.getElementById('btn-go-to-practice');
  if (practiceBtn) {
    practiceBtn.href = `#practice/${city.id}`;
  }

  showPage('page-learn');
}

// ==========================================
// PAGE 4: PRACTICE MODE CONTROLLER
// ==========================================
function loadPracticePage(cityId) {
  const city = KALA_GURU_DATA.activeCities.find(c => c.id === cityId);
  if (!city) {
    window.location.hash = '#home';
    return;
  }
  currentCityData = city;

  document.getElementById('practice-art-heading').textContent = `${city.cityName} • ${city.artName}`;

  // Left Panel: "Make this painting" Reference Image
  const refImg = document.getElementById('practice-reference-img');
  if (refImg) {
    refImg.src = city.imagePath;
    refImg.alt = `Make this painting - ${city.artName}`;
  }

  // Step Hints Box
  const hintsContainer = document.getElementById('practice-steps-hint-box');
  if (hintsContainer) {
    hintsContainer.innerHTML = city.teachingSteps.slice(0, 4).map(st => `
      <div class="text-[11px] text-stone-700 pb-1.5 border-b border-stone-200 last:border-0">
        <strong class="text-terracotta">Step ${st.stepNumber}:</strong> ${st.title} — <span class="text-stone-500">${st.hint}</span>
      </div>
    `).join('');
  }

  // Traditional Palette Swatches
  renderPaletteSwatches(city.palette);

  // Set AI Client Context
  aiClientInstance.setContext(city, city);

  // Reset Canvas for new session
  canvasInstance.clear();

  showPage('page-practice');
}

// 5. Traditional Palette Swatches in Practice Mode
function renderPaletteSwatches(palette) {
  const container = document.getElementById('practice-palette-swatches');
  if (!container) return;

  container.innerHTML = '';
  palette.forEach((color, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `swatch-btn w-7 h-7 rounded-full border-2 border-white shadow-sm ${idx === 0 ? 'active' : ''}`;
    btn.style.backgroundColor = color.hex;
    btn.title = `${color.name} (${color.role})`;

    btn.addEventListener('click', () => {
      document.querySelectorAll('.swatch-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      canvasInstance.setColor(color.hex);
      const nameLabel = document.getElementById('selected-color-name');
      if (nameLabel) nameLabel.textContent = color.name;
    });

    container.appendChild(btn);
  });

  if (palette.length > 0) {
    canvasInstance.setColor(palette[0].hex);
    const nameLabel = document.getElementById('selected-color-name');
    if (nameLabel) nameLabel.textContent = palette[0].name;
  }
}

// 6. Bind Global UI Events
function bindGlobalEvents() {
  // Canvas Tools Selection
  document.querySelectorAll('[data-canvas-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-canvas-tool]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tool = btn.getAttribute('data-canvas-tool');
      canvasInstance.setTool(tool);
    });
  });

  // Brush Size
  const sizeSlider = document.getElementById('slider-brush-size');
  const sizeValue = document.getElementById('brush-size-val');
  if (sizeSlider) {
    sizeSlider.addEventListener('input', (e) => {
      canvasInstance.setBrushSize(e.target.value);
      if (sizeValue) sizeValue.textContent = `${e.target.value}px`;
    });
  }

  // Custom Color Picker
  const customColor = document.getElementById('input-custom-color');
  if (customColor) {
    customColor.addEventListener('input', (e) => {
      document.querySelectorAll('.swatch-btn').forEach(b => b.classList.remove('active'));
      canvasInstance.setColor(e.target.value);
      const nameLabel = document.getElementById('selected-color-name');
      if (nameLabel) nameLabel.textContent = "Custom Shade";
    });
  }

  // Tracing Guide Overlay Toggle & Opacity
  const guideCheck = document.getElementById('check-tracing-guide');
  const opacitySlider = document.getElementById('slider-guide-opacity');
  if (guideCheck) {
    guideCheck.addEventListener('change', (e) => {
      canvasInstance.toggleGuide(e.target.checked);
    });
  }
  if (opacitySlider) {
    opacitySlider.addEventListener('input', (e) => {
      canvasInstance.setGuideOpacity(parseFloat(e.target.value));
    });
  }

  // Undo / Redo / Clear / Download
  const undoBtn = document.getElementById('btn-undo');
  const redoBtn = document.getElementById('btn-redo');
  const clearBtn = document.getElementById('btn-clear-canvas');
  const downloadBtn = document.getElementById('btn-download-png');

  if (undoBtn) undoBtn.addEventListener('click', () => canvasInstance.undo());
  if (redoBtn) redoBtn.addEventListener('click', () => canvasInstance.redo());
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear your drawing?')) {
        canvasInstance.clear();
      }
    });
  }
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (currentCityData) {
        canvasInstance.downloadPNG(currentCityData.artName, currentCityData.cityName);
      }
    });
  }

  // Check My Painting Button
  const checkBtn = document.getElementById('btn-check-painting');
  if (checkBtn) {
    checkBtn.addEventListener('click', () => {
      if (aiClientInstance) {
        aiClientInstance.checkPainting(true);
      }
    });
  }

  // Chat Form on Learning Page
  const chatForm = document.getElementById('learn-chat-form');
  const chatInput = document.getElementById('learn-chat-input');
  const chatContainer = document.getElementById('learn-chat-messages');

  if (chatForm && chatInput && chatContainer) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;
      chatInput.value = '';
      if (aiClientInstance) {
        aiClientInstance.askChatbot(text, chatContainer);
      }
    });
  }

  // Preset Chat Chips
  document.querySelectorAll('.chat-suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const query = chip.getAttribute('data-query');
      if (aiClientInstance && chatContainer) {
        aiClientInstance.askChatbot(query, chatContainer);
      }
    });
  });

  // Final Result Modal Buttons
  const modalTryAgain = document.getElementById('btn-modal-try-again');
  const modalDownload = document.getElementById('btn-modal-download');
  const modalChooseAnother = document.getElementById('btn-modal-choose-another');
  const modalClose = document.getElementById('btn-modal-close');

  if (modalTryAgain) {
    modalTryAgain.addEventListener('click', () => {
      aiClientInstance.hideFinalResultModal();
      canvasInstance.clear();
    });
  }
  if (modalDownload) {
    modalDownload.addEventListener('click', () => {
      if (currentCityData) {
        canvasInstance.downloadPNG(currentCityData.artName, currentCityData.cityName);
      }
    });
  }
  if (modalChooseAnother) {
    modalChooseAnother.addEventListener('click', () => {
      aiClientInstance.hideFinalResultModal();
      window.location.hash = '#home';
    });
  }
  if (modalClose) {
    modalClose.addEventListener('click', () => {
      aiClientInstance.hideFinalResultModal();
    });
  }
}
