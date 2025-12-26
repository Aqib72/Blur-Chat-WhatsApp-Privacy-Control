// BlurChat content script
// Listens for storage changes and 'blurchat-update' event to reapply rules.
// Uses multiple selector fallbacks because WhatsApp Web DOM classes are dynamic.

const DEFAULTS = {
  masterToggle: false,
  hideAvatars: true,
  hideChatNames: true,
  hideLastPreview: true,
  blurMessages: true,
  blurMedia: true,
  blurInput: true,
  blurRange: 8
};

let state = Object.assign({}, DEFAULTS);

// Selectors (fallbacks). Adjust if WhatsApp updates its DOM.
const SELECTORS = {
  // Chat list items: name/title
  chatNames: [
    '._2aBzC ._3ko75',                    // sometimes used
    'div[role="row"] span[dir="auto"]',   // generic
    'div[role="gridcell"] span[dir="auto"]'
  ],
  // last message preview text in chat list
  lastPreview: [
    '._2aBzC ._2FBdJ',                    // older obf
    'div[role="row"] span[dir="ltr"]',    // fallback
    'div[role="row"] span[dir="auto"]'
  ],
  // avatars (list + header)
  avatars: [
    'div[data-testid="cell-frame-container"] img',
    'header img',
    'img[alt][src]'                        // generic
  ],
  // messages inside open chat (text blocks and message containers)
  messages: [
    'div.copyable-text',                   // common
    'div.message-in, div.message-out',     // containers
    'div[role="row"] div[dir="auto"][class]'
  ],
  // media inside chat (images/videos)
  media: [
    'img[src^="blob:"]',                  // media blobs
    'div[data-testid="image-thumb"] img',
    'video'
  ],
  // input area (footer contenteditable)
  inputArea: [
    'footer div[contenteditable="true"]',
    'div._13NKt.copyable-text.selectable-text' // fallback
  ],
  // whole chat area for broader observation
  container: ['#app', '#main', 'body']
};

// Helper: query multiple selectors and return unique nodes
function queryMultiple(list) {
  const set = new Set();
  for (const sel of list) {
    try {
      document.querySelectorAll(sel).forEach(el => set.add(el));
    } catch (e) {}
  }
  return Array.from(set);
}

function loadState(cb) {
  chrome.storage.sync.get(Object.keys(DEFAULTS), prefs => {
    state = Object.assign({}, DEFAULTS, prefs);
    cb && cb();
  });
}


// Apply rules depending on state
function applyPrivacy() {
  // if master toggle is on => enable all; else use individual settings
  const effective = {
    hideAvatars: state.masterToggle ? true : !!state.hideAvatars,
    hideChatNames: state.masterToggle ? true : !!state.hideChatNames,
    hideLastPreview: state.masterToggle ? true : !!state.hideLastPreview,
    blurMessages: state.masterToggle ? true : !!state.blurMessages,
    blurMedia: state.masterToggle ? true : !!state.blurMedia,
    blurInput: state.masterToggle ? true : !!state.blurInput
  };

  const blurPx = Number(state.blurRange) || 8;
  const previewBlurPx = Math.max(blurPx - 2, 4);

  // Chat names in list
  const names = queryMultiple(SELECTORS.chatNames);
  names.forEach(el => {
    el.classList.add('blurchat-privacy', 'blurchat-hover-reveal');
    if (effective.hideChatNames) {
      el.style.filter = `blur(${previewBlurPx}px)`;
      // keep text readable on hover via CSS .blurchat-hover-reveal:hover
    } else {
      el.style.filter = '';
    }
  });

  // Last message preview in list
  const previews = queryMultiple(SELECTORS.lastPreview);
  previews.forEach(el => {
    el.classList.add('blurchat-privacy','blurchat-hover-reveal');
    if (effective.hideLastPreview) el.style.filter = `blur(${previewBlurPx}px)`;
    else el.style.filter = '';
  });

  // Avatars (both list and header)
  const imgs = queryMultiple(SELECTORS.avatars);
  imgs.forEach(img => {
    img.classList.add('blurchat-avatar','blurchat-hover-reveal');
    if (effective.hideAvatars) {
      img.style.filter = `blur(${Math.max(6, Math.round(blurPx * 0.9))}px)`;
      img.style.opacity = '0.98';
    } else {
      img.style.filter = '';
      img.style.opacity = '';
    }
  });

  // Messages inside chat
  const msgs = queryMultiple(SELECTORS.messages);
  msgs.forEach(m => {
    m.classList.add('blurchat-privacy','blurchat-hover-reveal');
    if (effective.blurMessages) m.style.filter = `blur(${blurPx}px)`;
    else m.style.filter = '';
  });

  // Media inside chat (images/videos)
  const mediaEls = queryMultiple(SELECTORS.media);
  mediaEls.forEach(m => {
    m.classList.add('blurchat-privacy','blurchat-hover-reveal');
    if (effective.blurMedia) {
      // use a slightly stronger blur for images
      m.style.filter = `blur(${Math.max(6, Math.round(blurPx * 1.1))}px)`;
    } else {
      m.style.filter = '';
    }
  });

  // Input area
  const inputEls = queryMultiple(SELECTORS.inputArea);
  inputEls.forEach(i => {
    i.classList.add('blurchat-privacy','blurchat-hover-reveal');
    if (effective.blurInput) {
      i.style.filter = `blur(${Math.max(4, Math.round(blurPx * 0.6))}px)`;
    } else {
      i.style.filter = '';
    }
  });
}

// Debounced observer handler
let applyTimeout = null;
function scheduleApply() {
  if (applyTimeout) clearTimeout(applyTimeout);
  applyTimeout = setTimeout(() => {
    applyPrivacy();
    applyTimeout = null;
  }, 120);
}

// MutationObserver to reapply when DOM changes (WhatsApp is an SPA)
const observer = new MutationObserver((mutations) => {
  scheduleApply();
});

function startObserving() {
  const target = document.querySelector(SELECTORS.container[0]) || document.body;
  observer.observe(target, { childList: true, subtree: true });
}

// Listen for custom event or storage changes
window.addEventListener('blurchat-update', () => {
  loadState(() => applyPrivacy());
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync') {
    Object.keys(changes).forEach(k => state[k] = changes[k].newValue);
    applyPrivacy();
  }
});

// Init
(function init() {
  loadState(() => {
    applyPrivacy();
    startObserving();
  });
})();
