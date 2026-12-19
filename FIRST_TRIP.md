# Cozy Camper — one night on the rim

**Can a player get attached to a campsite in ten minutes?** Give them a truck, a fork in the road, and enough daylight to find out. When they wake up, the view through the camper door depends on where they parked and which way they pointed the truck.

## What the films suggest

These notes come from visual samples of four Drew Simms films. The timestamps link to the sequences that informed each design idea. The ideas in the last column are proposals for the game.

| Film | What happens on screen | What the player could do |
| --- | --- | --- |
| [Epic Camp Spot in Utah · 4:41](https://www.youtube.com/watch?v=Z7XKq5m4-0g&t=281s) | The Jeep is in the shade while the traveler stands at the opening between trees. The canyon stretches well beyond the vehicle. | Leave the truck and walk the last few steps to scout the view. Give the player a reason to move the truck again. |
| [Utah · 8:20](https://www.youtube.com/watch?v=Z7XKq5m4-0g&t=500s) and [11:26](https://www.youtube.com/watch?v=Z7XKq5m4-0g&t=686s) | Tomatoes fill the frame in a hot skillet. Later, a shaft of light reaches the mesas under a cloud bank. | Cook one meal at the tailgate. Let the light change while the player cooks, with the option to put the pan down and take a photo. |
| [Utah · 15:24](https://www.youtube.com/watch?v=Z7XKq5m4-0g&t=924s) | From bed, feet and boots frame the canyon outside. | Open the hatch from inside. Use the actual campsite and vehicle orientation for the reveal. Let the player linger. |
| [3 Months in Alaska · 6:22](https://www.youtube.com/watch?v=GRhcQV1Rvg4&t=382s) and [6:42](https://www.youtube.com/watch?v=GRhcQV1Rvg4&t=402s) | A moving rear view over wet gravel gives way to a stationary side view of the pickup in deep water. | Let the player set a tripod, drive past it, and see the result later. Keep the driving camera predictable under player control. Save water crossings for a later trip. |
| [Alaska · 1:18:44](https://www.youtube.com/watch?v=GRhcQV1Rvg4&t=4724s) and [1:39:50](https://www.youtube.com/watch?v=GRhcQV1Rvg4&t=5990s) | The open camper doorway frames a ridge. Later the camera lingers on wet pebbles, then opens out to a misty shore. | Reward the player for looking closely. Give the foreground at each camp as much attention as the horizon. |
| [Jeep snowstorm · 4:42](https://www.youtube.com/watch?v=dCD1VpBMk90&t=282s), [18:38](https://www.youtube.com/watch?v=dCD1VpBMk90&t=1118s) and [28:22](https://www.youtube.com/watch?v=dCD1VpBMk90&t=1702s) | Snow fills the track, coffee pours against a white background, and snow piles around the rear of the Jeep. | For a winter trip, make overnight snowfall visible on the truck and yesterday’s tire tracks. Give the player time to make coffee before departure. |
| [Custom truck camper · 10:46](https://www.youtube.com/watch?v=5yJA3BX-JZo&t=646s), [18:23](https://www.youtube.com/watch?v=5yJA3BX-JZo&t=1103s) and [32:33](https://www.youtube.com/watch?v=5yJA3BX-JZo&t=1953s) | A small truck sits among snow-covered trees. Warm light falls on a pizza in progress and, the next morning, a candle and scale. | Make the camper a familiar place. Keep each utensil in a consistent spot and let a few objects carry over between trips. |

The [Over the Hill gallery](https://www.funselektor.com/overthehill#gallery) shows how a small vehicle stays visible against broad areas of color. For this game, try dusty red cliffs fading to violet, dark junipers framing the road, and a warm lamp inside an original camper. Spend the detail budget on the tires, stove, bedding, and door hardware. Those are the things players see from inches away.

## A ten-minute trip through a fictional Utah canyon

1. **Pick a spot.** An offline map shows two original listings. A sheltered grove is easy to reach and has a short footpath to a lookout. A rough spur leads to an exposed rim where sunrise is visible from bed. Mark roads and footpaths separately.
2. **Read the road.** A rocky step asks the driver to choose a line. Slow down and feel each wheel climb. A reset returns the truck to firm ground if it tips. There is no timer.
3. **Make camp.** Walk the site, reposition the truck, open the rear kitchen, and cook one skillet meal. Let the wind die down behind the trees. Give the player an uninterrupted moment at dusk.
4. **Wake up.** Keep the truck exactly where it was. Open the door from bed. At the grove, walk out to see dawn. On the rim, watch the light arrive from under the covers.
5. **Keep three photos.** Choose a road shot, a camp detail, and a morning landscape for a trip journal stored on the device. A later release could turn these into a short film.

**The first playtest** should let players discover the two different views for themselves. Watch whether anyone gets out to scout, reverses to improve the framing, waits for better light, or returns to try the other camp. If everyone just follows markers to the end, improve the view, the controls, or the choice between sites before adding another map.

## Effort and risks

These are cumulative planning estimates from a blank project. The first three assume one experienced full-time web/3D developer using Astra, existing or licensed base assets, single-player desktop browsers and no live services. The ranges exclude partnership negotiations.

| Milestone | Estimate | Evidence to look for |
| --- | --- | --- |
| Driving test | 1–3 days | Steer a rough truck over one step, park it, switch into bed, and see the right view. |
| Complete rough trip | 2–4 weeks | Both camps, walking, one cooking interaction, sunset, sleep, morning, photos and restart all work. |
| Polished ten-minute demo | 6–10 weeks | Original art direction, tuned suspension, camera collision, sound, transitions and stable performance on target laptops. |
| Several polished regions, vehicles, creator trips and a repeatable map pipeline | 12–24+ months with a small team | New routes can be imported, art-directed, driven end to end and tested. Scope mobile browsers, multiplayer and live provider integrations separately. |

Use [Three.js](https://threejs.org/docs/pages/WebGLRenderer) with TypeScript for the scene and [Rapier’s vehicle controller](https://rapier.rs/javascript3d/classes/DynamicRayCastVehicleController.html) as a starting point for suspension. [OpenAI’s Afterlight project](https://developers.openai.com/blog/building-afterlight-with-astra) is a useful example of iterating on browser lighting with GPT-6.3 Astra. An outdoor driving game adds long sightlines, changing light and continuous movement. Test the busiest stretch on a named laptop early. Target a steady 30 fps or better at 1080p first, then aim for 60. Record frame times, load size and visible hitches alongside visual feedback.

## Where the map could come from

| Layer | Starting point | Design work that remains |
| --- | --- | --- |
| Landforms | [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) | Crop one valley, simplify distant ridges and sculpt the driving surface by hand. |
| Driving | [US Forest Service motor vehicle routes](https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_MVUM_02/MapServer) | Filter by vehicle type and season where covered. A line on a map supplies no suspension bumps, rut depth or turn radius. |
| Walking | [Forest Service trail data](https://data.fs.usda.gov/geodata/edw/datasets.php?xmlKeyword=trails) | Choose a short walk with a payoff that is hard to see from the road. |
| Campgrounds | [Recreation.gov data use](https://www.recreation.gov/use-our-data) and [RIDB downloads](https://ridb.recreation.gov/download) | Use covered federal sites as references. Invent the two prototype camps and write original notes. |

Keep fictional gameplay maps separate from real-world navigation. [AllTrails](https://www.alltrails.com/terms) and [The Dyrt](https://thedyrt.com/magazine/terms-of-use/) restrict reuse under their standard terms. Pursue specific permissions for commercial data integrations. Simms credits The Dyrt for the campsites in [his Alaska film](https://www.youtube.com/watch?v=GRhcQV1Rvg4). That suggests a natural future collaboration around route choices, field notes and photography assignments. Start with a fictional filmmaker and original assets.

## Starter prompt for GPT-6.3 Astra

> Build the first driving test for Cozy Camper as a single-player desktop browser game in TypeScript, Three.js and Rapier. Make one original, stylized high-desert canyon at dusk. Put a drivable camper pickup on a dirt road that forks toward a sheltered grove and an open rim. Use simple original geometry, readable silhouettes, layered atmospheric haze, broad shadows and warm cabin lighting. Prioritize the feeling of a heavy truck crawling over a rocky step, a stable follow camera and an easy reset.
>
> Let me park anywhere in either clearing. When I press a key to sleep, advance the lighting to sunrise and put the camera inside the camper looking out through its open rear door. Derive the camera transform from the actual parked truck. If I reverse into the same clearing, I must see a different view. Let me return to driving and try again. Keep the first build local, with no account, external data service, creator likeness, or backend.
>
> Test both approaches, reversing, stopping on a slope, reset and waking up. Compare screenshots from two parking angles at the same spot. Report the browser, resolution, observed frame rate, and anything you could not verify. Stop after that test so we can judge the driving and the morning view before expanding the game.
