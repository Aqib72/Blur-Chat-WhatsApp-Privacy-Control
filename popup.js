// Keys for storage
const KEYS = ["masterToggle","hideAvatars","hideChatNames","hideLastPreview","blurMessages","blurMedia","blurInput","blurRange"];

function $(id){ return document.getElementById(id); }

// Initialize from storage
chrome.storage.sync.get(KEYS, prefs => {
  $("masterToggle").checked = !!prefs.masterToggle;
  $("hideAvatars").checked = !!prefs.hideAvatars;
  $("hideChatNames").checked = !!prefs.hideChatNames;
  $("hideLastPreview").checked = !!prefs.hideLastPreview;
  $("blurMessages").checked = !!prefs.blurMessages;
  $("blurMedia").checked = !!prefs.blurMedia;
  $("blurInput").checked = !!prefs.blurInput;
  $("blurRange").value = prefs.blurRange || 8;
});

// Save function and trigger content script to reapply
function saveAndBroadcast(key, value){
  chrome.storage.sync.set({ [key]: value }, () => {
    // notify active tab to update privacy
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (!tabs[0]) return;
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => window.dispatchEvent(new Event('blurchat-update'))
      });
    });
  });
}

// Add listeners
["masterToggle","hideAvatars","hideChatNames","hideLastPreview","blurMessages","blurMedia","blurInput"].forEach(id => {
  $(id).addEventListener('change', (e) => saveAndBroadcast(id, e.target.checked));
});
$("blurRange").addEventListener('input', (e) => saveAndBroadcast('blurRange', parseInt(e.target.value,10)));

$("applyBtn").addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    if (!tabs[0]) return;
    chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      func: () => window.dispatchEvent(new Event('blurchat-update'))
    });
  });
});

$("resetBtn").addEventListener('click', () => {
  const defaults = {
    masterToggle: false,
    hideAvatars: true,
    hideChatNames: true,
    hideLastPreview: true,
    blurMessages: true,
    blurMedia: true,
    blurInput: true,
    blurRange: 8
  };
  chrome.storage.sync.set(defaults, () => {
    // update UI
    Object.keys(defaults).forEach(k => {
      const el = document.getElementById(k);
      if (!el) return;
      if (el.type === 'checkbox') el.checked = defaults[k];
      else el.value = defaults[k];
    });
    // notify
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (!tabs[0]) return;
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => window.dispatchEvent(new Event('blurchat-update'))
      });
    });
  });
});
function playSound() {
  const audio = new Audio(chrome.runtime.getURL('sounds/notification.mp3'));
  audio.play();
}

document.querySelectorAll('input[type="checkbox"]').forEach(input => {
  input.addEventListener('change', playSound);
});
