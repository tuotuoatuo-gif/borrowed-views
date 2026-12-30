# Borrowed Views · 借景

**One Window, Eight Worlds** &nbsp; / &nbsp; 3.1.2 &nbsp; / &nbsp; Tuotuo Miniatures · 模型幼稚园

[Play in your browser](https://borrowed-views-eight-worlds.tuotuoatuo.chatgpt.site/) · [Watch the 30-second demo](https://x.com/atuotuotuo1/status/2138150473022791828) · [Astra Games #2587](https://astra-games.ycombinator.com/g/borrowed-views-one-window-eight-worlds-1zv)

![Fireflies trace the garden window in the Moonlit Grove.](grove.jpg)

In a Jiangnan garden, a window borrows a view from the other side of the wall. Here you can step through it. In the first grove, hold **E** and turn. The fireflies draw the window you just walked through, then follow your gaze. Let go to scatter them among the trees.

## Run locally

Download the repository, extract it and open **index.html** in a browser with WebGL 2 enabled. Keep the files together. The game runs offline with no package installation, account or server. Sound starts when you turn it on.

This public edition contains the eight landscapes, interactions, shaders and bilingual interface from 3.1.2. Its window is built in code from curves and triangular facets. The frame in the competition video has different tracery. All the files needed to play this edition are here.

| At the window | Inside a painting |
| --- | --- |
| Drag or press **1–8** to select a view. **Enter** steps inside. | **WASD** walks. Click **Look around** or choose **Camera → Drag**. |
| **Q** opens the seal album. Save your collection as a print at any time. | **E** performs the local gesture. Press **X** for the exploded view or **R** to return. |
| **I** switches English and Chinese. **M** toggles sound. | On touch screens, use the stick to walk, drag to look, and tap or hold the action card. |

Feed koi, ring a bell, stir osmanthus blossoms, pour tea, fly a kite, stamp a scroll, gather fireflies and float a lantern. Each gesture leaves one seal in this browser.

## Read the code

- [window.js](window.js) builds a four-petal opening, a recessed lattice, stone edges and a tiled eave. Start at `createGardenWall`.
- [landscapes.js](landscapes.js) builds the terrain, architecture, vegetation and water. See `makePool` for reflections and `makeBamboo` for the courtyard foliage.
- [game.js](game.js) connects the camera, gestures and seal album. Follow `runSequence` through the opening, then `glowGame` for the fireflies. `setLanguage` updates the interface without resetting the scene.
- [index.html](index.html) and [garden.css](garden.css) contain the interface. [media.js](media.js) packages six images and the garden recording for offline use.
- [PROMPTS.txt](PROMPTS.txt) collects the original creative directions and their English adaptation. The project was built with Astra in Codex, Three.js and Web Audio.

## Credits

Ink panels draw on works by Ni Zan and Wen Zhengming in The Metropolitan Museum of Art’s Open Access collection. See [41154](https://www.metmuseum.org/art/collection/search/41154), [44601](https://www.metmuseum.org/art/collection/search/44601) and [39536](https://www.metmuseum.org/art/collection/search/39536).

The ambient track blends three CC0 recordings from Freesound. [rasfrecci_w_donna](https://freesound.org/people/rasfrecci_w_donna/sounds/347014/) recorded a Shanghai park. [feeshy](https://freesound.org/people/feeshy/sounds/402824/) recorded a tea garden and [pond](https://freesound.org/people/feeshy/sounds/402826/) in Hangzhou. Gesture sounds are synthesized in the browser.

[Three.js](https://threejs.org/) is distributed under the MIT license included in [three.min.js](three.min.js). Third-party materials retain their respective terms. Original work © 2026 Tuotuo Miniatures. This source publication grants no additional license to the studio’s designs or production assets.

