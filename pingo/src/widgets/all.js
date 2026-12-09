import { widgets } from './index.js';
import { physWidgets } from './physique.js';
import { frWidgets } from './francais.js';
import { infoWidgets } from './info.js';
import { svt2Widgets } from './svt2.js';
import { technoWidgets1 } from './techno.js';
import { technoWidgets2 } from './techno2.js';
import { arWidgets } from './arabe.js';
import { fr2Widgets } from './francais2.js';

export const allWidgets = { ...widgets, ...physWidgets, ...frWidgets, ...infoWidgets, ...svt2Widgets, ...technoWidgets1, ...technoWidgets2, ...arWidgets, ...fr2Widgets };
