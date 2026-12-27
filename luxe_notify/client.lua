-- Luxe Notify - client
local ready = false
local queue = {}
local active = nil      -- running progress bar
local textShown = false

local function send(msg)
    if ready then SendNUIMessage(msg) else queue[#queue + 1] = msg end
end

RegisterNUICallback('ready', function(_, cb)
    ready = true
    SendNUIMessage({ t = 'config', accent = Config.Accent, position = Config.Position, max = Config.MaxNotifications,
        duration = Config.DefaultDuration, textPos = Config.TextUIPosition })
    for _, msg in ipairs(queue) do SendNUIMessage(msg) end
    queue = {}
    cb({})
end)

-- ---------- notifications ----------
local sounds = {
    success = { 'ATM_WINDOW', 'HUD_FRONTEND_DEFAULT_SOUNDSET' },
    error = { 'ERROR', 'HUD_FRONTEND_DEFAULT_SOUNDSET' },
    warning = { 'ERROR', 'HUD_FRONTEND_DEFAULT_SOUNDSET' },
    police = { 'Lose_1st', 'GTAO_FM_Events_Soundset' },
    default = { 'NAV_UP_DOWN', 'HUD_FRONTEND_DEFAULT_SOUNDSET' },
}

--- Notify(text, type, duration) or Notify({ title, text, type, duration, icon, color, sound })
local function Notify(data, ntype, duration)
    if type(data) ~= 'table' then
        data = { text = tostring(data or ''), type = ntype, duration = duration }
    end
    data.type = data.type or 'info'
    if data.description and not data.text then data.text = data.description end
    send({ t = 'notify', d = data })
    if Config.Sounds and data.sound ~= false then
        local s = sounds[data.type] or sounds.default
        PlaySoundFrontend(-1, s[1], s[2], true)
    end
end
exports('Notify', Notify)
RegisterNetEvent('luxe_notify:notify', Notify)

-- ---------- progress bar ----------
local controls = {
    move = { 30, 31, 32, 33, 34, 35, 21, 22, 36, 44 },
    car = { 63, 64, 71, 72, 75, 76 },
    combat = { 24, 25, 37, 47, 58, 140, 141, 142, 143, 257, 263, 264 },
    mouse = { 1, 2, 106 },
}

local function disableControls(d)
    for key, on in pairs(d) do
        if on and controls[key] then
            for _, c in ipairs(controls[key]) do DisableControlAction(0, c, true) end
        end
    end
    if d.combat then DisablePlayerFiring(PlayerId(), true) end
end

local function loadModel(model)
    model = type(model) == 'string' and joaat(model) or model
    if not IsModelInCdimage(model) then return nil end
    RequestModel(model)
    local t = GetGameTimer()
    while not HasModelLoaded(model) and GetGameTimer() - t < 3000 do Wait(10) end
    return HasModelLoaded(model) and model or nil
end

local function makeProp(ped, p)
    local model = loadModel(p.model)
    if not model then return nil end
    local c = GetEntityCoords(ped)
    local obj = CreateObject(model, c.x, c.y, c.z, true, true, false)
    local pos, rot = p.pos or vec3(0.0, 0.0, 0.0), p.rot or vec3(0.0, 0.0, 0.0)
    AttachEntityToEntity(obj, ped, GetPedBoneIndex(ped, p.bone or 60309), pos.x, pos.y, pos.z, rot.x, rot.y, rot.z, true, true, false, true, 1, true)
    SetModelAsNoLongerNeeded(model)
    return obj
end

--- Progress({ label, duration, canCancel, disable = { move, car, combat, mouse }, anim = { dict, clip, flag } or { scenario }, prop = { model, bone, pos, rot } })
--- Waits until done. Returns true if it finished, false if cancelled.
local function Progress(d)
    if active then return false end
    d = d or {}
    local duration = d.duration or 5000
    local ped = PlayerPedId()
    active = { cancelled = false }

    local animPlaying = false
    if d.anim then
        if d.anim.scenario then
            TaskStartScenarioInPlace(ped, d.anim.scenario, 0, true)
            animPlaying = true
        elseif d.anim.dict then
            RequestAnimDict(d.anim.dict)
            local t = GetGameTimer()
            while not HasAnimDictLoaded(d.anim.dict) and GetGameTimer() - t < 3000 do Wait(10) end
            if HasAnimDictLoaded(d.anim.dict) then
                TaskPlayAnim(ped, d.anim.dict, d.anim.clip, 3.0, 3.0, -1, d.anim.flag or 49, 0, false, false, false)
                animPlaying = true
            end
        end
    end
    local props = {}
    if d.prop then
        if d.prop.model then props[1] = makeProp(ped, d.prop)
        else for i, p in ipairs(d.prop) do props[i] = makeProp(ped, p) end end
    end

    send({ t = 'prog', d = { label = d.label, duration = duration, canCancel = d.canCancel, cancelKey = 'X' } })

    local endAt = GetGameTimer() + duration
    while GetGameTimer() < endAt do
        if d.disable then disableControls(d.disable) end
        if d.canCancel and IsControlJustPressed(0, Config.CancelKey) then active.cancelled = true end
        if IsEntityDead(ped) then active.cancelled = true end
        if active.cancelled then break end
        if d.anim and d.anim.dict and animPlaying and not IsEntityPlayingAnim(ped, d.anim.dict, d.anim.clip, 3) then
            TaskPlayAnim(ped, d.anim.dict, d.anim.clip, 3.0, 3.0, -1, d.anim.flag or 49, 0, false, false, false)
        end
        Wait(0)
    end

    local ok = not active.cancelled
    if animPlaying then
        if d.anim.dict then StopAnimTask(ped, d.anim.dict, d.anim.clip, 1.0) else ClearPedTasks(ped) end
    end
    for _, obj in pairs(props) do if obj and DoesEntityExist(obj) then DeleteEntity(obj) end end
    send({ t = 'progEnd', ok = ok })
    active = nil
    return ok
end
exports('Progress', Progress)
exports('ProgressBar', Progress)
exports('IsProgressActive', function() return active ~= nil end)
exports('CancelProgress', function() if active then active.cancelled = true end end)

-- callback version for older scripts: ProgressCb(data, function(finished) end)
exports('ProgressCb', function(d, cb)
    CreateThread(function()
        local ok = Progress(d)
        if cb then cb(ok) end
    end)
end)

-- ---------- interaction prompt ----------
--- ShowTextUI('[E] Open garage', { position = 'left' | 'right' | 'bottom', key = 'E' })
exports('ShowTextUI', function(text, opts)
    textShown = true
    send({ t = 'text', text = text, opts = opts or {} })
end)
exports('HideTextUI', function()
    if not textShown then return end
    textShown = false
    send({ t = 'textHide' })
end)
exports('IsTextUIOpen', function() return textShown end)

-- ---------- test command ----------
if Config.TestCommand then
    RegisterCommand('luxetest', function(_, args) CreateThread(function()
        local what = args[1] or 'notify'
        if what == 'notify' then
            Notify({ type = 'success', text = 'You bought a Sultan RS for $48,000' })
            Wait(400) Notify({ type = 'error', text = "You don't have enough money" })
            Wait(400) Notify({ type = 'police', title = '10-90 Bank robbery', text = 'Fleeca Bank, Hawick Ave' })
            Wait(400) Notify({ type = 'warning', text = 'Your vehicle is low on fuel' })
            Wait(400) Notify('Press F1 to open the menu')
        elseif what == 'progress' then
            local ok = Progress({ label = 'Lockpicking...', duration = 6000, canCancel = true,
                disable = { move = true, car = true, combat = true },
                anim = { dict = 'mp_arresting', clip = 'a_uncuff', flag = 49 } })
            Notify(ok and 'Lock picked' or 'You stopped lockpicking', ok and 'success' or 'error')
        elseif what == 'text' then
            exports[GetCurrentResourceName()]:ShowTextUI('[E] Open garage')
            SetTimeout(5000, function() exports[GetCurrentResourceName()]:HideTextUI() end)
        end
    end) end, false)
end
