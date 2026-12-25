/** Trang xem tay: ?renderer=phaser|canvas|blocks&scene=duel|boss&copies=1&mode=vsync|free. Mỗi nhánh nạp riêng nên canvas không kéo Phaser theo. */
const which = new URLSearchParams(location.search).get('renderer') ?? 'canvas';
if (which === 'phaser') void import('./entry-phaser');
else if (which === 'blocks') void import('./entry-blocks');
else void import('./entry-canvas');
export {};
