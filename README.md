# JRO Appliance Card

[![Version](https://img.shields.io/github/v/release/julienRobertJob/jro-appliance-card?style=for-the-badge)](https://github.com/julienRobertJob/jro-appliance-card/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-lightgrey.svg?style=for-the-badge)](LICENSE)
[![Checks](https://img.shields.io/github/actions/workflow/status/julienRobertJob/jro-appliance-card/validate.yml?style=for-the-badge&label=checks)](https://github.com/julienRobertJob/jro-appliance-card/actions/workflows/validate.yml)

A compact Home Assistant card that follows a washer, dryer or dishwasher from a power-metering plug. Companion of [jro-room-card](https://github.com/julienRobertJob/jro-room-card): same layout, same badges.

No dependencies: no Mushroom, no card_mod.

[Français](README.fr.md)

[![HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=julienRobertJob&repository=jro-appliance-card&category=plugin)

![The four states, dark theme](docs/images/appliance-states-dark-desktop.png)

## Features

- **Three appliances**, each with its own animated icon while running.
- **State at a glance**: running, done, idle, plug off.
- **Duration, power and start time** during the cycle, **end time** afterwards.
- **Halo and bottom line** while running (`halo: false` removes the halo).
- **Optional power graph**.
- **Safe**: tapping opens details and never switches the plug off.
- Visual editor, English and French, light and dark themes, `prefers-reduced-motion`.

## States

| State | Color | Big value | Badges |
|---|---|---|---|
| Running | blue `#008cff` | duration | power, start time |
| Done | green `#2e9e5b` | end time | Done |
| Idle | theme grey | Idle | none |
| Plug off | theme grey | Off | none |

![Light theme](docs/images/appliance-states-light-desktop.png)

![With the graph](docs/images/appliance-graph-dark-desktop.png)

![On a phone](docs/images/appliance-states-dark-phone.png)

## Installation

### HACS (recommended)

Use the button above, or add `https://github.com/julienRobertJob/jro-appliance-card` as a custom repository of type **Dashboard**, download the card and reload the browser.

### Manual

Copy `jro-appliance-card.js` to `/config/www/`, add the resource `/local/jro-appliance-card.js` (**JavaScript module**) and reload.

## Usage

```yaml
type: custom:jro-appliance-card
appliance: washer
power: sensor.washer_power
switch: switch.washer
running: input_boolean.washer_running
```

Only `power` is required. See [`examples/`](examples).

## Options

| Option | Default | Description |
|---|---|---|
| `power` | **required** | Power sensor, in W. |
| `appliance` | `washer` | `washer`, `dryer` or `dishwasher`. |
| `name` | appliance name | Displayed name. |
| `running` | – | `input_boolean` on during the cycle. |
| `switch` | – | The plug, to show "Off". |
| `threshold` | `1` | Threshold in W, only used without `running`. |
| `done_hours` | `3` | How long "Done" stays. |
| `halo` | `true` | Halo while running. |
| `graph` | `false` | Power graph. |
| `graph_hours` | `3` | Hours in the graph. |

The visual editor does not include `threshold`, `done_hours` or `graph_hours`.

## Detecting the end of a cycle

The card shows the state, it does not detect it for you. Pauses make the power drop, so use an `input_boolean`, turned on by an automation at start and off like this (adjust the values to your machine):

```yaml
triggers:
  - trigger: numeric_state
    entity_id: sensor.washer_power
    below: 5
    for: "00:05:00"
conditions:
  - condition: state
    entity_id: input_boolean.washer_running
    state: "on"
actions:
  - action: input_boolean.turn_off
    target:
      entity_id: input_boolean.washer_running
```

## Limits

- Without `running` there is no duration or end time, and the state follows cycle pauses.
- A Home Assistant restart resets the duration.
- "Done" requires more than 10 W measured within 90 minutes before the end, inside the `graph_hours` window.
- Dryer and dishwasher are **not yet tested** on real appliances.

## Troubleshooting

**Custom element doesn't exist**: check the resource, then clear the cache (Ctrl+F5, or the frontend cache in the mobile app).

**The card stays on "Running"**: `running` is still on; check your automation traces.

## Development

A single file, no build. Screenshots: [`tools/screenshots`](tools/screenshots/README.md). Releasing: [`RELEASING.md`](RELEASING.md).

## License

[MIT](LICENSE)
