fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'luxe_hud'
author 'Luxe Studios'
description 'Luxe HUD - fully customisable HUD for Qbox'
version '1.0.0'

shared_script 'config.lua'
client_script 'client/main.lua'
server_script 'server/main.lua'

ui_page 'html/index.html'

files {
    'html/index.html',
    'html/style.css',
    'html/app.js',
    'default_layout.json'
}
