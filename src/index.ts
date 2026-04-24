import { Application, Assets } from "pixi.js";
import { SlotGame } from "./game/SlotGame";

(async () => {
  const app = new Application();
    (globalThis as any).__PIXI_APP__ = app;
  await app.init({
    resizeTo: window,
    backgroundColor: 0x1a1a1a,
  });
  app.canvas.style.position = 'absolute';
  document.body.appendChild(app.canvas);

  await Assets.load([
    "/assets/slot/symbols/H1.png",
    "/assets/slot/symbols/H2.png",
    "/assets/slot/symbols/H3.png",
    "/assets/slot/symbols/H4.png",
    "/assets/slot/symbols/L1.png",
    "/assets/slot/symbols/L2.png",
    "/assets/slot/symbols/L3.png",
    "/assets/slot/symbols/L4.png",
    "/assets/slot/symbols/SCATTER.png",
    "/assets/slot/symbols/WILD.png",
    "/assets/bg.png"
  ]);

  new SlotGame(app);
})();
