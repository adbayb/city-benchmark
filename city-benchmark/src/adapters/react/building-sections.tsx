import { Callout, Card, Grid, Link, Stack, Table, Typography } from "@adbayb/design-system";
import type {
	BroadbandOutput,
	CrimeOutput,
	DevelopmentTaxOutput,
	FacilityKind,
	HousingOutput,
	HousingZone,
	LandPricesOutput,
	LocalServicesOutput,
	PlanningDocumentKind,
	PlanningDocumentOutput,
	PopulationTrendOutput,
} from "../../hexagon";
import { KeyFigure, UNAVAILABLE_LABEL } from "./data-display";
import { DATA_SOURCES } from "./data-sources";
import {
	formatDate,
	formatEuros,
	formatInteger,
	formatOptional,
	formatPercent,
	yearHint,
} from "./format";

const PLANNING_DOCUMENT_LABELS: Readonly<Record<PlanningDocumentKind, string>> = {
	CC: "Carte communale",
	PLU: "Plan local d'urbanisme (PLU)",
	PLUi: "Plan local d'urbanisme intercommunal (PLUi)",
	POS: "Plan d'occupation des sols (POS)",
	RNU: "Règlement national d'urbanisme (RNU)",
};

type BuildingProps = {
	developmentTax: DevelopmentTaxOutput | undefined;
	housingZone: HousingZone | undefined;
	landPrices: LandPricesOutput | undefined;
	planningDocument: PlanningDocumentOutput | undefined;
};

export const Building = ({
	developmentTax,
	housingZone,
	landPrices,
	planningDocument,
}: BuildingProps) => {
	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Grid minColumnWidth="14rem">
				<KeyFigure
					label="Terrain à bâtir : prix médian"
					hint={
						landPrices === undefined
							? "Données indisponibles ou moins de 3 ventes de terrains récentes."
							: `${formatInteger(landPrices.salesCount)} ventes de ${landPrices.fromYear} à ${landPrices.toYear}`
					}
					icon="grid"
					sourceHref={DATA_SOURCES.land}
					value={formatOptional(landPrices?.medianPricePerSquareMeter, (value) => {
						return `${formatEuros(value)} / m²`;
					})}
				/>
				<KeyFigure
					label="Surface médiane des terrains"
					hint="Parcelles de 150 à 3 000 m² : une surface élevée indique des terrains vendus généralement plus grands."
					icon="box"
					sourceHref={DATA_SOURCES.land}
					value={formatOptional(landPrices?.medianPlotArea, (value) => {
						return `${formatInteger(value)} m²`;
					})}
				/>
				<KeyFigure
					label="Taxe d'aménagement (commune)"
					hint={
						developmentTax?.maxSectorRate === undefined
							? `${yearHint(developmentTax?.year) ?? ""} Un taux plus élevé augmente la part communale de la taxe.`
							: `Jusqu'à ${formatPercent(developmentTax.maxSectorRate)} dans certains secteurs ; un taux plus élevé augmente la taxe.`
					}
					icon="pencil"
					sourceHref={DATA_SOURCES.developmentTax}
					value={formatOptional(developmentTax?.baseRate, formatPercent)}
				/>
				<KeyFigure
					label="Zone ABC"
					hint="Tension du marché du logement, de A bis (très tendu) à C"
					icon="star"
					sourceHref={DATA_SOURCES.zoning}
					value={
						housingZone === undefined ? undefined : `Zone ${toZoneLabel(housingZone)}`
					}
				/>
			</Grid>
			<Card label="Document d'urbanisme">
				{planningDocument === undefined ? (
					<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
				) : (
					<Stack gap={2}>
						<Link
							href={DATA_SOURCES.planning}
							isExternal
						>
							{PLANNING_DOCUMENT_LABELS[planningDocument.kind]}
						</Link>
						<Typography variant="caption">
							{planningDocument.approvalDate === undefined
								? "Règles de constructibilité applicables à la commune."
								: `En vigueur, approuvé le ${formatDate(planningDocument.approvalDate)}.`}
						</Typography>
					</Stack>
				)}
			</Card>
			{developmentTax?.estimate !== undefined && (
				<Callout title="Estimation de la taxe d'aménagement">
					{`Pour une maison de ${formatInteger(developmentTax.estimate.floorArea)} m² de surface taxable en résidence principale, la part communale de la taxe d'aménagement s'élèverait à environ ${formatEuros(developmentTax.estimate.amount)}, payable une fois après l'achèvement des travaux. S'y ajoutent la part départementale, la redevance d'archéologie préventive et, en Île-de-France, la part régionale.`}
				</Callout>
			)}
			{housingZone !== undefined && (
				<Typography variant="caption">
					La zone ABC détermine les plafonds de ressources et le montant du prêt à taux
					zéro (PTZ) pour une construction neuve.
				</Typography>
			)}
		</Stack>
	);
};

const FACILITY_LABELS: Readonly<Record<FacilityKind, string>> = {
	bakery: "Boulangeries",
	childcare: "Crèches et accueil du jeune enfant",
	dentist: "Chirurgiens-dentistes",
	gendarmerie: "Gendarmeries",
	generalPractitioner: "Médecins généralistes",
	hospital: "Établissements de soins de courte durée",
	pharmacy: "Pharmacies",
	police: "Commissariats et services de police",
	postOffice: "Bureaux de poste",
	supermarket: "Supermarchés et hypermarchés",
	swimmingPool: "Piscines",
	trainStation: "Gares",
};

type ServicesProps = {
	broadband: BroadbandOutput | undefined;
	localServices: LocalServicesOutput | undefined;
};

export const Services = ({ broadband, localServices }: ServicesProps) => {
	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<KeyFigure
				label="Locaux raccordables à la fibre"
				hint={
					broadband === undefined
						? undefined
						: `${formatInteger(broadband.premises)} locaux, au ${formatDate(broadband.date)}. Une part élevée indique une couverture plus large, sans garantir l'éligibilité d'une adresse.`
				}
				icon="bolt"
				sourceHref={DATA_SOURCES.broadband}
				value={formatOptional(broadband?.fibreCoverageShare, formatPercent)}
			/>
			{localServices === undefined ? (
				<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
			) : (
				<Table
					columns={[
						{
							key: "label",
							label: `Équipement (${localServices.year})`,
							render: (row) => {
								return (
									<Link
										href={DATA_SOURCES.services}
										isExternal
									>
										{row.label}
									</Link>
								);
							},
						},
						{
							key: "count",
							label: "Nombre",
							render: (row) => {
								return (
									<Link
										href={DATA_SOURCES.services}
										isExternal
									>
										{row.count}
									</Link>
								);
							},
						},
					]}
					rows={Object.entries(FACILITY_LABELS).map(([kind, label]) => {
						return {
							label,
							count: formatInteger(
								localServices.facilityCounts[kind as FacilityKind],
							),
						};
					})}
				/>
			)}
		</Stack>
	);
};

type PopulationAndHousingProps = {
	housing: HousingOutput | undefined;
	populationTrend: PopulationTrendOutput | undefined;
};

export const PopulationAndHousing = ({ housing, populationTrend }: PopulationAndHousingProps) => {
	return (
		<Grid minColumnWidth="14rem">
			<KeyFigure
				label="Évolution de la population"
				hint={
					populationTrend === undefined
						? undefined
						: `De ${formatInteger(populationTrend.fromPopulation)} (${populationTrend.fromYear}) à ${formatInteger(populationTrend.toPopulation)} (${populationTrend.toYear}), soit ${formatSignedPercent(populationTrend.annualChangeRate)} par an`
				}
				icon="heart"
				sourceHref={DATA_SOURCES.insee}
				value={formatOptional(populationTrend?.changeRate, formatSignedPercent)}
			/>
			<KeyFigure
				label="Part de maisons"
				hint={
					housing === undefined
						? undefined
						: `${formatInteger(housing.dwellings)} logements en ${housing.year}. Une part élevée indique davantage de maisons dans le parc.`
				}
				icon="box"
				sourceHref={DATA_SOURCES.insee}
				value={formatOptional(housing?.houseShare, formatPercent)}
			/>
			<KeyFigure
				label="Propriétaires occupants"
				hint="Part des résidences principales occupées par leur propriétaire ; une part élevée indique une propriété occupante plus fréquente."
				icon="check"
				sourceHref={DATA_SOURCES.insee}
				value={formatOptional(housing?.ownerOccupiedShare, formatPercent)}
			/>
			<KeyFigure
				label="Logements vacants"
				hint="Part de logements inoccupés ; peut refléter un marché moins tendu, sans le démontrer à elle seule."
				icon="minus"
				sourceHref={DATA_SOURCES.insee}
				value={formatOptional(housing?.vacancyShare, formatPercent)}
			/>
			<KeyFigure
				label="Résidences secondaires"
				hint={`Part du parc réservée aux séjours occasionnels ; une part élevée indique davantage de résidences secondaires. ${yearHint(housing?.year) ?? ""}`}
				icon="calendar"
				sourceHref={DATA_SOURCES.insee}
				value={formatOptional(housing?.secondaryResidenceShare, formatPercent)}
			/>
			<KeyFigure
				label="Locations dans le parc social"
				hint="Part des résidences principales louées vides dans le parc social : une part élevée indique que ce mode d'occupation est plus fréquent. Ce n'est pas le total du parc social."
				icon="box"
				sourceHref={DATA_SOURCES.insee}
				value={formatOptional(housing?.socialRentalShare, formatPercent)}
			/>
		</Grid>
	);
};

export const Safety = ({ crime }: { crime: CrimeOutput }) => {
	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Table
				columns={[
					{
						key: "label",
						label: `Infraction (${crime.year})`,
						render: (row) => {
							return (
								<Link
									href={DATA_SOURCES.crime}
									isExternal
								>
									{row.label}
								</Link>
							);
						},
					},
					{
						key: "count",
						label: "Faits constatés",
						render: (row) => {
							return (
								<Link
									href={DATA_SOURCES.crime}
									isExternal
								>
									{row.count}
								</Link>
							);
						},
					},
					{
						key: "rate",
						label: "Taux pour 1 000",
						render: (row) => {
							return (
								<Link
									href={DATA_SOURCES.crime}
									isExternal
								>
									{row.rate}
								</Link>
							);
						},
					},
				]}
				rows={crime.offences.map((offence) => {
					return {
						label: offence.label,
						count: formatOptional(offence.count, formatInteger) ?? "Non diffusé",
						rate:
							formatOptional(offence.ratePerThousand, (value) => {
								return value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
							}) ?? "Non diffusé",
					};
				})}
			/>
			<Typography variant="caption">
				Taux pour 1 000 habitants, ou pour 1 000 logements pour les cambriolages. Les petits
				effectifs ne sont pas diffusés afin de préserver le secret statistique.
			</Typography>
		</Stack>
	);
};

const formatSignedPercent = (value: number) => {
	return `${value > 0 ? "+" : ""}${formatPercent(value)}`;
};

const toZoneLabel = (zone: HousingZone) => {
	return zone === "Abis" ? "A bis" : zone;
};
