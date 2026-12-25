/** Cửa vào duy nhất của sim cho app/story: createSim, validateCombatContent. */
export { createSim } from './sim';
export { validateCombatContent } from './validate';
/** Bot đọc snapshot, dùng cho test và công cụ chạy tuyến. */
export { makeStoryBot, type BotOptions } from './bot';
/** Bộ ghép khu và phân tích đường đi, cho tools/check-zones.ts và test. */
export { loadDefs } from './defs';
export { difficultyFile, aiLevel, MIN_WARN, withDifficulty, type DifficultyFile, type DifficultyLevel, type AiLevel, type AiDifficulty } from './difficulty';
export { assemble, cellGeometry, type Cell, type ZoneLayout } from './zone/assemble';
export { checkLayout, unknownTags } from './zone/check';
