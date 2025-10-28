/**
 * MoleGuide - Wise garden guide character
 * A friendly mole who helps introduce players to the garden mechanics
 * and provides encouraging feedback throughout the game
 */

class MoleGuide {
    constructor() {
        this.name = "Molly";
        this.personality = {
            wise: true,
            encouraging: true,
            earthyHumor: true,
            gardenExpert: true
        };
        
        // Dialogue state management
        this.currentDialogue = null;
        this.dialogueHistory = [];
        this.hasIntroduced = localStorage.getItem('mole_introduced') === 'true';
        this.lastGardenHealth = 100;
        this.lastPlantCount = 0;
        
        // UI elements
        this.guideContainer = null;
        this.speechBubble = null;
        this.moleImage = null;
        
        // Dialogue timing
        this.autoHideTimer = null;
        this.currentDialogueTimeout = null;
        
        // Garden monitoring
        this.garden = null;
        this.game = null;
        
        this.initializeGuide();
    }
    
    initializeGuide() {
        this.createGuideUI();
        this.setupEventListeners();
        console.log("🐭 Molly the Mole Guide initialized!");
        
        // Show introduction if first time
        if (!this.hasIntroduced) {
            setTimeout(() => this.showIntroduction(), 1000);
        }
    }
    
    createGuideUI() {
        // Create main guide container
        this.guideContainer = document.createElement('div');
        this.guideContainer.className = 'mole-guide-container';
        this.guideContainer.innerHTML = `
            <div class="mole-character">
                <img src="assets/mole/mole.png.png" alt="Molly the Mole" class="mole-image">
                <div class="mole-speech-bubble hidden">
                    <div class="speech-content">
                        <p class="speech-text"></p>
                        <button class="speech-close" title="Close">×</button>
                    </div>
                    <div class="speech-tail"></div>
                </div>
            </div>
        `;
        
        // Add to garden container
        const gardenContainer = document.getElementById('garden-container');
        if (gardenContainer) {
            gardenContainer.appendChild(this.guideContainer);
        }
        
        // Cache UI elements
        this.moleImage = this.guideContainer.querySelector('.mole-image');
        this.speechBubble = this.guideContainer.querySelector('.mole-speech-bubble');
        this.speechText = this.guideContainer.querySelector('.speech-text');
        this.speechClose = this.guideContainer.querySelector('.speech-close');
    }
    
    setupEventListeners() {
        // Mole click - show context-sensitive help
        this.moleImage?.addEventListener('click', () => {
            this.showContextualHelp();
        });
        
        // Speech bubble close button
        this.speechClose?.addEventListener('click', () => {
            this.hideSpeech();
        });
        
        // Auto-hide speech after reading time
        this.speechBubble?.addEventListener('click', () => {
            this.hideSpeech();
        });
    }
    
    // === DIALOGUE SYSTEM ===
    
    showIntroduction() {
        const introDialogue = [
            {
                text: "Well hello there, surface dweller! I'm Molly, your underground garden expert! 🐭",
                duration: 4000
            },
            {
                text: "This magical garden needs your help! Your blinks are like raindrops that bring life to our plants. 💧",
                duration: 5000
            },
            {
                text: "I'll be here to guide you through the seasons. Click on me anytime for garden wisdom! 🌱",
                duration: 4000
            }
        ];
        
        this.showDialogueSequence(introDialogue, () => {
            this.hasIntroduced = true;
            localStorage.setItem('mole_introduced', 'true');
        });
    }
    
    showDialogueSequence(dialogues, onComplete = null) {
        if (!dialogues || dialogues.length === 0) {
            if (onComplete) onComplete();
            return;
        }
        
        let currentIndex = 0;
        
        const showNextDialogue = () => {
            if (currentIndex >= dialogues.length) {
                if (onComplete) onComplete();
                return;
            }
            
            const dialogue = dialogues[currentIndex];
            this.showSpeech(dialogue.text, dialogue.duration);
            
            this.currentDialogueTimeout = setTimeout(() => {
                currentIndex++;
                showNextDialogue();
            }, dialogue.duration + 500); // Small pause between dialogues
        };
        
        showNextDialogue();
    }
    
    showSpeech(text, duration = 4000) {
        if (!this.speechBubble || !this.speechText) return;
        
        // Clear existing timers
        if (this.autoHideTimer) clearTimeout(this.autoHideTimer);
        if (this.currentDialogueTimeout) clearTimeout(this.currentDialogueTimeout);
        
        // Set speech text
        this.speechText.textContent = text;
        
        // Show speech bubble with animation
        this.speechBubble.classList.remove('hidden');
        this.speechBubble.classList.add('show');
        
        // Add talking animation to mole
        this.moleImage?.classList.add('talking');
        
        // Auto-hide after duration
        this.autoHideTimer = setTimeout(() => {
            this.hideSpeech();
        }, duration);
        
        console.log(`🐭 Molly says: "${text}"`);
    }
    
    hideSpeech() {
        if (!this.speechBubble) return;
        
        // Clear timers
        if (this.autoHideTimer) clearTimeout(this.autoHideTimer);
        if (this.currentDialogueTimeout) clearTimeout(this.currentDialogueTimeout);
        
        // Hide with animation
        this.speechBubble.classList.remove('show');
        this.speechBubble.classList.add('hidden');
        
        // Remove talking animation
        this.moleImage?.classList.remove('talking');
    }
    
    // === CONTEXTUAL HELP SYSTEM ===
    
    showContextualHelp() {
        if (!this.garden || !this.game) return;
        
        const gardenStats = this.garden.getGardenStats();
        const gameStats = this.game.getSessionStats();
        
        // Determine what advice to give based on current state
        let helpMessage = this.generateContextualMessage(gardenStats, gameStats);
        
        this.showSpeech(helpMessage, 5000);
    }
    
    generateContextualMessage(gardenStats, gameStats) {
        // Check various conditions and provide appropriate advice
        
        if (gardenStats.totalPlants === 0) {
            return "Your garden needs some seeds! Start by blinking to water the dark earth patches. New life will sprout! 🌱";
        }
        
        if (gardenStats.overallHealth < 30) {
            return "Oh my burrows! Your plants need more water! Try blinking more regularly - each blink is like a gentle rainfall! ☔";
        }
        
        if (gardenStats.wiltingPlants > 0) {
            return "I spy some thirsty plants! Quick, give them some blink-water before they wilt completely! Time is of the essence! ⏰";
        }
        
        if (gardenStats.bloomingPlants > 0 && this.lastPlantCount < gardenStats.bloomingPlants) {
            return "Magnificent blooms! You're becoming quite the surface gardener. Keep up this blinking rhythm! 🌸";
        }
        
        if (gameStats.bugsActive > 0) {
            return "Those pesky snails are eyeing your plants! Use your eye rotations to weaken them, then blink to capture them! 👁️";
        }
        
        if (gameStats.sessionBlinks < 10) {
            return "Remember, your eyes need regular moisture! Don't forget to blink naturally - it's the secret to healthy vision! 💧";
        }
        
        if (gardenStats.averageGrowthStage > 3) {
            return "What a thriving garden! You've mastered the ancient art of blink-gardening. The underground community is proud! 🏆";
        }
        
        // Default encouraging message
        const encouragingMessages = [
            "You're doing wonderfully! Keep nurturing your garden with those healthy blinks! 🌿",
            "The soil whispers your name in gratitude! Each blink brings new life to the surface! ✨",
            "I can feel the earth's joy through my burrow! Your garden grows stronger each day! 🌍",
            "From down here, I see roots growing deeper thanks to your care! Keep it up! 🌳"
        ];
        
        return encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
    }
    
    // === GAME EVENT RESPONSES ===
    
    onPlantGrown(plant) {
        const encouragingResponses = [
            "A new sprout! The underground celebrates this tiny miracle! 🌱",
            "Life finds a way! Your blinks have awakened sleeping seeds! 🌿",
            "From my burrow, I felt that seed burst with joy! Well done! ✨"
        ];
        
        const message = encouragingResponses[Math.floor(Math.random() * encouragingResponses.length)];
        setTimeout(() => this.showSpeech(message, 3000), 500);
    }
    
    onPlantBloomed(plant) {
        const bloomResponses = [
            "Spectacular bloom! Even the earthworms are applauding! 🌸",
            "Such beautiful petals! Your blinking rhythm is music to the garden! 🎵",
            "That flower's so bright, it's lighting up my tunnels! Magnificent work! 💡"
        ];
        
        const message = bloomResponses[Math.floor(Math.random() * bloomResponses.length)];
        setTimeout(() => this.showSpeech(message, 3500), 800);
    }
    
    onBugCaptured(bugType) {
        const captureResponses = [
            "Got that slimy intruder! Your eye movements are as sharp as mole claws! 👁️",
            "Snail begone! The garden is safe thanks to your keen vision! 🐌",
            "Excellent hunting! Those rotation exercises really paid off! 🎯"
        ];
        
        const message = captureResponses[Math.floor(Math.random() * captureResponses.length)];
        setTimeout(() => this.showSpeech(message, 3000), 300);
    }
    
    onFirstBugSpawn() {
        const firstBugMessage = "Oh my burrows! A snail has invaded our garden! Move your eyes in circles until it shines gold, then blink to capture it! 🐌✨👁️";
        setTimeout(() => this.showSpeech(firstBugMessage, 7000), 1000);
        console.log("🐭 Molly explains first snail capture with gold shining");
    }
    
    onGardenHealthChange(newHealth) {
        const healthDiff = newHealth - this.lastGardenHealth;
        
        if (healthDiff > 10) {
            this.showSpeech("Your garden grows stronger! The soil is practically singing with joy! 🎶", 3000);
        } else if (healthDiff < -15) {
            this.showSpeech("The plants are struggling... Remember, consistent blinking keeps them healthy! 💧", 4000);
        }
        
        this.lastGardenHealth = newHealth;
    }
    
    onSessionStart() {
        if (this.hasIntroduced) {
            this.showSpeech("Ready for another gardening session? Let's make this garden bloom! 🌻", 3000);
        }
    }
    
    onSessionPause() {
        this.showSpeech("Taking a rest? The garden will be here when you return! 😴", 2500);
    }
    
    onQuestCompleted(questType) {
        const questResponses = {
            plants: "Quest complete! You've proven yourself a true garden cultivator! 🏅",
            blooms: "Blooming quest finished! The garden has never looked more beautiful! 🌺",
            blinks: "Blinking quest achieved! Your eyes are healthier than ever! 👁️",
            bugs: "Pest control complete! The garden is safe from slimy invaders! 🛡️"
        };
        
        const message = questResponses[questType] || "Quest complete! You continue to amaze this old mole! 🎉";
        setTimeout(() => this.showSpeech(message, 4000), 1000);
    }
    
    // === TUTORIAL INTEGRATION ===
    
    provideTutorialGuidance(tutorialStep) {
        const tutorialMessages = {
            gameBasics: "Welcome to the surface world! Let me show you how this magical garden works! 🌍",
            blinking: "Blink naturally and watch the magic happen! Each blink brings life-giving moisture! 💧",
            bugCapture: "Those snails think they can raid our garden? Show them your eye rotation skills! 🎯",
            plantCare: "Plants need consistent love! Regular blinking keeps them healthy and happy! 🌱"
        };
        
        const message = tutorialMessages[tutorialStep];
        if (message) {
            this.showSpeech(message, 4000);
        }
    }
    
    // === INTEGRATION METHODS ===
    
    connectToGarden(garden) {
        this.garden = garden;
        // Hook into garden events
        if (garden) {
            const originalPlantSeed = garden.plantSeed.bind(garden);
            garden.plantSeed = (plantId) => {
                const result = originalPlantSeed(plantId);
                if (result !== false) {
                    this.onPlantGrown(garden.plants[plantId]);
                }
                return result;
            };
        }
    }
    
    connectToGame(game) {
        this.game = game;
        // Hook into game events if needed
    }
    
    // === UTILITY METHODS ===
    
    destroy() {
        // Clean up timers
        if (this.autoHideTimer) clearTimeout(this.autoHideTimer);
        if (this.currentDialogueTimeout) clearTimeout(this.currentDialogueTimeout);
        
        // Remove UI
        if (this.guideContainer && this.guideContainer.parentNode) {
            this.guideContainer.parentNode.removeChild(this.guideContainer);
        }
        
        console.log("🐭 Molly the Mole Guide says goodbye!");
    }
    
    // === SEASONAL MESSAGES (Future Enhancement) ===
    
    getSeasonalMessage() {
        const messages = [
            "Spring brings new growth to the surface world! Perfect time for planting! 🌸",
            "Summer's warmth energizes the garden! Keep those blinks flowing! ☀️",
            "Autumn's colors remind us that change brings beauty! 🍂",
            "Winter rest prepares for spring's return! Even gardens need breaks! ❄️"
        ];
        
        return messages[Math.floor(Math.random() * messages.length)];
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MoleGuide;
}