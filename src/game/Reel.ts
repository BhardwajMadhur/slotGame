// src/game/Reel.ts

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { GameConfig } from "../config/GameConfig";

type ReelConfig = {
  x: number;
  width: number;
  height: number;
  symbolSize: number;
  symbolTextures: Texture[];
};

export class Reel {
  public readonly container = new Container();

  private readonly symbolContainer = new Container();
  private readonly symbols: Sprite[] = [];
  private readonly textures: Texture[];
  private readonly symbolSize: number;
  private readonly symbolWidth: number;
  private readonly reelHeight: number;
  private readonly totalHeight: number;

  private speed = 0;
  private isSpinning = false;
  private scrollY = 0;
  private stopDistance = 0;
  private isStoppingPhase = false;

  constructor(config: ReelConfig) {
    this.container.x = config.x;
    this.symbolSize = config.symbolSize;
    this.reelHeight = config.height;
    this.textures = config.symbolTextures;
    this.symbolWidth = config.width;
    this.container.addChild(this.symbolContainer);

    this.createMask(config.width, config.height);
    this.createSymbols();

    this.totalHeight = this.symbols.length * this.symbolSize;
  }

  private createMask(width: number, height: number): void {
    const mask = new Graphics()
      .rect(0, 0, width, height)
      .fill(0xffffff);

    this.container.addChild(mask);
    this.symbolContainer.mask = mask;
  }

  private createSymbols(): void {
    const totalSymbols = GameConfig.rows + GameConfig.reel.extraSymbols;

    for (let index = 0; index < totalSymbols; index++) {
      const sprite = new Sprite(this.getRandomTexture());
      this.positionSymbol(sprite, index);

      this.symbolContainer.addChild(sprite);
      this.symbols.push(sprite);
    }
  }

  private positionSymbol(sprite: Sprite, index: number): void {
    sprite.width = this.symbolWidth;
    sprite.height = this.symbolSize;
    sprite.y = index * this.symbolSize;
  }

  private getRandomTexture(): Texture {
    const randomIndex = Math.floor(Math.random() * this.textures.length);
    return this.textures[randomIndex];
  }

  public start(): void {
    this.speed = GameConfig.spin.startSpeed;
    this.isSpinning = true;
    this.stopDistance = 0;
    this.isStoppingPhase = false;
  }

  public stop(): void {
    const remainder = this.scrollY % this.symbolSize;
    this.stopDistance = this.symbolSize - remainder;
    this.isStoppingPhase = true;
  }

  public update(delta: number): void {
    if (!this.isSpinning) {
      return;
    }

    const moveAmount = this.speed * delta;

    this.scrollY += moveAmount;
    this.symbolContainer.y = this.scrollY;
    this.recycleSymbols();

    if (!this.isStoppingPhase) {
      return;
    }

    this.stopDistance -= moveAmount;

    if (this.stopDistance <= 0) {
      this.scrollY += this.stopDistance;
      this.symbolContainer.y = this.scrollY;
      this.finishSpin();
      return;
    }

    this.speed *= GameConfig.spin.decelerationFactor;
  }

  private finishSpin(): void {
    this.speed = 0;
    this.isSpinning = false;
    this.stopDistance = 0;
    this.isStoppingPhase = false;
  }

  private recycleSymbols(): void {
    for (const symbol of this.symbols) {
      const globalY = symbol.y + this.scrollY;

      if (globalY >= this.reelHeight) {
        symbol.y -= this.totalHeight;
        symbol.texture = this.getRandomTexture();
      }
    }
  }

  public get spinning(): boolean {
    return this.isSpinning;
  }
}
