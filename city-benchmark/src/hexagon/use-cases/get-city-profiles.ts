import type { BroadbandCoverage } from "../domain/broadband-coverage";
import { getFibreCoverageShare } from "../domain/broadband-coverage";
import type { City } from "../domain/city";
import { compareCitiesByName, getPopulationDensity } from "../domain/city";
import type { DevelopmentTax } from "../domain/development-tax";
import { estimateDevelopmentTax, REFERENCE_FLOOR_AREA } from "../domain/development-tax";
import type { EducationStatistics } from "../domain/education-statistics";
import { getEducationShares } from "../domain/education-statistics";
import type { EmploymentStatistics } from "../domain/employment-statistics";
import { getUnemploymentRate } from "../domain/employment-statistics";
import type { HousingStock } from "../domain/housing-stock";
import { getHousingShares } from "../domain/housing-stock";
import { summarizeLandSales } from "../domain/land-sales";
import type { LocalTaxRates } from "../domain/local-tax-rates";
import {
	estimatePropertyTaxBill,
	getDevelopedLandBreakdown,
	REFERENCE_RENTAL_VALUE,
} from "../domain/local-tax-rates";
import { getPopulationTrend } from "../domain/population-history";
import type { BroadbandCoveragePort } from "../ports/driven/broadband-coverage-port";
import type { CityDirectoryPort } from "../ports/driven/city-directory-port";
import type { CrimeStatisticsPort } from "../ports/driven/crime-statistics-port";
import type { DevelopmentTaxPort } from "../ports/driven/development-tax-port";
import type { EducationStatisticsPort } from "../ports/driven/education-statistics-port";
import type { EmploymentStatisticsPort } from "../ports/driven/employment-statistics-port";
import type { HousingStockPort } from "../ports/driven/housing-stock-port";
import type { HousingZoningPort } from "../ports/driven/housing-zoning-port";
import type { IncomeStatisticsPort } from "../ports/driven/income-statistics-port";
import type { LandSalesPort } from "../ports/driven/land-sales-port";
import type { LocalServicesPort } from "../ports/driven/local-services-port";
import type { LocalTaxRatesPort } from "../ports/driven/local-tax-rates-port";
import type { NaturalRisksPort } from "../ports/driven/natural-risks-port";
import type { PlanningDocumentPort } from "../ports/driven/planning-document-port";
import type { PopulationHistoryPort } from "../ports/driven/population-history-port";
import type { RealEstatePricesPort } from "../ports/driven/real-estate-prices-port";
import type { SchoolOfferPort } from "../ports/driven/school-offer-port";
import type {
	BroadbandOutput,
	CityProfileOutput,
	DevelopmentTaxOutput,
	EducationOutput,
	EmploymentOutput,
	GetCityProfilesOutput,
	GetCityProfilesPort,
	HousingOutput,
	LocalTaxesOutput,
} from "../ports/driver/get-city-profiles-port";
import { toCitySummaryOutput } from "./city-summary";

export type GetCityProfilesDependencies = {
	broadbandCoverage: BroadbandCoveragePort;
	cityDirectory: CityDirectoryPort;
	crimeStatistics: CrimeStatisticsPort;
	developmentTax: DevelopmentTaxPort;
	educationStatistics: EducationStatisticsPort;
	employmentStatistics: EmploymentStatisticsPort;
	housingStock: HousingStockPort;
	housingZoning: HousingZoningPort;
	incomeStatistics: IncomeStatisticsPort;
	landSales: LandSalesPort;
	localServices: LocalServicesPort;
	localTaxRates: LocalTaxRatesPort;
	naturalRisks: NaturalRisksPort;
	planningDocument: PlanningDocumentPort;
	populationHistory: PopulationHistoryPort;
	realEstatePrices: RealEstatePricesPort;
	schoolOffer: SchoolOfferPort;
};

export class GetCityProfiles implements GetCityProfilesPort {
	private readonly dependencies: GetCityProfilesDependencies;

	public constructor(dependencies: GetCityProfilesDependencies) {
		this.dependencies = dependencies;
	}

	public async getCityProfiles(): Promise<GetCityProfilesOutput> {
		const { cityDirectory, ...lookups } = this.dependencies;
		const allCities = await cityDirectory.findAll();

		const cities = allCities.toSorted((left, right) => {
			return compareCitiesByName(left, right);
		});

		const cityCodes = cities.map((city) => {
			return city.code;
		});

		const [
			broadbandByCode,
			crimeByCode,
			developmentTaxByCode,
			educationByCode,
			employmentByCode,
			housingStockByCode,
			housingZoneByCode,
			incomeByCode,
			landSalesByCode,
			localServicesByCode,
			localTaxRatesByCode,
			naturalRisksByCode,
			planningDocumentByCode,
			populationHistoryByCode,
			realEstatePricesByCode,
			schoolOfferByCode,
		] = await Promise.all([
			lookups.broadbandCoverage.findByCityCodes(cityCodes),
			lookups.crimeStatistics.findByCityCodes(cityCodes),
			lookups.developmentTax.findByCityCodes(cityCodes),
			lookups.educationStatistics.findByCityCodes(cityCodes),
			lookups.employmentStatistics.findByCityCodes(cityCodes),
			lookups.housingStock.findByCityCodes(cityCodes),
			lookups.housingZoning.findByCityCodes(cityCodes),
			lookups.incomeStatistics.findByCityCodes(cityCodes),
			lookups.landSales.findByCityCodes(cityCodes),
			lookups.localServices.findByCityCodes(cityCodes),
			lookups.localTaxRates.findByCityCodes(cityCodes),
			lookups.naturalRisks.findByCityCodes(cityCodes),
			lookups.planningDocument.findByCityCodes(cityCodes),
			lookups.populationHistory.findByCityCodes(cityCodes),
			lookups.realEstatePrices.findByCityCodes(cityCodes),
			lookups.schoolOffer.findByCityCodes(cityCodes),
		]);

		return cities.map((city): CityProfileOutput => {
			const landSales = landSalesByCode.get(city.code);
			const populationHistory = populationHistoryByCode.get(city.code);

			return Object.assign(toCitySummaryOutput(city), {
				areaKm2: city.areaKm2,
				broadband: toBroadbandOutput(broadbandByCode.get(city.code)),
				crime: crimeByCode.get(city.code),
				density: getPopulationDensity(city),
				developmentTax: toDevelopmentTaxOutput(developmentTaxByCode.get(city.code), city),
				education: toEducationOutput(educationByCode.get(city.code)),
				employment: toEmploymentOutput(employmentByCode.get(city.code)),
				housing: toHousingOutput(housingStockByCode.get(city.code)),
				housingZone: housingZoneByCode.get(city.code),
				income: incomeByCode.get(city.code),
				intercommunality: city.intercommunality,
				landPrices: landSales === undefined ? undefined : summarizeLandSales(landSales),
				localServices: localServicesByCode.get(city.code),
				localTaxes: toLocalTaxesOutput(localTaxRatesByCode.get(city.code)),
				naturalRisks: naturalRisksByCode.get(city.code),
				planningDocument: planningDocumentByCode.get(city.code),
				populationTrend:
					populationHistory === undefined
						? undefined
						: getPopulationTrend(populationHistory),
				realEstate: realEstatePricesByCode.get(city.code),
				region: city.region,
				schools: schoolOfferByCode.get(city.code),
			});
		});
	}
}

const toLocalTaxesOutput = (rates: LocalTaxRates | undefined): LocalTaxesOutput | undefined => {
	if (rates === undefined) {
		return undefined;
	}

	return {
		developedLandBreakdown: getDevelopedLandBreakdown(rates),
		developedLandRate: rates.developedLand,
		estimate: {
			rentalValue: REFERENCE_RENTAL_VALUE,
			...estimatePropertyTaxBill(rates, REFERENCE_RENTAL_VALUE),
		},
		secondaryHousingRate: rates.secondaryHousing,
		undevelopedLandRate: rates.undevelopedLand,
		wasteCollectionRate: rates.wasteCollection,
		year: rates.year,
	};
};

const toEducationOutput = (
	statistics: EducationStatistics | undefined,
): EducationOutput | undefined => {
	const shares = statistics === undefined ? undefined : getEducationShares(statistics);

	if (statistics === undefined || shares === undefined) {
		return undefined;
	}

	return {
		baccalaureateShare: shares.baccalaureate,
		higherEducationShare: shares.higherEducation,
		noDiplomaShare: shares.noDiploma,
		secondaryShare: shares.secondary,
		year: statistics.year,
	};
};

const toEmploymentOutput = (
	statistics: EmploymentStatistics | undefined,
): EmploymentOutput | undefined => {
	const unemploymentRate = statistics === undefined ? undefined : getUnemploymentRate(statistics);

	if (statistics === undefined || unemploymentRate === undefined) {
		return undefined;
	}

	return { unemploymentRate, year: statistics.year };
};

const ILE_DE_FRANCE_REGION_CODE = "11";

const toDevelopmentTaxOutput = (
	tax: DevelopmentTax | undefined,
	city: City,
): DevelopmentTaxOutput | undefined => {
	if (tax === undefined) {
		return undefined;
	}

	return {
		baseRate: tax.baseRate,
		estimate:
			tax.baseRate === undefined
				? undefined
				: {
						amount: estimateDevelopmentTax({
							floorArea: REFERENCE_FLOOR_AREA,
							isIleDeFrance: city.region?.code === ILE_DE_FRANCE_REGION_CODE,
							rate: tax.baseRate,
						}),
						floorArea: REFERENCE_FLOOR_AREA,
					},
		maxSectorRate: tax.maxSectorRate,
		year: tax.year,
	};
};

const toBroadbandOutput = (
	coverage: BroadbandCoverage | undefined,
): BroadbandOutput | undefined => {
	if (coverage === undefined) {
		return undefined;
	}

	return {
		date: coverage.date,
		fibreCoverageShare: getFibreCoverageShare(coverage),
		premises: coverage.premises,
	};
};

const toHousingOutput = (stock: HousingStock | undefined): HousingOutput | undefined => {
	if (stock === undefined) {
		return undefined;
	}

	return { dwellings: stock.dwellings, ...getHousingShares(stock), year: stock.year };
};
