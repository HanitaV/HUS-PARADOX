/** Mức ánh sáng đang chọn. Tệp riêng, không phụ thuộc gì, để phần cài đặt không kéo theo renderer. */
/** full: đủ. lite: bỏ phần lùi nền. off: đúng hình khi không có lớp sáng. */
export const LIGHT_LEVELS = ['full', 'lite', 'off'] as const;
export type LightLevel = (typeof LIGHT_LEVELS)[number];

let chosen: LightLevel = 'full';
/** Cài đặt gọi khi nạp và khi đổi. */
export function setLightLevel(v: LightLevel): void { chosen = v; }
/** `?light=full|lite|off` thắng cài đặt (để chụp ảnh đối chiếu). */
export function lightLevel(): LightLevel {
  const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('light');
  return LIGHT_LEVELS.find((l) => l === q) ?? chosen;
}
