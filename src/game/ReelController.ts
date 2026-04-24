import { Container, Texture } from "pixi.js";
import { Reel } from "./Reel";
import { GameConfig } from "../config/GameConfig";

export class ReelController {
  public readonly container = new Container();

  private readonly reels: Reel[] = [];
  private isSpinning = false;

  constructor(symbolTextures: Texture[]) {
    this.createReels(symbolTextures);
  }

  private createReels(symbolTextures: Texture[]): void {
    const {
      reels: reelCount,
      reel: { width, gap, symbolSize },
      rows
    } = GameConfig;

    const reelHeight = rows * symbolSize;

    for (let index = 0; index < reelCount; index++) {
      const reel = this.createReel(
        index,
        width,
        gap,
        reelHeight,
        symbolSize,
        symbolTextures
      );

      this.reels.push(reel);
      this.container.addChild(reel.container);
    }
  }

  private createReel(
    index: number,
    width: number,
    gap: number,
    height: number,
    symbolSize: number,
    symbolTextures: Texture[]
  ): Reel {
    return new Reel({
      x: index * (width + gap),
      width,
      height,
      symbolSize,
      symbolTextures
    });
  }

  public startSpin(): void {
    if (this.isSpinning) {
      return;
    }

    this.isSpinning = true;

    for (const reel of this.reels) {
      reel.start();
    }
  }

  public stopSpin(): void {
    const { stopDelay } = GameConfig.spin;

    this.reels.forEach((reel, index) => {
      this.scheduleStop(reel, index * stopDelay);
    });
  }

  private scheduleStop(reel: Reel, delay: number): void {
    setTimeout(() => {
      reel.stop();
    }, delay);
  }

  public update(delta: number): void {
    for (const reel of this.reels) {
      reel.update(delta);
    }

    if (this.isSpinning && this.reels.every((reel) => !reel.spinning)) {
      this.isSpinning = false;
    }
  }

  public get spinning(): boolean {
    return this.isSpinning;
  }
}
