# BlurChat — WhatsApp Privacy Control

## What it does

- Blur/hide profile pictures (sidebar + chat header)
- Blur/hide chat names in sidebar
- Blur last message preview in the chat list
- Blur all messages inside open chat
- Blur media previews (images/videos)
- Blur text input area
- Hover-to-reveal for all blurred items (mouse hover temporarily clears blur)
- Master toggle to enable/disable all privacy features
- Settings saved via chrome.storage.sync

## Installation (Developer / Unpacked)

1. Put all files into a folder named `blurchat-whatsapp-privacy`.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked**, then select the `blurchat-whatsapp-privacy` folder.
5. Open `https://web.whatsapp.com/`. Sign in. Click the extension icon (top-right) to open the popup and toggle options.

## Notes

- WhatsApp Web uses dynamic/obfuscated class names. If something stops working after WhatsApp updates, open DevTools, inspect the element, and update the corresponding selector array in `content.js` (SELECTORS).
- You can change default settings in `popup.js` reset button defaults.
- Respect WhatsApp terms and other people’s privacy.

## Next steps / Enhancements

- Add a floating on-page quick toggle button
- Add temporary "unblur fling" keyboard shortcut
- Add per-chat whitelist/blacklist
