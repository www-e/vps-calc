/**
 * VPS Calculator - Main Application Controller
 * Coordinates between calculation engine and UI management
 */

class VPSCalculatorApp {
    constructor() {
        this.uiManager = null;
        this.isInitialized = false;
    }

    /**
     * Initialize the application
     */
    async init() {
        try {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                await new Promise(resolve => {
                    document.addEventListener('DOMContentLoaded', resolve);
                });
            }

            // Load calculator module first
            const { default: VPSCalculator } = await import('./calculator.js');

            // Make VPSCalculator available globally for UI module
            if (typeof window !== 'undefined') {
                window.VPSCalculator = VPSCalculator;
            }

            // Get DOM elements
            const elements = this.getDOMElements();

            // Initialize UI Manager with calculator
            const { default: UIManager } = await import('./ui.js');
            this.uiManager = new UIManager();
            this.uiManager.init(elements, new VPSCalculator());

            // Add global error handler
            this.setupErrorHandler();

            // Add export functionality
            this.setupExportFunctionality();

            // Add reset functionality
            this.setupResetFunctionality();

            this.isInitialized = true;
            console.log('VPS Calculator initialized successfully');

        } catch (error) {
            console.error('Failed to initialize VPS Calculator:', error);
            this.showError('Failed to initialize calculator. Please refresh the page.');
        }
    }

    /**
     * Get all required DOM elements
     * @returns {Object} DOM elements object
     */
    getDOMElements() {
        return {
            inputs: {
                storage: document.getElementById('storage'),
                bandwidth: document.getElementById('bandwidth'),
                portSpeed: document.getElementById('portSpeed'),
                throttleThreshold: document.getElementById('throttleThreshold'),
                monthlyCost: document.getElementById('monthlyCost'),
                courses: document.getElementById('courses'),
                videosPerCourse: document.getElementById('videosPerCourse'),
                avgDuration: document.getElementById('avgDuration'),
                videoQuality: document.getElementById('videoQuality'),
                students: document.getElementById('students'),
                coursesPerStudent: document.getElementById('coursesPerStudent'),
                watchTimePerCourse: document.getElementById('watchTimePerCourse'),
                concurrentUsers: document.getElementById('concurrentUsers')
            },
            outputs: {
                requiredStorage: document.getElementById('requiredStorage'),
                availableStorage: document.getElementById('availableStorage'),
                storageUtilization: document.getElementById('storageUtilization'),
                storageProgress: document.getElementById('storageProgress'),
                storageStatus: document.getElementById('storageStatus'),
                monthlyTraffic: document.getElementById('monthlyTraffic'),
                availableBandwidth: document.getElementById('availableBandwidth'),
                avgBandwidth: document.getElementById('avgBandwidth'),
                throttleThresholdDisplay: document.getElementById('throttleThresholdDisplay'),
                bandwidthStatus: document.getElementById('bandwidthStatus'),
                costPerGB: document.getElementById('costPerGB'),
                costPerTB: document.getElementById('costPerTB'),
                efficiencyScore: document.getElementById('efficiencyScore'),
                peakBandwidth: document.getElementById('peakBandwidth'),
                portUtilization: document.getElementById('portUtilization'),
                totalWatchTime: document.getElementById('totalWatchTime'),
                recommendations: document.getElementById('recommendations')
            }
        };
    }

    /**
     * Setup global error handler
     */
    setupErrorHandler() {
        window.addEventListener('error', (event) => {
            console.error('Application error:', event.error);
            this.showError('An unexpected error occurred. Please check your inputs and try again.');
        });

        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.showError('An unexpected error occurred. Please refresh the page.');
        });
    }

    /**
     * Setup export functionality
     */
    setupExportFunctionality() {
        // Create export button if it doesn't exist
        let exportBtn = document.getElementById('exportBtn');
        if (!exportBtn) {
            exportBtn = document.createElement('button');
            exportBtn.id = 'exportBtn';
            exportBtn.className = 'btn-primary';
            exportBtn.innerHTML = '<i class="fas fa-download mr-2"></i>Export Results';
            exportBtn.setAttribute('data-tooltip', 'Export results as JSON file');

            // Add to results section
            const resultsSection = document.querySelector('.bg-white.rounded-lg.shadow-lg.p-6');
            if (resultsSection) {
                const header = resultsSection.querySelector('h2');
                if (header) {
                    header.appendChild(exportBtn);
                }
            }
        }

        exportBtn.addEventListener('click', () => {
            if (this.uiManager) {
                this.exportResults();
            }
        });
    }

    /**
     * Setup reset functionality
     */
    setupResetFunctionality() {
        // Create reset button if it doesn't exist
        let resetBtn = document.getElementById('resetBtn');
        if (!resetBtn) {
            resetBtn = document.createElement('button');
            resetBtn.id = 'resetBtn';
            resetBtn.className = 'btn-secondary ml-2';
            resetBtn.innerHTML = '<i class="fas fa-undo mr-2"></i>Reset';
            resetBtn.setAttribute('data-tooltip', 'Reset all inputs to default values');

            // Add next to export button
            const exportBtn = document.getElementById('exportBtn');
            if (exportBtn) {
                exportBtn.parentNode.insertBefore(resetBtn, exportBtn.nextSibling);
            }
        }

        resetBtn.addEventListener('click', () => {
            if (this.uiManager && confirm('Are you sure you want to reset all inputs to default values?')) {
                this.uiManager.resetToDefaults();
            }
        });
    }

    /**
     * Export results as JSON file
     */
    exportResults() {
        try {
            if (!this.uiManager) {
                throw new Error('UI Manager not initialized');
            }

            const data = this.uiManager.exportResults();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `vps-calculator-results-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error('Export failed:', error);
            this.showError('Failed to export results. Please try again.');
        }
    }

    /**
     * Show error message to user
     * @param {string} message - Error message to display
     */
    showError(message) {
        // Create or update error message element
        let errorEl = document.getElementById('error-message');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.id = 'error-message';
            errorEl.className = 'fixed top-4 right-4 max-w-sm z-50 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded';
            document.body.appendChild(errorEl);
        }

        errorEl.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i>${message}`;

        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (errorEl) {
                errorEl.remove();
            }
        }, 5000);
    }

    /**
     * Get application status
     * @returns {Object} Application status information
     */
    getStatus() {
        return {
            isInitialized: this.isInitialized,
            version: '1.0.0',
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            }
        };
    }
}

// Initialize application when script loads
let app;
if (typeof window !== 'undefined') {
    app = new VPSCalculatorApp();

    // Auto-initialize if DOM is ready
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        app.init();
    } else {
        document.addEventListener('DOMContentLoaded', () => app.init());
    }

    // Make app globally available for debugging
    window.VPSCalculatorApp = app;
}

// Export for use in other modules
export default VPSCalculatorApp;

// Also export individual functions for flexibility
export { VPSCalculatorApp };