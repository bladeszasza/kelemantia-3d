# Kelemantia 3D

Interactive, walkable 3D reconstruction of the Roman fort at Iža (Izsa, Leányvár, Slovakia), part of the UNESCO World Heritage Site "Frontiers of the Roman Empire – The Danube Limes (Western Segment)".

**Open it: <https://bladeszasza.github.io/kelemantia-3d/>**

- Four periods: earth-and-timber camp (175–179), stone fort (c. 200), late Roman fort (c. 375), today
- Guided tour, first-person walk, removable roofs, time of day, finds to collect, quiz
- Limes map in five steps: the Roman Empire around 200, today's European Union, the World Heritage sections, the middle Danube, the fort and Brigetio
- AR on the phone, at the site or at home (experimental)
- An evidence view that separates excavated remains from reconstruction
- Seven languages: Hungarian, Slovak, English, German, Spanish, Dutch, Italian (`?lang=hu|sk|en|de|es|nl|it`)

The ground plan and dimensions follow published excavation results. Wall heights, roofs, the bridge and the figures are reconstruction. Sources are listed on the site and in `js/content.js`. This is not an official publication.

## AR

Open the site with `?ar=1` to go straight to the AR dialog. There are three modes:

| Mode | Devices | Position comes from |
| --- | --- | --- |
| Camera | iPhone and Android | GPS and compass, corrected by dragging the picture |
| Walk | iPhone and Android | motion tracking, aligned by standing at one or two gates |
| Tabletop | iPhone and Android | a surface you tap |

Motion tracking uses WebXR where the browser has it (Chrome on Android). Safari has no WebXR, so on iPhones `js/track.js` loads the XR Engine by Niantic Spatial (8th Wall, about 1.6 MB) from a CDN when the visitor starts one of these modes. Add `?ardebug=1` to show sensor, tracking and error readings on the screen.

`js/site.js` ties the model to the ground: the centre of the fort is 47.744779° N, 18.198960° E, and the model's −Z axis points to about 350° true. The outline was fitted to the walls in OpenStreetMap, with a median deviation of about 0.6 m.

The calculations were tested with simulated sensors, a WebXR emulator, and the XR Engine fed with an artificial camera image and artificial poses. Real motion tracking has not been tried on an iPhone yet, and AR has not been tried at the site. The camera image and the position never leave the device.

## Run locally

    node tools/serve.mjs

There is no build step. Three.js is loaded from a CDN. The model uses metres, with the origin at the centre of the fort. The camera and the sensors need HTTPS, so AR on a phone works only from the published site.

## XR Engine

This product includes the XR Engine software developed by Niantic Spatial, Inc. Copyright © 2026 Niantic Spatial, Inc. All rights reserved. It is closed source, provided without warranties and covered by its own [licence](https://github.com/8thwall/engine/blob/main/LICENSE), which allows use inside an application but not modification. It is not part of this repository. This site is not affiliated with or endorsed by Niantic Spatial. To remove the engine, delete `js/track.js` and the `engine()` method in `js/ar.js`.

## Map data

`js/geo.js` is a derived database, available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/):

- [Natural Earth](https://www.naturalearthdata.com), public domain: coastlines, countries, rivers
- [Ancient World Mapping Center](https://github.com/AWMC/geodata), ODbL 1.0: outline of the Roman Empire, Hadrian's Wall
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0: the Danube between Vienna and Budapest, the river banks and walls at Iža
