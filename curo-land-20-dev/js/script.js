import { initCycles } from './cycles-ui.js';
import { initCyclesDemo } from './cycles-demo.js';

const isUser = new URLSearchParams(location.search).get('view') === 'user';

if (isUser) initCyclesDemo();
initCycles(isUser);
