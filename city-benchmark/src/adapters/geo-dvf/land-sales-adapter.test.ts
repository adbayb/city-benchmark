import { describe, expect, test, vi } from "vitest";
import { HttpError } from "../http";
import { GeoDvfLandSalesAdapter } from "./land-sales-adapter";

const CSV = [
	"id_mutation,nature_mutation,valeur_fonciere,id_parcelle,surface_terrain,code_nature_culture,type_local",
	'"2025-1,a",Vente terrain à bâtir,100000,p1,500,AB,',
	'"2025-1,a",Vente terrain à bâtir,100000,p1,500,AB,',
	'"2025-1,a",Vente terrain à bâtir,100000,p2,200,J,',
	"2025-2,Vente,300000,p3,400,S,Maison",
	"2025-3,Vente,50000,p4,250,AB,",
	"2025-4,Vente,80000,p5,300,AB,",
	"2025-4,Vente,80000,p6,900,T,",
].join("\n");

describe("geoDvfLandSales with a stubbed API", () => {
	test("should keep land-only transfers and skip unpublished years", async () => {
		const getText = vi
			.fn()
			.mockResolvedValueOnce(CSV)
			.mockRejectedValueOnce(new HttpError("https://files.data.gouv.fr", 404));

		const result = await new GeoDvfLandSalesAdapter({
			getText,
			years: [2025, 2024],
		}).findByCityCodes(["44109"]);

		expect(getText).toHaveBeenCalledWith(
			"https://files.data.gouv.fr/geo-dvf/latest/csv/2025/communes/44/44109.csv",
		);

		expect(result.get("44109")).toStrictEqual({
			fromYear: 2025,
			sales: [
				{ area: 700, price: 100_000 },
				{ area: 250, price: 50_000 },
			],
			toYear: 2025,
		});
	});
});
