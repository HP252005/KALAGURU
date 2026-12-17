# Kala Guru (कला गुरु)

> **Preserving Maharashtra Folk Art — A Complete Web Platform Teaching Traditional Folk Art of Maharashtra with Live AI Vision Guidance, Trace on Paper & Interactive Drawing Canvas**

The entire website is **100% in English** with optional audio voice narrations in **English, Hindi, and Marathi** for the friendly Kala Guru companion.

---

## 🚀 How to Run on Localhost

You have **two convenient ways** to run Kala Guru on `localhost`:

### Method 1: One-Click Localhost Launcher (Zero-Install, Works on Any Windows PC)
Double-click:
👉 **`start-localhost.bat`** (or `start.bat`) inside:
```
C:\Users\ASUS\.gemini\antigravity\scratch\kala-guru\start-localhost.bat
```
* **What it does:** It automatically detects your environment. If Node.js or Python is installed, it uses them; otherwise, it uses Windows's built-in PowerShell server (`server.ps1`) with **zero installation required**.
* It launches the server at:
  ```
  http://localhost:8000/
  ```
  and automatically opens it in your default web browser (Chrome, Edge, Firefox)!
* To stop the server, simply close the black command window or press `Ctrl + C`.

---

### Method 2: Command Line (PowerShell, Node.js, or Python)

Open PowerShell or Command Prompt in the project directory:
```powershell
cd C:\Users\ASUS\.gemini\antigravity\scratch\kala-guru
```

#### Option A: Native Windows PowerShell (No installation required)
```powershell
powershell -ExecutionPolicy Bypass -File .\server.ps1
```
Opens: `http://localhost:8000/`

#### Option B: If you have Node.js installed
```bash
npm start
# OR
node server.js
```
Opens: `http://localhost:3000/`

#### Option C: If you have Python installed
```bash
python -m http.server 8000
```
Opens: `http://localhost:8000/`

#### Option D: VS Code Live Server
If you use Visual Studio Code, right-click `index.html` and choose **"Open with Live Server"**.

---

### Method 3: Direct File Mode
You can also directly double-click `index.html` to open it as `file:///.../index.html` without running any server at all! *(Note: Running on `http://localhost` is recommended for optimal external USB webcam and audio permissions).*

---

## 🌟 What's New in This Version

### 1. 📄 Trace on Paper (AR Camera Lightbox)
- **Live Camera Overlay**: Place your phone or tablet above a blank sheet of paper to see a live rear-camera view with a semi-transparent reference image overlaid on top.
- **Image Sources**: Pick any of the 12 built-in Maharashtra folk art forms (Chitari, Korku, Terracotta, Gond, Banjara, Vatsagulma, Bhil, Kaavi, Sohrai, Warli, Peshwa, Ajanta Mural), or upload an image from your device.
- **Convert to Line Art**: One-tap HTML5 Canvas edge detection turns colorful artwork or photos into crisp black outlines on a transparent background for effortless pencil tracing.
- **Gestures & Precision Controls**: One-finger/mouse drag to move, two-finger pinch or mouse wheel to zoom, two-finger twist or rotate slider to rotate, plus Flip horizontally, Reset position, vertical right-edge Opacity slider (5%–100%), Lock mode, Grid, Hide/Show toggle, Flash/Torch (on supported devices), Fullscreen, Screen Wake Lock, and PNG snapshot Capture.
- **Desktop Shortcuts**: `L` (Lock), `G` (Grid), `H` (Hide/Show overlay).

#### Opening Trace on Paper on a Phone (Important HTTPS / Localhost Note)
Modern phone browsers block camera (`getUserMedia`) on plain `http://<LAN-IP>` URLs and `file://` URLs. To use the live camera on your phone:
1. **Localhost on Android via USB (Chrome)**: Connect your phone via USB, enable USB Debugging, open `chrome://inspect` on your laptop Chrome, forward port `8000`, and open `http://localhost:8000` on your phone.
2. **HTTPS Hosting / Tunnel (Any Phone)**: Serve the folder on any HTTPS host (e.g. GitHub Pages, Netlify, Cloudflare Pages) or expose your local server through an HTTPS tunnel (such as Cloudflare Tunnel or ngrok) and open the `https://...` URL on your phone.

### 2. 🎬 Step-by-Step Drawing Progression Studio (Replaces YouTube Video)
- **Interactive Stage Viewer**: 5 progressive vector stages showing exactly how each traditional artwork is constructed from raw foundation to finishing details.
- **Timelapse Player**: `[⏮ Prev Stage]` `[▶ Play Timelapse]` `[Next Stage ⏭]` automatically loops through the construction sequence.
- **Step Audio Narrator**: Listen to spoken instructions for any stage.

### 3. 🖌️ Buttery Smooth Canvas Cursor & Spline Curves
- **Smooth Cursor Ring**: Custom floating cursor indicator overlay displaying brush radius and active traditional color.
- **Midpoint Bézier Interpolation**: Silky smooth curve rendering with zero lag or jagged lines.
- **Folk Tools**: Fluid Brush, Fine Pen, Gond/Bhil Dots, Tribal Hatching, Eraser, Undo/Redo, and Ghost Tracing Guide.
- **Heritage Certificate PNG Export**: Exports your artwork with an ornate traditional Maharashtra border and date seal.

### 4. 🦚 Meet Your Kala Guru Companion ("Guru Mitra")
- **Friendly Art Guide Character**: Welcomes younger learners and beginners with cheerful encouragement:
  - *“Let's try this shape together!”*
  - *“You finished your first pattern—ready for the next challenge?”*
  - *“Would you like to hear the story behind this artwork?”*
- **Multilingual Web Speech Voice**: Real-time spoken guidance in **English**, **Hindi (हिंदी)**, and **Marathi (मराठी)** using the browser's native speech synthesis.
- **Cultural Storyteller**: Click *"Hear the Folk Story"* to explore authentic folklore behind each art form in English, Hindi, and Marathi.

### 5. 🛂 Kala Passport — Build a Personal Cultural-Art Collection
- **Personal Digital Passport**: Saved in browser `localStorage`.
- **Collectible Regional Stamps**: Collect ink stamps for all 12 Maharashtra cities (Nagpur, Amravati, Akola, Chandrapur, Yavatmal, Washim, Buldhana, Ratnagiri, Dharashiv, Nashik, Pune, Sambhajinagar).
- **Technique Badges**: Earn badges for discovering arts, trying paper webcam mode, mastering dots, tribal hatching, and exploring stories.
- **Personal Artwork Gallery**: Automatically archives your finished practice drawings with scores and certificates.

---

## 🔑 How to Add Your AI API Key (Optional)

To enable live Google Gemini Vision analysis directly in your browser:

1. Open **`config.js`** in Notepad or any text editor:
   ```javascript
   const CONFIG = {
     // Paste your Gemini API key inside the quotes below:
     AI_API_KEY: "YOUR_GEMINI_API_KEY_HERE",

     MODEL: "gemini-1.5-flash"
   };
   ```
2. Paste your API key (get a free key from [Google AI Studio](https://aistudio.google.com/)).
3. Save the file (`Ctrl + S`) and refresh `index.html` in your browser.

> **Offline Mode:** If `AI_API_KEY` is left blank, Kala Guru automatically uses its built-in art-specific style evaluator so you can practice on canvas or webcam paper and receive realistic feedback and scores right away without internet!

---

## 📂 Project Structure

Everything is neatly organized in **one folder**:
```
kala-guru/
├── index.html       <-- Main entry point (Home, City, Learn, Practice, Trace on Paper)
├── config.js        <-- Paste your AI API key here
├── arts.js          <-- Central data file: 7 cities, progression stages, folklore, stamps
├── canvas.js        <-- Smooth HTML5 canvas engine & floating brush cursor
├── ai.js            <-- Vision analysis, companion speech, chatbot
├── trace.js         <-- Trace on Paper camera overlay, line-art edge detector & capture
├── trace.css        <-- Mobile-first 100dvh responsive styling for Trace on Paper
├── app.js           <-- Multi-page router, progression player, Kala Passport
├── styles.css       <-- Cultural earthy theme & passport styling
├── images/          <-- High-quality SVG and JPG images for all 12 Maharashtra cities + logo.png
└── README.md        <-- Setup & user guide
```

---

## 🏛️ The 12 Maharashtra Cities & Folk Art Forms

1. **Nagpur** — *Chitari art* (Royal Maratha floral scrolls, auspicious peacocks, and temple banners)
2. **Amravati** — *Korku art* (Melghat tribal geometric chevrons, wooden carvings, and warrior totems)
3. **Akola** — *Terracotta art* (Sacred Pola bullocks, earthen vessels, and festive clay relief)
4. **Chandrapur** — *Gond art* (Concentric dots, sacred Mahua trees, and forest deer spirits)
5. **Yavatmal** — *Banjara art* (Lambani radial geometric mandalas and mirror medallions)
6. **Washim** — *Vatsagulma art* (Classical Vakataka royal fresco contours and lotus petal eyes)
7. **Buldhana** — *Bhil art* (Pithora sacred dotted steeds, harvest constellations, and earth deities)
8. **Ratnagiri** — *Kaavi art* (Konkan red-laterite and seashell-lime sgraffito temple murals)
9. **Dharashiv** — *Sohrai art* (Auspicious harvest murals with paired deer, elephants, and earth borders)
10. **Nashik** — *Warli Painting* (Sahyadri tribal stick geometry, Tarpa dance, and village harvest life)
11. **Pune** — *Peshwa painting* (18th-century Maratha Wada frescoes, cusped arches, and devotional murals)
12. **Sambhajinagar** — *Ajanta Mural painting* (UNESCO classical cave frescoes of Bodhisattva Padmapani and sacred lotuses)

*Coming soon in the dropdown: Wardha, Bhandara, Gondia, and Gadchiroli.*
