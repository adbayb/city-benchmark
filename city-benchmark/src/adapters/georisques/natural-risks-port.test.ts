import { describe, expect, test, vi } from "vitest";
import { GeorisquesNaturalRisks } from "./natural-risks-port";

const stubClayRisk = (clayRisk: Record<string, unknown>) => {
	// Every endpoint gets the same body: only the risk report carries `risquesNaturels`.
	return vi.fn().mockResolvedValue({
		data: [],
		risquesNaturels: { retraitGonflementArgile: clayRisk },
	});
};

describe("georisquesNaturalRisks with a stubbed API", () => {
	test.each([
		["Risque Existant - important", "high"],
		["Risque Existant - modéré", "medium"],
		["Risque Existant - faible", "low"],
	])("should map the clay shrinkage status %s", async (status, exposure) => {
		const getJson = stubClayRisk({ libelleStatutCommune: status, present: true });
		const result = await new GeorisquesNaturalRisks(getJson).findByCityCodes(["44109"]);

		expect(result.get("44109")?.clayShrinkSwellExposure).toBe(exposure);
	});

	test("should report no clay shrinkage exposure when the risk is absent", async () => {
		const getJson = stubClayRisk({ present: false });
		const result = await new GeorisquesNaturalRisks(getJson).findByCityCodes(["44109"]);

		expect(result.get("44109")?.clayShrinkSwellExposure).toBe("none");
	});
});
