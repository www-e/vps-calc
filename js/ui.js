/**
 * VPS Calculator - UI Management Module
 * Handles all DOM updates, visual feedback, and user interface interactions
 */

class UIManager {
    constructor() {
        this.calculator = null;
        this.elements = {};
        this.statusConfig = {
            good: {
                icon: 'fa-check-circle',
                text: 'Good',
                color: 'text-green-600',
                bgColor: 'bg-status-good',
                progressColor: 'bg-green-500'
            },
            warning: {
                icon: 'fa-exclamation-triangle',
                text: 'Warning',
                color: 'text-yellow-600',
                bgColor: 'bg-status-warning',
                progressColor: 'bg-yellow-500'
            },
            problem: {
                icon: 'fa-times-circle',
                text: 'Issue',
                color: 'text-red-600',
                bgColor: 'bg-status-problem',
                progressColor: 'bg-red-500'
            }
        };
    }

    /**
     * Initialize the UI manager
     * @param {Object} elements - DOM elements object
     * @param {VPSCalculator} calculator - Calculator instance
     */
    init(elements, calculator) {
        this.elements = elements;
        this.calculator = calculator || new VPSCalculator();
        this.bindEvents();
        this.updateAllDisplays();
    }

    /**
     * Bind event listeners to inputs
     */
    bindEvents() {
        Object.values(this.elements.inputs).forEach(input => {
            input.addEventListener('input', () => this.updateAllDisplays());
            input.addEventListener('blur', () => this.validateInputs());
        });
    }

    /**
     * Update storage display section
     */
    updateStorageDisplay() {
        const storage = this.calculator.calculateStorage(this.getInputValues());
        const status = this.calculator.getStatus(storage.utilization);

        // Update values
        this.elements.outputs.requiredStorage.textContent = Math.round(storage.required) + ' GB';
        this.elements.outputs.availableStorage.textContent = Math.round(storage.available) + ' GB';
        this.elements.outputs.storageUtilization.textContent = Math.round(storage.utilization) + '%';

        // Update progress bar
        const progressPercent = Math.min(storage.utilization, 100);
        this.elements.outputs.storageProgress.className = `h-2 rounded-full transition-all duration-300 ${this.statusConfig[status].progressColor}`;
        this.elements.outputs.storageProgress.style.width = progressPercent + '%';

        // Update status
        this.elements.outputs.storageStatus.innerHTML =
            `<i class="fas ${this.statusConfig[status].icon} mr-1 text-sm"></i>
             <span class="text-sm font-medium">${this.statusConfig[status].text}</span>`;
        this.elements.outputs.storageStatus.className = `flex items-center mt-2 ${this.statusConfig[status].color}`;

        // Update card background
        const card = document.getElementById('storageCard');
        if (card) {
            card.className = `bg-gray-50 rounded-lg p-4 ${this.statusConfig[status].bgColor}`;
        }
    }

    /**
     * Update bandwidth display section
     */
    updateBandwidthDisplay() {
        const bandwidth = this.calculator.calculateBandwidth(this.getInputValues());
        const status = this.calculator.getBandwidthStatus(bandwidth.avgBandwidth, bandwidth.throttleThreshold);

        // Update values
        this.elements.outputs.monthlyTraffic.textContent = bandwidth.monthlyTraffic.toFixed(1) + ' TB';
        this.elements.outputs.availableBandwidth.textContent = bandwidth.availableBandwidth + ' TB';
        this.elements.outputs.avgBandwidth.textContent = bandwidth.avgBandwidth.toFixed(1) + ' Mbit/s';
        this.elements.outputs.throttleThresholdDisplay.textContent = bandwidth.throttleThreshold + ' Mbit/s';

        // Update status
        this.elements.outputs.bandwidthStatus.innerHTML =
            `<i class="fas ${this.statusConfig[status].icon} mr-1 text-sm"></i>
             <span class="text-sm font-medium">${this.statusConfig[status].text}</span>`;
        this.elements.outputs.bandwidthStatus.className = `flex items-center mt-2 ${this.statusConfig[status].color}`;

        // Update card background
        const card = document.getElementById('bandwidthCard');
        if (card) {
            card.className = `bg-gray-50 rounded-lg p-4 ${this.statusConfig[status].bgColor}`;
        }
    }

    /**
     * Update cost analysis display section
     */
    updateCostDisplay() {
        const costs = this.calculator.calculateCosts(this.getInputValues());

        this.elements.outputs.costPerGB.textContent = '$' + costs.costPerGB.toFixed(3);
        this.elements.outputs.costPerTB.textContent = '$' + costs.costPerTB.toFixed(2);
        this.elements.outputs.efficiencyScore.textContent = costs.efficiencyScore.toFixed(2);
    }

    /**
     * Update performance metrics display section
     */
    updatePerformanceDisplay() {
        const bandwidth = this.calculator.calculateBandwidth(this.getInputValues());

        this.elements.outputs.peakBandwidth.textContent = Math.round(bandwidth.peakBandwidth) + ' Mbit/s';
        this.elements.outputs.portUtilization.textContent = Math.round(bandwidth.portUtilization) + '%';
        this.elements.outputs.totalWatchTime.textContent = Math.round(bandwidth.totalWatchTime) + ' hours';
    }

    /**
     * Update recommendations section
     */
    updateRecommendations() {
        const recommendations = this.calculator.generateRecommendations(this.getInputValues());

        this.elements.outputs.recommendations.innerHTML = recommendations.join('<br>');
    }

    /**
     * Update all display sections
     */
    updateAllDisplays() {
        try {
            this.updateStorageDisplay();
            this.updateBandwidthDisplay();
            this.updateCostDisplay();
            this.updatePerformanceDisplay();
            this.updateRecommendations();
        } catch (error) {
            console.error('Error updating displays:', error);
        }
    }

    /**
     * Validate all inputs and show visual feedback
     * @returns {boolean} True if all inputs are valid
     */
    validateInputs() {
        const inputs = this.getInputValues();
        const validation = this.calculator.validateInputs(inputs);
        let isValid = true;

        // Reset all input styles
        Object.values(this.elements.inputs).forEach(input => {
            input.classList.remove('input-error', 'input-success');
        });

        // Apply validation styles
        Object.entries(this.elements.inputs).forEach(([key, input]) => {
            const value = this.calculator.parseNumber(inputs[key]);
            if (value < 0 || (key !== 'monthlyCost' && isNaN(value))) {
                input.classList.add('input-error');
                isValid = false;
            } else {
                input.classList.add('input-success');
            }
        });

        // Show validation messages if there are errors
        if (!validation.isValid) {
            this.showValidationMessage('error', validation.errors.join(', '));
        } else if (validation.warnings.length > 0) {
            this.showValidationMessage('warning', validation.warnings.join(', '));
        }

        return isValid;
    }

    /**
     * Show validation message to user
     * @param {string} type - 'error' or 'warning'
     * @param {string} message - Message to display
     */
    showValidationMessage(type, message) {
        // Create or update validation message element
        let messageEl = document.getElementById('validation-message');
        if (!messageEl) {
            messageEl = document.createElement('div');
            messageEl.id = 'validation-message';
            messageEl.className = 'fixed top-4 right-4 max-w-sm z-50';
            document.body.appendChild(messageEl);
        }

        const config = {
            error: {
                classes: 'bg-red-100 border-red-400 text-red-700',
                icon: 'fa-exclamation-circle'
            },
            warning: {
                classes: 'bg-yellow-100 border-yellow-400 text-yellow-700',
                icon: 'fa-exclamation-triangle'
            }
        };

        messageEl.className = `border px-4 py-3 rounded ${config[type].classes}`;
        messageEl.innerHTML = `<i class="fas ${config[type].icon} mr-2"></i>${message}`;

        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (messageEl) {
                messageEl.remove();
            }
        }, 5000);
    }

    /**
     * Get all input values as an object
     * @returns {Object} Input values
     */
    getInputValues() {
        return {
            storage: this.elements.inputs.storage.value,
            bandwidth: this.elements.inputs.bandwidth.value,
            portSpeed: this.elements.inputs.portSpeed.value,
            throttleThreshold: this.elements.inputs.throttleThreshold.value,
            monthlyCost: this.elements.inputs.monthlyCost.value,
            courses: this.elements.inputs.courses.value,
            videosPerCourse: this.elements.inputs.videosPerCourse.value,
            avgDuration: this.elements.inputs.avgDuration.value,
            videoQuality: this.elements.inputs.videoQuality.value,
            students: this.elements.inputs.students.value,
            coursesPerStudent: this.elements.inputs.coursesPerStudent.value,
            watchTimePerCourse: this.elements.inputs.watchTimePerCourse.value,
            concurrentUsers: this.elements.inputs.concurrentUsers.value
        };
    }

    /**
     * Export current results as JSON
     * @returns {Object} Export data
     */
    exportResults() {
        const inputs = this.getInputValues();
        const storage = this.calculator.calculateStorage(inputs);
        const bandwidth = this.calculator.calculateBandwidth(inputs);
        const costs = this.calculator.calculateCosts(inputs);
        const recommendations = this.calculator.generateRecommendations(inputs);

        return {
            timestamp: new Date().toISOString(),
            inputs,
            results: {
                storage,
                bandwidth,
                costs
            },
            recommendations,
            summary: {
                storageStatus: this.calculator.getStatus(storage.utilization),
                bandwidthStatus: this.calculator.getBandwidthStatus(bandwidth.avgBandwidth, bandwidth.throttleThreshold),
                overallScore: this.calculateOverallScore(storage, bandwidth, costs)
            }
        };
    }

    /**
     * Calculate overall performance score
     * @param {Object} storage - Storage results
     * @param {Object} bandwidth - Bandwidth results
     * @param {Object} costs - Cost results
     * @returns {number} Overall score (0-100)
     */
    calculateOverallScore(storage, bandwidth, costs) {
        const storageScore = Math.max(0, 100 - storage.utilization);
        const bandwidthScore = Math.max(0, 100 - (bandwidth.avgBandwidth / bandwidth.throttleThreshold * 100));
        const costScore = Math.max(0, 100 - (costs.efficiencyScore * 20));

        return Math.round((storageScore + bandwidthScore + costScore) / 3);
    }

    /**
     * Reset all inputs to default values
     */
    resetToDefaults() {
        const defaults = {
            storage: '300',
            bandwidth: '32',
            portSpeed: '1000',
            throttleThreshold: '100',
            monthlyCost: '50',
            courses: '20',
            videosPerCourse: '50',
            avgDuration: '1',
            videoQuality: '5',
            students: '100',
            coursesPerStudent: '20',
            watchTimePerCourse: '0.5',
            concurrentUsers: '10'
        };

        Object.entries(defaults).forEach(([key, value]) => {
            if (this.elements.inputs[key]) {
                this.elements.inputs[key].value = value;
            }
        });

        this.updateAllDisplays();
    }
}

// Export for use in other modules
export default UIManager;

// Also export individual functions for flexibility
export { UIManager };