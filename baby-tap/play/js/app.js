/**
 * Baby Tap Web Playable — Main Application Controller
 * Handles theme multi-selection, 15s countdown trial, i18n, sound toggle & Google Play modal.
 */
(function () {
  var CFG = window.BABY_TAP_CONFIG;
  var I18N = window.BABY_TAP_I18N;
  var Sound = window.BabySoundManager;
  var Backdrop = window.AmbientBackdrop;
  var Game = window.BabyTapGame;

  // State
  var selectedThemeIds = new Set(CFG.DEFAULT_SELECTED_IDS);
  var trialTimerId = null;
  var trialRemaining = CFG.TRIAL_DURATION_SEC;
  var isGameActive = false;

  // DOM Elements
  var els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function isIOSDevice() {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  }

  function initDomRefs() {
    els.homeScreen = $("home-screen");
    els.gameScreen = $("game-screen");
    els.backdropCanvas = $("backdrop-canvas");
    els.gameCanvas = $("game-canvas");
    els.themeGrid = $("theme-grid");
    els.selectedPill = $("selected-count-pill");
    els.toggleAllBtn = $("toggle-all-btn");
    els.startPlayBtn = $("start-play-btn");
    els.startPlayLabel = $("start-play-label");
    els.langSelect = $("lang-select");
    els.langCurrentLabel = $("lang-current-label");
    els.soundToggleBtn = $("sound-toggle-btn");
    els.gameSoundBtn = $("game-sound-btn");
    els.gameBackBtn = $("game-back-btn");
    els.headerGetAppLink = $("header-get-app-link");

    // Game HUD
    els.countdownPill = $("countdown-pill");
    els.countdownText = $("countdown-text");
    els.countdownBar = $("countdown-bar-fill");
    els.gameHint = $("game-hint");

    // End-of-Trial Download Modal
    els.modalOverlay = $("download-modal-overlay");
    els.modalDownloadLink = $("modal-download-link");
    els.modalIosNote = $("modal-ios-note");
    els.modalBackHomeBtn = $("modal-back-home-btn");
  }

  // --- Language Selector Setup ---
  function initLanguageSelector() {
    if (!els.langSelect) return;
    var frag = document.createDocumentFragment();
    I18N.LANGUAGES.forEach(function (item) {
      var opt = document.createElement("option");
      opt.value = item.code;
      opt.textContent = item.label;
      frag.appendChild(opt);
    });
    els.langSelect.innerHTML = "";
    els.langSelect.appendChild(frag);
    syncLanguageSelector();
  }

  function syncLanguageSelector() {
    var code = I18N.getLang();
    var meta = I18N.getLangMeta(code);
    if (els.langSelect) {
      els.langSelect.value = code;
    }
    if (els.langCurrentLabel) {
      els.langCurrentLabel.textContent = meta.shortLabel;
    }
  }

  // --- Sound UI Sync ---
  function updateSoundButtons() {
    var on = Sound.isEnabled();
    if (els.soundToggleBtn) {
      els.soundToggleBtn.classList.toggle("is-muted", !on);
      els.soundToggleBtn.setAttribute("aria-pressed", String(on));
      var label = els.soundToggleBtn.querySelector(".sound-label");
      if (label) label.textContent = I18N.t(on ? "soundOn" : "soundOff");
    }
    if (els.gameSoundBtn) {
      els.gameSoundBtn.classList.toggle("is-muted", !on);
      els.gameSoundBtn.setAttribute("aria-pressed", String(on));
    }
  }

  // --- Theme Grid Rendering ---
  function renderThemeCards() {
    var frag = document.createDocumentFragment();

    CFG.THEMES.forEach(function (theme, idx) {
      var isSelected = selectedThemeIds.has(theme.id);
      var card = document.createElement("button");
      card.type = "button";
      card.className = "theme-card" + (isSelected ? " is-selected" : "");
      card.dataset.themeId = theme.id;
      card.style.setProperty("--card-delay", Math.min(idx, 11) * 32 + "ms");
      card.style.setProperty("--halo-color", theme.palette.base);
      card.setAttribute("aria-pressed", String(isSelected));

      var themeName = I18N.themeName(theme.id);

      card.innerHTML =
        '<span class="theme-badge" aria-hidden="true">' +
        '  <svg class="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
        '  <svg class="icon-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="6" x2="12" y2="18"></line><line x1="6" y1="12" x2="18" y2="12"></line></svg>' +
        "</span>" +
        '<div class="theme-visual">' +
        '  <span class="theme-halo"></span>' +
        '  <img class="theme-img" src="' + theme.icon + '" alt="' + themeName + '" loading="eager" draggable="false" />' +
        "</div>" +
        '<span class="theme-name">' + themeName + "</span>";

      card.addEventListener("click", function () {
        toggleTheme(theme.id, card, idx);
      });

      frag.appendChild(card);
    });

    els.themeGrid.innerHTML = "";
    els.themeGrid.appendChild(frag);
    updateSelectionSummary();
  }

  function toggleTheme(themeId, cardEl, noteIdx) {
    Sound.unlock();
    if (selectedThemeIds.has(themeId)) {
      selectedThemeIds.delete(themeId);
    } else {
      selectedThemeIds.add(themeId);
    }
    var selected = selectedThemeIds.has(themeId);
    cardEl.classList.toggle("is-selected", selected);
    cardEl.setAttribute("aria-pressed", String(selected));

    // Gentle tactile note feedback on selection
    Sound.playNoteByIndex(noteIdx % 10, selected ? 0.55 : 0.34);
    updateSelectionSummary();
  }

  function updateSelectionSummary() {
    var count = selectedThemeIds.size;
    var total = CFG.THEMES.length;

    if (els.selectedPill) {
      els.selectedPill.textContent =
        count > 0 ? I18N.t("selectedCount", { n: count }) : I18N.t("surpriseMix");
      els.selectedPill.classList.toggle("is-empty", count === 0);
    }

    if (els.toggleAllBtn) {
      var allSelected = count === total;
      els.toggleAllBtn.textContent = I18N.t(allSelected ? "clearAll" : "selectAll");
    }

    if (els.startPlayLabel) {
      if (count === 1) {
        els.startPlayLabel.textContent = I18N.t("startPlaySingle");
      } else if (count > 1) {
        els.startPlayLabel.textContent = I18N.t("startPlayMultiple", { n: count });
      } else {
        els.startPlayLabel.textContent = I18N.t("startPlaySurprise");
      }
    }
  }

  // --- i18n Hydration ---
  function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (key) el.textContent = I18N.t(key);
    });

    // Update theme card labels without recreating animations
    CFG.THEMES.forEach(function (theme) {
      var card = els.themeGrid.querySelector('[data-theme-id="' + theme.id + '"]');
      if (card) {
        var name = I18N.themeName(theme.id);
        var labelEl = card.querySelector(".theme-name");
        var imgEl = card.querySelector(".theme-img");
        if (labelEl) labelEl.textContent = name;
        if (imgEl) imgEl.alt = name;
      }
    });

    syncLanguageSelector();
    updateSoundButtons();
    updateSelectionSummary();
    updateCountdownUI();
  }

  // --- Toy Pool Assembly ---
  function buildSelectedToyUrls() {
    if (selectedThemeIds.size === 0) {
      // Sample 1 icon from all 12 themes (mirrors ResourceManager.getTryToyResources)
      return CFG.THEMES.map(function (t) {
        return t.toys[0];
      });
    }
    var urls = [];
    CFG.THEMES.forEach(function (t) {
      if (selectedThemeIds.has(t.id)) {
        urls = urls.concat(t.toys);
      }
    });
    return urls;
  }

  // --- Countdown Timer ---
  function clearTrialTimer() {
    if (trialTimerId) {
      clearInterval(trialTimerId);
      trialTimerId = null;
    }
  }

  function updateCountdownUI() {
    if (els.countdownText) {
      els.countdownText.textContent = I18N.t("previewCountdown", { s: trialRemaining });
    }
    if (els.countdownBar) {
      var pct = Math.max(0, Math.min(100, (trialRemaining / CFG.TRIAL_DURATION_SEC) * 100));
      els.countdownBar.style.width = pct + "%";
    }
    if (els.countdownPill) {
      els.countdownPill.classList.toggle("is-urgent", trialRemaining <= 3 && trialRemaining > 0);
    }
  }

  function startTrialCountdown() {
    clearTrialTimer();
    trialRemaining = CFG.TRIAL_DURATION_SEC;
    updateCountdownUI();

    trialTimerId = setInterval(function () {
      trialRemaining--;
      if (trialRemaining <= 0) {
        trialRemaining = 0;
        updateCountdownUI();
        clearTrialTimer();
        onTrialFinished();
      } else {
        updateCountdownUI();
      }
    }, 1000);
  }

  // --- Screen Transitions ---
  function startPlaySession() {
    Sound.unlock();
    Sound.playNoteByIndex(5, 0.55); // Crisp friendly C6 start chime

    hideDownloadModal();
    isGameActive = true;

    Backdrop.stop();
    els.homeScreen.classList.remove("is-active");
    els.homeScreen.setAttribute("aria-hidden", "true");

    els.gameScreen.classList.add("is-active");
    els.gameScreen.setAttribute("aria-hidden", "false");
    document.body.classList.add("in-game");

    // Show gentle first-tap hint
    if (els.gameHint) {
      els.gameHint.classList.remove("is-hidden");
    }

    var toys = buildSelectedToyUrls();
    Game.start(els.gameCanvas, toys, function () {
      if (els.gameHint) {
        els.gameHint.classList.add("is-hidden");
      }
    });

    startTrialCountdown();
  }

  function exitToHome() {
    clearTrialTimer();
    hideDownloadModal();
    Game.stop();
    isGameActive = false;

    els.gameScreen.classList.remove("is-active");
    els.gameScreen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("in-game");

    els.homeScreen.classList.add("is-active");
    els.homeScreen.setAttribute("aria-hidden", "false");
    Backdrop.start(els.backdropCanvas);
  }

  function onTrialFinished() {
    if (!isGameActive) return;
    Game.pause();
    Sound.playGentleEndChime();
    showDownloadModal();
  }

  function showDownloadModal() {
    if (!els.modalOverlay) return;
    if (els.modalIosNote) {
      els.modalIosNote.hidden = !isIOSDevice();
    }
    els.modalOverlay.classList.add("is-visible");
    els.modalOverlay.setAttribute("aria-hidden", "false");
  }

  function hideDownloadModal() {
    if (!els.modalOverlay) return;
    els.modalOverlay.classList.remove("is-visible");
    els.modalOverlay.setAttribute("aria-hidden", "true");
  }

  // --- Event Bindings ---
  function bindEvents() {
    // Configure Google Play links
    if (els.headerGetAppLink) {
      els.headerGetAppLink.href = CFG.GOOGLE_PLAY_URL;
    }
    if (els.modalDownloadLink) {
      els.modalDownloadLink.href = CFG.GOOGLE_PLAY_URL;
    }

    if (els.langSelect) {
      els.langSelect.addEventListener("change", function (e) {
        I18N.setLang(e.target.value);
        applyTranslations();
      });
    }

    function handleToggleSound() {
      Sound.unlock();
      Sound.setEnabled(!Sound.isEnabled());
      updateSoundButtons();
      if (Sound.isEnabled()) {
        Sound.playNoteByIndex(2, 0.5);
      }
    }

    if (els.soundToggleBtn) {
      els.soundToggleBtn.addEventListener("click", handleToggleSound);
    }
    if (els.gameSoundBtn) {
      els.gameSoundBtn.addEventListener("click", handleToggleSound);
    }

    if (els.toggleAllBtn) {
      els.toggleAllBtn.addEventListener("click", function () {
        Sound.unlock();
        var allSelected = selectedThemeIds.size === CFG.THEMES.length;
        if (allSelected) {
          selectedThemeIds.clear();
        } else {
          CFG.THEMES.forEach(function (t) {
            selectedThemeIds.add(t.id);
          });
        }
        document.querySelectorAll(".theme-card").forEach(function (card) {
          var sel = selectedThemeIds.has(card.dataset.themeId);
          card.classList.toggle("is-selected", sel);
          card.setAttribute("aria-pressed", String(sel));
        });
        Sound.playNoteByIndex(allSelected ? 0 : 5, 0.45);
        updateSelectionSummary();
      });
    }

    if (els.startPlayBtn) {
      els.startPlayBtn.addEventListener("click", startPlaySession);
    }

    if (els.gameBackBtn) {
      els.gameBackBtn.addEventListener("click", exitToHome);
    }

    if (els.modalBackHomeBtn) {
      els.modalBackHomeBtn.addEventListener("click", exitToHome);
    }

    // Escape key returns home if in game
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isGameActive) {
        exitToHome();
      }
    });
  }

  // --- Boot ---
  function init() {
    initDomRefs();
    I18N.setLang(I18N.getLang());
    initLanguageSelector();
    renderThemeCards();
    bindEvents();
    applyTranslations();
    Backdrop.start(els.backdropCanvas);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
