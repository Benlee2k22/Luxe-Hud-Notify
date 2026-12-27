-- Luxe HUD - server (stress, same event names as qbx_hud so other scripts keep working)
local function validAmount(n)
    return type(n) == 'number' and n == n and n > 0 and n <= 100
end

local function changeStress(src, delta, silent)
    if not Config.Stress.enabled then return end
    local ok, player = pcall(function() return exports.qbx_core:GetPlayer(src) end)
    if not ok or not player then return end
    local pd = player.PlayerData
    if delta > 0 and Config.Stress.ignorePolice and pd.job and pd.job.type == 'leo' then return end
    local new = math.max(0, math.min(100, (pd.metadata.stress or 0) + delta))
    player.Functions.SetMetaData('stress', new)
    TriggerClientEvent('hud:client:UpdateStress', src, new)
    if silent ~= true and Config.Stress.notify then
        exports.qbx_core:Notify(src, delta > 0 and 'Feeling more stressed' or 'Feeling more relaxed', 'inform', 2500)
    end
end

RegisterNetEvent('hud:server:GainStress', function(amount, silent)
    if validAmount(amount) then changeStress(source, amount, silent) end
end)

RegisterNetEvent('hud:server:RelieveStress', function(amount, silent)
    if validAmount(amount) then changeStress(source, -amount, silent) end
end)

exports('GainStress', function(src, amount) if validAmount(amount) then changeStress(src, amount, true) end end)
exports('RelieveStress', function(src, amount) if validAmount(amount) then changeStress(src, -amount, true) end end)

-- hide the HUD while the inventory is open
AddEventHandler('ox_inventory:openedInventory', function(src)
    if Config.HideInInventory then TriggerClientEvent('luxe_hud:client:inventory', src, true) end
end)
AddEventHandler('ox_inventory:closedInventory', function(src)
    if Config.HideInInventory then TriggerClientEvent('luxe_hud:client:inventory', src, false) end
end)
