# One Night in Utah

[Play One Night in Utah](https://cozycamper.vercel.app)

A short, playable 3D overlanding trip for desktop and touch browsers. Cedar Pass is a fictional Utah canyon with two campsites. Try Sunrise Rim for the view through the camper door or Juniper Grove for the trail to the overlook.

## Take the trip

1. Choose **Start trip**, pick a campsite and press **Hit the road**. Drive with the arrows or select **Cruise** to follow the route. Drag the scene to look around.
2. Open **Truck → Tour → Start walkaround** to explore the vehicle. At the rear, pull the trundle out before the steps come down. In the last stop, try the bed without advancing the night.
3. Stop in the clearing. The rear door frames your morning view, so park with that in mind. Choose **Make camp**. Follow the orange prompts to raise the roof, deploy the steps, unfold the awning and open the bamboo worktop.
4. Slide the pass-through open for ingredients, make a skillet supper, light the portable fire pit and go inside. Extend the bed, sleep and watch the morning light come through the door. Pour coffee to finish.
5. Walk and take pictures along the way. The journal keeps up to 16 recent photos, including automatic snapshots, with a download link for each. It saves photos and an unfinished trip in this browser's local storage when available. Clearing site data removes them.

| Keyboard | Action |
| --- | --- |
| WASD or arrows | Drive or walk |
| Space | Toggle Cruise, or take a photo in camera mode |
| E or Enter | Use the main action |
| F / R | Explore on foot or return to the truck / reset to road |
| T / M | Truck / map |
| C / J | Camera / journal |
| Escape | Back or pause |

## From the tour to the game

The truck is an original stylized model based on [Drew Simms' rig walkthrough](https://www.youtube.com/watch?v=HNdhMWWkIO0). The chapter links below connect the reference to what you can try.

| Reference | In the prototype |
| --- | --- |
| [Ram 2500 Rebel](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=330s) and [suspension](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=600s) | Street, Desert and Crawl modes, tire pressure, rear locker, independent rear airbag controls and four wheel contact samples |
| [Lighting and rack](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=960s) and [rear cab](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=1500s) | Amber lamps, roof case, removable satellite terminal and slide-out cab storage |
| [Alu-Cab flatbed](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=1740s) and [worktop](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=1920s) | Side lockers, shower tent, folding bamboo counter beneath the window, stove and rear trundle |
| [Solar and folding steps](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=2250s) | 200 W roof panel, portable 130 W panel and six rear steps |
| [Four Wheel Campers Fleet interior](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=2370s) and [bed extension](https://www.youtube.com/watch?v=HNdhMWWkIO0&t=2538s) | Birch galley, sofa, sliding bed, 20-gallon tank, two 135 Ah batteries, fridge, heater, pump and inverter |

The reference provided visible details and some equipment ratings. Dimensions, handling, power loads and time are approximations for play. Some equipment is scenery or described in the tour, and grouped controls stand in for individual latches, tools and appliance controls. The game uses generated geometry and synthesized audio. It has no live campground, trail, satellite or account services. [Planning notes](FIRST_TRIP.md) describe the original trip concept and other video references.

## Development

Use Node.js 22.12 or later and a browser with WebGL 2.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Vite produces a static site in `dist/`. No API keys are needed. The route, vehicle and campsite are defined in `src/land.ts`, `src/truck.ts` and `src/camp.ts`. The power and airbag calculations are in `src/rig.ts`. The scene loop, interaction sequence, photo capture and local saves are in `src/main.ts`.
