/**
 * TutorialManager - Handles first-time user tutorials and hints
 * Shows interactive tutorials for bug capture and other game mechanics
 */

class TutorialManager {
    constructor(game) {
        this.game = game;
        this.tutorialsShown = this.loadTutorialProgress();
        this.currentTutorial = null;
        this.tutorialStep = 0;
        
        // Tutorial definitions
        this.tutorials = {
            bug_capture: {
                id: 'bug_capture',
                title: '🐌 Bug Capture Tutorial',
                steps: [
                    {
                        title: 'Welcome to Bug Capture!',
                        text: 'Snails like this one will appear around your garden every 30 seconds. Let\'s learn how to capture them!<br><br><img src="assets/bugs/snail_001.png" style="width: 64px; height: 64px; image-rendering: pixelated; display: block; margin: 10px auto;">',
                        highlight: null,
                        action: null
                    },
                    {
                        title: 'Step 1: Eye Rotation',
                        text: 'When a snail appears, look at it and perform a <strong>circular eye movement</strong>. Move your eyes in a circle - up, right, down, left, then back to up.<br><br>💡 <em>Watch for the progress bar next to the snail!</em>',
                        highlight: '#garden-grid',
                        action: 'rotation'
                    },
                    {
                        title: 'Step 2: Blink to Capture',
                        text: 'After completing the eye rotation, the snail will <strong>glow golden</strong>. You have 3 seconds to <strong>blink</strong> and capture it!<br><br>✨ <em>You\'ll see sparkle effects when successful!</em>',
                        highlight: '#garden-grid',
                        action: 'blink'
                    },
                    {
                        title: 'Complete!',
                        text: 'Great! Capturing bugs helps protect your plants and completes daily quests. The snails will seek out your plants, so act quickly!',
                        highlight: null,
                        action: null
                    }
                ]
            },
            
            game_basics: {
                id: 'game_basics',
                title: '🌱 Garden Basics',
                steps: [
                    {
                        title: 'Welcome to Blink & Bloom!',
                        text: 'This game helps exercise your eyes while you tend a magical garden. Let\'s learn the basics!<br><br><div style="display: flex; gap: 10px; justify-content: center; margin: 10px 0;"><img src="assets/environment/plants/sprout.png" style="width: 32px; height: 32px; image-rendering: pixelated;"><img src="assets/environment/plants/young.png" style="width: 32px; height: 32px; image-rendering: pixelated;"><img src="assets/environment/plants/bloom.png" style="width: 32px; height: 32px; image-rendering: pixelated;"></div>',
                        highlight: null,
                        action: null
                    },
                    {
                        title: 'Blinking Waters Plants',
                        text: 'Blink your eyes to water all your plants. Regular blinking helps prevent eye strain and keeps your garden healthy!<br><br>💧 <em>Each blink waters every plant in your garden</em>',
                        highlight: '#garden-grid',
                        action: 'blink'
                    },
                    {
                        title: 'Plant Growth Stages',
                        text: 'Plants grow through different stages when watered regularly. Keep them healthy to see beautiful flowers bloom!<br><br><div style="text-align: center; margin: 10px 0;"><strong>Seed → Sprout → Flower</strong></div>',
                        highlight: '#garden-grid',
                        action: null
                    },
                    {
                        title: 'Daily Quests',
                        text: 'Complete these daily quests to track your progress. They encourage healthy eye movement patterns and good garden care.',
                        highlight: '#daily-quests-panel',
                        action: null
                    },
                    {
                        title: 'Have Fun!',
                        text: 'Remember to blink naturally and take breaks when needed. Your eye health is the priority! 🏥<br><br>💡 <em>Aim for 15-20 blinks per minute for optimal eye health</em>',
                        highlight: null,
                        action: null
                    }
                ]
            }
        };
        
        this.createTutorialUI();
    }
    
    /**
     * Load tutorial progress from localStorage
     */
    loadTutorialProgress() {
        const saved = localStorage.getItem('blinkbloom_tutorials');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.warn('Failed to parse tutorial progress:', e);
            }
        }
        return {};
    }
    
    /**
     * Save tutorial progress to localStorage
     */
    saveTutorialProgress() {
        localStorage.setItem('blinkbloom_tutorials', JSON.stringify(this.tutorialsShown));
    }
    
    /**
     * Check if tutorial should be shown
     */
    shouldShowTutorial(tutorialId) {
        const shouldShow = !this.tutorialsShown[tutorialId];
        console.log(`🎓 shouldShowTutorial(${tutorialId}):`, shouldShow, 'Shown tutorials:', this.tutorialsShown);
        return shouldShow;
    }
    
    /**
     * Mark tutorial as completed
     */
    markTutorialComplete(tutorialId) {
        this.tutorialsShown[tutorialId] = true;
        this.saveTutorialProgress();
        console.log(`✅ Tutorial completed: ${tutorialId}`);
    }
    
    /**
     * Create tutorial UI overlay
     */
    createTutorialUI() {
        this.tutorialOverlay = document.createElement('div');
        this.tutorialOverlay.id = 'tutorial-overlay';
        this.tutorialOverlay.className = 'tutorial-overlay hidden';
        
        this.tutorialOverlay.innerHTML = `
            <div class="tutorial-backdrop"></div>
            <div class="tutorial-panel">
                <div class="tutorial-header">
                    <h3 id="tutorial-title">Tutorial</h3>
                    <button id="tutorial-skip" class="tutorial-btn tutorial-btn-secondary">Skip</button>
                </div>
                <div class="tutorial-content">
                    <div id="tutorial-step-title">Step Title</div>
                    <div id="tutorial-step-text">Step content goes here...</div>
                </div>
                <div class="tutorial-footer">
                    <div id="tutorial-progress">Step 1 of 4</div>
                    <div class="tutorial-buttons">
                        <button id="tutorial-prev" class="tutorial-btn tutorial-btn-secondary">Previous</button>
                        <button id="tutorial-next" class="tutorial-btn tutorial-btn-primary">Next</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.tutorialOverlay);
        
        // Add event listeners
        document.getElementById('tutorial-skip').addEventListener('click', () => this.skipTutorial());
        document.getElementById('tutorial-next').addEventListener('click', () => this.nextStep());
        document.getElementById('tutorial-prev').addEventListener('click', () => this.previousStep());
        
        // Close on backdrop click
        this.tutorialOverlay.querySelector('.tutorial-backdrop').addEventListener('click', () => this.skipTutorial());
    }
    
    /**
     * Show a tutorial
     */
    showTutorial(tutorialId) {
        console.log(`🎓 showTutorial called with: ${tutorialId}`);
        
        const tutorial = this.tutorials[tutorialId];
        if (!tutorial) {
            console.warn(`Tutorial ${tutorialId} not found`);
            console.log('Available tutorials:', Object.keys(this.tutorials));
            return;
        }
        
        this.currentTutorial = tutorial;
        this.tutorialStep = 0;
        
        console.log(`📖 Starting tutorial: ${tutorial.title}`);
        
        this.updateTutorialContent();
        this.showTutorialOverlay();
    }
    
    /**
     * Update tutorial content
     */
    updateTutorialContent() {
        if (!this.currentTutorial) return;
        
        const step = this.currentTutorial.steps[this.tutorialStep];
        
        document.getElementById('tutorial-title').textContent = this.currentTutorial.title;
        document.getElementById('tutorial-step-title').textContent = step.title;
        document.getElementById('tutorial-step-text').innerHTML = step.text;
        document.getElementById('tutorial-progress').textContent = 
            `Step ${this.tutorialStep + 1} of ${this.currentTutorial.steps.length}`;
        
        // Update button states
        const prevBtn = document.getElementById('tutorial-prev');
        const nextBtn = document.getElementById('tutorial-next');
        
        prevBtn.disabled = this.tutorialStep === 0;
        nextBtn.textContent = this.tutorialStep === this.currentTutorial.steps.length - 1 ? 'Finish' : 'Next';
        
        // Handle highlighting
        this.clearHighlights();
        if (step.highlight) {
            this.highlightElement(step.highlight);
        }
    }
    
    /**
     * Show tutorial overlay
     */
    showTutorialOverlay() {
        this.tutorialOverlay.classList.remove('hidden');
        this.tutorialOverlay.style.display = 'flex';
    }
    
    /**
     * Hide tutorial overlay
     */
    hideTutorialOverlay() {
        this.tutorialOverlay.classList.add('hidden');
        this.tutorialOverlay.style.display = 'none';
        this.clearHighlights();
    }
    
    /**
     * Next tutorial step
     */
    nextStep() {
        if (!this.currentTutorial) return;
        
        if (this.tutorialStep < this.currentTutorial.steps.length - 1) {
            this.tutorialStep++;
            this.updateTutorialContent();
        } else {
            this.completeTutorial();
        }
    }
    
    /**
     * Previous tutorial step
     */
    previousStep() {
        if (this.tutorialStep > 0) {
            this.tutorialStep--;
            this.updateTutorialContent();
        }
    }
    
    /**
     * Skip tutorial
     */
    skipTutorial() {
        if (this.currentTutorial) {
            console.log(`⏭️ Skipping tutorial: ${this.currentTutorial.title}`);
            this.markTutorialComplete(this.currentTutorial.id);
        }
        this.hideTutorialOverlay();
        this.currentTutorial = null;
    }
    
    /**
     * Complete tutorial
     */
    completeTutorial() {
        if (this.currentTutorial) {
            console.log(`✅ Completed tutorial: ${this.currentTutorial.title}`);
            this.markTutorialComplete(this.currentTutorial.id);
        }
        this.hideTutorialOverlay();
        this.currentTutorial = null;
    }
    
    /**
     * Highlight an element
     */
    highlightElement(selector) {
        const element = document.querySelector(selector);
        if (element) {
            element.classList.add('tutorial-highlight');
        }
    }
    
    /**
     * Clear all highlights
     */
    clearHighlights() {
        document.querySelectorAll('.tutorial-highlight').forEach(el => {
            el.classList.remove('tutorial-highlight');
        });
    }
    
    /**
     * Show tutorial when first bug spawns
     */
    onFirstBugSpawn() {
        if (this.shouldShowTutorial('bug_capture')) {
            setTimeout(() => {
                this.showTutorial('bug_capture');
            }, 1000); // Small delay so player sees the bug first
        }
    }
    
    /**
     * Auto-complete bug tutorial when first bug is captured
     */
    onFirstBugCaptured() {
        if (this.currentTutorial && this.currentTutorial.id === 'bug_capture') {
            console.log('🎯 First bug captured! Auto-completing tutorial.');
            this.completeTutorial();
        } else {
            // Mark as complete even if tutorial wasn't active
            this.markTutorialComplete('bug_capture');
        }
    }
    
    /**
     * Show game basics tutorial when starting first session
     */
    onFirstGameStart() {
        console.log('🎮 onFirstGameStart called');
        if (this.shouldShowTutorial('game_basics')) {
            console.log('🎓 Showing game_basics tutorial in 2 seconds');
            setTimeout(() => {
                this.showTutorial('game_basics');
            }, 2000); // Give time for game to initialize
        } else {
            console.log('🎓 game_basics tutorial already shown, skipping');
        }
    }
    
    /**
     * Reset all tutorials (for testing)
     */
    resetTutorials() {
        this.tutorialsShown = {};
        this.saveTutorialProgress();
        console.log('🔄 All tutorials reset');
    }
    
    /**
     * Force show a tutorial (for testing)
     */
    forceShowTutorial(tutorialId) {
        console.log(`🎓 Force showing tutorial: ${tutorialId}`);
        
        const tutorial = this.tutorials[tutorialId];
        if (!tutorial) {
            console.warn(`Tutorial ${tutorialId} not found`);
            console.log('Available tutorials:', Object.keys(this.tutorials));
            return;
        }
        
        this.currentTutorial = tutorial;
        this.tutorialStep = 0;
        
        console.log(`📖 Force starting tutorial: ${tutorial.title}`);
        
        this.updateTutorialContent();
        this.showTutorialOverlay();
    }
}

// Export for use in other modules
window.TutorialManager = TutorialManager;