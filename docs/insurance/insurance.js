'use strict';
const copyButton = document.getElementById('copy-request');
copyButton.addEventListener('click', async () => {
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(document.getElementById('request-text').textContent.trim());
    status.textContent = 'Request text copied. Nothing has been sent.';
  } catch {
    status.textContent = 'Could not copy automatically. Select and copy the request text above. Nothing has been sent.';
  }
});
