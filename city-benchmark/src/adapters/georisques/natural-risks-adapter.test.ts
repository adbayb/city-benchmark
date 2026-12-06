import { describe, expect, test, vi } from "vitest";
import { GeorisquesNaturalRisksAdapter } from "./natural-risks-adapter";

const stubClayRisk = (clayRisk: Record<string, unknown>) => {
	// Every endpoint gets the same body: only the risk report carries `risquesNaturels`.
	return vi.fn().mockResolvedValue({
		data: [],
		results: 0,
		risquesNaturels: { retraitGonflementArgile: clayRisk },
		total_pages: 0,
	});
};

describe("georisquesNaturalRisks with a stubbed API", () => {
	test("should reject incomplete disaster pagination", async () => {
		const getJson = vi.fn().mockResolvedValue({ data: [], results: 1, total_pages: 101 });

		await expect(
			new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes(["44109"]),
		).rejects.toThrow("[Géorisques] Failed 44109");
	});

	test("should collect and order all disaster records across pages", async () => {
		const getJson = vi
			.fn()
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({ data: [] })
			.mockResolvedValueOnce({
				data: [{ date_debut_evt: "01/01/1983", libelle_risque_jo: "Inondation" }],
				results: 2,
				total_pages: 2,
			})
			.mockResolvedValueOnce({ risquesNaturels: {} })
			.mockResolvedValueOnce({
				data: [{ date_debut_evt: "02/03/2022", libelle_risque_jo: "Sécheresse" }],
			});

		const result = await new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes(["78490"]);

		expect(result.get("78490")?.naturalDisasterEvents).toStrictEqual([
			{ date: "02/03/2022", hazard: "Sécheresse" },
			{ date: "01/01/1983", hazard: "Inondation" },
		]);
	});

	test.each([
		["Risque Existant - important", "high"],
		["Risque Existant - modéré", "medium"],
		["Risque Existant - faible", "low"],
	])("should map the clay shrinkage status %s", async (status, exposure) => {
		const getJson = stubClayRisk({ libelleStatutCommune: status, present: true });
		const result = await new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes(["44109"]);

		expect(result.get("44109")?.clayShrinkSwellExposure).toBe(exposure);
	});

	test("should report no clay shrinkage exposure when the risk is absent", async () => {
		const getJson = stubClayRisk({ present: false });
		const result = await new GeorisquesNaturalRisksAdapter(getJson).findByCityCodes(["44109"]);

		expect(result.get("44109")?.clayShrinkSwellExposure).toBe("none");
	});
});
