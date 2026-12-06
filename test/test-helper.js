/** Test helper: carica config e i18n prima di tutto. */
import { loadConfig } from '../src/config/config.js';
import { loadI18n } from '../src/config/i18n/i18n.js';
await loadConfig();
await loadI18n('it');
