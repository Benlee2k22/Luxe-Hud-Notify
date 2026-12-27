# Luxe Notify
**By Luxe Studios** · Free release · Standalone, works with any framework

Notifications, a progress bar and an interaction prompt in the slanted Luxe style. Use it in your own scripts with one line.

## Features
- **Notifications:** success, error, info, warning, police, money, phone and vehicle. Each has a colour stripe, an icon and a countdown line. The same message twice shows as **x2** instead of stacking. Includes sounds, GTA colour codes (`~g~`, `~n~`) and 5 screen positions.
- **Progress bar:** striped bar with a percentage that turns green when finished and red when cancelled. Players can cancel with **X**, and you can lock movement, driving, shooting or the mouse while it runs. Optional animation, scenario or props, which are cleaned up afterwards.
- **Interaction prompt:** `[E] Open garage` style, on the left, right or bottom.
- Scales with screen size.

## Install
1. Put the `luxe_notify` folder in your `resources` folder.
2. Add `ensure luxe_notify` to your server.cfg.
3. Want to try it? Set `Config.TestCommand = true`, restart, then use `/luxetest notify`, `/luxetest progress` and `/luxetest text`.

## Config (`config.lua`)
| Setting | What it does |
|---|---|
| `Accent` | Main colour (default Luxe pink) |
| `Position` | `top-right`, `top-left`, `top-center`, `right` or `left` |
| `MaxNotifications` | Most on screen at once |
| `DefaultDuration` | How long a notification stays (ms) |
| `Sounds` | Play a sound with notifications |
| `CancelKey` | Key to cancel a progress bar (73 = X) |
| `TextUIPosition` | `left`, `right` or `bottom` |

## Usage
```lua
-- notifications (client)
exports.luxe_notify:Notify('Vehicle stored', 'success')
exports.luxe_notify:Notify('Not enough money', 'error', 4000)
exports.luxe_notify:Notify({ title = '10-90', text = 'Bank robbery at Fleeca', type = 'police', duration = 8000 })

-- notifications (server)
exports.luxe_notify:Notify(source, 'You got paid $500', 'money')
TriggerClientEvent('luxe_notify:notify', source, 'Hello', 'info')

-- progress bar: waits, returns true if finished, false if cancelled
local done = exports.luxe_notify:Progress({
    label = 'Lockpicking...',
    duration = 6000,
    canCancel = true,
    disable = { move = true, car = true, combat = true, mouse = false },
    anim = { dict = 'mp_arresting', clip = 'a_uncuff', flag = 49 },   -- or { scenario = 'PROP_HUMAN_BUM_BIN' }
    prop = { model = 'prop_tool_screwdvr01', bone = 57005, pos = vec3(0.1, 0.0, 0.0), rot = vec3(0.0, 0.0, 0.0) },
})

-- callback version
exports.luxe_notify:ProgressCb({ label = 'Searching...', duration = 4000 }, function(done) end)
exports.luxe_notify:IsProgressActive()
exports.luxe_notify:CancelProgress()

-- interaction prompt
exports.luxe_notify:ShowTextUI('[E] Open garage')
exports.luxe_notify:ShowTextUI('Open garage', { key = 'E', position = 'right' })
exports.luxe_notify:HideTextUI()
```

## Support
Join the [Luxe Studios Discord](https://discord.gg/JJVaJTVBpk) for help, updates and more releases.

Free to use on your server. Please don't resell or reupload it as your own.
