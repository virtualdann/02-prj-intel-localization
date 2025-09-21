// Language configuration
const languageConfig = {
    en: {
        dir: 'ltr',
        bootstrapCSS: 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
    },
    ar: {
        dir: 'rtl',
        bootstrapCSS: 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css',
    }
};

// Function to detect text direction
function detectTextDirection(text) {
    // Using Unicode ranges to detect Arabic script
    const arabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
    return arabic.test(text) ? 'rtl' : 'ltr';
}

// Function to detect current page language
function detectPageLanguage() {
    const contentText = document.body.textContent || "";
    const direction = detectTextDirection(contentText);
    return direction === 'rtl' ? 'ar' : 'en';
}

// Function to change language and direction
function changeLanguage(lang) {
    if (!languageConfig[lang]) {
        console.error('Language not supported');
        return;
    }

    // Update HTML lang and dir attributes
    document.documentElement.lang = lang;
    document.documentElement.dir = languageConfig[lang].dir;

    // Update Bootstrap CSS link
    const bootstrapLink = document.querySelector('link[href*="bootstrap"]');
    if (bootstrapLink) {
        bootstrapLink.href = languageConfig[lang].bootstrapCSS;
    }

    // Update text alignment classes based on direction
    const textAlignElements = document.querySelectorAll('.text-end, .text-start');
    textAlignElements.forEach(element => {
        if (languageConfig[lang].dir === 'rtl') {
            element.classList.remove('text-start');
            element.classList.add('text-end');
        } else {
            element.classList.remove('text-end');
            element.classList.add('text-start');
        }
    });

    // Update form elements direction
    const formElements = document.querySelectorAll('input, textarea');
    formElements.forEach(element => {
        element.dir = languageConfig[lang].dir;
    });

    // Store language preference
    localStorage.setItem('preferredLanguage', lang);
}

// Monitor for language/content changes
function setupLanguageObserver() {
    // Create mutation observer to detect content changes
    const observer = new MutationObserver((mutations) => {
        // Debounce the detection to avoid too frequent updates
        clearTimeout(window.langDetectTimeout);
        window.langDetectTimeout = setTimeout(() => {
            const detectedLang = detectPageLanguage();
            const currentLang = document.documentElement.lang;
            if (detectedLang !== currentLang) {
                changeLanguage(detectedLang);
            }
        }, 500);
    });

    // Observe changes in the body
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });
}

// Add language switcher buttons
function addLanguageSwitcher() {
    const switcher = document.createElement('div');
    switcher.className = 'language-switcher position-fixed top-0 end-0 m-3';
    switcher.innerHTML = `
        <div class="btn-group">
            <button onclick="changeLanguage('en')" class="btn btn-sm btn-outline-primary">English</button>
            <button onclick="changeLanguage('ar')" class="btn btn-sm btn-outline-primary">العربية</button>
        </div>
    `;
    document.body.appendChild(switcher);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    addLanguageSwitcher();
    setupLanguageObserver(); // Add observer for auto-detection
    const storedLang = localStorage.getItem('preferredLanguage') || detectPageLanguage();
    changeLanguage(storedLang);
});