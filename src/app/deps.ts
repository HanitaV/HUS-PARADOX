/** Nơi duy nhất nối vỏ game với src/sim và src/story (tên export theo docs/CONTRACT.md §4). */
export { createSim, makeStoryBot } from '../sim/index';
export { nextSide } from '../sim/bot_zone';
export {
  createIndexedDbStore,
  createMemoryStore,
  createStoryRunner,
  errorCode,
  migrateSave,
  newStoryState,
} from '../story/index';
