# 🌱 Blink & Bloom — Digital Wellness Garden Game
**Hackathon Submission — Health × AI × Gamification for ACM MM Hackathon 2025**

Turn every blink into a breath of life for your virtual garden. Blink & Bloom uses AI-powered computer vision to transform natural blinking into interactive gameplay — helping you build healthier screen habits and reduce digital eye strain.

<img width="1912" height="951" alt="Screenshot 2025-10-28 132227" src="https://github.com/user-attachments/assets/c577d880-e4e5-4f11-b1f9-29ddc3fd1def" />


---

## 🚀 At a Glance
| Feature | Description |
|---------|-------------|
| **AI Blink Detection** | Real-time facial landmark tracking (<30ms latency) using MediaPipe |
| **Interactive Garden** | 9-plant ecosystem with realistic growth & decay |
| **Mindful Breaks** | Look-away detection triggers rain & full restoration |
| **Mini-Games** | Bug capture & Blink Symphony rhythm game |
| **Wellness Analytics** | Tracks blink rate & healthy breaks |

**Play Now →** [itch.io Version](https://queby.itch.io/blink-and-bloom)  

<img width="1904" height="949" alt="Screenshot 2025-10-28 133030" src="https://github.com/user-attachments/assets/09c3b3f8-52ce-404b-b697-e99f55bf124b" />

**Local setup:**  
```bash
git clone https://github.com/nathanyaqueby/blink-and-bloom.git
cd blink-and-bloom
python server.py
```
---

## 🧠 Under the Hood  
**Tech Stack:**  
- Machine Learning: [MediaPipe Face Landmarker](https://developers.google.com/mediapipe), adaptive blink analysis  
- Frontend: Vanilla JS ES6+, HTML5 Canvas animations, CSS3 effects  
- Privacy-first: All AI runs locally in browser, no data sent/stored  

**Key Modules:**  
`blinkDetector.js` → blink detection logic  
`garden.js` → plant growth mechanics  
`game.js` → session & mini-game coordinator 

---

## 👥 Meet the NeuroNudge Team

Nathanya Queby Satriani was responsible for implementing the MediaPipe integration and blink detection algorithms. She also crafted the garden aesthetics and intuitive interface design.
- GitHub: https://github.com/nathanyaqueby
- LinkedIn: https://linkedin.com/in/queby/

Hemalathaa Arumugam Elumalai brought the crucial perspective of game design rooted in health research. With a focus on wellness psychology, habit formation, and user experience design, she conducted extensive research into vision science and digital eye strain prevention methods, ensuring that every game mechanic serves a genuine health purpose rather than empty engagement.
- GitHub: https://github.com/hemalathaa90
- LinkedIn: https://linkedin.com/in/hemalathaa-arumugam-elumalai-artificial-intelligence-engineer/
