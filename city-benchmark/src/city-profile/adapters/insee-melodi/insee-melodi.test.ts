import { describe, expect, test, vi } from "vitest";
import { InseeMelodiEducationStatistics } from "./education-statistics-port";
import { InseeMelodiIncomeStatistics } from "./income-statistics-port";

const observation = (geo: string, year: string, dimensions: object, value: null | number) => {
	return {
		dimensions: { GEO: `2025-COM-${geo}`, TIME_PERIOD: year, ...dimensions },
		measures: { OBS_VALUE_NIVEAU: { value } },
	};
};

const education = (code: string, value: number, sex = "_T") => {
	return observation("44109", "2021", { EDUC: code, SEX: sex }, value);
};

describe("inseeMelodiIncomeStatistics with a stubbed API", () => {
	test("should keep the latest period and follow paging", async () => {
		const getJson = vi
			.fn()
			.mockResolvedValueOnce({
				observations: [
					observation("44109", "2020", { FILOSOFI_MEASURE: "MED_SL" }, 22_000),
					observation("44109", "2021", { FILOSOFI_MEASURE: "MED_SL" }, 23_500),
				],
				paging: { next: "https://api.insee.fr/melodi/data/DS_FILOSOFI_CC?page=2" },
			})
			.mockResolvedValueOnce({
				observations: [
					observation("44109", "2021", { FILOSOFI_MEASURE: "PR_MD60" }, 17),
					// oxlint-disable-next-line unicorn/no-null -- Statistical secrecy is returned as `null`.
					observation("74010", "2021", { FILOSOFI_MEASURE: "MED_SL" }, null),
				],
				paging: { isLast: true },
			});

		const result = await new InseeMelodiIncomeStatistics(getJson).findByCityCodes([
			"44109",
			"74010",
		]);

		expect(getJson.mock.calls[0]?.[0]).toBe(
			"https://api.insee.fr/melodi/data/DS_FILOSOFI_CC?GEO=COM-44109&GEO=COM-74010&FILOSOFI_MEASURE=MED_SL&FILOSOFI_MEASURE=PR_MD60",
		);

		expect(Object.fromEntries(result)).toStrictEqual({
			"44109": { medianLivingStandard: 23_500, povertyRate: 17, year: 2021 },
		});
	});

	test("should skip a failing batch without throwing", async () => {
		vi.spyOn(console, "warn").mockReturnValue(undefined);

		const getJson = vi.fn().mockRejectedValue(new Error("HTTP 503"));
		const result = await new InseeMelodiIncomeStatistics(getJson).findByCityCodes(["44109"]);

		expect(result.size).toBe(0);
	});
});

describe("inseeMelodiEducationStatistics with a stubbed API", () => {
	test("should prefer total series and sum detailed levels", async () => {
		const getJson = vi.fn().mockResolvedValue({
			observations: [
				education("001T100_RP", 10, "M"),
				education("001T100_RP", 30),
				education("200_RP", 5),
				education("300_RP", 15),
				education("350T351_RP", 8),
				education("400_RP", 12),
				education("500_RP", 10),
				education("600_RP", 10),
				education("700_RP", 10),
			],
		});

		const result = await new InseeMelodiEducationStatistics(getJson).findByCityCodes(["44109"]);

		expect(result.get("44109")).toStrictEqual({
			baccalaureate: 20,
			higherEducation: 30,
			noDiploma: 30,
			secondary: 20,
			year: 2021,
		});
	});
});
