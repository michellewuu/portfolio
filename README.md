# Michelle Wu · Software & Computational Media

A static portfolio built with HTML, CSS and JavaScript. The opening is an interactive interpretation of *Posture of Stillness*. Movement disperses the figure, pausing brings it back, and scrolling gathers the grains into a three-diamond ornament.

## Run locally

From the repository root, run `python3 -m http.server 8456 --bind 127.0.0.1` and open [the local site](http://localhost:8456/). No build or package installation is required. Links are relative, so the site can also be served from a GitHub Pages subdirectory.

## Interactive work

- [Stillness](scripts/stillness.js) samples a hand-drawn silhouette. Canvas rendering stops at rest. With reduced motion enabled, the figure stays still.
- [Beyond the Image](archive/) connects two sites and six field records. [Scene geometry](archive/geometry.js) is shared between A-Frame and a lightweight Canvas renderer. Open `archive/?lite` to test the latter explicitly. Field photography is excluded.
- [Reverse Diffusion](diffusion/sketch.js) samples up to 2,000 points and stores 140 steps in typed arrays for playback and scrubbing. It starts with a sample portrait. The camera is opt-in, requires HTTPS or localhost and is stopped when the tab is hidden. Camera frames are processed locally.

## Portfolio

[Projects](projects.html) filters twelve works by medium. Individual pages are in [work](work/). Large films link to their original Google Drive players. Two shorter videos are served locally.

## Credits

Artwork and writing © Michelle Wu. The typography and diamond motif carry forward the artist's previous portfolio, inspired by Anders Norén's Davis theme. Third-party libraries retain their own licenses.

- [p5.js 1.11.13](https://github.com/processing/p5.js/tree/v1.11.13) · [LGPL 2.1](https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html)
- [A-Frame](https://aframe.io/) · [MIT](archive/assets/AFRAME-LICENSE.txt)
- [PT Serif](https://fonts.google.com/specimen/PT+Serif) · ParaType
