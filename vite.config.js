import { defineConfig } from 'vite';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  plugins: [
    ViteImageOptimizer({
      png: { quality: 80 },
      jpeg: { quality: 80 },
      jpg: { quality: 80 },
    })
  ],
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                shop: resolve(__dirname, 'shop.html'),
                bundle: resolve(__dirname, 'bundle.html'),
                services: resolve(__dirname, 'services.html'),
                pricing: resolve(__dirname, 'pricing.html'),
                portfolio: resolve(__dirname, 'portfolio.html'),
                about: resolve(__dirname, 'about.html'),
                contact: resolve(__dirname, 'contact.html'),
                freebies: resolve(__dirname, 'freebies.html'),
                admin: resolve(__dirname, 'admin.html'),
                workflow: resolve(__dirname, 'workflow.html'),
            },
        },
    },
});
