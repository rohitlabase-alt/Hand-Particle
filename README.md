# Hand Particle ✨

**Hand Particle** is a small web demo that renders particle effects and interactions using JavaScript. The project includes simple hand/mouse interaction logic in `hand.js`, particle rendering in `app.js`, and the HTML entry point `index.html`.

---

## Quick Start ✅

Requirements:
- Modern browser (Chrome, Edge, Firefox)
- (Optional) VS Code Live Server or a simple static server

Run locally:
1. Open `index.html` directly in your browser, or
2. Serve the folder and open http://localhost:8000
   - Python: `python -m http.server 8000`
   - Node (http-server): `npx http-server -p 8000`


## Development 🔧

- Edit `hand.js` to change hand/mouse input behavior.
- Edit `app.js` for particle rendering and visual effects.
- Use the browser devtools to inspect and tweak behavior in real time.


## File Structure

- `index.html` — main HTML file
- `app.js` — particle rendering & main loop
- `hand.js` — input/hand tracking logic


## Screenshot / Demo 🖼️

![Hand Particle demo](assets/screenshot.svg)

You can replace `assets/screenshot.svg` with your own screenshot or GIF; the README will render it automatically.


## Troubleshooting ⚠️

- If using webcam-based tracking, allow camera permissions when prompted.
- If assets fail to load, run a local server instead of opening the file directly.


## Contributing 💡

Contributions, bug reports, and suggestions are welcome — please open an issue or submit a PR.


## License

MIT License — feel free to reuse and modify.
