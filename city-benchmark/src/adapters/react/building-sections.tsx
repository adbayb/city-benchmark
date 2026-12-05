import { Badge, Callout, Card, Grid, Stack, Table, Typography } from "@adbayb/design-system";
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
							? "Moins de 3 ventes de terrains récentes"
							: `${formatInteger(landPrices.salesCount)} ventes de ${landPrices.fromYear} à ${landPrices.toYear}`
					}
					icon="grid"
					value={formatOptional(landPrices?.medianPricePerSquareMeter, (value) => {
						return `${formatEuros(value)} / m²`;
					})}
				/>
				<KeyFigure
					label="Surface médiane des terrains"
					hint="Parcelles de 150 à 3 000 m²"
					icon="box"
					value={formatOptional(landPrices?.medianPlotArea, (value) => {
						return `${formatInteger(value)} m²`;
					})}
				/>
				<KeyFigure
					label="Taxe d'aménagement (commune)"
					hint={
						developmentTax?.maxSectorRate === undefined
							? yearHint(developmentTax?.year)
							: `Jusqu'à ${formatPercent(developmentTax.maxSectorRate)} dans certains secteurs`
					}
					icon="pencil"
					value={formatOptional(developmentTax?.baseRate, formatPercent)}
				/>
				<KeyFigure
					label="Zone ABC"
					hint="Tension du marché du logement, de A bis (très tendu) à C"
					icon="star"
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
						<Badge icon="board">
							{PLANNING_DOCUMENT_LABELS[planningDocument.kind]}
						</Badge>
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
	generalPractitioner: "Médecins généralistes",
	hospital: "Établissements de soins de courte durée",
	pharmacy: "Pharmacies",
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
						: `${formatInteger(broadband.premises)} locaux, au ${formatDate(broadband.date)}`
				}
				icon="bolt"
				value={formatOptional(broadband?.fibreCoverageShare, formatPercent)}
			/>
			{localServices === undefined ? (
				<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
			) : (
				<Table
					columns={[
						{ key: "label", label: `Équipement (${localServices.year})` },
						{ key: "count", label: "Nombre" },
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
				value={formatOptional(populationTrend?.changeRate, formatSignedPercent)}
			/>
			<KeyFigure
				label="Part de maisons"
				hint={
					housing === undefined
						? undefined
						: `${formatInteger(housing.dwellings)} logements en ${housing.year}`
				}
				icon="box"
				value={formatOptional(housing?.houseShare, formatPercent)}
			/>
			<KeyFigure
				label="Propriétaires occupants"
				hint="Part des résidences principales"
				icon="check"
				value={formatOptional(housing?.ownerOccupiedShare, formatPercent)}
			/>
			<KeyFigure
				label="Logements vacants"
				hint="Un taux élevé signale un marché peu tendu"
				icon="minus"
				value={formatOptional(housing?.vacancyShare, formatPercent)}
			/>
			<KeyFigure
				label="Résidences secondaires"
				hint={yearHint(housing?.year)}
				icon="calendar"
				value={formatOptional(housing?.secondaryResidenceShare, formatPercent)}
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
					{ key: "label", label: `Infraction (${crime.year})` },
					{ key: "count", label: "Faits constatés" },
					{ key: "rate", label: "Taux pour 1 000" },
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
