# Luxe HUD + Luxe Notify
**By Luxe Studios** · Free FiveM release · [Join the Discord](https://discord.gg/JJVaJTVBpk)

Two scripts with one look: a fully customisable HUD built for **Qbox**, and standalone notifications, progress bar and interaction prompt.

![Luxe HUD](media/luxe-hud.png)
![Luxe Notify](media/luxe-notify.png)

## What's inside
| Folder | What it is | Needs |
|---|---|---|
| [`luxe_hud`](luxe_hud) | Speedo, status, compass, street, weapon, job and money, vehicle warnings and a matching minimap frame. Players edit everything in-game with `/hud`. | Qbox (`qbx_core`) |
| [`luxe_notify`](luxe_notify) | Notifications, progress bar and `[E]` prompts with one-line exports | Nothing (works with any framework) |

## Quick install
1. Download this repo (**Code → Download ZIP**) and put `luxe_hud` and `luxe_notify` in your `resources` folder.
2. **Luxe HUD:** copy `squaremap.ytd` from `qbx_hud/stream/` into `luxe_hud/stream/`, then turn off `qbx_hud`.
3. Add to your `server.cfg`, after `qbx_core`:
   ```
   ensure luxe_notify
   ensure luxe_hud
   ```
4. Restart the server and type `/hud` in-game.

Full setup, config options and exports are in each folder's README:
- [Luxe HUD README](luxe_hud/README.md)
- [Luxe Notify README](luxe_notify/README.md)

## Support
Join the [Luxe Studios Discord](https://discord.gg/JJVaJTVBpk) for help, updates and more releases.

Free to use on your server. Please don't resell or reupload it as your own.
