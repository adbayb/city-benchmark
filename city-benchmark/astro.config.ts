import react from "@astrojs/react";
import type { AstroIntegration } from "astro";
import { defineConfig } from "astro/config";

const PAGES_DIRECTORY = "./src/adapters/astro/pages";

// Pages are driver adapters: they live with the other adapters instead of the default `src/pages/`.
const ROUTES = [
	{ entrypoint: "home.astro", pattern: "/" },
	{ entrypoint: "cities.astro", pattern: "/villes" },
	{ entrypoint: "city.astro", pattern: "/ville/[slug]" },
	{ entrypoint: "not-found.astro", pattern: "/404" },
	{ entrypoint: "score.astro", pattern: "/score" },
];

const adapterRoutes = (): AstroIntegration => {
	return {
		name: "adapter-routes",
		hooks: {
			"astro:config:setup": ({ injectRoute }) => {
				for (const { entrypoint, pattern } of ROUTES) {
					injectRoute({ entrypoint: `${PAGES_DIRECTORY}/${entrypoint}`, pattern });
				}
			},
		},
	};
};

// Served by GitHub Pages as a project site: https://adbayb.github.io/ma-future-commune/
export default defineConfig({
	base: "/ma-future-commune",
	integrations: [react(), adapterRoutes()],
	site: "https://adbayb.github.io",
	trailingSlash: "always",
});
