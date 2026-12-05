import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { CityProfileOutput } from "../../hexagon";
import { CityPage } from "./city-page";
import { DATA_SOURCES } from "./data-sources";

const getNantes = (profiles: readonly CityProfileOutput[]) => {
	const profile = profiles.find((city) => {
		return city.code === "44109";
	});

	if (profile === undefined) {
		throw new Error("Missing Nantes sample");
	}

	return profile;
};

describe(CityPage, () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.resetModules();
	});

	test("should link to the selected commune's residents' reviews", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../startup/astro");
		const profiles = await getCityProfiles();
		const profile = getNantes(profiles);

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		expect(html).toContain('href="https://www.ville-ideale.fr/nantes_44109"');
		expect(html).toContain("Consulter les avis sur Ville Idéale");
		expect(html).toContain("pas nécessairement représentatifs");
	});

	test("should display section sources separately from figures and tables", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../startup/astro");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={profile}
			/>,
		);

		for (const { id, next, source } of [
			{ id: "fiscalite", next: 'id="immobilier"', source: DATA_SOURCES.taxes },
			{ id: "revenus", next: 'id="education"', source: DATA_SOURCES.insee },
			{ id: "risques", next: "</main>", source: DATA_SOURCES.risks },
		]) {
			const start = html.indexOf(`id="${id}"`);
			const end = html.indexOf(next, start);
			const section = html.slice(start, end);

			expect(start).toBeGreaterThanOrEqual(0);
			expect(end).toBeGreaterThan(start);
			expect(section.match(/<a\b/gu)).toHaveLength(1);
			expect(section).toContain(`href="${source.replaceAll("&", "&amp;")}"`);
		}

		expect(html).not.toContain('id="sources"');
	});

	test("should retain the source when a section has no data", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../startup/astro");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{ ...profile, naturalRisks: undefined }}
			/>,
		);

		const section = /<section[^>]*id="risques"[\s\S]*?<\/section>/u.exec(html)?.[0];

		expect(section).toContain("Donnée indisponible");
		expect(section).toContain(`href="${DATA_SOURCES.risks}"`);
	});
});
