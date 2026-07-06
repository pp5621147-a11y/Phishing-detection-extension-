document.addEventListener('DOMContentLoaded', () => {
  checkCurrentPage();
  setupEventListeners();
});

function checkCurrentPage() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs.length === 0) return;

    const currentUrl = tabs[0].url;
    
    if (!currentUrl || currentUrl.startsWith('chrome://')) {
      showStatus('System page - no check needed', 'info');
      return;
    }

    chrome.runtime.sendMessage(
      { type: 'CHECK_PHISHING', url: currentUrl },
      (response) => {
        displayResult(response, currentUrl);
      }
    );
  });
}

function displayResult(data, url) {
  document.getElementById('status').style.display = 'none';
  document.getElementById('result').style.display = 'block';

  const isSafe = data.safe;
  const domainInfo = document.getElementById('domain-info');
  const indicatorsDiv = document.getElementById('indicators');

  domainInfo.className = `domain-info ${isSafe ? 'safe' : 'dangerous'}`;
  domainInfo.innerHTML = `
    <div class="label">Current Domain</div>
    <div class="value">${data.domain || 'Unknown'}</div>
    <div class="status-badge ${isSafe ? 'safe' : 'dangerous'}">
      ${isSafe ? '✓ SAFE' : '⚠ POTENTIALLY UNSAFE'}
    </div>
  `;

  if (!isSafe && data.indicators && data.indicators.length > 0) {
    indicatorsDiv.innerHTML = `
      <h3>⚠️ Warnings Found (Risk Score: ${data.riskScore}/100)</h3>
      ${data.indicators.map(indicator => `
        <div class="indicator-item">${indicator}</div>
      `).join('')}
      <div class="indicator-item info" style="margin-top: 12px; color: #667eea;">
        Be cautious when entering sensitive information on this site.
      </div>
    `;
  } else if (isSafe) {
    indicatorsDiv.innerHTML = `
      <div class="indicator-item info">
        ✓ This domain appears to be legitimate based on our analysis.
      </div>
    `;
  }
}

function showStatus(message, type = 'info') {
  const status = document.getElementById('status');
  status.className = `status ${type}`;
  status.innerHTML = `<span>${message}</span>`;
}

function setupEventListeners() {
  document.getElementById('report-link').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const url = encodeURIComponent(tabs[0].url);
      chrome.tabs.create({
        url: `https://phishtank.com/phish_submit.php?url=${url}`
      });
    });
  });

  document.getElementById('settings-link').addEventListener('click', (e) => {
    e.preventDefault();
    // Open settings page (can be created separately)
    alert('Settings page coming soon!');
  });
}
