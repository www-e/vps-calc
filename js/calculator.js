/**
 * VPS Calculator - Calculation Engine Module
 * Handles all mathematical calculations for storage, bandwidth, and cost analysis
 */

class VPSCalculator {
    constructor() {
        // Constants
        this.STORAGE_OVERHEAD_FACTOR = 1.3; // 30% additional for OS, Docker, DB, backups
        this.HOURS_PER_MONTH = 30 * 24; // Average hours in a month
        this.GB_TO_TB_FACTOR = 1024;
    }

    /**
     * Calculate storage requirements
     * @param {Object} inputs - Input parameters
     * @returns {Object} Storage analysis results
     */
    calculateStorage(inputs) {
        const courses = this.parseNumber(inputs.courses) || 0;
        const videosPerCourse = this.parseNumber(inputs.videosPerCourse) || 0;
        const avgDuration = this.parseNumber(inputs.avgDuration) || 0;
        const quality = this.parseNumber(inputs.videoQuality) || 5;
        const availableStorage = this.parseNumber(inputs.storage) || 0;

        // Total video storage (GB)
        const videoStorage = courses * videosPerCourse * avgDuration * quality;

        // Additional storage factor (30% for OS, Docker, DB, backups)
        const totalRequired = videoStorage * this.STORAGE_OVERHEAD_FACTOR;

        const utilization = availableStorage > 0 ? (totalRequired / availableStorage) * 100 : 0;

        return {
            required: totalRequired,
            available: availableStorage,
            utilization: utilization,
            videoStorage: videoStorage,
            breakdown: {
                courses,
                videosPerCourse,
                avgDuration,
                quality,
                videoStorage,
                overhead: totalRequired - videoStorage,
                utilization
            }
        };
    }

    /**
     * Calculate bandwidth requirements
     * @param {Object} inputs - Input parameters
     * @returns {Object} Bandwidth analysis results
     */
    calculateBandwidth(inputs) {
        const students = this.parseNumber(inputs.students) || 0;
        const coursesPerStudent = this.parseNumber(inputs.coursesPerStudent) || 0;
        const watchTimePerCourse = this.parseNumber(inputs.watchTimePerCourse) || 0;
        const quality = this.parseNumber(inputs.videoQuality) || 5;
        const availableBandwidth = this.parseNumber(inputs.bandwidth) || 0;
        const portSpeed = this.parseNumber(inputs.portSpeed) || 0;
        const throttleThreshold = this.parseNumber(inputs.throttleThreshold) || 0;
        const concurrentUsers = this.parseNumber(inputs.concurrentUsers) || 0;

        // Monthly watch time (hours)
        const totalWatchTime = students * coursesPerStudent * watchTimePerCourse;

        // Monthly traffic (TB)
        const monthlyTraffic = (totalWatchTime * quality) / this.GB_TO_TB_FACTOR;

        // Average bandwidth (Mbit/s)
        const avgBandwidth = (monthlyTraffic * this.GB_TO_TB_FACTOR * this.GB_TO_TB_FACTOR * 8) / this.HOURS_PER_MONTH;

        // Peak bandwidth (Mbit/s) - assuming 3.6x compression for video streaming
        const peakBandwidth = concurrentUsers * (quality * 8 / 3.6);

        // Port utilization
        const portUtilization = portSpeed > 0 ? (avgBandwidth / portSpeed) * 100 : 0;

        return {
            totalWatchTime: totalWatchTime,
            monthlyTraffic: monthlyTraffic,
            avgBandwidth: avgBandwidth,
            peakBandwidth: peakBandwidth,
            availableBandwidth: availableBandwidth,
            throttleThreshold: throttleThreshold,
            portUtilization: portUtilization,
            breakdown: {
                students,
                coursesPerStudent,
                watchTimePerCourse,
                quality,
                totalWatchTime,
                monthlyTraffic,
                avgBandwidth,
                peakBandwidth,
                portUtilization
            }
        };
    }

    /**
     * Calculate cost efficiency metrics
     * @param {Object} inputs - Input parameters
     * @returns {Object} Cost analysis results
     */
    calculateCosts(inputs) {
        const monthlyCost = this.parseNumber(inputs.monthlyCost) || 0;
        const storage = this.calculateStorage(inputs);
        const bandwidth = this.calculateBandwidth(inputs);

        const costPerGB = storage.available > 0 ? monthlyCost / storage.available : 0;
        const costPerTB = bandwidth.availableBandwidth > 0 ? monthlyCost / bandwidth.availableBandwidth : 0;
        const efficiencyScore = costPerGB + costPerTB;

        return {
            costPerGB: costPerGB,
            costPerTB: costPerTB,
            efficiencyScore: efficiencyScore,
            monthlyCost: monthlyCost,
            breakdown: {
                monthlyCost,
                costPerGB,
                costPerTB,
                efficiencyScore,
                storageCostRatio: storage.available > 0 ? costPerGB / (costPerGB + costPerTB) * 100 : 0,
                bandwidthCostRatio: bandwidth.availableBandwidth > 0 ? costPerTB / (costPerGB + costPerTB) * 100 : 0
            }
        };
    }

    /**
     * Get status for a given utilization percentage
     * @param {number} utilization - Utilization percentage
     * @param {Object} thresholds - Threshold configuration
     * @returns {string} Status: 'good', 'warning', or 'problem'
     */
    getStatus(utilization, thresholds = { good: 70, warning: 90 }) {
        if (utilization <= thresholds.good) return 'good';
        if (utilization <= thresholds.warning) return 'warning';
        return 'problem';
    }

    /**
     * Get bandwidth status based on throttling threshold
     * @param {number} avgBandwidth - Average bandwidth usage
     * @param {number} throttleThreshold - Throttling threshold
     * @returns {string} Status: 'good', 'warning', or 'problem'
     */
    getBandwidthStatus(avgBandwidth, throttleThreshold) {
        if (avgBandwidth <= throttleThreshold * 0.5) return 'good';
        if (avgBandwidth <= throttleThreshold * 0.8) return 'warning';
        return 'problem';
    }

    /**
     * Generate recommendations based on calculations
     * @param {Object} inputs - Input parameters
     * @returns {Array} Array of recommendation strings
     */
    generateRecommendations(inputs) {
        const storage = this.calculateStorage(inputs);
        const bandwidth = this.calculateBandwidth(inputs);
        const costs = this.calculateCosts(inputs);
        const recommendations = [];

        // Storage recommendations
        const storageStatus = this.getStatus(storage.utilization);
        if (storageStatus === 'problem') {
            recommendations.push('⚠️ Storage utilization is very high. Consider upgrading your storage capacity immediately.');
        } else if (storageStatus === 'warning') {
            recommendations.push('⚡ Storage utilization is above 70%. Monitor usage and plan for expansion.');
        }

        // Bandwidth recommendations
        const bandwidthStatus = this.getBandwidthStatus(bandwidth.avgBandwidth, bandwidth.throttleThreshold);
        if (bandwidthStatus === 'problem') {
            recommendations.push('🚨 Average bandwidth exceeds throttling threshold. Risk of speed reduction.');
        } else if (bandwidthStatus === 'warning') {
            recommendations.push('⚠️ Approaching bandwidth throttling threshold. Monitor usage closely.');
        }

        // Traffic recommendations
        const trafficUtilization = bandwidth.availableBandwidth > 0 ?
            (bandwidth.monthlyTraffic / bandwidth.availableBandwidth) * 100 : 0;
        if (trafficUtilization > 80) {
            recommendations.push('📊 Monthly traffic usage is high. Consider bandwidth upgrade or content optimization.');
        }

        // Cost recommendations
        if (costs.efficiencyScore > 1) {
            recommendations.push('💰 Cost efficiency could be improved. Consider more storage/bandwidth for better value.');
        }

        // Port speed recommendations
        if (bandwidth.portUtilization > 80) {
            recommendations.push('🔌 Port utilization is high. Consider upgrading port speed for better performance.');
        }

        if (recommendations.length === 0) {
            recommendations.push('✅ Your current setup looks good! All metrics are within acceptable ranges.');
        }

        return recommendations;
    }

    /**
     * Parse number safely
     * @param {any} value - Value to parse
     * @returns {number} Parsed number or 0 if invalid
     */
    parseNumber(value) {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? 0 : parsed;
    }

    /**
     * Format number with commas
     * @param {number} num - Number to format
     * @returns {string} Formatted number
     */
    formatNumber(num) {
        return num.toLocaleString();
    }

    /**
     * Validate all inputs
     * @param {Object} inputs - Input parameters
     * @returns {Object} Validation results
     */
    validateInputs(inputs) {
        const errors = [];
        const warnings = [];

        // Check for negative values
        Object.entries(inputs).forEach(([key, value]) => {
            const num = this.parseNumber(value);
            if (num < 0) {
                errors.push(`${key} cannot be negative`);
            }
        });

        // Check for unreasonably high values
        if (this.parseNumber(inputs.students) > 100000) {
            warnings.push('Very high student count - verify this number');
        }

        if (this.parseNumber(inputs.courses) > 1000) {
            warnings.push('Very high course count - verify this number');
        }

        return {
            isValid: errors.length === 0,
            errors,
            warnings
        };
    }
}

// Export for use in other modules
export default VPSCalculator;

// Also export individual functions for flexibility
export { VPSCalculator };