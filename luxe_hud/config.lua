Config = {}

-- Command players type to open the HUD editor
Config.Command = 'hud'

-- Command that hides the whole HUD and minimap (type it again to bring it back)
Config.ToggleCommand = 'togglehud'
-- Optional key for it, e.g. 'F7' (players can also set one in Settings > Key Bindings > FiveM)
Config.ToggleKey = ''

-- Speed units for new players: 'mph' or 'kmh' (players can change it in the editor)
Config.DefaultUnits = 'mph'

-- true = players can't edit the HUD; everyone gets default_layout.json
Config.LockLayout = false

-- Only show the HUD after the player has picked a character
Config.ShowOnlyWhenLoggedIn = true

-- Hide GTA's own street name, vehicle name, cash and the health bars under the minimap
Config.HideDefaultHud = true

-- Indicator keys (players can rebind in Settings > Key Bindings > FiveM). Set a key to false to turn it off.
Config.IndicatorKeys = {
    left = 'LEFT',
    right = 'RIGHT',
    hazard = 'UP',
}

-- How often the HUD updates, in milliseconds
Config.UpdateRate = {
    vehicle = 50,
    foot = 100,
}

-- Hide the HUD while the inventory is open
Config.HideInInventory = true

-- Stress (replaces the stress system from qbx_hud, same events)
Config.Stress = {
    enabled = true,
    notify = false,          -- show a notification when stress goes up or down
    ignorePolice = true,     -- police (job type 'leo') don't gain stress
    speedingMph = 110,       -- driving faster than this adds stress (with seatbelt)
    speedingMphNoBelt = 70,  -- without seatbelt
    shootingChance = 0.1,    -- chance per shot to gain stress
    effectsFrom = 50,        -- screen shake and blur start at this stress level
    ignoreWeapons = { `WEAPON_STUNGUN`, `WEAPON_PETROLCAN`, `WEAPON_FIREEXTINGUISHER`, `WEAPON_SNOWBALL`, `WEAPON_BALL`, `WEAPON_FLARE` },
}
