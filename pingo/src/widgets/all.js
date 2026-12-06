import { widgets } from './index.js';
import { physWidgets } from './physique.js';
import { frWidgets } from './francais.js';
import { infoWidgets } from './info.js';
import { svt2Widgets } from './svt2.js';

export const allWidgets = { ...widgets, ...physWidgets, ...frWidgets, ...infoWidgets, ...svt2Widgets };
