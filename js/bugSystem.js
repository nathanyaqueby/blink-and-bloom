/**
 * Bug - Represents bugs (snails) that can be captured with eye rotation + blink
 * Part of the Blink & Bloom therapeutic gameplay
 */

class Bug {
    constructor(x, y, gardenElement) {
        this.id = Date.now() + Math.random(); // Unique ID
        this.x = x; // Starting X position (pixels)
        this.y = y; // Starting Y position (pixels)
        this.gardenElement = gardenElement;
        
        // Bug properties
        this.type = 'snail';
        this.size = 96; // 96x96 pixel sprite (3x larger)
        this.health = 100;
        this.isAlive = true;
        this.isCapturable = false; // Becomes true when rotation is detected
        this.captureWindow = 0; // Time window for capture after rotation
        this.captureWindowDuration = 2000; // 2 seconds to blink after rotation
        
        // Animation properties
        this.currentFrame = 0;
        this.animationFrames = ['snail_001.png', 'snail_002.png', 'snail_003.png', 'snail_002.png']; // Pattern: 1,2,3,2,1,2,3,2,1...
        this.animationSpeed = 400; // ms between frame changes (slower for more visible changes)
        this.lastAnimationTime = Date.now();
        
        // Movement properties
        this.speed = 3.0; // pixels per frame (even faster for more visible movement)
        this.direction = { x: Math.random() < 0.5 ? -1 : 1, y: Math.random() < 0.5 ? -1 : 1 }; // Random initial direction
        this.targetPlant = null;
        this.movementPattern = 'wander'; // 'wander', 'seek_plant', 'flee'
        
        // Damage properties
        this.damagePerTick = 2; // Damage dealt to plants per second
        this.lastDamageTime = Date.now();
        
        // Visual element
        this.element = null;
        this.createVisualElement();
        
        // Behavior timers
        this.behaviorChangeTimer = 0;
        this.behaviorChangeDuration = 3000; // Change behavior every 3 seconds
        

        
        console.log(`🐌 New bug created at (${x}, ${y})`);
    }
    
    /**
     * Create the visual DOM element for the bug
     */
    createVisualElement() {
        this.element = document.createElement('div');
        this.element.className = 'bug snail';
        this.element.style.cssText = `
            position: absolute;
            width: ${this.size}px;
            height: ${this.size}px;
            left: ${this.x}px;
            top: ${this.y}px;
            background-image: url('assets/bugs/snail_001.png');
            background-size: contain;
            background-repeat: no-repeat;
            background-position: center;
            image-rendering: pixelated;
            image-rendering: -moz-crisp-edges;
            image-rendering: crisp-edges;
            z-index: 10;
            pointer-events: none;
            transition: transform 0.1s ease-out;
        `;
        
        // Add capture state visual feedback
        this.element.addEventListener('animationend', () => {
            this.element.classList.remove('capturable-pulse');
        });
        
        this.gardenElement.appendChild(this.element);
    }
    

    
    /**
     * Update the sprite frame based on animation pattern
     */
    updateSpriteFrame() {
        if (!this.element) return;
        
        const currentTime = Date.now();
        if (currentTime - this.lastAnimationTime >= this.animationSpeed) {
            // Move to next frame in pattern: 1,2,3,2,1,2,3,2,1...
            this.currentFrame = (this.currentFrame + 1) % this.animationFrames.length;
            this.lastAnimationTime = currentTime;
            
            // Update background image to current frame
            const frameFile = this.animationFrames[this.currentFrame];
            this.element.style.backgroundImage = `url('assets/bugs/${frameFile}')`;
        }
    }
    
    /**
     * Update bug behavior, movement, and animation
     */
    update() {
        if (!this.isAlive) return;
        
        const currentTime = Date.now();
        
        // Update animation
        this.updateSpriteFrame();
        
        // Update movement
        this.updateMovement();
        
        // Update capture window
        this.updateCaptureWindow(currentTime);
        
        // Deal damage to nearby plants
        this.dealDamageToPlants(currentTime);
        
        // Update behavior periodically
        this.updateBehavior(currentTime);
        
        // Update visual position
        this.updateVisualPosition();
        
        // Debug output (remove after testing)
        if (Math.random() < 0.01) { // 1% chance to log position
            console.log(`🐌 Bug at (${Math.round(this.x)}, ${Math.round(this.y)}) moving (${this.direction.x.toFixed(2)}, ${this.direction.y.toFixed(2)})`);
        }
    }
    
    /**
     * Update bug movement based on current behavior
     */
    updateMovement() {
        const gardenRect = this.gardenElement.getBoundingClientRect();
        const maxX = gardenRect.width - this.size;
        const maxY = gardenRect.height - this.size;
        
        switch (this.movementPattern) {
            case 'wander':
                this.wanderMovement();
                break;
            case 'seek_plant':
                this.seekPlantMovement();
                break;
            case 'flee':
                this.fleeMovement();
                break;
        }
        
        // Apply movement
        this.x += this.direction.x * this.speed;
        this.y += this.direction.y * this.speed;
        
        // Bounce off boundaries
        if (this.x <= 0 || this.x >= maxX) {
            this.direction.x *= -1;
            this.x = Math.max(0, Math.min(maxX, this.x));
        }
        if (this.y <= 0 || this.y >= maxY) {
            this.direction.y *= -1;
            this.y = Math.max(0, Math.min(maxY, this.y));
        }
    }
    
    /**
     * Random wandering movement
     */
    wanderMovement() {
        // Occasionally change direction (more frequent for visible movement)
        if (Math.random() < 0.01) { // 1% chance per frame
            const angle = Math.random() * Math.PI * 2;
            this.direction.x = Math.cos(angle);
            this.direction.y = Math.sin(angle);
            console.log(`🐌 Bug changing direction to (${this.direction.x.toFixed(2)}, ${this.direction.y.toFixed(2)})`);
        }
    }
    
    /**
     * Seek nearby plants
     */
    seekPlantMovement() {
        if (!this.targetPlant) {
            this.findNearestPlant();
        }
        
        if (this.targetPlant) {
            const plantElement = this.targetPlant.element;
            if (plantElement) {
                const plantRect = plantElement.getBoundingClientRect();
                const gardenRect = this.gardenElement.getBoundingClientRect();
                
                const plantX = plantRect.left - gardenRect.left + plantRect.width / 2;
                const plantY = plantRect.top - gardenRect.top + plantRect.height / 2;
                
                const dx = plantX - (this.x + this.size / 2);
                const dy = plantY - (this.y + this.size / 2);
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 5) {
                    this.direction.x = dx / distance;
                    this.direction.y = dy / distance;
                } else {
                    // Reached plant, switch to wander
                    this.movementPattern = 'wander';
                    this.targetPlant = null;
                }
            }
        }
    }
    
    /**
     * Flee from player interaction
     */
    fleeMovement() {
        // Move away from center of garden (simulating fleeing from player)
        const gardenRect = this.gardenElement.getBoundingClientRect();
        const centerX = gardenRect.width / 2;
        const centerY = gardenRect.height / 2;
        
        const dx = this.x - centerX;
        const dy = this.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            this.direction.x = dx / distance;
            this.direction.y = dy / distance;
        }
        
        // Return to wander after fleeing
        if (distance > Math.min(gardenRect.width, gardenRect.height) / 3) {
            this.movementPattern = 'wander';
        }
    }
    
    /**
     * Find nearest plant to target
     */
    findNearestPlant() {
        // Try to find plants via the global garden object
        if (window.game && window.game.garden && window.game.garden.plants) {
            const plants = window.game.garden.plants;
            let nearestPlant = null;
            let nearestDistance = Infinity;
            
            for (const plant of plants) {
                if (plant.element && plant.isAlive) {
                    const plantRect = plant.element.getBoundingClientRect();
                    const gardenRect = this.gardenElement.getBoundingClientRect();
                    
                    const plantX = plantRect.left - gardenRect.left + plantRect.width / 2;
                    const plantY = plantRect.top - gardenRect.top + plantRect.height / 2;
                    
                    const dx = plantX - (this.x + this.size / 2);
                    const dy = plantY - (this.y + this.size / 2);
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < nearestDistance) {
                        nearestDistance = distance;
                        nearestPlant = plant;
                    }
                }
            }
            
            this.targetPlant = nearestPlant;
            if (!nearestPlant) {
                this.movementPattern = 'wander';
            }
        } else {
            // Fallback to wander if no garden found
            this.movementPattern = 'wander';
        }
    }
    
    /**
     * Update capture window timing
     */
    updateCaptureWindow(currentTime) {
        if (this.captureWindow > 0) {
            this.captureWindow -= 16; // Assume ~60fps (16ms per frame)
            if (this.captureWindow <= 0) {
                this.isCapturable = false;
                this.element.classList.remove('capturable', 'capturable-pulse');
            }
        }
    }
    
    /**
     * Deal damage to nearby plants
     */
    dealDamageToPlants(currentTime) {
        if (currentTime - this.lastDamageTime < 1000) return; // Once per second
        
        // This will be implemented when integrating with garden
        this.lastDamageTime = currentTime;
    }
    
    /**
     * Update behavior patterns
     */
    updateBehavior(currentTime) {
        this.behaviorChangeTimer += 16; // Assume ~60fps
        
        if (this.behaviorChangeTimer >= this.behaviorChangeDuration) {
            // Favor seeking plants (70% of the time)
            const seekPlant = Math.random() < 0.7;
            const newBehavior = seekPlant ? 'seek_plant' : 'wander';
            
            if (newBehavior !== this.movementPattern) {
                this.movementPattern = newBehavior;
                console.log(`🐌 Bug ${this.id} changed behavior to: ${newBehavior}`);
            }
            
            this.behaviorChangeTimer = 0;
        }
    }
    
    /**
     * Update visual position of the element
     */
    updateVisualPosition() {
        if (this.element) {
            this.element.style.left = `${this.x}px`;
            this.element.style.top = `${this.y}px`;
            
            // Flip sprite based on movement direction
            if (this.direction.x < -0.1) {
                // Moving left, flip sprite
                this.element.style.transform = 'scaleX(-1)';
            } else if (this.direction.x > 0.1) {
                // Moving right, normal sprite
                this.element.style.transform = 'scaleX(1)';
            }
            // Don't flip for small movements to avoid jittering
        }
    }
    
    /**
     * Make the bug capturable (called when rotation is detected)
     */
    makecapturable() {
        this.isCapturable = true;
        this.captureWindow = this.captureWindowDuration;
        
        // Visual feedback
        this.element.classList.add('capturable', 'capturable-pulse');
        
        console.log(`🎯 Bug ${this.id} is now capturable for ${this.captureWindowDuration/1000} seconds!`);
    }
    
    /**
     * Attempt to capture the bug (called when blink is detected)
     * @returns {boolean} True if capture was successful
     */
    attemptCapture() {
        if (!this.isCapturable || !this.isAlive) {
            console.log(`❌ Bug ${this.id} capture failed - not capturable or dead`);
            return false;
        }
        
        console.log(`✅ Bug ${this.id} captured successfully!`);
        this.capture();
        return true;
    }
    
    /**
     * Capture the bug (remove it with animation)
     */
    capture() {
        this.isAlive = false;
        this.isCapturable = false;
        
        // Play capture sound effect
        if (window.audioManager) {
            window.audioManager.playBugCaptureSound();
        }
        
        // Enhanced capture animation with sparkles
        if (this.element) {
            // Add capture effect class
            this.element.classList.add('bug-captured');
            
            // Create sparkle effect
            this.createSparkleEffect();
            
            // Capture animation
            this.element.style.transform = 'scale(2) rotate(720deg)';
            this.element.style.opacity = '0';
            this.element.style.filter = 'brightness(2) drop-shadow(0 0 20px #FFD700)';
            
            // Remove element after animation
            setTimeout(() => {
                if (this.element && this.element.parentNode) {
                    this.element.parentNode.removeChild(this.element);
                }
            }, 800);
        }
        
        console.log(`🏆 Bug ${this.id} captured and removed!`);
    }
    
    /**
     * Create sparkle effect when bug is captured
     */
    createSparkleEffect() {
        const sparkleContainer = document.createElement('div');
        sparkleContainer.className = 'bug-capture-sparkles';
        sparkleContainer.style.cssText = `
            position: absolute;
            left: ${this.x + this.size/2}px;
            top: ${this.y + this.size/2}px;
            width: 0;
            height: 0;
            pointer-events: none;
            z-index: 15;
        `;
        
        // Create multiple sparkle particles
        for (let i = 0; i < 8; i++) {
            const sparkle = document.createElement('div');
            sparkle.textContent = '✨';
            sparkle.style.cssText = `
                position: absolute;
                font-size: 16px;
                color: #FFD700;
                animation: bug-sparkle-${i} 0.8s ease-out forwards;
                pointer-events: none;
            `;
            sparkleContainer.appendChild(sparkle);
        }
        
        this.gardenElement.appendChild(sparkleContainer);
        
        // Remove sparkles after animation
        setTimeout(() => {
            if (sparkleContainer.parentNode) {
                sparkleContainer.parentNode.removeChild(sparkleContainer);
            }
        }, 800);
        
        // Add dynamic sparkle animations
        this.addSparkleAnimations();
    }
    
    /**
     * Add dynamic CSS animations for sparkles
     */
    addSparkleAnimations() {
        if (document.querySelector('#bug-sparkle-animations')) return;
        
        const style = document.createElement('style');
        style.id = 'bug-sparkle-animations';
        style.textContent = `
            @keyframes bug-sparkle-0 { 0% { transform: translate(0, 0) scale(0); } 100% { transform: translate(-30px, -30px) scale(1); opacity: 0; } }
            @keyframes bug-sparkle-1 { 0% { transform: translate(0, 0) scale(0); } 100% { transform: translate(30px, -30px) scale(1); opacity: 0; } }
            @keyframes bug-sparkle-2 { 0% { transform: translate(0, 0) scale(0); } 100% { transform: translate(30px, 30px) scale(1); opacity: 0; } }
            @keyframes bug-sparkle-3 { 0% { transform: translate(0, 0) scale(0); } 100% { transform: translate(-30px, 30px) scale(1); opacity: 0; } }
            @keyframes bug-sparkle-4 { 0% { transform: translate(0, 0) scale(0); } 100% { transform: translate(-40px, 0) scale(1); opacity: 0; } }
            @keyframes bug-sparkle-5 { 0% { transform: translate(0, 0) scale(0); } 100% { transform: translate(40px, 0) scale(1); opacity: 0; } }
            @keyframes bug-sparkle-6 { 0% { transform: translate(0, 0) scale(0); } 100% { transform: translate(0, -40px) scale(1); opacity: 0; } }
            @keyframes bug-sparkle-7 { 0% { transform: translate(0, 0) scale(0); } 100% { transform: translate(0, 40px) scale(1); opacity: 0; } }
        `;
        document.head.appendChild(style);
    }
    
    /**
     * Make the bug flee (called when player interaction is detected)
     */
    flee() {
        this.movementPattern = 'flee';
        this.speed = Math.min(this.speed * 1.5, 2.0); // Increase speed but cap it
        
        // Visual feedback
        this.element.classList.add('fleeing');
        
        console.log(`🏃 Bug ${this.id} is fleeing!`);
    }
    
    /**
     * Get distance to a point
     */
    getDistanceTo(x, y) {
        const dx = this.x + this.size/2 - x;
        const dy = this.y + this.size/2 - y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    /**
     * Check if bug is within capture range of a point
     */
    isInCaptureRange(x, y, range = 50) {
        return this.getDistanceTo(x, y) <= range;
    }
    
    /**
     * Clean up the bug (remove from DOM)
     */
    destroy() {
        if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        this.isAlive = false;
        console.log(`💀 Bug ${this.id} destroyed`);
    }
    
    /**
     * Get bug stats for debugging
     */
    getStats() {
        return {
            id: this.id,
            type: this.type,
            position: { x: this.x, y: this.y },
            isAlive: this.isAlive,
            isCapturable: this.isCapturable,
            captureWindow: this.captureWindow,
            movementPattern: this.movementPattern,
            health: this.health
        };
    }
}

/**
 * BugManager - Manages multiple bugs in the garden
 */
class BugManager {
    constructor(gardenElement) {
        this.gardenElement = gardenElement;
        this.bugs = [];
        this.maxBugs = 3; // Maximum number of bugs at once
        this.spawnInterval = 30000; // Spawn every 30 seconds (30000ms)
        this.lastSpawnTime = Date.now(); // Initialize to current time
        this.forceSpawn = true; // Force first spawn quickly
        
        // Stats
        this.bugsSpawned = 0;
        this.bugsCaptured = 0;
        
        // Callback for first bug spawn
        this.onFirstBugSpawn = null;
        
        console.log('🐛 BugManager initialized');
    }
    
    /**
     * Update all bugs and handle spawning
     */
    update() {
        const currentTime = Date.now();
        
        // Update existing bugs
        for (let i = this.bugs.length - 1; i >= 0; i--) {
            const bug = this.bugs[i];
            
            if (bug.isAlive) {
                bug.update();
            } else {
                // Remove dead bugs
                this.bugs.splice(i, 1);
            }
        }
        
        // Spawn new bugs
        this.updateSpawning(currentTime);
    }
    
    /**
     * Handle bug spawning logic
     */
    updateSpawning(currentTime) {
        if (this.bugs.length >= this.maxBugs) return;
        
        // Force spawn first bug quickly (after 5 seconds)
        if (this.forceSpawn && currentTime - this.lastSpawnTime >= 5000) {
            console.log('🐌 Forcing first bug spawn after 5 seconds');
            this.spawnBug();
            this.lastSpawnTime = currentTime;
            this.forceSpawn = false;
            return;
        }
        
        // Regular spawning every 30 seconds
        if (currentTime - this.lastSpawnTime >= this.spawnInterval) {
            console.log('🐌 Regular bug spawn after 30 seconds');
            this.spawnBug();
            this.lastSpawnTime = currentTime;
        }
    }
    
    /**
     * Get a random position on a grass tile (not earth/planting area)
     * Based on the garden layout: 12x8 grid, excluding dark earth planting area
     */
    getRandomGrassTilePosition() {
        // Garden is 12 columns x 8 rows (96 tiles total)
        const gridWidth = 12;
        const gridHeight = 8;
        
        // Earth tiles that we should NOT spawn on (convert CSS nth-child 1-based to 0-based)
        // CSS: nth-child(41-43, 53-55, 65-67) = JS array indices 40-42, 52-54, 64-66
        const earthTiles = new Set([
            40, 41, 42,  // CSS: nth-child(41-43)
            52, 53, 54,  // CSS: nth-child(53-55) 
            64, 65, 66   // CSS: nth-child(65-67)
        ]);
        
        // Border tiles that have special grass borders (convert CSS nth-child 1-based to 0-based)
        const borderTiles = new Set([
            27, 28, 29, 30, 31,  // CSS: nth-child(28-32) - top border
            39, 43, 51, 55, 63, 67,  // CSS: nth-child(40,44,52,56,64,68) - side borders  
            75, 76, 77, 78, 79   // CSS: nth-child(76-80) - bottom border
        ]);
        
        // Collect all valid grass tiles (exclude earth and border tiles)
        const grassTiles = [];
        for (let i = 0; i < gridWidth * gridHeight; i++) {
            if (!earthTiles.has(i) && !borderTiles.has(i)) {
                const row = Math.floor(i / gridWidth);
                const col = i % gridWidth;
                grassTiles.push({ row, col, index: i });
            }
        }
        
        console.log(`🔍 Available grass tiles: [${grassTiles.map(t => t.index).sort((a,b) => a-b).join(', ')}] (${grassTiles.length} total)`);
        console.log(`🚫 Excluded earth tiles: [${Array.from(earthTiles).sort((a,b) => a-b).join(', ')}]`);
        console.log(`🚫 Excluded border tiles: [${Array.from(borderTiles).sort((a,b) => a-b).join(', ')}]`);
        
        if (grassTiles.length === 0) {
            console.error('❌ No valid grass tiles found!');
            return null;
        }
        
        // Return a random grass tile position
        const randomIndex = Math.floor(Math.random() * grassTiles.length);
        const selectedTile = grassTiles[randomIndex];
        
        console.log(`🌱 Selected grass tile ${selectedTile.index} (CSS nth-child ${selectedTile.index + 1}) at (${selectedTile.row}, ${selectedTile.col}) from ${grassTiles.length} available`);
        return selectedTile;
    }

    /**
     * Spawn a new bug at a random location
     */
    spawnBug() {
        if (!this.gardenElement) return;
        
        // Get a random grass tile position for spawning
        const grassPosition = this.getRandomGrassTilePosition();
        if (!grassPosition) {
            console.warn('❌ No valid grass tiles found for bug spawning');
            return;
        }
        
        // Convert grid position to pixel coordinates
        const x = grassPosition.col * 96;
        const y = grassPosition.row * 96;
        
        console.log(`🐌 Spawning bug at grass tile (${grassPosition.row}, ${grassPosition.col}) -> pixels (${x}, ${y})`);
        
        const bug = new Bug(x, y, this.gardenElement);
        this.bugs.push(bug);
        this.bugsSpawned++;
        
        // Trigger first bug spawn tutorial
        if (this.bugsSpawned === 1 && this.onFirstBugSpawn) {
            console.log('🐌 First bug spawned! Triggering tutorial callback');
            this.onFirstBugSpawn();
        } else if (this.bugsSpawned === 1) {
            console.warn('🐌 First bug spawned but no tutorial callback set');
        }
        
        console.log(`🐌 Spawned bug #${this.bugsSpawned} at grass tile (${grassPosition.row}, ${grassPosition.col}) -> (${x}, ${y}). Current bugs: ${this.bugs.length}`);
    }
    
    /**
     * Make all bugs in range capturable when rotation is detected
     */
    onRotationDetected(centerX = null, centerY = null) {
        let madeCapturableCount = 0;
        
        for (const bug of this.bugs) {
            if (!bug.isAlive) continue;
            
            // If center point provided, only affect nearby bugs
            if (centerX !== null && centerY !== null) {
                if (bug.getDistanceTo(centerX, centerY) > 100) continue;
            }
            
            bug.makecapturable();
            madeCapturableCount++;
        }
        
        console.log(`🎯 Made ${madeCapturableCount} bugs capturable`);
        return madeCapturableCount;
    }
    
    /**
     * Attempt to capture bugs when blink is detected
     */
    onBlinkDetected(centerX = null, centerY = null) {
        let capturedCount = 0;
        
        for (let i = this.bugs.length - 1; i >= 0; i--) {
            const bug = this.bugs[i];
            
            if (!bug.isAlive || !bug.isCapturable) continue;
            
            // If center point provided, only capture nearby bugs
            if (centerX !== null && centerY !== null) {
                if (bug.getDistanceTo(centerX, centerY) > 50) continue;
            }
            
            if (bug.attemptCapture()) {
                capturedCount++;
                this.bugsCaptured++;
            }
        }
        
        console.log(`🏆 Captured ${capturedCount} bugs`);
        return capturedCount;
    }
    

    
    /**
     * Get all capturable bugs
     */
    getCapturableBugs() {
        return this.bugs.filter(bug => bug.isAlive && bug.isCapturable);
    }
    
    /**
     * Get manager stats
     */
    getStats() {
        return {
            activeBugs: this.bugs.length,
            maxBugs: this.maxBugs,
            bugsSpawned: this.bugsSpawned,
            bugsCaptured: this.bugsCaptured,
            captureRate: this.bugsSpawned > 0 ? (this.bugsCaptured / this.bugsSpawned * 100).toFixed(1) : 0
        };
    }
    
    /**
     * Clean up all bugs
     */
    destroy() {
        for (const bug of this.bugs) {
            bug.destroy();
        }
        this.bugs = [];
        console.log('🧹 BugManager cleaned up');
    }
}

// Export for use in other modules
window.Bug = Bug;
window.BugManager = BugManager;