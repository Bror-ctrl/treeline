# Treeline

Low-poly co-op war game for the browser, 1 to 4 players. You are a Ukrainian defender holding a made-up village through ten Russian attacks.

`index.html` is the whole game. Source is in `src/`; build with `python3 build.py lib/three.min.js lib/peerjs.min.js`.
Libraries: three.js r147 and PeerJS (both MIT). The host's browser runs the battle; friends connect to it with a room code.
