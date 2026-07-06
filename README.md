# Phishing Detection Shield

A powerful browser extension that protects users from phishing attacks by analyzing URLs, detecting suspicious patterns, and warning users about potentially dangerous websites in real-time.

## Features

✅ **Real-time Detection** - Automatically analyzes domains for phishing indicators as you browse
✅ **Visual Warnings** - Highlights suspicious links on web pages with clear warnings
✅ **Risk Scoring** - Assigns risk scores (0-100) based on multiple detection factors
✅ **Context Menu** - Right-click on any link to check if it's safe
✅ **Whitelist Support** - Trusted domains are pre-whitelisted for faster browsing
✅ **Dynamic Content** - Monitors for newly added links on the page
✅ **Detailed Indicators** - Shows specific reasons why a site is flagged as suspicious

## Detection Methods

The extension uses multiple detection techniques:

### 1. **Typosquatting Detection**
- Identifies common misspellings of popular domains (e.g., `paypa1.com`, `goggle.com`)
- Prevents users from falling for lookalike domains

### 2. **Suspicious Keywords**
- Detects phishing-related keywords: `verify`, `confirm`, `update`, `login`, `security`, `alert`, `urgent`
- Each keyword adds to the overall risk score

### 3. **Domain Characteristics**
- Checks domain length (very long domains are suspicious)
- Analyzes subdomain structure (excessive subdomains = red flag)
- Identifies suspicious TLDs (.tk, .ml, .ga, .cf, .gq)

### 4. **HTTPS Check**
- Monitors for insecure (HTTP) connections on sensitive domains

### 5. **Whitelist Verification**
- Maintains a database of trusted domains
- Known legitimate sites bypass the analysis

## Installation

### Chrome/Chromium-based Browsers:

1. Clone or download this repository
2. Open `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the extension folder
6. The extension is now installed!

### Firefox:
1. Open `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select the `manifest.json` file

## File Structure

```
phishing-detection-extension/
├── manifest.json          # Extension configuration
├── background.js          # Service worker (detection logic)
├── content.js             # Content script (page injection)
├── popup.html             # Extension popup UI
├── popup.css              # Popup styles
├── popup.js               # Popup functionality
├── README.md              # This file
└── images/                # Extension icons (optional)
    ├��─ icon-16.png
    ├── icon-48.png
    └── icon-128.png
```

## How It Works

### Detection Flow:
1. **Page Load** → Background script analyzes the domain
2. **Analysis** → Multiple checks are performed (keywords, typos, TLDs, etc.)
3. **Risk Calculation** → Risk score is computed (0-30 = safe, 30+ = warning)
4. **User Warning** → If unsafe, a red banner appears at the top of the page
5. **Link Protection** → Suspicious links are highlighted and blocked on click

### Popup Interaction:
1. Click the extension icon to see current page analysis
2. View the risk score and specific warnings
3. Report suspicious sites to PhishTank

## Risk Scoring

Each detection method contributes to the overall risk score:

- **Typosquatting**: +40 points
- **Suspicious TLD**: +20 points
- **Domain too long**: +15 points
- **Phishing keyword**: +10 points per keyword
- **Excessive subdomains**: +10 points

**Safe Threshold**: < 30 points  
**Warning Threshold**: ≥ 30 points

## Customization

### Adding to Whitelist:
Edit the `legitimateDomains` array in `background.js`:
```javascript
const legitimateDomains = [
  'yoursite.com',
  'mycompany.com',
  // Add more domains
];
```

### Adjusting Detection Sensitivity:
Modify the scoring thresholds in the `detectPhishing()` function or change keyword weights.

### Adding More Phishing Keywords:
```javascript
const phishingPatterns = {
  keywords: [
    'verify', 'confirm', 'update', 'login',
    // Add more keywords
  ]
};
```

## Permissions Explained

- `activeTab` - Access the current active tab
- `scripting` - Inject content scripts into pages
- `storage` - Store settings and data locally
- `tabs` - Monitor tab navigation events
- `contextMenus` - Add right-click context menu
- `<all_urls>` - Analyze all websites

## Future Enhancements

- [ ] Machine learning-based detection
- [ ] Real-time malware scanning integration
- [ ] PhishTank API integration for crowdsourced data
- [ ] SSL certificate validation
- [ ] Content-based phishing detection
- [ ] User settings page for customization
- [ ] Statistics dashboard
- [ ] Blocked attempts logging

## Privacy

This extension:
- ✅ Works completely offline
- ✅ Does NOT send your browsing data anywhere
- ✅ Does NOT collect personal information
- ✅ Stores settings locally only
- ✅ No tracking or analytics

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT License - Feel free to use, modify, and distribute

## Support

For issues or questions:
1. Check the GitHub issues page
2. Report phishing sites: https://phishtank.com
3. Contact support through GitHub

## Disclaimer

This extension provides protection against common phishing techniques. However, no security tool is 100% effective. Always:
- Be cautious with sensitive information
- Verify URLs before entering passwords
- Keep your browser and extensions updated
- Use strong, unique passwords
- Enable two-factor authentication where possible

---

**Stay safe online! 🛡️**
