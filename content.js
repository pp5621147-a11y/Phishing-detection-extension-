// Inject warning banner if phishing detected
function createWarningBanner(data) {
  const banner = document.createElement('div');
  banner.id = 'phishing-warning-banner';
  banner.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: linear-gradient(135deg, #ff4757 0%, #ee5a6f 100%);
    color: white;
    padding: 16px 20px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 14px;
    z-index: 999999;
    box-shadow: 0 4px 12px rgba(255, 71, 87, 0.3);
    display: flex;
    justify-content: space-between;
    align-items: center;
  `;

  const content = document.createElement('div');
  content.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px; flex: 1;">
      <span style="font-size: 20px;">⚠️</span>
      <div>
        <strong>Phishing Warning</strong>
        <div style="font-size: 12px; opacity: 0.9; margin-top: 4px;">
          This website has ${data.indicators.length > 0 ? 'suspicious indicators: ' + data.indicators.join(', ') : 'been flagged as potentially dangerous'}
        </div>
      </div>
    </div>
  `;

  const closeBtn = document.createElement('button');
  closeBtn.innerHTML = '✕';
  closeBtn.style.cssText = `
    background: rgba(255,255,255,0.2);
    border: none;
    color: white;
    cursor: pointer;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 18px;
    transition: background 0.2s;
  `;
  closeBtn.onmouseover = () => closeBtn.style.background = 'rgba(255,255,255,0.3)';
  closeBtn.onmouseout = () => closeBtn.style.background = 'rgba(255,255,255,0.2)';
  closeBtn.onclick = () => banner.remove();

  banner.appendChild(content);
  banner.appendChild(closeBtn);
  document.body.insertBefore(banner, document.body.firstChild);
}

// Scan all links on the page
function scanPageLinks() {
  const links = document.querySelectorAll('a[href]');
  
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
      chrome.runtime.sendMessage(
        { type: 'CHECK_PHISHING', url: href },
        (response) => {
          if (response && !response.safe) {
            link.style.borderBottom = '2px solid #ff4757';
            link.title = `⚠️ Phishing Risk: ${response.indicators.join(', ')}`;
            link.style.cursor = 'not-allowed';
            
            link.addEventListener('click', (e) => {
              e.preventDefault();
              alert(`⚠️ Warning: This link may be dangerous!\n\n${response.indicators.join('\n')}`);
            });
          }
        }
      );
    }
  });
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'PHISHING_WARNING') {
    createWarningBanner(request.data);
  } else if (request.type === 'SHOW_LINK_WARNING') {
    if (!request.data.safe) {
      createWarningBanner(request.data);
    } else {
      alert('✅ This link appears to be safe!');
    }
  }
});

// Scan page when it loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', scanPageLinks);
} else {
  scanPageLinks();
}

// Scan new links added dynamically
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.addedNodes.length) {
      const newLinks = mutation.addedNodes
        .flatMap(node => node.querySelectorAll ? [...node.querySelectorAll('a[href]')] : []);
      newLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
          chrome.runtime.sendMessage(
            { type: 'CHECK_PHISHING', url: href },
            (response) => {
              if (response && !response.safe) {
                link.style.borderBottom = '2px solid #ff4757';
              }
            }
          );
        }
      });
    }
  });
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});
