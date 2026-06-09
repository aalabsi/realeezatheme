# Realeeza Theme Modernization - Implementation Specification

## Overview
This document provides detailed specifications for creating new modular CSS and JavaScript files that complement the existing Realeeza theme without modifying current files.

## Directory Structure

### CSS/SCSS Structure
```
src/assets/styles/custom/
├── 01-variables/
│   ├── _design-tokens.scss
│   ├── _colors.scss
│   ├── _typography.scss
│   └── _spacing.scss
├── 02-theme/
│   ├── _global.scss
│   ├── _buttons.scss
│   ├── _forms.scss
│   └── _animations.scss
├── 03-components/
│   ├── _header.scss
│   ├── _menu.scss
│   ├── _product-card.scss
│   ├── _cart.scss
│   └── _footer.scss
├── 04-utilities/
│   ├── _helpers.scss
│   ├── _accessibility.scss
│   └── _responsive.scss
├── 05-layouts/
│   ├── _grid.scss
│   └── _containers.scss
└── _theme-overrides.scss
```

### JavaScript Structure
```
src/assets/js/custom/
├── core/
│   ├── dom-helper.js
│   ├── event-manager.js
│   └── performance-monitor.js
├── modules/
│   ├── menu-manager.js
│   ├── header-sync.js
│   ├── cart-enhancer.js
│   └── product-quickview.js
├── services/
│   ├── api-service.js
│   └── storage-service.js
├── components/
│   ├── modal.js
│   ├── toast.js
│   └── lazy-loader.js
└── app.js
```

## File Specifications

### 1. CSS Design Tokens (_design-tokens.scss)
```scss
:root {
  // Color palette - Royal theme
  --color-emerald: #065F46;
  --color-emerald-light: #0A7C5A;
  --color-emerald-dark: #054C35;
  
  --color-gold: #D4AF37;
  --color-gold-light: #E8C766;
  --color-gold-dark: #B8941F;
  
  --color-beige: #F9F8F6;
  --color-beige-light: #FFFFFF;
  --color-beige-dark: #F0EEE9;
  
  --color-black: #0F0F0F;
  --color-gray-dark: #2D3748;
  --color-gray: #4A5568;
  --color-gray-light: #CBD5E0;
  
  // Semantic colors
  --color-primary: var(--color-emerald);
  --color-secondary: var(--color-gold);
  --color-background: var(--color-beige);
  --color-text: var(--color-black);
  
  // Typography
  --font-family-primary: 'Cinzel', 'Amiri', serif;
  --font-family-secondary: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  
  // Spacing scale (8px base)
  --spacing-unit: 0.5rem;
  --spacing-1: var(--spacing-unit);
  --spacing-2: calc(var(--spacing-unit) * 2);
  --spacing-3: calc(var(--spacing-unit) * 3);
  --spacing-4: calc(var(--spacing-unit) * 4);
  --spacing-6: calc(var(--spacing-unit) * 6);
  --spacing-8: calc(var(--spacing-unit) * 8);
  
  // Border radius
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 1rem;
  --radius-full: 9999px;
  
  // Shadows
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  --shadow-gold: 0 4px 14px 0 rgba(212, 175, 55, 0.3);
  
  // Transitions
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 300ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 500ms cubic-bezier(0.4, 0, 0.2, 1);
  
  // Z-index layers
  --z-dropdown: 1000;
  --z-sticky: 1020;
  --z-fixed: 1030;
  --z-modal-backdrop: 1040;
  --z-modal: 1050;
  --z-popover: 1060;
  --z-tooltip: 1070;
}
```

### 2. Main CSS Entry Point (custom-realeza-modern.scss)
```scss
/* ============================================================
   REALEZA MODERN — Modular Custom Theme
   Version: 1.0.0
   Description: Modern, modular CSS for Realeeza store
   ============================================================ */

// Import modular components
@import 'custom/01-variables/design-tokens';
@import 'custom/01-variables/colors';
@import 'custom/01-variables/typography';
@import 'custom/01-variables/spacing';

@import 'custom/02-theme/global';
@import 'custom/02-theme/buttons';
@import 'custom/02-theme/forms';
@import 'custom/02-theme/animations';

@import 'custom/03-components/header';
@import 'custom/03-components/menu';
@import 'custom/03-components/product-card';
@import 'custom/03-components/cart';
@import 'custom/03-components/footer';

@import 'custom/04-utilities/helpers';
@import 'custom/04-utilities/accessibility';
@import 'custom/04-utilities/responsive';

@import 'custom/05-layouts/grid';
@import 'custom/05-layouts/containers';

// Royal theme overrides (compatible with existing theme)
@import 'custom/theme-overrides';
```

### 3. JavaScript Core - DOM Helper (dom-helper.js)
```javascript
/**
 * DOM Helper - Modern DOM manipulation utilities
 */
export class DOMHelper {
  /**
   * Query selector with optional root
   */
  static qs(selector, root = document) {
    return root.querySelector(selector);
  }

  /**
   * Query selector all (returns array)
   */
  static qsa(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  /**
   * Create element with attributes
   */
  static create(tag, attributes = {}, children = []) {
    const element = document.createElement(tag);
    
    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value;
      } else if (key === 'dataset') {
        Object.entries(value).forEach(([dataKey, dataValue]) => {
          element.dataset[dataKey] = dataValue;
        });
      } else if (key.startsWith('on') && typeof value === 'function') {
        const eventName = key.substring(2).toLowerCase();
        element.addEventListener(eventName, value);
      } else {
        element.setAttribute(key, value);
      }
    });

    children.forEach(child => {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else {
        element.appendChild(child);
      }
    });

    return element;
  }

  /**
   * Check if element is in viewport
   */
  static isInViewport(element, threshold = 0) {
    const rect = element.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;
    const windowWidth = window.innerWidth || document.documentElement.clientWidth;

    return (
      rect.top <= windowHeight - threshold &&
      rect.left <= windowWidth - threshold &&
      rect.bottom >= threshold &&
      rect.right >= threshold
    );
  }

  /**
   * Debounce function
   */
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Throttle function
   */
  static throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
}
```

### 4. JavaScript Main Application (app.js)
```javascript
/**
 * Realeeza Modern Application
 * Main entry point for modern JavaScript features
 */
import { DOMHelper } from './core/dom-helper.js';
import { EventManager } from './core/event-manager.js';
import { MenuManager } from './modules/menu-manager.js';
import { HeaderSync } from './modules/header-sync.js';
import { CartEnhancer } from './modules/cart-enhancer.js';
import { ProductQuickView } from './modules/product-quickview.js';

class RealeezaModernApp {
  constructor() {
    this.modules = new Map();
    this.isInitialized = false;
    this.config = {
      debug: process.env.NODE_ENV === 'development',
      features: {
        menu: true,
        header: true,
        cart: true,
        quickView: true,
        lazyLoad: true
      }
    };
  }

  /**
   * Initialize the application
   */
  init() {
    if (this.isInitialized) {
      console.warn('RealeezaModernApp already initialized');
      return;
    }

    this.setupEventListeners();
    this.initializeModules();
    this.setupPerformanceMonitoring();

    this.isInitialized = true;
    
    if (this.config.debug) {
      console.log('RealeezaModernApp initialized successfully');
    }
  }

  /**
   * Setup global event listeners
   */
  setupEventListeners() {
    // DOM ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.onDOMReady());
    } else {
      this.onDOMReady();
    }

    // Salla events
    window.addEventListener('salla:loaded', () => this.onSallaLoaded());
    
    // Turbolinks support
    window.addEventListener('turbolinks:load', () => this.onPageLoad());
    
    // Resize with debounce
    window.addEventListener('resize', DOMHelper.debounce(() => this.onResize(), 250));
    
    // Scroll with throttle
    window.addEventListener('scroll', DOMHelper.throttle(() => this.onScroll(), 100));
  }

  /**
   * Initialize feature modules
   */
  initializeModules() {
    if (this.config.features.menu) {
      this.modules.set('menu', new MenuManager('#mainnav'));
    }

    if (this.config.features.header) {
      this.modules.set('header', new HeaderSync());
    }

    if (this.config.features.cart) {
      this.modules.set('cart', new CartEnhancer());
    }

    if (this.config.features.quickView) {
      this.modules.set('quickView', new ProductQuickView());
    }

    // Initialize all modules
    this.modules.forEach(module => {
      if (typeof module.init === 'function') {
        module.init();
      }
    });
  }

  /**
   * Setup performance monitoring
   */
  setupPerformanceMonitoring() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (this.config.debug) {
            console.log(`Performance: ${entry.name}`, entry);
          }
        }
      });

      observer.observe({ entryTypes: ['paint', 'largest-contentful-paint', 'layout-shift'] });
    }
  }

  /**
   * Event handlers
   */
  onDOMReady() {
    // Initial module initialization
    this.initializeModules();
  }

  onSallaLoaded() {
    // Re-initialize modules after Salla loads
    this.modules.forEach(module => {
      if (typeof module.onSallaLoaded === 'function') {
        module.onSallaLoaded();
      }
    });
  }

  onPageLoad() {
    // Re-initialize modules on page load (Turbolinks)
    setTimeout(() => {
      this.modules.forEach(module => {
        if (typeof module.onPageLoad === 'function') {
          module.onPageLoad();
        }
      });
    }, 100);
  }

  onResize() {
    this.modules.forEach(module => {
      if (typeof module.onResize === 'function') {
        module.onResize();
      }
    });
  }

  onScroll() {
    this.modules.forEach(module => {
      if (typeof module.onScroll === 'function') {
        module.onScroll();
      }
    });
  }

  /**
   * Get module instance
   */
  getModule(name) {
    return this.modules.get(name);
  }

  /**
   * Destroy application (cleanup)
   */
  destroy() {
    this.modules.forEach(module => {
      if (typeof module.destroy === 'function') {
        module.destroy();
      }
    });
    
    this.modules.clear();
    this.isInitialized = false;
  }
}

// Export singleton instance
export const realeezaApp = new RealeezaModernApp();

// Auto-initialize if script is loaded directly
if (typeof window !== 'undefined') {
  window.RealeezaModernApp = realeezaApp;
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => realeezaApp.init());
  } else {
    realeezaApp.init();
  }
}
```

### 5. Webpack Configuration Update
Add to webpack.config.js entry:
```javascript
entry: {
  // ... existing entries
  'custom-modern': [
    asset('styles/custom-realeza-modern.scss'),
    asset('js/custom/app.js')
  ],
},
```

## Integration Instructions

### 1. CSS Integration
Add to your main template (master.twig or similar):
```twig
{# After existing styles #}
<link rel="stylesheet" href="{{ asset('custom-modern.css') }}">
```

### 2. JavaScript Integration
Add to your main template:
```twig
{# After existing scripts #}
<script src="{{ asset('custom-modern.js') }}" defer></script>
```

### 3. Feature Flags
Control which features are enabled via data attributes:
```twig
<body data-modern-features="menu,cart,quickview">
```

## Testing Strategy

### 1. Visual Regression Testing
- Compare screenshots before/after implementation
- Test on multiple viewports (mobile, tablet, desktop)
- Verify royal theme colors are maintained

### 2. Functional Testing
- Menu functionality (desktop/mobile)
- Cart interactions
- Product quick view
- Form validation
- Accessibility compliance

### 3. Performance Testing
- Lighthouse scores before/after
- Bundle size analysis
- First Contentful Paint comparison
- Cumulative Layout Shift measurement

## Rollback Plan

### Immediate Rollback
1. Remove the modern CSS/JS links from templates
2. Clear browser cache
3. Verify original functionality is restored

### Gradual Rollback
1. Disable specific features via configuration
2. Monitor error rates and user feedback
3. Re-enable after fixes are applied

## Success Criteria

### Technical Success
- ✅ No conflicts with existing JavaScript
- ✅ CSS specificity doesn't break existing styles
- ✅ Bundle size increase < 20KB gzipped
- ✅ Lighthouse performance score > 90

### Business Success
- ✅ User engagement metrics maintained or improved
- ✅ No increase in error rates
- ✅ Positive user feedback on new features
- ✅ Conversion rate maintained or improved

## Next Steps

1. **Create the directory structure** as specified
2. **Implement CSS files** following the design tokens
3. **Implement JavaScript modules** with modern ES6+ syntax
4. **Update webpack configuration** to include new entries
5. **Add template references** to load new assets
6. **Test thoroughly** before deployment
7. **Monitor performance** after deployment

---

*This specification provides a complete blueprint for implementing modern, modular CSS and JavaScript that complements your existing Realeeza theme without modifying current files.*