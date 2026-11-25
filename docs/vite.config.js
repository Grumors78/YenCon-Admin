import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Port 5174 so this can run beside the main Yen Con app (5173).
export default defineConfig({ plugins: [react()], server: { port: 5174 } });
