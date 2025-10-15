// Debug mode - set to false when done testing
const DEBUG = true;

// Debug logging
function debugLog(message) {
  if (DEBUG) {
    console.log(`AI Email Helper: ${message}`);
  }
}

// Improved Gmail compose detection
function isGmailComposeWindow() {
  const selectors = [
    '[aria-label="Message Body"]',
    '[aria-label="Message body"]',
    '.Am.Al.editable',
    '[role="textbox"]',
    'div[contenteditable="true"]'
  ];
  
  for (const selector of selectors) {
    if (document.querySelector(selector)) {
      debugLog(`Compose detected via: ${selector}`);
      return true;
    }
  }
  
  return false;
}

// Create the toolbar element
function createToolbar() {
  const toolbar = document.createElement('div');
  toolbar.id = 'ai-email-toolbar';
  toolbar.className = 'ai-email-toolbar';
  
  toolbar.innerHTML = `
    <div class="ai-toolbar-header">
      <span class="ai-toolbar-title">AI Assistant</span>
    </div>
    <div class="ai-toolbar-buttons">
      <button id="ai-polish" class="ai-btn" title="Improve grammar and spelling">
        <span class="ai-btn-icon">✨</span>
        <span class="ai-btn-text">Polish</span>
      </button>
      <button id="ai-rewrite" class="ai-btn" title="Change writing tone">
        <span class="ai-btn-icon">🔄</span>
        <span class="ai-btn-text">Rewrite</span>
      </button>
      <button id="ai-quickreply" class="ai-btn" title="Generate quick response">
        <span class="ai-btn-icon">⚡</span>
        <span class="ai-btn-text">Quick Reply</span>
      </button>
    </div>
    <div class="ai-toolbar-loading" id="ai-loading-indicator">
      <div class="ai-loading-spinner"></div>
      <span>Processing...</span>
    </div>
  `;
  
  return toolbar;
}

// Try multiple injection strategies
function injectToolbar() {
  if (!isGmailComposeWindow()) {
    debugLog('Not in a compose window');
    return false;
  }
  
  // Don't inject if already exists
  if (document.getElementById('ai-email-toolbar')) {
    debugLog('Toolbar already exists');
    return true;
  }
  
  debugLog('Attempting to inject toolbar');
  
  const toolbar = createToolbar();
  let injected = false;
  
  // Strategy 1: Insert after formatting toolbar (most common)
  const formattingToolbar = document.querySelector('[aria-label="Formatting options"]');
  if (formattingToolbar && formattingToolbar.parentNode) {
    formattingToolbar.parentNode.insertBefore(toolbar, formattingToolbar.nextSibling);
    debugLog('Injected after formatting toolbar');
    injected = true;
  }
  
  // Strategy 2: Insert near the send button area
  if (!injected) {
    const sendButtonArea = document.querySelector('[aria-label="Send"]')?.closest('tr');
    if (sendButtonArea && sendButtonArea.parentNode) {
      sendButtonArea.parentNode.insertBefore(toolbar, sendButtonArea);
      debugLog('Injected near send button');
      injected = true;
    }
  }
  
  // Strategy 3: Insert at the top of the compose box
  if (!injected) {
    const composeBox = document.querySelector('[aria-label="Message Body"]') || 
                       document.querySelector('.Am.Al.editable');
    if (composeBox && composeBox.parentNode) {
      composeBox.parentNode.insertBefore(toolbar, composeBox);
      debugLog('Injected above compose box');
      injected = true;
    }
  }
  
  // Strategy 4: Insert as a floating toolbar
  if (!injected) {
    toolbar.classList.add('ai-floating-toolbar');
    document.body.appendChild(toolbar);
    debugLog('Injected as floating toolbar');
    injected = true;
  }
  
  if (injected) {
    // Add event listeners
    attachEventListeners();
    debugLog('Toolbar injected successfully');
  } else {
    debugLog('All injection strategies failed');
  }
  
  return injected;
}

// Add event listeners to buttons
function attachEventListeners() {
  const polishBtn = document.getElementById('ai-polish');
  const rewriteBtn = document.getElementById('ai-rewrite');
  const quickReplyBtn = document.getElementById('ai-quickreply');
  
  if (polishBtn) {
    polishBtn.addEventListener('click', () => {
      debugLog('Polish button clicked');
      showLoading(true);
      // Will implement actual functionality later
      setTimeout(() => showLoading(false), 1500);
    });
  }
  
  if (rewriteBtn) {
    rewriteBtn.addEventListener('click', () => {
      debugLog('Rewrite button clicked');
      showLoading(true);
      setTimeout(() => showLoading(false), 1500);
    });
  }
  
  if (quickReplyBtn) {
    quickReplyBtn.addEventListener('click', () => {
      debugLog('Quick Reply button clicked');
      showLoading(true);
      setTimeout(() => showLoading(false), 1500);
    });
  }
}

// Show/hide loading indicator
function showLoading(show) {
  const loadingIndicator = document.getElementById('ai-loading-indicator');
  if (loadingIndicator) {
    loadingIndicator.style.display = show ? 'flex' : 'none';
  }
}

// Monitor for Gmail's dynamic content changes
function setupMutationObserver() {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        // Check if any new nodes might be a compose window
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 1 && (
            node.querySelector?.('[aria-label="Message Body"]') ||
            node.querySelector?.('[aria-label="Formatting options"]')
          )) {
            debugLog('Detected potential compose window change');
            setTimeout(injectToolbar, 500); // Small delay to ensure DOM is ready
            break;
          }
        }
      }
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  return observer;
}

// Initialize the extension
function init() {
  debugLog('Initializing AI Email Helper');
  
  // Initial injection attempt
  injectToolbar();
  
  // Set up observer for dynamic content
  setupMutationObserver();
  
  // Also check periodically (fallback for some Gmail changes)
  setInterval(injectToolbar, 3000);
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}