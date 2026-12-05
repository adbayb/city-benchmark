import type {
	BroadbandCoverage,
	City,
	CrimeStatistics,
	DevelopmentTax,
	EducationStatistics,
	EmploymentStatistics,
	HousingStock,
	HousingZone,
	IncomeStatistics,
	LandSales,
	LocalServices,
	LocalTaxRates,
	NaturalRisks,
	PlanningDocument,
	PopulationHistory,
	RealEstatePrices,
	SchoolOffer,
	Transport,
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

export const SAMPLE_TRANSPORT: Readonly<Record<string, Transport>> = {
	"44109": {
		lines: [{ name: "Nantes - La Rochelle", mode: "Train", stations: ["Nantes"] }],
		planned: undefined,
		source: "sncf",
	},
};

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
		clayShrinkSwellExposure: "medium",
		hazards: ["Inondation", "Mouvement de terrain", "Phénomène lié à l'atmosphère"],
		naturalDisasterCount: 12,
		naturalDisasterEvents: undefined,
		radonPotential: 3,
		seismicZone: 3,
	},
	"56260": {
		clayShrinkSwellExposure: "low",
		hazards: ["Inondation", "Submersion marine", "Phénomène lié à l'atmosphère"],
		naturalDisasterCount: 8,
		naturalDisasterEvents: undefined,
		radonPotential: 3,
		seismicZone: 2,
	},
	"74010": {
		clayShrinkSwellExposure: "none",
		hazards: ["Inondation", "Mouvement de terrain", "Séisme", "Avalanche"],
		naturalDisasterCount: 15,
		naturalDisasterEvents: undefined,
		radonPotential: 2,
		seismicZone: 4,
	},
};

export const SAMPLE_SCHOOL_OFFER: Readonly<Record<string, SchoolOffer>> = {
	"44109": { highSchools: 30, middleSchools: 35, primarySchools: 140 },
	"56260": { highSchools: 8, middleSchools: 7, primarySchools: 25 },
	"74010": { highSchools: 12, middleSchools: 12, primarySchools: 55 },
};

export const SAMPLE_LAND_SALES: Readonly<Record<string, LandSales>> = {
	"44109": {
		fromYear: 2023,
		sales: [
			{ area: 350, price: 145_000 },
			{ area: 420, price: 168_000 },
			{ area: 510, price: 190_000 },
			{ area: 8000, price: 900_000 },
		],
		toYear: 2025,
	},
	"56260": {
		fromYear: 2023,
		sales: [
			{ area: 450, price: 120_000 },
			{ area: 600, price: 150_000 },
		],
		toYear: 2025,
	},
};

export const SAMPLE_DEVELOPMENT_TAX: Readonly<Record<string, DevelopmentTax>> = {
	"44109": { baseRate: 5, maxSectorRate: 20, year: 2026 },
	"56260": { baseRate: 4, maxSectorRate: undefined, year: 2022 },
};

export const SAMPLE_PLANNING_DOCUMENTS: Readonly<Record<string, PlanningDocument>> = {
	"44109": { approvalDate: "2026-05-18", kind: "PLUi" },
	"56260": { approvalDate: "2024-02-02", kind: "PLU" },
	"74010": { approvalDate: "2026-03-26", kind: "PLUi" },
};

export const SAMPLE_HOUSING_ZONES: Readonly<Record<string, HousingZone>> = {
	"44109": "A",
	"56260": "B1",
	"74010": "A",
};

export const SAMPLE_BROADBAND_COVERAGE: Readonly<Record<string, BroadbandCoverage>> = {
	"44109": { date: "2026-06-30", fibreEligiblePremises: 225_000, premises: 231_000 },
	"56260": { date: "2026-06-30", fibreEligiblePremises: 37_000, premises: 38_500 },
	"74010": { date: "2026-06-30", fibreEligiblePremises: 86_000, premises: 92_000 },
};

export const SAMPLE_LOCAL_SERVICES: Readonly<Record<string, LocalServices>> = {
	"44109": {
		facilityCounts: {
			bakery: 190,
			childcare: 160,
			dentist: 260,
			gendarmerie: 1,
			generalPractitioner: 380,
			hospital: 9,
			pharmacy: 110,
			police: 2,
			postOffice: 14,
			supermarket: 60,
			swimmingPool: 12,
			trainStation: 3,
		},
		year: 2025,
	},
	"56260": {
		facilityCounts: {
			bakery: 40,
			childcare: 25,
			dentist: 50,
			gendarmerie: 1,
			generalPractitioner: 70,
			hospital: 2,
			pharmacy: 20,
			police: 1,
			postOffice: 3,
			supermarket: 14,
			swimmingPool: 2,
			trainStation: 1,
		},
		year: 2025,
	},
};

export const SAMPLE_POPULATION_HISTORY: Readonly<Record<string, PopulationHistory>> = {
	"44109": {
		populationByYear: new Map([
			[2012, 291_604],
			[2017, 309_346],
			[2022, 323_204],
		]),
	},
	"56260": {
		populationByYear: new Map([
			[2012, 52_983],
			[2017, 53_352],
			[2022, 55_190],
		]),
	},
	"74010": {
		populationByYear: new Map([
			[2013, 124_000],
			[2023, 131_000],
		]),
	},
};

export const SAMPLE_CRIME_STATISTICS: Readonly<Record<string, CrimeStatistics>> = {
	"44109": {
		offences: [
			{ label: "Cambriolages de logement", count: 1227, ratePerThousand: 6.3 },
			{ label: "Violences physiques hors cadre familial", count: 1457, ratePerThousand: 4.4 },
			{ label: "Vols avec armes", count: 72, ratePerThousand: 0.2 },
		],
		year: 2025,
	},
	"56260": {
		offences: [
			{ label: "Cambriolages de logement", count: 160, ratePerThousand: 4.2 },
			{ label: "Vols avec armes", count: undefined, ratePerThousand: undefined },
		],
		year: 2025,
	},
};

export const SAMPLE_HOUSING_STOCK: Readonly<Record<string, HousingStock>> = {
	"44109": {
		dwellings: 190_000,
		houses: 38_000,
		mainResidences: 172_000,
		ownerOccupied: 63_000,
		secondaryResidences: 4000,
		socialRented: 35_000,
		vacantDwellings: 14_000,
		year: 2022,
	},
	"56260": {
		dwellings: 33_000,
		houses: 12_500,
		mainResidences: 28_500,
		ownerOccupied: 13_500,
		secondaryResidences: 1800,
		socialRented: 5000,
		vacantDwellings: 2700,
		year: 2022,
	},
	"74010": {
		dwellings: 72_000,
		houses: 11_000,
		mainResidences: 63_000,
		ownerOccupied: 30_000,
		secondaryResidences: 4500,
		socialRented: 12_000,
		vacantDwellings: 4500,
		year: 2022,
	},
};
