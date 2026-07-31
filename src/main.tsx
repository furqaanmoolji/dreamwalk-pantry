import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// A one-time, harmless dev banner. Bears repeating: that's what she said.
console.log(
  `%c
   ____                                     _   _
  |  _ \\ _ __ ___  __ _ _ __ _____      __ | | | | __
  | | | | '__/ _ \\/ _\` | '_ \` _ \\ \\ /\\ / / | | | |/ /
  | |_| | | |  __/ (_| | | | | | \\ V  V /  |_| |   <
  |____/|_|  \\___|\\__,_|_| |_| |_|\\_/\\_/   (_) |_|\\_\\
        P A N T R Y  ·  keeping the office stocked

  "Would I rather be feared or loved? Both.
   I want people to be afraid of how much they love the snacks."
                                     — Regional Manager
`,
  'color:#ff0a5f;font-family:monospace',
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
