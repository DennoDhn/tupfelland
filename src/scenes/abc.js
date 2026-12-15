// Platzhalter – wird ersetzt.
import { makeStage } from '../core/scene.js';
export default {
  theme: () => 'home', amb: 'home', indoor: true,
  mount(root) { makeStage(root, (W, H) => `<rect width="${W}" height="${H}" fill="#FFF1DE"/>`); return { unmount() {} }; },
};
