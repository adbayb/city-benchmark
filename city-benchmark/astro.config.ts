import react from "@astrojs/react";
import { defineConfig } from "astro/config";

// Served by GitHub Pages as a project site: https://adbayb.github.io/city-benchmark/
export default defineConfig({
	base: "/city-benchmark",
	integrations: [react()],
	site: "https://adbayb.github.io",
	trailingSlash: "always",
});
