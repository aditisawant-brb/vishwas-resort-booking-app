import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react'; // ✓ Correct name

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // <-- Replace with your backend server's port (e.g., 5000, 8000, 3000)
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
