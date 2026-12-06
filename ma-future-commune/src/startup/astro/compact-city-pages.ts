import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { compactCityPage } from "./compact-city-page";

if (process.env.DATA_SOURCE === "snapshot") {
	// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
	const cities = await readdir("dist/ville", { withFileTypes: true });
	const styles = new Map<string, string>();
	const icons = new Map<string, string>();

	for (const city of cities) {
		if (city.isDirectory()) {
			const path = join("dist/ville", city.name, "index.html");
			// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
			const html = await readFile(path, "utf8");
			const page = compactCityPage(html);

			// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
			await writeFile(join("dist/ville", city.name, "page.html.gz"), page.original);
			// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
			await writeFile(path, page.fallback);

			for (const [hash, content] of page.styles) {
				styles.set(hash, content);
			}

			for (const [hash, content] of page.icons) {
				icons.set(hash, content);
			}
		}
	}

	// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
	await mkdir("dist/city-styles", { recursive: true });

	for (const [hash, content] of styles) {
		// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
		await writeFile(join("dist/city-styles", `${hash}.css`), content);
	}

	// oxlint-disable-next-line node/no-top-level-await -- This executable is never loaded with require.
	await writeFile(
		"dist/city-icons.svg",
		`<svg xmlns="http://www.w3.org/2000/svg">${[...icons.values()].join("")}</svg>`,
	);
}
