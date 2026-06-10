import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  root: 'app', // Set the root directory to 'app'
  plugins: [react(), tailwindcss()], // Add relevant plugins as per your framework
});
