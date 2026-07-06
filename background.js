// Phishing detection patterns and utilities
const phishingPatterns = {
  // Common phishing keywords in domains
  keywords: [
    'verify', 'confirm', 'update', 'login', 'account', 'security', 
    'alert', 'urgent', 'action-required', 'click-here', 'validate'
  ],
  
  // Known phishing domain patterns
  suspicious: [
    /.*paypa1\..*/, // Typosquatting PayPal
    /.*goggle\..*/, // Typosquatting Google
    /.*amaz0n\..*/, // Typosquatting Amazon
    /.*faceb00k\..*/, // Typosquatting Facebook
  ]
};

// Known legitimate domains (whitelist)
const legitimateDomains = [
  'google.com', 'facebook.com', 'twitter.com', 'amazon.com', 'paypal.com',
  'github.com', 'stackoverflow.com', 'wikipedia.org', 'reddit.com', 'youtube.com'
];

/**
 * Extract domain from URL
 */
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (e) {
    return null;
  }
}

/**
 * Check if domain uses secure connection
 */
function isSecure(url) {
  return url.startsWith('https://');
}

/**
 * Analyze domain for phishing indicators
 */
function analyzeDomain(domain) {
  const score = {
    risk: 0,
    indicators: []
  };

  if (!domain) return score;

  // Check for suspicious patterns
  for (const pattern of phishingPatterns.suspicious) {
    if (pattern.test(domain)) {
      score.risk += 40;
      score.indicators.push('Typosquatting detected');
    }
  }

  // Check for phishing keywords
  const lowerDomain = domain.toLowerCase();
  for (const keyword of phishingPatterns.keywords) {
    if (lowerDomain.includes(keyword)) {
      score.risk += 10;
      score.indicators.push(`Contains suspicious keyword: "${keyword}"`);
    }
  }

  // Check domain length (very long domains are suspicious)
  if (domain.length > 50) {
    score.risk += 15;
    score.indicators.push('Unusually long domain name');
  }

  // Check for excessive subdomains
  const subdomains = domain.split('.').length;
  if (subdomains > 4) {
    score.risk += 10;
    score.indicators.push('Excessive number of subdomains');
  }

  // Check for new TLDs (.tk, .ml, etc. - commonly abused)
  const suspiciousTLDs = ['tk', 'ml', 'ga', 'cf', 'gq'];
  const tld = domain.split('.').pop();
  if (suspiciousTLDs.includes(tld)) {
    score.risk += 20;
    score.indicators.push(`Suspicious TLD: .${tld}`);
  }

  return score;
}

/**
 * Check if URL is whitelisted
 */
function isWhitelisted(domain) {
  return legitimateDomains.some(legit => 
    domain === legit || domain.endsWith('.' + legit)
  );
}

/**
 * Main phishing detection function
 */
async function detectPhishing(url) {
  if (!url) return { safe: true };

  const domain = extractDomain(url);
  const secure = isSecure(url);

  // Whitelisted domains are safe
  if (isWhitelisted(domain)) {
    return { safe: true, domain };
  }

  const analysis = analyzeDomain(domain);

  return {
    safe: analysis.risk < 30,
    domain,
    secure,
    riskScore: analysis.risk,
    indicators: analysis.indicators
  };
}

/**
 * Listen for navigation events
 */
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && tab.url) {
    detectPhishing(tab.url).then(result => {
      if (!result.safe) {
        // Store warning for content script
        chrome.tabs.sendMessage(tabId, {
          type: 'PHISHING_WARNING',
          data: result
        }).catch(() => {
          // Content script not ready yet, will be caught on next load
        });
      }
    });
  }
});

/**
 * Handle messages from content script and popup
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'CHECK_PHISHING') {
    detectPhishing(request.url).then(result => {
      sendResponse(result);
    });
    return true; // Keep channel open for async response
  }

  if (request.type === 'GET_STORAGE') {
    chrome.storage.local.get(request.key, (data) => {
      sendResponse(data);
    });
    return true;
  }

  if (request.type === 'SET_STORAGE') {
    chrome.storage.local.set(request.data);
    sendResponse({ success: true });
    return true;
  }
});

/**
 * Context menu for checking links
 */
chrome.contextMenus.create({
  id: 'check-link',
  title: 'Check this link for phishing',
  contexts: ['link']
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'check-link') {
    detectPhishing(info.linkUrl).then(result => {
      chrome.tabs.sendMessage(tab.id, {
        type: 'SHOW_LINK_WARNING',
        data: result
      }).catch(() => {
        console.log('Could not send message to tab');
      });
    });
  }
});
