# PhishShield Academy

A professional **cybersecurity awareness training platform** that educates users about phishing attacks, fake websites, malicious emails, social engineering tactics, and cybersecurity best practices.

Built with HTML5, CSS3, JavaScript, Bootstrap 5, Chart.js, and html2pdf.js — designed to be **internship-submission ready**.

---

## Features

| Feature | Description |
|---------|-------------|
| **Learning Modules** | 5 modules × 6 sections with illustrations, prev/next navigation |
| **Interactive Simulations** | 15 emails, 15 URL pairs, 10 scenarios with accuracy scoring |
| **Security Quiz** | 30 randomized questions, categories, timer, retry, localStorage |
| **Analytics Dashboard** | 6 Chart.js charts, streak, avg score, activity timeline |
| **Gamification** | XP, 5 level titles (Beginner→Cyber Guardian), 12 badges, leaderboard |
| **Certificate Generator** | Downloadable PDF certificate via html2pdf.js |
| **Dark/Light Mode** | Theme toggle with persistent preference |
| **Local Storage** | All progress saved in the browser |

---

## Project Structure

```
PhishShield-Academy/
├── index.html              # Landing page
├── dashboard.html          # Analytics dashboard
├── modules.html            # 5 learning modules
├── simulations.html        # Interactive simulations
├── quiz.html               # 30-question security quiz
├── certificate.html        # PDF certificate generator
├── analytics.html          # Dedicated analytics charts page
├── checklist.html          # Requirements verification checklist
├── css/
│   ├── style.css           # Main theme & components
│   ├── dashboard.css       # Dashboard-specific styles
│   ├── modules.css         # Module viewer styles
│   └── animations.css      # Animations & transitions
├── js/
│   ├── data-loader.js      # Shared JSON data loader
│   ├── app.js              # Core app, gamification, localStorage
│   ├── modules.js          # Module section navigation
│   ├── quiz.js             # Quiz engine
│   ├── dashboard.js        # Charts & analytics
│   ├── simulation.js       # Simulation interactions
│   ├── certificate.js      # PDF generation
│   └── checklist.js        # Requirements audit
├── data/
│   ├── questions.json      # 30 categorized quiz questions
│   ├── emails.json         # 15 phishing email examples
│   ├── websites.json       # 15 URL comparison pairs
│   ├── scenarios.json      # 10 social engineering scenarios
│   ├── modules.json        # Module section content
│   └── cyber-facts.json    # 50 cybersecurity facts
├── assets/
│   ├── images/             # Image assets
│   └── icons/              # SVG icons
└── README.md
```

---

## Setup Instructions

### Option 1: Direct Browser (Quick Start)

1. Clone or download the project folder.
2. Open `index.html` in a modern browser (Chrome, Firefox, Edge).

> **Note:** Some features (quiz loading, fetch API) require a local server. Use Option 2 for full functionality.

### Option 2: Local Development Server (Recommended)

**Using Python:**
```bash
cd PhishShield-Academy
python -m http.server 8080
```
Open [http://localhost:8080](http://localhost:8080)

**Using Node.js (npx):**
```bash
cd PhishShield-Academy
npx serve .
```

**Using VS Code:**
Install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.

### Option 3: Deploy to GitHub Pages

1. Push the project to a GitHub repository.
2. Go to **Settings → Pages**.
3. Set source to `main` branch, root folder.
4. Access at `https://yourusername.github.io/PhishShield-Academy/`

---

## Usage Guide

### 1. Learning Path
1. Start at the **Home** page for an overview.
2. Complete all **5 Modules** on the Modules page (click "Mark as Complete").
3. Practice with **Simulations** (email, URL, scenarios).
4. Take the **30-question Quiz** (70% required to pass).
5. View progress on the **Dashboard**.
6. Download your **Certificate** after meeting requirements.

### 2. Certificate Requirements
- Complete all 5 learning modules
- Score 70% or higher on the quiz

### 3. Gamification
| Action | XP Reward |
|--------|-----------|
| Complete a module | +100 XP |
| Correct quiz answer | +15 XP |
| Complete a simulation | +50 XP |
| Earn certificate | +200 XP |

- **Levels:** 1 level per 500 XP
- **Badges:** 10 achievements unlock automatically

### 4. Dark Mode
Click the sun/moon icon in the navigation bar. Preference is saved in localStorage.

### 5. Reset Progress
Use the "Reset Progress" button on the Dashboard to clear all saved data.

---

## Technology Stack

| Technology | Purpose |
|------------|---------|
| HTML5 | Semantic page structure |
| CSS3 | Custom theming, glassmorphism, responsive layout |
| JavaScript (ES6+) | Application logic, interactivity |
| Bootstrap 5.3 | Grid system, components, tooltips |
| Chart.js 4.4 | Dashboard analytics charts |
| html2pdf.js 0.10 | PDF certificate generation |

All external libraries are loaded via CDN — no build step required.

---

## Learning Modules

1. **Introduction to Phishing** — Types, statistics, attack vectors
2. **Email Phishing Detection** — Red flags, header analysis, attachments
3. **Fake Website Detection** — URL analysis, typosquatting, HTTPS myths
4. **Social Engineering Attacks** — Pretexting, baiting, tailgating
5. **Prevention Techniques** — MFA, passwords, organizational controls

---

## Interactive Simulations

| Simulation | Skill Trained |
|------------|---------------|
| Email Phishing Detector | Identify suspicious email elements |
| Fake Website Detection | Compare legitimate vs. phishing URLs |
| Cyber Threat Scenarios | Decision-making in attack situations |

---

## Browser Support

- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

---

## Data Storage

All user progress is stored in `localStorage` under the key `phishshield_user_data`. No server or database is required. Data includes:

- XP, level, and badges
- Module completion status
- Quiz attempts and scores
- Simulation completion
- Activity log and theme preference

---

## Internship Submission Notes

This project demonstrates:

- Front-end web development (HTML/CSS/JS)
- UX design with cybersecurity theming
- Interactive educational content
- Data visualization (Chart.js)
- Client-side persistence (localStorage)
- PDF generation (html2pdf.js)
- Responsive, accessible design
- Modular JavaScript architecture

**Suggested demo flow for evaluators:**
1. Open landing page → highlight features
2. Complete one module → show XP notification
3. Run email simulation → demonstrate interactivity
4. Take quiz (or show pre-filled results via dashboard)
5. Show analytics dashboard with charts
6. Generate certificate PDF

---

## License

This project is created for educational and internship submission purposes.

---

## Author

PhishShield Academy — Cybersecurity Awareness Training Platform
