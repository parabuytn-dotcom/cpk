import { widgets } from './index.js';
import { physWidgets } from './physique.js';
import { frWidgets } from './francais.js';
import { infoWidgets } from './info.js';

export const allWidgets = { ...widgets, ...physWidgets, ...frWidgets, ...infoWidgets };
