/**
 * Product Comparison Component
 * Advanced e-commerce feature for comparing products side-by-side
 */

class ProductComparison {
    constructor() {
        this.products = [];
        this.maxProducts = 4;
        this.comparisonModal = null;
        this.comparisonButton = null;
        this.init();
    }

    init() {
        this.createComparisonButton();
        this.createComparisonModal();
        this.bindEvents();
        this.loadFromStorage();
        this.updateComparisonButton();
    }

    createComparisonButton() {
        // Create floating comparison button
        const button = document.createElement('div');
        button.className = 'comparison-floating-btn';
        button.innerHTML = `
            <div class="comparison-btn-content">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
                <span class="comparison-count">0</span>
            </div>
        `;

        button.addEventListener('click', () => this.openComparison());
        document.body.appendChild(button);
        this.comparisonButton = button;
    }

    createComparisonModal() {
        const modal = document.createElement('div');
        modal.className = 'comparison-container hidden';
        modal.innerHTML = `
            <div class="comparison-modal">
                <div class="comparison-header">
                    <h2 class="comparison-title">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                        </svg>
                        Product Comparison
                    </h2>
                    <button class="comparison-close" onclick="comparison.closeComparison()">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
                <div class="comparison-content">
                    <div class="comparison-empty">
                        <svg class="comparison-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                        </svg>
                        <h3 class="comparison-empty-title">No Products to Compare</h3>
                        <p class="comparison-empty-text">Add products to comparison by clicking the compare button on product cards.</p>
                    </div>
                </div>
            </div>
        `;

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeComparison();
            }
        });

        document.body.appendChild(modal);
        this.comparisonModal = modal;
    }

    bindEvents() {
        // Listen for compare button clicks on product cards
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-compare]')) {
                e.preventDefault();
                const button = e.target.closest('[data-compare]');
                const productId = button.dataset.productId;
                const productData = this.getProductData(button);
                this.toggleProduct(productData);
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.comparisonModal.classList.contains('hidden')) {
                this.closeComparison();
            }
        });
    }

    getProductData(button) {
        const card = button.closest('.product-entry, [data-product]');
        return {
            id: button.dataset.productId || card.dataset.productId,
            title: card.querySelector('.product-title, h3, h4')?.textContent?.trim(),
            price: card.querySelector('.product-price, .price')?.textContent?.trim(),
            image: card.querySelector('.product-image img, img')?.src,
            url: card.querySelector('a')?.href,
            rating: card.querySelector('.rating, .stars')?.textContent?.trim(),
            features: this.extractFeatures(card)
        };
    }

    extractFeatures(card) {
        // Extract common product features
        const features = {};

        // Availability
        features.availability = card.querySelector('.availability, .stock')?.textContent?.trim() || 'In Stock';

        // Brand
        features.brand = card.querySelector('.brand, .manufacturer')?.textContent?.trim();

        // Weight/Dimensions
        features.specifications = card.querySelector('.specs, .dimensions')?.textContent?.trim();

        // Warranty
        features.warranty = card.querySelector('.warranty')?.textContent?.trim();

        // Shipping
        features.shipping = card.querySelector('.shipping')?.textContent?.trim() || 'Free Shipping';

        return features;
    }

    toggleProduct(product) {
        const existingIndex = this.products.findIndex(p => p.id === product.id);

        if (existingIndex > -1) {
            // Remove product
            this.products.splice(existingIndex, 1);
            this.showNotification(`${product.title} removed from comparison`, 'info');
        } else {
            // Add product
            if (this.products.length >= this.maxProducts) {
                this.showNotification(`Maximum ${this.maxProducts} products can be compared`, 'warning');
                return;
            }

            this.products.push(product);
            this.showNotification(`${product.title} added to comparison`, 'success');
        }

        this.saveToStorage();
        this.updateComparisonButton();
        this.updateCompareButtons();
    }

    openComparison() {
        if (this.products.length === 0) {
            this.showNotification('Add products to compare first', 'info');
            return;
        }

        this.renderComparisonTable();
        this.comparisonModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        // Animate modal entrance
        this.comparisonModal.querySelector('.comparison-modal').style.animation = 'slideInFromBottom 0.3s ease-out';
    }

    closeComparison() {
        this.comparisonModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    renderComparisonTable() {
        const content = this.comparisonModal.querySelector('.comparison-content');

        if (this.products.length === 0) {
            content.innerHTML = `
                <div class="comparison-empty">
                    <svg class="comparison-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                    </svg>
                    <h3 class="comparison-empty-title">No Products to Compare</h3>
                    <p class="comparison-empty-text">Add products to comparison by clicking the compare button on product cards.</p>
                </div>
            `;
            return;
        }

        const features = this.getAllFeatures();

        let html = '<div class="comparison-table">';

        // Product cards row
        html += '<div class="comparison-row">';
        html += '<div class="comparison-cell feature-name">Product</div>';
        this.products.forEach(product => {
            html += `
                <div class="comparison-cell">
                    <div class="comparison-product-card">
                        <button class="comparison-remove-btn" onclick="comparison.removeProduct('${product.id}')">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                        <img src="${product.image}" alt="${product.title}" class="comparison-product-image">
                        <h4 class="comparison-product-title">${product.title}</h4>
                        <div class="comparison-product-price">${product.price}</div>
                        ${product.rating ? `<div class="text-yellow-400 text-sm">${product.rating}</div>` : ''}
                    </div>
                </div>
            `;
        });
        html += '</div>';

        // Feature rows
        features.forEach(feature => {
            html += '<div class="comparison-row">';
            html += `<div class="comparison-cell feature-name">${feature.label}</div>`;

            this.products.forEach(product => {
                const value = product.features[feature.key];
                const cssClass = this.getFeatureClass(feature.key, value);
                html += `<div class="comparison-cell"><span class="comparison-feature-value ${cssClass}">${value || '-'}</span></div>`;
            });

            html += '</div>';
        });

        html += '</div>';

        // Actions
        html += `
            <div class="comparison-actions">
                <button class="comparison-add-more" onclick="comparison.closeComparison()">
                    Continue Shopping
                </button>
                <button class="comparison-clear-all" onclick="comparison.clearAll()">
                    Clear All
                </button>
            </div>
        `;

        content.innerHTML = html;
    }

    getAllFeatures() {
        return [
            { key: 'availability', label: 'Availability' },
            { key: 'brand', label: 'Brand' },
            { key: 'specifications', label: 'Specifications' },
            { key: 'warranty', label: 'Warranty' },
            { key: 'shipping', label: 'Shipping' }
        ];
    }

    getFeatureClass(key, value) {
        if (key === 'availability') {
            return value && value.toLowerCase().includes('in stock') ? 'available' : 'unavailable';
        }
        return 'text';
    }

    removeProduct(productId) {
        this.products = this.products.filter(p => p.id !== productId);
        this.saveToStorage();
        this.updateComparisonButton();
        this.updateCompareButtons();
        this.renderComparisonTable();
    }

    clearAll() {
        this.products = [];
        this.saveToStorage();
        this.updateComparisonButton();
        this.updateCompareButtons();
        this.closeComparison();
    }

    updateComparisonButton() {
        const count = this.comparisonButton.querySelector('.comparison-count');
        count.textContent = this.products.length;

        if (this.products.length > 0) {
            this.comparisonButton.classList.add('visible');
        } else {
            this.comparisonButton.classList.remove('visible');
        }
    }

    updateCompareButtons() {
        document.querySelectorAll('[data-compare]').forEach(btn => {
            const productId = btn.dataset.productId;
            const isCompared = this.products.some(p => p.id === productId);

            if (isCompared) {
                btn.classList.add('active');
                btn.innerHTML = `
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                    </svg>
                    <span>Remove</span>
                `;
            } else {
                btn.classList.remove('active');
                btn.innerHTML = `
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                    </svg>
                    <span>Compare</span>
                `;
            }
        });
    }

    saveToStorage() {
        try {
            localStorage.setItem('productComparison', JSON.stringify(this.products));
        } catch (e) {
            console.warn('Could not save comparison to localStorage:', e);
        }
    }

    loadFromStorage() {
        try {
            const saved = localStorage.getItem('productComparison');
            if (saved) {
                this.products = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('Could not load comparison from localStorage:', e);
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 10);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize comparison when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.comparison = new ProductComparison();
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProductComparison;
}