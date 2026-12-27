-- Luxe Notify - server
--- exports.luxe_notify:Notify(source, text, type, duration)  or  Notify(source, { title, text, type, duration })
exports('Notify', function(src, data, ntype, duration)
    TriggerClientEvent('luxe_notify:notify', src, data, ntype, duration)
end)
