import type { Rig } from './rig'

// Model-local targets are [right, height, rear, distance, orbit, camera height].
type Stop = {
  name: string
  text: string
  pose: [number, number, number, number, number, number]
  interior?: boolean
  switch?: keyof Rig
  on?: string
  off?: string
}
export const stops: Stop[] = [
  {
    name: 'Ram 2500 Rebel',
    text: 'Four amber LP6 lamps sit ahead of the stock grille. Look below for the hidden winch and red recovery hook, and along the passenger pillar for the snorkel.',
    pose: [0, 1.35, -2.37, 4.79, 2.69, 1.31],
    switch: 'lights',
    on: 'Lights off',
    off: 'Lights on',
  },
  {
    name: 'Wheels & suspension',
    text: '37-inch Toyo tires on 17-inch Method wheels. In Drive, tune tire pressure, engage the rear locker, or change how the Carli suspension responds to the road.',
    pose: [0.92, 0.81, -1.88, 2.81, 1.62, 0.74],
    switch: 'locker',
    on: 'Unlock rear axle',
    off: 'Lock rear axle',
  },
  {
    name: 'Above the cab',
    text: 'The Sherpa rack carries an 83 L case and a removable Starlink terminal. It draws power when active and can move away from the trees at camp.',
    pose: [0, 2.42, -0.94, 3.69, -2.77, 4.95],
    switch: 'link',
    on: 'Power down',
    off: 'Power up',
  },
  {
    name: 'Crew cab storage',
    text: 'The rear seats made way for a split drawer platform. The full setup carries a dog bed, a camera case and a separate freezer above it.',
    pose: [1.06, 1.18, 0.08, 2.47, 1.92, 1.942],
    switch: 'cab',
    on: 'Stow drawers',
    off: 'Pull drawers',
  },
  {
    name: 'Passenger-side lockers',
    text: 'The upper bays carry shower gear and cushions. The middle lid hinges down to form a bamboo worktop beneath the pass-through window.',
    pose: [1.15, 1.632, 1.865, 3.385, 1.226, 1.891],
    switch: 'lockers',
    on: 'Close lockers',
    off: 'Open lockers',
  },
  {
    name: 'Driver-side lockers',
    text: 'The cooking stove, spare water, portable fire pit and dog bed travel on this side. Above them, traction boards sit beside the water and shore power ports.',
    pose: [-1.15, 1.653, 1.886, 3.47, -1.21, 1.861],
    switch: 'lockers',
    on: 'Close lockers',
    off: 'Open lockers',
  },
  {
    name: 'Rear trundle',
    text: 'The long drawer holds the jump starter, table, tripod and folding solar panel. The drawer and six steps share the same space behind the truck.',
    pose: [0, 1.081, 3.72, 3.45, 0.313, 2.66],
    switch: 'trundle',
    on: 'Stow trundle',
    off: 'Pull trundle',
  },
  {
    name: 'Fleet pop-up',
    text: 'The roof travels low on the trail. At camp the fabric walls rise, the entry steps fold out, and the 270° awning shelters the kitchen and rear door.',
    pose: [0, 1.73, 1.69, 8.426, 0.503, 2.68],
  },
  {
    name: 'Solar & battery bank',
    text: 'The roof panel is rated at 200 W. The folding panel can add 130 W in full sun. Check Power for net charging, water and the two 135 Ah batteries.',
    pose: [0, 2.902, 0.761, 3.611, -0.708, 7.41],
    switch: 'portable',
    on: 'Stow panel',
    off: 'Deploy panel',
  },
  {
    name: 'Inside the Fleet',
    text: 'The birch galley has a sink, fridge and a 20-gallon tank. Pull out the bed platform and the two sofa cushions fill the gap beside the mattress.',
    pose: [0, 0, 0, 0, 0, 0],
    interior: true,
    switch: 'bed',
    on: 'Stow bed',
    off: 'Extend bed',
  },
]
