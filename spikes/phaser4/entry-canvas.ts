import { CanvasWorldRenderer } from '../../src/render/world';
import { canvas2d, run } from './host';

/** Renderer thật của dự án, nguyên trạng. */
void run(canvas2d((ctx, palette, options) => new CanvasWorldRenderer(ctx, palette, options)));
