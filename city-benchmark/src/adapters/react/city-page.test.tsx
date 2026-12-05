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

	test("should hide missing figures while retaining zero values", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../startup/astro");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{
					...profile,
					employment: undefined,
					income: { medianLivingStandard: undefined, povertyRate: 0, year: 2024 },
				}}
			/>,
		);

		const section = html.slice(html.indexOf('id="revenus"'), html.indexOf('id="education"'));

		expect(section).not.toContain("Niveau de vie médian");
		expect(section).not.toContain("Taux de chômage");
		expect(section).toContain("Taux de pauvreté");
		expect(section).toContain("0 %");
		expect(section).not.toContain("Donnée indisponible");
	});

	test("should show an unavailable message when a section has no displayable figures", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../startup/astro");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{
					...profile,
					developmentTax: undefined,
					employment: undefined,
					housingZone: undefined,
					income: { medianLivingStandard: undefined, povertyRate: undefined, year: 2024 },
					landPrices: undefined,
					planningDocument: undefined,
					realEstate: { apartments: undefined, houses: undefined, year: 2024 },
				}}
			/>,
		);

		for (const [id, next] of [
			["immobilier", "construire"],
			["construire", "population-logement"],
			["revenus", "education"],
		]) {
			const section = html.slice(html.indexOf(`id="${id}"`), html.indexOf(`id="${next}"`));

			expect(section).toContain("Donnée indisponible");
		}
	});

	test("should omit unavailable risk cards without hiding a zero event count", async () => {
		vi.stubEnv("DATA_SOURCE", "fake");

		const { getCityProfiles } = await import("../../startup/astro");
		const profile = getNantes(await getCityProfiles());

		const html = renderToStaticMarkup(
			<CityPage
				baseUrl="/"
				isDemoData
				profile={{
					...profile,
					naturalRisks: {
						clayShrinkSwellExposure: undefined,
						hazards: [],
						naturalDisasterCount: 0,
						naturalDisasterEvents: [],
						radonPotential: undefined,
						seismicZone: undefined,
					},
				}}
			/>,
		);

		const section = html.slice(html.indexOf('id="risques"'));

		expect(section).not.toContain("Potentiel radon");
		expect(section).not.toContain("Retrait-gonflement des argiles");
		expect(section).not.toContain("Sismicité");
		expect(section).toContain("Catastrophes naturelles");
		expect(section).toContain(">0</p>");
		expect(section).toContain("Aucun risque majeur recensé.");
	});
});
