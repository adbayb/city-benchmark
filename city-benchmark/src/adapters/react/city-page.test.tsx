import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { CityProfileOutput } from "../../hexagon";
import { CityPage } from "./city-page";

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
});
