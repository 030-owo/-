#!/bin/bash
# 從原作者網站下載本集用到的配樂到 build/music/（音檔不進版本庫；授權與署名見 music/CREDITS.md）
set -e
cd "$(dirname "$0")/.."
mkdir -p build/music && cd build/music
UA="Mozilla/5.0"
get() { [ -s "$1" ] || curl -sL -m 180 -A "$UA" -o "$1" "$2"; echo "$1 $(stat -c %s "$1") bytes"; }
get royalty_instrumental.mp3 "https://ncs.io/api/download/royalty?v=instrumental"
get sb_juggernaut.mp3 "https://www.scottbuckley.com.au/library/wp-content/uploads/2022/07/Juggernaut.mp3"
get sb_uprising.mp3 "https://www.scottbuckley.com.au/library/wp-content/uploads/2024/07/Uprising.mp3"
get sb_desperation.mp3 "https://www.scottbuckley.com.au/wp-content/audio/iha/sb_iha_desperation.mp3"
get sb_titan.mp3 "https://www.scottbuckley.com.au/library/wp-content/uploads/2018/06/sb_titan.mp3"
get km_crusade.mp3 "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Crusade.mp3"
get km_mountain_emperor.mp3 "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Mountain%20Emperor.mp3"
get km_five_armies.mp3 "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Five%20Armies.mp3"
get km_shenyang.mp3 "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Shenyang.mp3"
