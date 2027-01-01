# Family Dinner Wars

Play: https://kiwaygo.github.io/family-dinner/

A live four-player game about a shared Chinese family dinner (合菜). Be full, not stuffed.

Open the page, start a table and send the invite link. No account is needed. The host's page runs the game and must stay open.

- `index.html` page, `game.js` rules, `tutorial.js` guided first dinner, `art.js` drawings, `net.js` live connection
- Players connect through free public MQTT relays. Messages are encrypted with a key that is only in the invite link.
- `mqtt.min.js` is [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.17.0, MIT licence
