// Carbon Web Components used by the Vue app.
import '@carbon/web-components/es/components/accordion/index.js';
import '@carbon/web-components/es/components/button/index.js';
import '@carbon/web-components/es/components/file-uploader/index.js';
import '@carbon/web-components/es/components/grid/index.js';
import '@carbon/web-components/es/components/icon/index.js';
import '@carbon/web-components/es/components/inline-loading/index.js';
import '@carbon/web-components/es/components/notification/index.js';
import '@carbon/web-components/es/components/slider/index.js';
import '@carbon/web-components/es/components/stack/index.js';
import '@carbon/web-components/es/components/structured-list/index.js';
import '@carbon/web-components/es/components/tabs/index.js';
import '@carbon/web-components/es/components/toggle/index.js';

import { createApp } from 'vue';

import App from './App.vue';
import { setupShell } from './shell';
import './styles.scss';

// Page shell (header, footer, theme, iframe embedding) is owned by index.html.
setupShell();

// The Vue app renders only the main content of the UI shell.
createApp(App).mount('#main-content');
