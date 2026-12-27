# Luxe HUD
**By Luxe Studios** · Free release · Built for **Qbox**

A fully customisable HUD with its own slanted Luxe look. Every player can move, resize, restyle and recolour every part in-game with `/hud`.

## Features
- **Speedometer:** Swoosh, Digital or Minimal styles. RPM, gear (R and N included), fuel, engine health and a mileage counter per vehicle. MPH or KM/H.
- **Status:** health, armour, hunger, thirst, stress, stamina, oxygen (only underwater) and voice (glows when you talk, shows your radio channel). Shown as tiles, bars or numbers.
- **Compass** (strip or round), **street and area**, **weapon and ammo**, **job, cash, bank and server ID**.
- **Vehicle lights and warnings:** indicators, hazards, seatbelt, headlights, engine warning, cruise and handbrake. Indicators are synced to other players (arrow keys by default).
- **Minimap frame** that matches the HUD, with sliders to fit it perfectly.
- **Smooth motion:** the compass, speed and RPM glide every frame.
- **Hides what you don't need:** speedo and warning lights only in vehicles, weapon only when armed, empty armour and full stamina hidden, and everything hidden in menus and the inventory.
- **`/togglehud`** hides everything at once, which is good for recording.
- **Editor (`/hud`):** drag to move, scroll to resize, choose a style per part, 6 colour presets or your own colours, HUD size, 5 ready-made layouts plus up to 10 saved layouts of your own, and share codes to swap layouts with friends.
- **Classic look** included if you prefer round dials and rings.
- **Built-in stress system** using the same events as qbx_hud (`hud:server:GainStress` / `hud:server:RelieveStress`), so your other scripts keep working.

## Requirements
- [qbx_core](https://github.com/Qbox-project/qbx_core)
- Optional: ox_inventory (weapon names, hiding in the inventory), pma-voice (voice and radio), qbx_seatbelt

## Install
1. Put the `luxe_hud` folder in your `resources` folder.
2. **Copy the square minimap texture:** take `squaremap.ytd` from `qbx_hud/stream/` and put it in `luxe_hud/stream/` (create the `stream` folder). This gives the minimap hard square edges.
3. **Turn off qbx_hud**, because two HUDs will clash. Remove it from your server.cfg or move it out of `[qbx]`.
4. Add `ensure luxe_hud` to your server.cfg, after `qbx_core`.
5. Restart the server and type `/hud` in-game.

## Config (`config.lua`)
| Setting | What it does |
|---|---|
| `Command` | Command to open the editor (default `hud`) |
| `ToggleCommand` / `ToggleKey` | Hide-everything command (default `togglehud`) and an optional key |
| `DefaultUnits` | `'mph'` or `'kmh'` for new players |
| `LockLayout` | `true` = players can't edit; everyone gets `default_layout.json` |
| `HideDefaultHud` | Hide GTA's own street name, cash and health bars |
| `IndicatorKeys` | Keys for left, right and hazards (`false` to turn off) |
| `HideInInventory` | Hide the HUD while the inventory is open |
| `Stress` | Turn stress on or off, set speed limits, shooting chance, effects and police immunity |

**One layout for everyone:** set up the HUD with `/hud`, open **Share layout**, copy the code into `default_layout.json`, then set `LockLayout = true` if players shouldn't change it.

## Exports
```lua
exports.luxe_hud:ToggleHud(false)      -- hide for a cutscene, true to show again
exports.luxe_hud:IsHudHidden()         -- true if hidden with /togglehud
exports.luxe_hud:SetSeatbelt(true)     -- for custom seatbelt scripts
exports.luxe_hud:SetCruise(true)       -- for custom cruise control scripts
exports.luxe_hud:OpenEditor()
-- server
exports.luxe_hud:GainStress(source, 5)
exports.luxe_hud:RelieveStress(source, 10)
```
The events `qbx_hud:client:hideHud` and `qbx_hud:client:showHud` also work.

## Support
Join the [Luxe Studios Discord](https://discord.gg/JJVaJTVBpk) for help, updates and more releases.

Free to use on your server. Please don't resell or reupload it as your own.
