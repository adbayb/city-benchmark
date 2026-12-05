import type {
	City,
	EducationStatistics,
	EmploymentStatistics,
	IncomeStatistics,
	LocalTaxRates,
	NaturalRisks,
	RealEstatePrices,
	SchoolOffer,
} from "../../hexagon";

/*
 * Demonstration data: orders of magnitude close to reality, not official figures. They feed the
 * offline build (`CITY_DATA_SOURCE=fake`) and the default state of the fake adapters.
 */
export const SAMPLE_CITIES: readonly City[] = [
	{
		name: "Nantes",
		areaKm2: 65.2,
		code: "44109",
		department: { name: "Loire-Atlantique", code: "44" },
		intercommunality: { name: "Nantes Métropole", code: "244400404" },
		population: 323_000,
		postalCodes: ["44000", "44100", "44200", "44300"],
		region: { name: "Pays de la Loire", code: "52" },
	},
	{
		name: "Annecy",
		areaKm2: 66.9,
		code: "74010",
		department: { name: "Haute-Savoie", code: "74" },
		intercommunality: { name: "CA du Grand Annecy", code: "200066793" },
		population: 131_000,
		postalCodes: ["74000", "74370", "74600", "74940", "74960"],
		region: { name: "Auvergne-Rhône-Alpes", code: "84" },
	},
	{
		name: "Vannes",
		areaKm2: 32.3,
		code: "56260",
		department: { name: "Morbihan", code: "56" },
		intercommunality: { name: "Golfe du Morbihan - Vannes Agglomération", code: "200067932" },
		population: 55_000,
		postalCodes: ["56000"],
		region: { name: "Bretagne", code: "53" },
	},
];

export const SAMPLE_LOCAL_TAX_RATES: Readonly<Record<string, LocalTaxRates>> = {
	"44109": {
		developedLand: 46.9,
		developedLandCity: 44.5,
		developedLandIntercommunality: 0,
		secondaryHousing: 39.5,
		undevelopedLand: 60.2,
		wasteCollection: 8.7,
		year: 2024,
	},
	"56260": {
		developedLand: 41.6,
		developedLandCity: 38.9,
		developedLandIntercommunality: 1.9,
		secondaryHousing: 33.8,
		undevelopedLand: 52.1,
		wasteCollection: undefined,
		year: 2024,
	},
	"74010": {
		developedLand: 26.3,
		developedLandCity: 24.1,
		developedLandIntercommunality: 1.2,
		secondaryHousing: 25.1,
		undevelopedLand: 38.4,
		wasteCollection: 6.1,
		year: 2024,
	},
};

export const SAMPLE_INCOME_STATISTICS: Readonly<Record<string, IncomeStatistics>> = {
	"44109": { medianLivingStandard: 23_500, povertyRate: 17, year: 2021 },
	"56260": { medianLivingStandard: 22_900, povertyRate: 13.5, year: 2021 },
	"74010": { medianLivingStandard: 28_700, povertyRate: 10.2, year: 2021 },
};

export const SAMPLE_EDUCATION_STATISTICS: Readonly<Record<string, EducationStatistics>> = {
	"44109": {
		baccalaureate: 52_000,
		higherEducation: 120_000,
		noDiploma: 38_000,
		secondary: 45_000,
		year: 2021,
	},
	"56260": {
		baccalaureate: 9000,
		higherEducation: 15_000,
		noDiploma: 8000,
		secondary: 10_000,
		year: 2021,
	},
	"74010": {
		baccalaureate: 20_000,
		higherEducation: 42_000,
		noDiploma: 15_000,
		secondary: 25_000,
		year: 2021,
	},
};

export const SAMPLE_EMPLOYMENT_STATISTICS: Readonly<Record<string, EmploymentStatistics>> = {
	"44109": { activePopulation: 165_000, unemployedPopulation: 20_000, year: 2021 },
	"56260": { activePopulation: 25_000, unemployedPopulation: 2900, year: 2021 },
	"74010": { activePopulation: 68_000, unemployedPopulation: 5600, year: 2021 },
};

export const SAMPLE_REAL_ESTATE_PRICES: Readonly<Record<string, RealEstatePrices>> = {
	"44109": {
		apartments: { medianPricePerSquareMeter: 3600, salesCount: 4800 },
		houses: { medianPricePerSquareMeter: 4100, salesCount: 900 },
		year: 2023,
	},
	"56260": {
		apartments: { medianPricePerSquareMeter: 3500, salesCount: 700 },
		houses: { medianPricePerSquareMeter: 3700, salesCount: 350 },
		year: 2023,
	},
	"74010": {
		apartments: { medianPricePerSquareMeter: 5600, salesCount: 1700 },
		houses: { medianPricePerSquareMeter: 6400, salesCount: 250 },
		year: 2023,
	},
};

export const SAMPLE_NATURAL_RISKS: Readonly<Record<string, NaturalRisks>> = {
	"44109": {
		hazards: ["Inondation", "Mouvement de terrain", "Phénomène lié à l'atmosphère"],
		naturalDisasterCount: 12,
		radonPotential: 3,
		seismicZone: 3,
	},
	"56260": {
		hazards: ["Inondation", "Submersion marine", "Phénomène lié à l'atmosphère"],
		naturalDisasterCount: 8,
		radonPotential: 3,
		seismicZone: 2,
	},
	"74010": {
		hazards: ["Inondation", "Mouvement de terrain", "Séisme", "Avalanche"],
		naturalDisasterCount: 15,
		radonPotential: 2,
		seismicZone: 4,
	},
};

export const SAMPLE_SCHOOL_OFFER: Readonly<Record<string, SchoolOffer>> = {
	"44109": { highSchools: 30, middleSchools: 35, primarySchools: 140 },
	"56260": { highSchools: 8, middleSchools: 7, primarySchools: 25 },
	"74010": { highSchools: 12, middleSchools: 12, primarySchools: 55 },
};
