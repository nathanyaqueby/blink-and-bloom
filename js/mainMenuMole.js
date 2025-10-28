/**
 * MainMenuMole - Interactive mole guide for the main menu
 * Provides engaging dialogue explaining game mechanics and health facts
 */

class MainMenuMole {
    constructor() {
        this.dialogues = [
            {
                text: "Welcome, surface dweller! I'm Molly, your underground garden expert! 🐭",
                buttons: [
                    { text: "Tell me more! 🌱", action: "continue" }
                ]
            },
            {
                text: "💡 Did you know? People blink 60% less when looking at screens! That's why your eyes get dry and tired.",
                buttons: [
                    { text: "That's interesting! 👁️", action: "continue" },
                    { text: "How does this game help?", action: "continue" }
                ]
            },
            {
                text: "This magical garden needs your help! Your natural blinks bring life-giving water to our plants. 💧",
                buttons: [
                    { text: "How do I play?", action: "continue" },
                    { text: "What about the bugs?", action: "bugs" }
                ]
            },
            {
                text: "It's simple! Just blink naturally while playing - each blink waters your plants. Take breaks to trigger rain showers! ☔",
                buttons: [
                    { text: "What about eye exercises?", action: "exercises" },
                    { text: "I'm ready to start! 🎮", action: "ready" }
                ]
            },
            {
                text: "Sometimes pesky snails will try to eat your plants! Use your eye movements to weaken them, then blink to capture them! 🐌👁️",
                buttons: [
                    { text: "That sounds fun! 🎯", action: "continue" },
                    { text: "Tell me about breaks", action: "breaks" }
                ]
            },
            {
                text: "Taking breaks is crucial for eye health! When you look away or take breaks, your garden gets refreshing rain showers! 🌧️",
                buttons: [
                    { text: "I understand!", action: "continue" },
                    { text: "Anything else?", action: "continue" }
                ]
            },
            {
                text: "Remember: This game helps restore healthy blinking patterns and gives your eyes the exercise they need! Ready to save our garden? 🌿✨",
                buttons: [
                    { text: "Let's do this! 🚀", action: "start" },
                    { text: "Tell me again", action: "restart" }
                ]
            }
        ];
        
        // Alternative branches
        this.alternativeDialogues = {
            bugs: {
                text: "Ah, the snails! Those slimy garden raiders try to munch on our precious plants. But you have the power to stop them! 🛡️",
                buttons: [
                    { text: "How do I stop them?", action: "bugFight" },
                    { text: "Back to basics", action: "continue" }
                ]
            },
            bugFight: {
                text: "Use your eye movements in circles to weaken the snails, then blink to capture them! It's great exercise for your eye muscles! 💪👁️",
                buttons: [
                    { text: "Sounds exciting! 🎯", action: "continue" },
                    { text: "What else should I know?", action: "continue" }
                ]
            },
            exercises: {
                text: "Eye rotations, focus changes, and regular blinking are all built into the game! You'll exercise your eyes while having fun! 🎮👁️",
                buttons: [
                    { text: "Perfect! 🌟", action: "continue" },
                    { text: "I'm ready to play!", action: "ready" }
                ]
            },
            breaks: {
                text: "When you take breaks from focusing on the screen, your garden gets blessed with rain showers! It encourages healthy screen habits! 🌈",
                buttons: [
                    { text: "Smart design! 🧠", action: "continue" },
                    { text: "Let's start playing!", action: "start" }
                ]
            }
        };
        
        this.currentDialogueIndex = 0;
        this.isActive = false;
        
        this.initializeMenuMole();
    }
    
    initializeMenuMole() {
        this.speechText = document.getElementById('mole-speech-text');
        this.speechButtons = document.getElementById('mole-speech-buttons');
        
        if (this.speechText && this.speechButtons) {
            this.setupEventListeners();
            console.log("🐭 Main Menu Molly initialized!");
        }
    }
    
    setupEventListeners() {
        // Handle button clicks through event delegation
        this.speechButtons.addEventListener('click', (event) => {
            if (event.target.classList.contains('mole-btn')) {
                const action = event.target.dataset.action;
                this.handleDialogueAction(action);
            }
        });
        
        // Auto-start the dialogue sequence after a short delay
        setTimeout(() => {
            this.startDialogue();
        }, 1000);
    }
    
    startDialogue() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.currentDialogueIndex = 0;
        this.showCurrentDialogue();
    }
    
    showCurrentDialogue() {
        const dialogue = this.dialogues[this.currentDialogueIndex];
        if (!dialogue) return;
        
        // Update speech text
        this.speechText.textContent = dialogue.text;
        
        // Clear and rebuild buttons
        this.speechButtons.innerHTML = '';
        
        dialogue.buttons.forEach(button => {
            const btn = document.createElement('button');
            btn.className = 'mole-btn';
            btn.textContent = button.text;
            btn.dataset.action = button.action;
            this.speechButtons.appendChild(btn);
        });
        
        console.log(`🐭 Molly: "${dialogue.text}"`);
    }
    
    handleDialogueAction(action) {
        switch (action) {
            case 'continue':
                this.currentDialogueIndex++;
                if (this.currentDialogueIndex >= this.dialogues.length) {
                    this.currentDialogueIndex = this.dialogues.length - 1; // Stay at last dialogue
                }
                this.showCurrentDialogue();
                break;
                
            case 'restart':
                this.currentDialogueIndex = 0;
                this.showCurrentDialogue();
                break;
                
            case 'start':
            case 'ready':
                this.showReadyMessage();
                break;
                
            case 'bugs':
            case 'exercises':
            case 'breaks':
            case 'bugFight':
                this.showAlternativeDialogue(action);
                break;
                
            default:
                console.log(`Unknown dialogue action: ${action}`);
        }
    }
    
    showAlternativeDialogue(key) {
        const dialogue = this.alternativeDialogues[key];
        if (!dialogue) return;
        
        // Update speech text
        this.speechText.textContent = dialogue.text;
        
        // Clear and rebuild buttons
        this.speechButtons.innerHTML = '';
        
        dialogue.buttons.forEach(button => {
            const btn = document.createElement('button');
            btn.className = 'mole-btn';
            btn.textContent = button.text;
            btn.dataset.action = button.action;
            this.speechButtons.appendChild(btn);
        });
        
        console.log(`🐭 Molly (alternative): "${dialogue.text}"`);
    }
    
    showReadyMessage() {
        this.speechText.textContent = "Excellent! Click 'Start Playing' above when you're ready to begin your garden adventure! The underground community is counting on you! 🌱✨";
        
        this.speechButtons.innerHTML = `
            <button class="mole-btn" data-action="restart">Tell me again 🔄</button>
        `;
        
        // Highlight the start button briefly
        const startBtn = document.getElementById('start-game-btn');
        if (startBtn) {
            startBtn.style.animation = 'pulse 2s ease-in-out 3';
            setTimeout(() => {
                startBtn.style.animation = '';
            }, 6000);
        }
    }
    
    // Reset dialogue when returning to main menu
    reset() {
        this.isActive = false;
        this.currentDialogueIndex = 0;
        
        if (this.speechText) {
            this.speechText.textContent = "Welcome back, surface dweller! Ready for another garden adventure? 🌱";
        }
        
        if (this.speechButtons) {
            this.speechButtons.innerHTML = `
                <button class="mole-btn" data-action="continue">Tell me about the game! 🌱</button>
            `;
        }
        
        // Restart dialogue after a brief delay
        setTimeout(() => {
            this.startDialogue();
        }, 2000);
    }
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('mole-speech-text')) {
        window.mainMenuMole = new MainMenuMole();
    }
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MainMenuMole;
}