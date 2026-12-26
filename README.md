# Kelemantia 3D

Interactive, walkable 3D reconstruction of the Roman fort at Iža (Izsa, Leányvár, Slovakia), part of the UNESCO World Heritage Site "Frontiers of the Roman Empire – The Danube Limes (Western Segment)".

- Four periods: earth-and-timber camp (175–179), stone fort (c. 200), late Roman fort (c. 375), today
- Guided tour, first-person walk, removable roofs, time of day, finds to collect, quiz
- An evidence view that separates excavated remains from reconstruction
- Seven languages: Hungarian, Slovak, English, German, Spanish, Dutch, Italian (`?lang=hu|sk|en|de|es|nl|it`)

The ground plan and dimensions follow published excavation results. Wall heights, roofs, the bridge and the figures are reconstruction. Sources are listed on the site and in `js/content.js`. This is not an official publication.

## Run locally

    node tools/serve.mjs

There is no build step. Three.js is loaded from a CDN. The model uses metres, with north at −Z and the origin at the centre of the fort.
