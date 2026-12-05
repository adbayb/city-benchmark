import config from "@adbayb/stack/oxlint";
import { defineConfig } from "oxlint";

export default defineConfig({
	...config,
	overrides: [
		...config.overrides,
		{
			// Astro frontmatter runs at build time, where top-level `await` loads the page data.
			files: ["**/*.astro"],
			rules: {
				"node/no-top-level-await": "off",
			},
		},
	],
});
