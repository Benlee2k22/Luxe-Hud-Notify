-- Luxe HUD - client
local nuiReady, editing, shown = false, false, nil
local hiddenByScript = false
local hiddenByPlayer = false
local minimapMode = 'vehicle'
local seatbeltLocal, cruiseOn = false, false
local PD = {}
local lastP, lastV = {}, {}
local lastMM = ''
local street = { name = '', cross = '', zone = '', at = 0 }
local odo = { plate = nil, miles = 0, lastPos = nil, savedAt = 0 }

local function send(t, d) SendNUIMessage({ t = t, d = d }) end

-- ---------- player data (Qbox) ----------
local function loadPlayerData()
    local ok, data = pcall(function() return exports.qbx_core:GetPlayerData() end)
    if ok and type(data) == 'table' then PD = data end
end

RegisterNetEvent('QBCore:Client:OnPlayerLoaded', loadPlayerData)
RegisterNetEvent('QBCore:Player:SetPlayerData', function(val) PD = val or {} end)
RegisterNetEvent('QBCore:Client:OnPlayerUnload', function() PD = {} end)
RegisterNetEvent('hud:client:UpdateNeeds', function(hunger, thirst)
    PD.metadata = PD.metadata or {}
    PD.metadata.hunger, PD.metadata.thirst = hunger, thirst
end)
RegisterNetEvent('hud:client:UpdateStress', function(stress)
    PD.metadata = PD.metadata or {}
    PD.metadata.stress = stress
end)
RegisterNetEvent('seatbelt:client:ToggleSeatbelt', function() seatbeltLocal = not seatbeltLocal end)
RegisterNetEvent('seatbelt:client:ToggleCruise', function() cruiseOn = not cruiseOn end)
local inInventory = false
RegisterNetEvent('qbx_hud:client:hideHud', function() hiddenByScript = true end)
RegisterNetEvent('qbx_hud:client:showHud', function() hiddenByScript = false end)
RegisterNetEvent('luxe_hud:client:inventory', function(state) inInventory = state and true or false end)

-- ---------- NUI ----------
RegisterNUICallback('ready', function(_, cb)
    nuiReady = true
    local raw = LoadResourceFile(GetCurrentResourceName(), 'default_layout.json')
    local serverDefault = raw and json.decode(raw) or nil
    if type(serverDefault) ~= 'table' or next(serverDefault) == nil then serverDefault = nil end
    local saved = GetResourceKvpString('luxe_hud_settings')
    SendNUIMessage({
        t = 'init',
        settings = (not Config.LockLayout and saved) and json.decode(saved) or nil,
        serverDefault = serverDefault,
        locked = Config.LockLayout,
        units = Config.DefaultUnits,
    })
    lastP, lastV, shown, lastMM = {}, {}, nil, ''
    cb({})
end)

RegisterNUICallback('save', function(data, cb)
    if data and data.settings then
        SetResourceKvp('luxe_hud_settings', json.encode(data.settings))
        minimapMode = data.settings.minimap or minimapMode
    end
    cb({})
end)

RegisterNUICallback('close', function(_, cb)
    editing = false
    SetNuiFocus(false, false)
    cb({})
end)

RegisterNUICallback('minimap', function(data, cb)
    minimapMode = data and data.mode or 'vehicle'
    cb({})
end)

RegisterCommand(Config.Command, function()
    if not nuiReady or editing then return end
    editing = true
    SetNuiFocus(true, true)
    SendNUIMessage({ t = 'edit' })
end, false)

CreateThread(function()
    Wait(1000)
    TriggerEvent('chat:addSuggestion', '/' .. Config.Command, 'Move, resize and recolour your HUD')
end)

-- ---------- hide everything (for recording) ----------
RegisterCommand(Config.ToggleCommand, function()
    hiddenByPlayer = not hiddenByPlayer
    if hiddenByPlayer then
        CreateThread(function()
            while hiddenByPlayer do
                HideHudAndRadarThisFrame()
                Wait(0)
            end
        end)
    end
end, false)
RegisterKeyMapping(Config.ToggleCommand, 'Show / hide the whole HUD', 'keyboard', Config.ToggleKey or '')
CreateThread(function()
    Wait(1000)
    TriggerEvent('chat:addSuggestion', '/' .. Config.ToggleCommand, 'Hide or show the whole HUD and minimap')
end)
exports('IsHudHidden', function() return hiddenByPlayer end)
-- used by luxe_promo to show off the HUD; nothing it does is saved
exports('Promo', function(cmd, arg) SendNUIMessage({ t = 'promo', cmd = cmd, arg = arg }) end)

-- ---------- exports for other scripts ----------
exports('ToggleHud', function(state) hiddenByScript = not state end)
exports('SetSeatbelt', function(state) seatbeltLocal = state and true or false end)
exports('SetCruise', function(state) cruiseOn = state and true or false end)
exports('OpenEditor', function() ExecuteCommand(Config.Command) end)

-- ---------- helpers ----------
local function round(n) return math.floor((n or 0) + 0.5) end
local function clamp(n, a, b) return math.max(a, math.min(b, n)) end

local function diff(new, old)
    local out, changed = {}, false
    for k, v in pairs(new) do
        local a = type(v) == 'table' and json.encode(v) or v
        local b = type(old[k]) == 'table' and json.encode(old[k]) or old[k]
        if a ~= b then out[k] = v; changed = true end
    end
    if new.weapon == nil and old.weapon ~= nil then out.weapon = false; changed = true end
    return changed and out or nil
end

local function weaponInfo(ped)
    local hash = GetSelectedPedWeapon(ped)
    if hash == `WEAPON_UNARMED` or not IsPedArmed(ped, 4) then return nil end
    local name = 'Weapon'
    local ok, cur = pcall(function() return exports.ox_inventory:getCurrentWeapon() end)
    if ok and type(cur) == 'table' and cur.label then name = cur.label end
    local _, clip = GetAmmoInClip(ped, hash)
    local total = GetAmmoInPedWeapon(ped, hash)
    return { name = name, clip = clip or 0, total = math.max(0, (total or 0) - (clip or 0)), max = GetMaxAmmoInClip(ped, hash, true) }
end

local function playerState(ped)
    local pid = PlayerId()
    local st = LocalPlayer.state
    local md = PD.metadata or {}
    local maxHp = math.max(1, GetEntityMaxHealth(ped) - 100)
    local underwater = IsPedSwimmingUnderWater(ped)
    local coords = GetEntityCoords(ped)
    local now = GetGameTimer()

    if now - street.at > 500 then
        local s1, s2 = GetStreetNameAtCoord(coords.x, coords.y, coords.z)
        street.name = GetStreetNameFromHashKey(s1)
        street.cross = s2 ~= 0 and GetStreetNameFromHashKey(s2) or ''
        street.zone = GetLabelText(GetNameOfZone(coords.x, coords.y, coords.z))
        street.at = now
    end

    local rot = GetGameplayCamRot(2)
    local prox = st.proximity
    return {
        health = clamp(round((GetEntityHealth(ped) - 100) / maxHp * 100), 0, 100),
        armour = GetPedArmour(ped),
        hunger = round(st.hunger or md.hunger or 100),
        thirst = round(st.thirst or md.thirst or 100),
        stress = round(st.stress or md.stress or 0),
        stamina = round(100 - GetPlayerSprintStaminaRemaining(pid)),
        underwater = underwater,
        oxygen = underwater and clamp(round(GetPlayerUnderwaterTimeRemaining(pid) * 10), 0, 100) or 100,
        talking = NetworkIsPlayerTalking(pid),
        voiceMode = (type(prox) == 'table' and prox.index) or 2,
        radio = st.radioChannel or 0,
        job = PD.job and PD.job.label or 'Unemployed',
        grade = PD.job and PD.job.grade and PD.job.grade.name or '',
        cash = PD.money and PD.money.cash or 0,
        bank = PD.money and PD.money.bank or 0,
        id = GetPlayerServerId(pid),
        heading = math.floor(((360.0 - rot.z) % 360.0) * 10) / 10,
        street = street.name,
        cross = street.cross,
        zone = street.zone,
        weapon = weaponInfo(ped),
        dead = IsEntityDead(ped) or md.isdead == true or md.inlaststand == true,
    }
end

local function vehicleKind(veh)
    local c = GetVehicleClass(veh)
    if c == 8 then return 'bike' elseif c == 13 then return 'cycle' elseif c == 14 then return 'boat'
    elseif c == 15 or c == 16 then return 'air' end
    return 'car'
end

local function trackOdometer(veh, isDriver)
    local plate = GetVehicleNumberPlateText(veh):gsub('%s+', '')
    if odo.plate ~= plate then
        if odo.plate then SetResourceKvpFloat('luxe_hud_odo_' .. odo.plate, odo.miles) end
        odo.plate = plate
        odo.miles = GetResourceKvpFloat('luxe_hud_odo_' .. plate)
        odo.lastPos = nil
    end
    local pos = GetEntityCoords(veh)
    if isDriver and odo.lastPos then
        local d = #(pos - odo.lastPos)
        if d < 200.0 then odo.miles = odo.miles + d / 1609.34 end
    end
    odo.lastPos = pos
    local now = GetGameTimer()
    if now - odo.savedAt > 20000 then
        SetResourceKvpFloat('luxe_hud_odo_' .. plate, odo.miles)
        odo.savedAt = now
    end
    return odo.miles
end

local function vehicleState(ped, veh)
    local ms = GetEntitySpeed(veh)
    local running = GetIsVehicleEngineRunning(veh)
    local rpm = running and clamp((GetVehicleCurrentRpm(veh) - 0.2) / 0.8, 0.0, 1.0) or 0.0
    local _, lightsOn, highOn = GetVehicleLightsState(veh)
    local fuel = Entity(veh).state.fuel or GetVehicleFuelLevel(veh)
    local st = LocalPlayer.state
    local belt = st.seatbelt
    if belt == nil then belt = seatbeltLocal end
    if st.harness then belt = true end
    return {
        ['in'] = true,
        rev = GetEntitySpeedVector(veh, true).y < -0.5,
        speed = round(ms * 2.236936),
        kmh = round(ms * 3.6),
        rpm = math.floor(rpm * 100) / 100,
        gear = GetVehicleCurrentGear(veh),
        fuel = round(fuel),
        engine = clamp(round(GetVehicleEngineHealth(veh) / 10), 0, 100),
        lights = highOn == 1 and 2 or (lightsOn == 1 and 1 or 0),
        ind = GetVehicleIndicatorLights(veh),
        belt = belt and true or false,
        cruise = (st.cruise ~= nil and st.cruise) or cruiseOn,
        hand = GetVehicleHandbrake(veh),
        odo = math.floor(trackOdometer(veh, GetPedInVehicleSeat(veh, -1) == ped)),
        kind = vehicleKind(veh),
    }
end

-- ---------- minimap position ----------
-- Luxe HUD sets the minimap itself so the frame always lines up with it
local MAP = { x = 0.0, y = -0.047, w = 0.1638, h = 0.183 }
local mapOffset, mapAspect = 0.0, nil

local function setupMinimap()
    local aspect = GetAspectRatio(false)
    mapAspect = aspect
    mapOffset = 0.0
    if aspect > 16 / 9 + 0.01 then mapOffset = ((16 / 9 - aspect) / 3.6) - 0.008 end
    -- square mask (stream/squaremap.ytd) so the map has hard edges instead of GTA's faded ones
    RequestStreamedTextureDict('squaremap', false)
    local t = GetGameTimer()
    while not HasStreamedTextureDictLoaded('squaremap') and GetGameTimer() - t < 5000 do Wait(10) end
    AddReplaceTexture('platform:/textures/graphics', 'radarmasksm', 'squaremap', 'radarmasksm')
    SetBlipAlpha(GetNorthRadarBlip(), 0)
    SetMinimapClipType(0)
    SetMinimapComponentPosition('minimap', 'L', 'B', MAP.x + mapOffset, MAP.y, MAP.w, MAP.h)
    SetMinimapComponentPosition('minimap_mask', 'L', 'B', MAP.x + mapOffset, 0.0, 0.128, 0.20)
    SetMinimapComponentPosition('minimap_blur', 'L', 'B', -0.01 + mapOffset, 0.025, 0.262, 0.300)
    SetRadarBigmapEnabled(true, false)
    Wait(50)
    SetRadarBigmapEnabled(false, false)
end

local function minimapRect()
    local margin = (1.0 - GetSafeZoneSize()) * 0.5
    local f = math.min(1.0, (16 / 9) / GetAspectRatio(false))
    local w = MAP.w * f
    local left = margin + (MAP.x + mapOffset) * f
    local bottom = 1.0 - margin + MAP.y
    return { x = left, y = bottom - MAP.h, w = w, h = MAP.h }
end

CreateThread(function()
    Wait(1000)
    setupMinimap()
    while true do
        Wait(3000)
        if math.abs(GetAspectRatio(false) - (mapAspect or 0)) > 0.01 then setupMinimap() end
    end
end)
-- ---------- main loop ----------
CreateThread(function()
    while true do
        local ped = PlayerPedId()
        local veh = GetVehiclePedIsIn(ped, false)
        local inVeh = veh ~= 0
        if nuiReady then
            local loggedIn = not Config.ShowOnlyWhenLoggedIn or LocalPlayer.state.isLoggedIn
            local show = loggedIn and not hiddenByScript and not hiddenByPlayer and not inInventory and not IsPauseMenuActive() and not IsScreenFadedOut()
            if show ~= shown then SendNUIMessage({ t = 'show', v = show }); shown = show end

            if show or editing then
                local p = playerState(ped)
                local dp = diff(p, lastP)
                if dp then send('p', dp); lastP = p end

                if inVeh then
                    local v = vehicleState(ped, veh)
                    local dv = diff(v, lastV)
                    if dv then send('v', dv); lastV = v end
                elseif lastV['in'] then
                    send('v', { ['in'] = false }); lastV = { ['in'] = false }
                    if odo.plate then SetResourceKvpFloat('luxe_hud_odo_' .. odo.plate, odo.miles) end
                end
            end

            local radar = (editing and not hiddenByPlayer) or (show and (minimapMode == 'always' or (minimapMode == 'vehicle' and inVeh)))
            DisplayRadar(radar and true or false)

            local rect = minimapRect()
            rect.show = (radar and not IsBigmapActive() and not IsPauseMenuActive()) and true or false
            local key = json.encode(rect)
            if key ~= lastMM then send('mm', rect); lastMM = key end
        end
        Wait(inVeh and Config.UpdateRate.vehicle or Config.UpdateRate.foot)
    end
end)

-- ---------- hide default GTA HUD ----------
CreateThread(function()
    if not Config.HideDefaultHud then return end
    local minimap = RequestScaleformMovie('minimap')
    while true do
        HideHudComponentThisFrame(2)  -- weapon icon
        HideHudComponentThisFrame(3)  -- cash
        HideHudComponentThisFrame(4)  -- mp cash
        HideHudComponentThisFrame(6)  -- vehicle name
        HideHudComponentThisFrame(7)  -- area name
        HideHudComponentThisFrame(8)  -- vehicle class
        HideHudComponentThisFrame(9)  -- street name
        HideHudComponentThisFrame(13) -- cash change
        HideHudComponentThisFrame(20) -- weapon stats
        BeginScaleformMovieMethod(minimap, 'SETUP_HEALTH_ARMOUR')
        ScaleformMovieMethodAddParamInt(3)
        EndScaleformMovieMethod()
        Wait(0)
    end
end)

-- ---------- indicators (synced to everyone) ----------
local function applyIndicators(veh, mode)
    if not DoesEntityExist(veh) then return end
    SetVehicleIndicatorLights(veh, 1, mode == 1 or mode == 3) -- left
    SetVehicleIndicatorLights(veh, 0, mode == 2 or mode == 3) -- right
end

AddStateBagChangeHandler('luxe_ind', nil, function(bagName, _, value)
    local veh = GetEntityFromStateBagName(bagName)
    if veh and veh ~= 0 then applyIndicators(veh, value or 0) end
end)

local function toggleIndicator(mode)
    local ped = PlayerPedId()
    local veh = GetVehiclePedIsIn(ped, false)
    if veh == 0 or GetPedInVehicleSeat(veh, -1) ~= ped then return end
    local cur = Entity(veh).state.luxe_ind or GetVehicleIndicatorLights(veh)
    local new = (cur == mode) and 0 or mode
    applyIndicators(veh, new)
    Entity(veh).state:set('luxe_ind', new, true)
end

local names = { left = 1, right = 2, hazard = 3 }
local labels = { left = 'Indicator left', right = 'Indicator right', hazard = 'Hazard lights' }
for key, mode in pairs(names) do
    local bind = Config.IndicatorKeys and Config.IndicatorKeys[key]
    if bind then
        RegisterCommand('luxe_ind_' .. key, function() toggleIndicator(mode) end, false)
        RegisterKeyMapping('luxe_ind_' .. key, labels[key], 'keyboard', bind)
    end
end

-- ---------- stress ----------
local function stressLevel()
    local st = LocalPlayer.state.stress
    if st == nil then st = PD.metadata and PD.metadata.stress or 0 end
    return st
end

CreateThread(function() -- speeding
    while true do
        Wait(10000)
        if Config.Stress.enabled and LocalPlayer.state.isLoggedIn then
            local ped = PlayerPedId()
            local veh = GetVehiclePedIsIn(ped, false)
            if veh ~= 0 and GetPedInVehicleSeat(veh, -1) == ped then
                local c = GetVehicleClass(veh)
                if c ~= 13 and c ~= 14 and c ~= 15 and c ~= 16 and c ~= 18 then
                    local mph = GetEntitySpeed(veh) * 2.236936
                    local belt = LocalPlayer.state.seatbelt or LocalPlayer.state.harness or seatbeltLocal
                    if mph > (belt and Config.Stress.speedingMph or Config.Stress.speedingMphNoBelt) then
                        TriggerServerEvent('hud:server:GainStress', math.random(1, 3), true)
                    end
                end
            end
        end
    end
end)

CreateThread(function() -- shooting
    local ignore = {}
    for _, h in ipairs(Config.Stress.ignoreWeapons or {}) do ignore[h] = true end
    while true do
        local ped = PlayerPedId()
        if Config.Stress.enabled and IsPedArmed(ped, 4) then
            if IsPedShooting(ped) and not ignore[GetSelectedPedWeapon(ped)] and math.random() < Config.Stress.shootingChance then
                TriggerServerEvent('hud:server:GainStress', math.random(1, 2), true)
                Wait(2000)
            end
            Wait(0)
        else
            Wait(1000)
        end
    end
end)

CreateThread(function() -- effects
    while true do
        local s = stressLevel()
        if Config.Stress.enabled and s >= Config.Stress.effectsFrom and not IsPedInAnyVehicle(PlayerPedId(), false) or (Config.Stress.enabled and s >= 90) then
            local strength = s >= 90 and 0.12 or (s >= 70 and 0.07 or 0.04)
            ShakeGameplayCam('SMALL_EXPLOSION_SHAKE', strength)
            if s >= 70 then
                TriggerScreenblurFadeIn(800)
                Wait(1200)
                TriggerScreenblurFadeOut(800)
            end
            Wait(s >= 90 and 8000 or 20000)
        else
            Wait(5000)
        end
    end
end)

-- ---------- startup ----------
AddEventHandler('onResourceStart', function(res)
    if res == GetCurrentResourceName() then loadPlayerData() end
end)
CreateThread(function() Wait(500); loadPlayerData() end)

AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() and odo.plate then
        SetResourceKvpFloat('luxe_hud_odo_' .. odo.plate, odo.miles)
        DisplayRadar(true)
    end
end)
