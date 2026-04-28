
import * as PIXI from "pixi.js";

 export class SpinButton extends PIXI.Container {
  constructor(onClick: () => void) {
    super();

    const bg = new PIXI.Graphics();
    bg.beginFill(0xff0000);
    bg.circle(0, 0, 75);
    bg.endFill();

    const label = new PIXI.Text("SPIN", { fill: 0xffffff, fontSize: 24 });
    label.anchor.set(0.5);
    label.x = 0;
    label.y = 0;

    this.addChild(bg, label);

    this.eventMode = "static";
    this.cursor = "pointer";
    this.on("pointerdown", onClick);
  }
}
