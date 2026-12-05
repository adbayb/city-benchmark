import { compareCitiesByName, getPopulationDensity } from "../domain/city";
import type { EducationStatistics } from "../domain/education-statistics";
import { getEducationShares } from "../domain/education-statistics";
import type { EmploymentStatistics } from "../domain/employment-statistics";
import { getUnemploymentRate } from "../domain/employment-statistics";
import type { LocalTaxRates } from "../domain/local-tax-rates";
import {
	estimatePropertyTaxBill,
	getDevelopedLandBreakdown,
	REFERENCE_RENTAL_VALUE,
} from "../domain/local-tax-rates";
import type { CityDirectoryPort } from "../ports/driven/city-directory-port";
import type { EducationStatisticsPort } from "../ports/driven/education-statistics-port";
import type { EmploymentStatisticsPort } from "../ports/driven/employment-statistics-port";
import type { IncomeStatisticsPort } from "../ports/driven/income-statistics-port";
import type { LocalTaxRatesPort } from "../ports/driven/local-tax-rates-port";
import type { NaturalRisksPort } from "../ports/driven/natural-risks-port";
import type { RealEstatePricesPort } from "../ports/driven/real-estate-prices-port";
import type { SchoolOfferPort } from "../ports/driven/school-offer-port";
import type {
	CityProfileOutput,
	EducationOutput,
	EmploymentOutput,
	GetCityProfilesOutput,
	GetCityProfilesPort,
	LocalTaxesOutput,
} from "../ports/driver/get-city-profiles-port";
import { toCitySummaryOutput } from "./city-summary";

export type GetCityProfilesDependencies = {
	cityDirectory: CityDirectoryPort;
	educationStatistics: EducationStatisticsPort;
	employmentStatistics: EmploymentStatisticsPort;
	incomeStatistics: IncomeStatisticsPort;
	localTaxRates: LocalTaxRatesPort;
	naturalRisks: NaturalRisksPort;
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
			educationByCode,
			employmentByCode,
			incomeByCode,
			localTaxRatesByCode,
			naturalRisksByCode,
			realEstatePricesByCode,
			schoolOfferByCode,
		] = await Promise.all([
			lookups.educationStatistics.findByCityCodes(cityCodes),
			lookups.employmentStatistics.findByCityCodes(cityCodes),
			lookups.incomeStatistics.findByCityCodes(cityCodes),
			lookups.localTaxRates.findByCityCodes(cityCodes),
			lookups.naturalRisks.findByCityCodes(cityCodes),
			lookups.realEstatePrices.findByCityCodes(cityCodes),
			lookups.schoolOffer.findByCityCodes(cityCodes),
		]);

		return cities.map((city): CityProfileOutput => {
			return Object.assign(toCitySummaryOutput(city), {
				areaKm2: city.areaKm2,
				density: getPopulationDensity(city),
				education: toEducationOutput(educationByCode.get(city.code)),
				employment: toEmploymentOutput(employmentByCode.get(city.code)),
				income: incomeByCode.get(city.code),
				intercommunality: city.intercommunality,
				localTaxes: toLocalTaxesOutput(localTaxRatesByCode.get(city.code)),
				naturalRisks: naturalRisksByCode.get(city.code),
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
