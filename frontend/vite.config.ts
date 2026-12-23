import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    // The CodeMirror chunk is about 570 kB minified, which is what a full code editor weighs. Only problem
    // pages load it, so the warning stays for anything bigger than that.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // CodeMirror changes far less often than the app's own code. In a chunk of its own it stays cached
        // through deploys that only change the app.
        codeSplitting: {
          groups: [
            {
              name: 'codemirror',
              test: /node_modules[\\/](@codemirror|@lezer|@uiw|style-mod|w3c-keyname|crelt)[\\/]/,
            },
          ],
        },
      },
    },
  },
  server: {
    // In development the API runs on its own port. Forwarding /api keeps the browser on one origin, as in
    // production, so the session cookie is sent without any CORS setup.
    proxy: { '/api': 'http://localhost:3000' },
  },
});
