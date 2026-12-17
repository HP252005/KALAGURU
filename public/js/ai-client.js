/**
 * Kala Guru - Live AI Vision Client & Tutor Engine
 * Features:
 * 1. Debounced automatic canvas capture (3-5 sec pause)
 * 2. On-demand "Check my painting" button
 * 3. Live feedback display:
 *    a) Accuracy score % with progress bar
 *    b) "What is right" list
 *    c) "What is wrong -> do it like this" corrections list
 *    d) Next suggested step
 * 4. Feedback history timeline
 * 5. Final Result modal with [Try again], [Download my painting], [Choose another art]
 * 6. "Ask the AI tutor" English chat interface on Learning page
 */

class KalaGuruAIClient {
  constructor(canvasEngine) {
    this.canvas = canvasEngine;
    this.currentCity = null;
    this.currentArt = null;
    this.currentStepIndex = 0;

    // Debounce timer for live auto-check (3.8 seconds)
    this.debounceTimer = null;
    this.debounceDelayMs = 3800;
    this.isAnalyzing = false;
    this.lastAnalyzedHash = null;

    // Feedback History Stack (up to 5 recent reviews)
    this.feedbackHistory = [];
  }

  setContext(cityData, artData) {
    this.currentCity = cityData;
    this.currentArt = artData;
    this.currentStepIndex = 0;
    this.feedbackHistory = [];
    this.lastAnalyzedHash = null;

    if (this.canvas && artData.referenceGuideSvgPath) {
      this.canvas.setGuideSvgPath(artData.referenceGuideSvgPath);
    }

    this.renderInitialFeedbackPanel();
  }

  // Triggered when user releases stroke on canvas
  scheduleAutoCheck() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    // Show subtle indicator that AI is waiting for pause
    const indicator = document.getElementById('ai-pulse-status');
    if (indicator) {
      indicator.textContent = 'AI will analyze 3s after drawing pauses...';
      indicator.className = 'text-xs text-amber-700 animate-pulse';
    }

    this.debounceTimer = setTimeout(() => {
      this.checkPainting(false);
    }, this.debounceDelayMs);
  }

  // Live Analysis Request (via backend /api/analyze)
  async checkPainting(isManualTrigger = false) {
    if (this.isAnalyzing) return;

    const metrics = this.canvas.getDrawingMetrics();
    if (!metrics.hasDrawing) {
      this.renderFeedback({
        accuracyScore: 0,
        whatIsRight: ["The canvas is currently blank."],
        whatIsWrong: ["No brush strokes detected yet -> start drawing the primary outline or enable the faint tracing guide"],
        nextSuggestedStep: "Select the Brush tool and trace the basic foundation silhouette."
      });
      return;
    }

    // Avoid duplicate requests if canvas hasn't changed
    const currentHash = `${metrics.strokeCount}-${metrics.dotCount}-${metrics.coverage}`;
    if (!isManualTrigger && currentHash === this.lastAnalyzedHash) {
      return;
    }

    this.isAnalyzing = true;
    this.showLoadingIndicator(true);

    try {
      const canvasDataUrl = this.canvas.canvas.toDataURL('image/png');

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          canvasImage: canvasDataUrl,
          artId: this.currentCity.id,
          cityName: this.currentCity.cityName,
          artName: this.currentCity.artName,
          stepIndex: this.currentStepIndex,
          metrics: metrics
        })
      });

      if (!response.ok) {
        throw new Error('Analysis server error');
      }

      const feedback = await response.json();
      this.lastAnalyzedHash = currentHash;

      // Add to history
      this.feedbackHistory.unshift({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        score: feedback.accuracyScore,
        whatIsRight: feedback.whatIsRight,
        whatIsWrong: feedback.whatIsWrong
      });
      if (this.feedbackHistory.length > 5) this.feedbackHistory.pop();

      this.renderFeedback(feedback);
      this.renderHistoryTimeline();

    } catch (err) {
      console.error('Error during AI vision analysis:', err);
      const container = document.getElementById('ai-feedback-content');
      if (container) {
        container.innerHTML = `
          <div class="p-4 bg-amber-50 border border-amber-300 rounded-xl text-stone-800 text-xs">
            <div class="font-bold text-amber-800 flex items-center gap-1.5 mb-1">
              <span>⚠️</span>
              <span>Could not analyze, please try again.</span>
            </div>
            <p class="text-stone-600">Please make sure the server is running, or click "Check my painting" again.</p>
          </div>
        `;
      }
    } finally {
      this.isAnalyzing = false;
      this.showLoadingIndicator(false);
    }
  }

  showLoadingIndicator(show) {
    const loader = document.getElementById('ai-loading-spinner');
    const pulse = document.getElementById('ai-pulse-status');
    const checkBtn = document.getElementById('btn-check-painting');

    if (loader) loader.classList.toggle('hidden', !show);
    if (checkBtn) checkBtn.disabled = show;

    if (pulse) {
      if (show) {
        pulse.textContent = 'AI Vision Tutor is examining your canvas...';
        pulse.className = 'text-xs text-terracotta font-semibold animate-pulse';
      } else {
        pulse.textContent = 'AI Vision Active (Auto-checks on pause)';
        pulse.className = 'text-xs text-stone-500';
      }
    }
  }

  renderInitialFeedbackPanel() {
    const container = document.getElementById('ai-feedback-content');
    if (!container) return;

    container.innerHTML = `
      <div class="p-6 text-center text-stone-500 text-xs space-y-2">
        <div class="text-3xl">🎨</div>
        <p class="font-semibold text-stone-700">Start drawing on the canvas!</p>
        <p>The AI vision model will automatically capture and critique your painting 3 to 5 seconds after you pause drawing, or click <strong>"Check my painting"</strong> anytime.</p>
      </div>
    `;

    const scoreDisplay = document.getElementById('accuracy-score-display');
    const scoreBar = document.getElementById('accuracy-score-bar');
    if (scoreDisplay) scoreDisplay.textContent = '0%';
    if (scoreBar) scoreBar.style.width = '0%';
  }

  renderFeedback(fb) {
    const container = document.getElementById('ai-feedback-content');
    if (!container) return;

    // Update Accuracy Score & Progress Bar
    const score = fb.accuracyScore || 0;
    const scoreDisplay = document.getElementById('accuracy-score-display');
    const scoreBar = document.getElementById('accuracy-score-bar');
    if (scoreDisplay) scoreDisplay.textContent = `${score}%`;
    if (scoreBar) {
      scoreBar.style.width = `${score}%`;
      scoreBar.className = score >= 75 ? 'h-full bg-forest-green transition-all duration-500' :
                           score >= 50 ? 'h-full bg-ochre transition-all duration-500' :
                           'h-full bg-terracotta transition-all duration-500';
    }

    container.innerHTML = `
      <div class="space-y-4">
        
        <!-- a) Score Summary & Badge -->
        <div class="flex items-center justify-between pb-3 border-b border-stone-200">
          <div>
            <span class="text-xs uppercase font-semibold text-stone-500 tracking-wider">Painting Accuracy</span>
            <div class="flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-stone-900">${score}%</span>
              <span class="text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                score >= 80 ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                score >= 60 ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                'bg-rose-100 text-rose-800 border border-rose-300'
              }">
                ${score >= 80 ? 'Mastery Level' : score >= 60 ? 'Good Progress' : 'Initial Foundation'}
              </span>
            </div>
          </div>
          <button id="btn-finish-painting" class="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold shadow transition-colors">
            Finish & View Results 🏆
          </button>
        </div>

        <!-- b) What is right -->
        <div class="space-y-1.5">
          <h5 class="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
            <svg class="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
            <span>What is right:</span>
          </h5>
          <ul class="space-y-1 pl-1">
            ${(fb.whatIsRight || []).map(r => `
              <li class="text-xs text-stone-700 flex items-start gap-1.5">
                <span class="text-emerald-600 font-bold">&#8226;</span>
                <span>${r}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        <!-- c) What is wrong (This is wrong -> do it like this) -->
        <div class="space-y-1.5">
          <h5 class="text-xs font-bold text-rose-800 flex items-center gap-1.5">
            <svg class="w-4 h-4 text-rose-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
            <span>What is wrong (Mistakes & How to fix):</span>
          </h5>
          <ul class="space-y-2 pl-1">
            ${(fb.whatIsWrong || []).map(w => {
              const parts = w.split('->');
              if (parts.length === 2) {
                return `
                  <li class="text-xs p-2 rounded-lg bg-rose-50 border border-rose-200">
                    <div class="font-semibold text-rose-900 mb-0.5">⚠️ ${parts[0].trim()}</div>
                    <div class="text-stone-700 font-medium pl-3 border-l-2 border-rose-400">👉 <strong>Do it like this:</strong> ${parts[1].trim()}</div>
                  </li>
                `;
              }
              return `
                <li class="text-xs text-rose-800 p-2 rounded-lg bg-rose-50 border border-rose-200">
                  ⚠️ ${w}
                </li>
              `;
            }).join('')}
          </ul>
        </div>

        <!-- d) Next suggested step -->
        <div class="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-xs">
          <div class="font-bold text-amber-900 mb-0.5 flex items-center gap-1">
            <span>🚀</span>
            <span>Next suggested step:</span>
          </div>
          <p class="text-stone-700 leading-relaxed">${fb.nextSuggestedStep || 'Continue refining the current section.'}</p>
        </div>

      </div>
    `;

    // Connect Finish Button
    const finishBtn = document.getElementById('btn-finish-painting');
    if (finishBtn) {
      finishBtn.addEventListener('click', () => this.showFinalResultModal(fb));
    }
  }

  renderHistoryTimeline() {
    const historyBox = document.getElementById('ai-feedback-history');
    if (!historyBox || this.feedbackHistory.length <= 1) return;

    historyBox.innerHTML = `
      <div class="pt-3 border-t border-stone-200">
        <h6 class="text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-2">Improvement History</h6>
        <div class="space-y-1.5">
          ${this.feedbackHistory.map(h => `
            <div class="flex items-center justify-between text-[11px] p-1.5 rounded bg-stone-50 border border-stone-200">
              <span class="text-stone-500">${h.time}</span>
              <span class="font-semibold text-stone-800">${h.score}% Accuracy</span>
              <span class="text-stone-600 truncate max-w-[150px]">${h.whatIsRight[0] || 'Progress recorded'}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Show Final Result Modal
  showFinalResultModal(latestFeedback) {
    const modal = document.getElementById('final-result-modal');
    if (!modal) return;

    const score = latestFeedback.accuracyScore || 75;
    document.getElementById('modal-final-score').textContent = `${score}%`;
    
    // Strengths
    const strengthsList = document.getElementById('modal-final-strengths');
    if (strengthsList) {
      strengthsList.innerHTML = (latestFeedback.whatIsRight || []).map(s => `
        <li class="flex items-start gap-1.5 text-xs text-stone-700">
          <span class="text-emerald-600 font-bold">&#8226;</span>
          <span>${s}</span>
        </li>
      `).join('');
    }

    // Things to improve
    const improveList = document.getElementById('modal-final-improve');
    if (improveList) {
      improveList.innerHTML = (latestFeedback.whatIsWrong || []).map(w => `
        <li class="flex items-start gap-1.5 text-xs text-stone-700">
          <span class="text-rose-600 font-bold">&#9670;</span>
          <span>${w}</span>
        </li>
      `).join('');
    }

    // Show modal
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  hideFinalResultModal() {
    const modal = document.getElementById('final-result-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  // "Ask the AI tutor" Chat for Learning Page
  async askChatbot(question, messagesContainer) {
    if (!question || !messagesContainer) return;

    // Append user question bubble
    const userBubble = document.createElement('div');
    userBubble.className = 'flex justify-end';
    userBubble.innerHTML = `
      <div class="max-w-[85%] bg-stone-900 text-white text-xs p-3 rounded-2xl rounded-tr-none leading-relaxed">
        ${question}
      </div>
    `;
    messagesContainer.appendChild(userBubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Typing bubble
    const typingBubble = document.createElement('div');
    typingBubble.className = 'flex justify-start';
    typingBubble.innerHTML = `
      <div class="bg-amber-50 border border-amber-200 text-stone-700 text-xs p-3 rounded-2xl rounded-tl-none leading-relaxed flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-amber-600 animate-ping"></span>
        <span>Kala Guru AI is typing...</span>
      </div>
    `;
    messagesContainer.appendChild(typingBubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: question,
          artId: this.currentCity.id,
          cityName: this.currentCity.cityName,
          artName: this.currentCity.artName
        })
      });

      const data = await response.json();
      typingBubble.remove();

      const aiBubble = document.createElement('div');
      aiBubble.className = 'flex justify-start';
      aiBubble.innerHTML = `
        <div class="max-w-[85%] bg-amber-50 border border-amber-200 text-stone-800 text-xs p-3 rounded-2xl rounded-tl-none leading-relaxed whitespace-pre-line shadow-sm">
          ${data.answer || 'Thank you for your question. Keep practicing the traditional steps!'}
        </div>
      `;
      messagesContainer.appendChild(aiBubble);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;

    } catch (e) {
      typingBubble.remove();
      const errBubble = document.createElement('div');
      errBubble.className = 'flex justify-start';
      errBubble.innerHTML = `
        <div class="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-2xl rounded-tl-none">
          Could not reach AI tutor. Please verify your connection or server.
        </div>
      `;
      messagesContainer.appendChild(errBubble);
    }
  }
}
