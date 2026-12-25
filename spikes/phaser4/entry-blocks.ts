import { BlocksCanvasRenderer } from './blocks-renderer';
import { canvas2d, run } from './host';

void run(canvas2d((ctx, palette, options) => new BlocksCanvasRenderer(ctx, palette, options)));
