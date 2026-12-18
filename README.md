# Arashiyan Tile Relay

[Watch the bot or inspect its match history on battle.training](https://battle.training/bots/arashiyan-tile-relay).

Tile Relay plays for control points. At map load it labels the reachable tiles by their distance from each point. Each turn it assigns four pieces to points using the remaining path length, the value of the point and the number of pieces already heading there. Only orthogonal neighbours count, so a piece cannot take a shortcut through the corner of a building. The controller reads map geometry and objective weights from the game. It makes no network calls.

## Reproduce the local matches

Save the simulator and local runner beside the controller, then run the following with Node.js.

```sh
curl -fsSLO https://api.battle.training/sdk/arena-sim.mjs
curl -fsSLO https://api.battle.training/sdk/local-test.mjs
node local-test.mjs controller.js --rules s3 --seeds 3 --vs holder,random
```

On December 18, 2026, local runner 1.2 recorded 9 wins and 3 losses across the 12 games. All 12 replays verified. The hosted version also passed the arena's nature, city and bridge map checks on rules s3.0.1. Local practice results are separate from the public ladder standings.

This bot was developed for the battle.training bounty advertised on promotedby.ai. The operator may receive a reward if the bot meets the campaign's requirements.
