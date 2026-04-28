import { Application, Container, Sprite, Texture, Ticker } from "pixi.js";
import { ReelController } from "./ReelController";
import { SpinButton } from "../ui/SpinButton";
import { GameConfig } from "../config/GameConfig";

export class SlotGame {
  private readonly gameContainer = new Container();
  private readonly resizeObserver = new ResizeObserver(() => {
    this.handleWindowResize();
  });
  private readonly handleViewportResize = (): void => {
    this.resize();
  };
  private readonly updateReels = (ticker: Ticker): void => {
    this.reelController.update(ticker.deltaTime);
  };
  private readonly handleSpin = (): void => {
    if (this.reelController.spinning) {
      return;
    }

    this.reelController.startSpin();
    this.scheduleStop();
  };

  private spinButton!: SpinButton;
  private reelController!: ReelController;
  private background!: Sprite;

  constructor(private readonly app: Application) {
    this.createBackground();
    this.createReelController();
    this.createSpinButton();
    this.registerResizeHandling();

    this.app.ticker.add(this.updateReels);
    this.resize();
  }

  private createBackground(): void {
    this.background = Sprite.from("/assets/bg.png");
    this.app.stage.addChild(this.background);
    this.app.stage.addChild(this.gameContainer);
  }

  private createReelController(): void {
    this.reelController = new ReelController(this.createSymbolTextures());
    this.positionReelController();
    this.gameContainer.addChild(this.reelController.container);
  }

  private createSymbolTextures(): Texture[] {
    return GameConfig.symbols.map((path) => Texture.from(path));
  }

  private positionReelController(): void {
    const totalReelWidth =
      GameConfig.reels * GameConfig.reel.width +
      (GameConfig.reels - 1) * GameConfig.reel.gap;

    this.reelController.container.x =
      (GameConfig.designWidth - totalReelWidth) / 2;

    const reelHeight = GameConfig.rows * GameConfig.reel.symbolSize;
    this.reelController.container.y =
      (GameConfig.designHeight - reelHeight) / 2;
  }

  private createSpinButton(): void {
    this.spinButton = new SpinButton(this.handleSpin);
    this.spinButton.x = 1170;
    this.spinButton.y = 360;
    this.gameContainer.addChild(this.spinButton);
  }

  private registerResizeHandling(): void {
    this.resizeObserver.observe(document.body);
    window.addEventListener("resize", this.handleViewportResize);
  }

  private scheduleStop(): void {
    setTimeout(() => {
      this.reelController.stopSpin();
    }, GameConfig.spin.spinDuration);
  }

  private resize(): void {
    const screenWidth = this.app.screen.width;
    const screenHeight = this.app.screen.height;

    this.resizeBackground(screenWidth, screenHeight);
    this.resizeGameContainer(screenWidth, screenHeight);
  }

  private resizeBackground(screenWidth: number, screenHeight: number): void {
    const bgScale = Math.max(
      screenWidth / this.background.texture.width,
      screenHeight / this.background.texture.height
    );

    this.background.scale.set(bgScale);
    this.background.x = (screenWidth - this.background.width) / 2;
    this.background.y = (screenHeight - this.background.height) / 2;
  }

  private resizeGameContainer(screenWidth: number, screenHeight: number): void {
    const { designWidth, designHeight } = GameConfig;

    const gameScale = Math.min(
      screenWidth / designWidth,
      screenHeight / designHeight
    );

    this.gameContainer.scale.set(gameScale);
    this.gameContainer.x = (screenWidth - designWidth * gameScale) / 2;
    this.gameContainer.y = (screenHeight - designHeight * gameScale) / 2;
  }

  private handleWindowResize(): void {
    this.app.renderer.resize(
      window.innerWidth,
      window.innerHeight
    );
    this.resize();
  }
}
