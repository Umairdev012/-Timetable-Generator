# 📅 TimeTable Pro

> **Create beautiful, print-ready class schedules in minutes.**  
> Built for schools, colleges, universities & personal study planners.

![Version](https://img.shields.io/badge/version-1.0.0-4f46e5?style=flat-square)
![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-06b6d4?style=flat-square)

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🧙 Setup Wizard | 4-step guided setup — institution, time slots, breaks & subjects |
| 🎨 6 Themes | Classic, Dark, Pastel, Minimal, Colorful, Print-Friendly |
| ⚡ Auto Fill | Smart subject distribution based on periods per week |
| 📤 Export | PNG, PDF (A4 Landscape), Printable HTML |
| 🔗 Share Link | Encode & share timetable via URL |
| 💾 Auto Save | 5 save slots with localStorage, auto-saves every 30 seconds |
| ↩️ Undo | 20-step undo history |
| ⌨️ Shortcuts | Full keyboard navigation support |

---

## 🖥️ Preview

```
┌─────────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│  Time       │  Monday  │ Tuesday  │Wednesday │ Thursday │  Friday  │
├─────────────┼──────────┼──────────┼──────────┼──────────┼──────────┤
│ 08:00-08:45 │   Math   │ English  │ Physics  │   Math   │   Urdu   │
│ 08:45-09:30 │ English  │   Math   │   Math   │ Chemistry│  English │
│ 09:30-09:45 │              Short Break (15 min)                     │
│ 09:45-10:30 │ Physics  │Chemistry │  Biology │  English │   Math   │
│ 10:30-11:15 │Chemistry │ Physics  │   Urdu   │ Computer │ Chemistry│
│ 11:15-11:45 │                 Lunch Break (30 min)                  │
│ 11:45-12:30 │  Biology │Computer  │Chemistry │  Physics │  Biology │
│ 12:30-01:15 │Computer  │  Urdu    │ Computer │   Urdu   │ Computer │
└─────────────┴──────────┴──────────┴──────────┴──────────┴──────────┘
```

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/timetable-generator.git
cd timetable-generator
```

### 2. Open in Browser
```bash
# No installation needed — just open:
open index.html
```
> ✅ Works directly in browser — no server, no npm, no build tools.

---

## 📁 Project Structure

```
timetable-generator/
├── index.html              # Main app — all screens
├── assets/
│   ├── css/
│   │   ├── style.css       # Core styles + 6 themes
│   │   └── responsive.css  # Mobile & tablet breakpoints
│   └── js/
│       ├── app.js          # App state, auto-save, shortcuts
│       ├── timetable.js    # Grid logic, auto-fill, undo
│       ├── subjects.js     # Subject CRUD & picker
│       ├── export.js       # PNG / PDF / Print / Share
│       └── ui.js           # Wizard, themes, modals
└── README.md
```

---

## 🎓 Supported Timetable Types

- 🏫 **School** — Class-wise with periods & breaks
- 🏛️ **College** — Semester-wise scheduling
- 🎓 **University** — Department-level timetables
- 📖 **Personal** — Self-study planner

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + S` | Save timetable |
| `Ctrl + Z` | Undo last change |
| `Ctrl + P` | Print timetable |
| `Ctrl + E` | Export as PDF |
| `Ctrl + A` | Select all cells |
| `Escape` | Close dropdown / modal |
| `Arrow Keys` | Navigate between cells |

---

## 📤 Export Options

- 🖼️ **PNG** — High resolution (2x retina quality)
- 📄 **PDF** — A4 Landscape with institution header & footer
- 🖨️ **Print** — Clean print view, auto opens print dialog
- 🔗 **Share Link** — Base64 encoded URL, shareable anywhere

---

## 🛠️ Built With

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, grid, flexbox
- **Vanilla JavaScript** — Zero dependencies
- **jsPDF** — PDF generation
- **html2canvas** — Screenshot & PNG export
- **Google Fonts** — Poppins, Inter, Nunito
- **Font Awesome 6** — Icons

---

## 📦 CDN Libraries Used

```html
<!-- jsPDF -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

<!-- html2canvas -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>

<!-- Font Awesome -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"/>
```

---

## 🙌 Author

**Mirza Umair**  
Frontend & WordPress Developer  
📧 umairmcs100@gmail.com  
🔗 [LinkedIn](https://linkedin.com/in/umairdev012) · [Portfolio](https://umairdev.site)

---

## 📄 License

This project is licensed under the **MIT License** — free to use, modify & distribute.

---

<p align="center">Made with ❤️ by Mirza Umair</p>
