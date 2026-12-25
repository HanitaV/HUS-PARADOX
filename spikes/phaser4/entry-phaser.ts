import { run } from './host';
import { PhaserWorldRenderer } from './phaser-renderer';

void run(async (frame, palette, options) => {
  const renderer = await PhaserWorldRenderer.create(frame, palette, options);
  return { renderer, canvas: renderer.canvas };
});
