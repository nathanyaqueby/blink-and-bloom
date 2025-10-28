/**
 * RotationDetector - Detects circular eye movements using MediaPipe blend shapes
 * Used for bug capture mechanics in Blink & Bloom
 */

class RotationDetector {
    constructor() {
        this.isDetecting = false;
        this.rotationHistory = [];
        this.maxHistoryLength = 30; // About 1 second at 30fps
        this.currentRotationState = 'none'; // 'none', 'clockwise', 'counterclockwise'
        
        // Rotation detection parameters
        this.rotationThreshold = 0.15; // Minimum eye look intensity to register movement
        this.minRotationPoints = 8; // Minimum points needed to detect a complete rotation
        this.rotationTimeout = 2000; // Reset rotation after 2 seconds of no movement
        
        // Eye look directions mapping
        this.eyeDirections = {
            up: { left: 'eyeLookUpLeft', right: 'eyeLookUpRight' },
            down: { left: 'eyeLookDownLeft', right: 'eyeLookDownRight' },
            left: { left: 'eyeLookOutLeft', right: 'eyeLookInRight' }, 
            right: { left: 'eyeLookInLeft', right: 'eyeLookOutRight' }
        };
        
        // Rotation sequence tracking (clockwise: up -> right -> down -> left -> up)
        this.rotationSequence = [];
        this.expectedSequence = ['up', 'right', 'down', 'left'];
        this.lastMovementTime = 0;
        this.rotationInProgress = false;
        this.completedRotations = 0;
        
        // Callbacks
        this.onRotationStarted = null;
        this.onRotationProgress = null;
        this.onRotationCompleted = null;
        
        // Debug
        this.debugMode = true;
        this.lastLoggedDirection = 'center';
    }
    
    /**
     * Process MediaPipe blend shapes to detect eye rotation
     * @param {Array} blendShapes - Array of blend shape categories from MediaPipe
     */
    processBlendShapes(blendShapes) {
        if (!blendShapes || !this.isDetecting) return;
        
        const currentTime = Date.now();
        
        // Extract eye look values
        const eyeLooks = {};
        for (const [direction, eyes] of Object.entries(this.eyeDirections)) {
            const leftValue = this.getBlendShapeValue(blendShapes, eyes.left);
            const rightValue = this.getBlendShapeValue(blendShapes, eyes.right);
            // Use average of both eyes
            eyeLooks[direction] = (leftValue + rightValue) / 2;
        }
        
        // Determine current eye direction
        const currentDirection = this.getCurrentDirection(eyeLooks);
        
        // Update rotation tracking
        this.updateRotationSequence(currentDirection, currentTime);
        
        // Store in history for analysis
        this.rotationHistory.push({
            timestamp: currentTime,
            direction: currentDirection,
            values: { ...eyeLooks }
        });
        
        // Trim history
        if (this.rotationHistory.length > this.maxHistoryLength) {
            this.rotationHistory.shift();
        }
        
        // Debug output
        if (this.debugMode && Math.random() < 0.05) { // 5% of frames, less spam
            this.logDebugInfo(currentDirection, eyeLooks);
        }
        
        // Also log when direction changes
        if (currentDirection !== 'center' && currentDirection !== this.lastLoggedDirection) {
            console.log(`👁️ Eye direction changed to: ${currentDirection}`);
            this.lastLoggedDirection = currentDirection;
        }
    }
    
    /**
     * Get blend shape value by name
     * @param {Array} blendShapes - MediaPipe blend shapes
     * @param {string} name - Blend shape name
     * @returns {number} Value between 0 and 1
     */
    getBlendShapeValue(blendShapes, name) {
        const shape = blendShapes.find(s => s.categoryName === name);
        return shape ? shape.score : 0;
    }
    
    /**
     * Determine current eye look direction based on blend shape values
     * @param {Object} eyeLooks - Eye look values for all directions
     * @returns {string} Current direction ('up', 'down', 'left', 'right', 'center')
     */
    getCurrentDirection(eyeLooks) {
        // Find the direction with highest value above threshold
        let maxValue = this.rotationThreshold;
        let currentDirection = 'center';
        
        for (const [direction, value] of Object.entries(eyeLooks)) {
            if (value > maxValue) {
                maxValue = value;
                currentDirection = direction;
            }
        }
        
        return currentDirection;
    }
    
    /**
     * Update rotation sequence tracking
     * @param {string} direction - Current eye direction
     * @param {number} timestamp - Current timestamp
     */
    updateRotationSequence(direction, timestamp) {
        // Reset if too much time has passed
        if (timestamp - this.lastMovementTime > this.rotationTimeout) {
            this.resetRotationTracking();
        }
        
        // Skip center direction and repeated directions
        if (direction === 'center') return;
        
        const lastDirection = this.rotationSequence[this.rotationSequence.length - 1];
        if (direction === lastDirection?.direction) return;
        
        // Add to sequence
        this.rotationSequence.push({
            direction: direction,
            timestamp: timestamp
        });
        
        this.lastMovementTime = timestamp;
        
        // Start rotation tracking if not already started
        if (!this.rotationInProgress && this.rotationSequence.length === 1) {
            this.rotationInProgress = true;
            if (this.onRotationStarted) {
                this.onRotationStarted();
            }
        }
        
        // Check for completed rotation
        this.checkForCompletedRotation();
        
        // Trim sequence to prevent it from getting too long
        if (this.rotationSequence.length > 8) {
            this.rotationSequence = this.rotationSequence.slice(-6);
        }
        
        // Update progress callback
        if (this.onRotationProgress) {
            const progress = this.calculateRotationProgress();
            this.onRotationProgress(progress, this.rotationSequence.length);
        }
    }
    
    /**
     * Check if a complete rotation has been performed
     */
    checkForCompletedRotation() {
        if (this.rotationSequence.length < 4) return;
        
        // Look for complete rotation pattern in the last few movements
        const recentMoves = this.rotationSequence.slice(-6).map(s => s.direction);
        
        // Check for clockwise rotation: up -> right -> down -> left (or starting from any point)
        const clockwisePatterns = [
            ['up', 'right', 'down', 'left'],
            ['right', 'down', 'left', 'up'],
            ['down', 'left', 'up', 'right'],
            ['left', 'up', 'right', 'down']
        ];
        
        // Check for counterclockwise rotation: up -> left -> down -> right
        const counterclockwisePatterns = [
            ['up', 'left', 'down', 'right'],
            ['left', 'down', 'right', 'up'],
            ['down', 'right', 'up', 'left'],
            ['right', 'up', 'left', 'down']
        ];
        
        // Check if recent moves contain any complete rotation pattern
        for (let pattern of [...clockwisePatterns, ...counterclockwisePatterns]) {
            if (this.containsSequence(recentMoves, pattern)) {
                this.completeRotation(clockwisePatterns.includes(pattern) ? 'clockwise' : 'counterclockwise');
                return;
            }
        }
    }
    
    /**
     * Check if array contains a subsequence
     * @param {Array} array - Array to search in
     * @param {Array} sequence - Sequence to find
     * @returns {boolean}
     */
    containsSequence(array, sequence) {
        for (let i = 0; i <= array.length - sequence.length; i++) {
            let found = true;
            for (let j = 0; j < sequence.length; j++) {
                if (array[i + j] !== sequence[j]) {
                    found = false;
                    break;
                }
            }
            if (found) return true;
        }
        return false;
    }
    
    /**
     * Complete a rotation
     * @param {string} direction - 'clockwise' or 'counterclockwise'
     */
    completeRotation(direction) {
        this.completedRotations++;
        console.log(`🔄 Rotation completed! Direction: ${direction}, Total: ${this.completedRotations}`);
        
        if (this.onRotationCompleted) {
            this.onRotationCompleted(direction, this.completedRotations);
        }
        
        // Reset tracking for next rotation
        this.resetRotationTracking();
    }
    
    /**
     * Calculate rotation progress (0 to 1)
     * @returns {number} Progress value
     */
    calculateRotationProgress() {
        if (this.rotationSequence.length === 0) return 0;
        
        // Simple progress based on number of different directions hit
        const uniqueDirections = new Set(this.rotationSequence.map(s => s.direction));
        const maxDirections = 4; // up, right, down, left
        return Math.min(uniqueDirections.size / maxDirections, 1);
    }
    
    /**
     * Reset rotation tracking
     */
    resetRotationTracking() {
        this.rotationSequence = [];
        this.rotationInProgress = false;
        this.currentRotationState = 'none';
    }
    
    /**
     * Start rotation detection
     */
    startDetection() {
        this.isDetecting = true;
        this.resetRotationTracking();
        console.log('🎯 Rotation detection started');
    }
    
    /**
     * Stop rotation detection
     */
    stopDetection() {
        this.isDetecting = false;
        this.resetRotationTracking();
        console.log('⏹️ Rotation detection stopped');
    }
    
    /**
     * Get current rotation stats
     */
    getStats() {
        return {
            isDetecting: this.isDetecting,
            rotationInProgress: this.rotationInProgress,
            completedRotations: this.completedRotations,
            sequenceLength: this.rotationSequence.length,
            progress: this.calculateRotationProgress(),
            currentDirection: this.rotationSequence.length > 0 ? 
                this.rotationSequence[this.rotationSequence.length - 1].direction : 'center'
        };
    }
    
    /**
     * Debug logging
     */
    logDebugInfo(currentDirection, eyeLooks) {
        console.log(`🔍 Rotation Debug - Direction: ${currentDirection}, Sequence: [${this.rotationSequence.map(s => s.direction).join(' -> ')}], Progress: ${(this.calculateRotationProgress() * 100).toFixed(0)}%`);
        
        // Log eye look values
        const eyeValues = Object.entries(eyeLooks)
            .map(([dir, val]) => `${dir}: ${(val * 100).toFixed(0)}%`)
            .join(', ');
        console.log(`👁️ Eye Values - ${eyeValues}`);
    }
    
    /**
     * Set callbacks
     */
    setCallbacks(callbacks) {
        this.onRotationStarted = callbacks.onRotationStarted || null;
        this.onRotationProgress = callbacks.onRotationProgress || null;
        this.onRotationCompleted = callbacks.onRotationCompleted || null;
    }
}

// Export for use in other modules
window.RotationDetector = RotationDetector;