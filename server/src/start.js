import { openPool } from './db/connection.js';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();
createApp({ config, pool: openPool(config) }).listen(config.PORT, '0.0.0.0');
