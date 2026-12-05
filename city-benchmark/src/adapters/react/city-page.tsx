import {
	Badge,
	Box,
	Breadcrumb,
	Callout,
	Card,
	Grid,
	Link,
	Progress,
	Stack,
	Table,
	Typography,
} from "@adbayb/design-system";
import type { BadgeProps } from "@adbayb/design-system";
import type {
	CityProfileOutput,
	ClayShrinkSwellExposure,
	EducationOutput,
	LocalTaxesOutput,
	NaturalRisksOutput,
	RealEstateOutput,
} from "../../hexagon";
import { Building, PopulationAndHousing, Safety, Services } from "./building-sections";
import { DataSection, KeyFigure, UNAVAILABLE_LABEL } from "./data-display";
import {
	formatArea,
	formatEuros,
	formatInteger,
	formatOptional,
	formatPercent,
	getDepartmentAnchor,
	toHref,
	yearHint,
} from "./format";
import { PageLayout } from "./page-layout";

type CityPageProps = {
	baseUrl: string;
	isDemoData: boolean;
	profile: CityProfileOutput;
};

export const CityPage = ({ baseUrl, isDemoData, profile }: CityPageProps) => {
	return (
		<PageLayout
			baseUrl={baseUrl}
			isDemoData={isDemoData}
		>
			<Stack
				alignItems="stretch"
				gap={12}
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Breadcrumb
						items={[
							{ label: "Accueil", href: toHref(baseUrl) },
							{
								label: `${profile.department.name} (${profile.department.code})`,
								href: toHref(
									baseUrl,
									`villes/#${getDepartmentAnchor(profile.department.code)}`,
								),
							},
							{ label: profile.name },
						]}
					/>
					<Typography variant="title">{profile.name}</Typography>
					<Typography variant="body">{describeCity(profile)}</Typography>
					<Box
						display="flex"
						flexWrap="wrap"
						gap={2}
					>
						{profile.postalCodes.map((postalCode) => {
							return (
								<Badge
									key={postalCode}
									icon="box"
								>
									{postalCode}
								</Badge>
							);
						})}
					</Box>
				</Stack>

				<KeyFigures profile={profile} />

				<DataSection
					id="fiscalite"
					title="Fiscalité locale"
					description="Taux votés par la commune et ses groupements, appliqués à la moitié de la valeur locative cadastrale du bien."
				>
					{profile.localTaxes && <LocalTaxes localTaxes={profile.localTaxes} />}
				</DataSection>

				<DataSection
					id="immobilier"
					title="Marché immobilier"
					description="Prix médians au mètre carré constatés lors des ventes de logements existants, d'après les Demandes de valeurs foncières (DVF)."
				>
					{profile.realEstate && <RealEstate realEstate={profile.realEstate} />}
				</DataSection>

				<DataSection
					id="construire"
					title="Construire"
					description="Prix des terrains à bâtir vendus récemment, taxe d'aménagement due à la construction, règles d'urbanisme et zonage du prêt à taux zéro."
				>
					<Building
						developmentTax={profile.developmentTax}
						housingZone={profile.housingZone}
						landPrices={profile.landPrices}
						planningDocument={profile.planningDocument}
					/>
				</DataSection>

				<DataSection
					id="population-logement"
					title="Population et logement"
					description="Dynamique démographique depuis une dizaine d'années et composition du parc de logements au recensement."
				>
					{(profile.populationTrend ?? profile.housing) && (
						<PopulationAndHousing
							housing={profile.housing}
							populationTrend={profile.populationTrend}
						/>
					)}
				</DataSection>

				<DataSection
					id="revenus"
					title="Revenus et emploi"
					description="Niveau de vie et pauvreté des ménages fiscaux (Filosofi), chômage au sens du recensement."
				>
					{(profile.income ?? profile.employment) && (
						<Grid minColumnWidth="14rem">
							<KeyFigure
								label="Niveau de vie médian"
								hint={yearHint(profile.income?.year)}
								icon="sparkle"
								value={formatOptional(
									profile.income?.medianLivingStandard,
									formatEuros,
								)}
							/>
							<KeyFigure
								label="Taux de pauvreté"
								hint="Sous 60 % du niveau de vie médian national"
								icon="alertTriangle"
								value={formatOptional(profile.income?.povertyRate, formatPercent)}
							/>
							<KeyFigure
								label="Taux de chômage"
								hint={yearHint(profile.employment?.year)}
								icon="assign"
								value={formatOptional(
									profile.employment?.unemploymentRate,
									formatPercent,
								)}
							/>
						</Grid>
					)}
				</DataSection>

				<DataSection
					id="education"
					title="Niveau d'éducation"
					description="Diplôme le plus élevé obtenu par la population de 15 ans ou plus non scolarisée."
				>
					{profile.education && <Education education={profile.education} />}
				</DataSection>

				<DataSection
					id="ecoles"
					title="Écoles, collèges et lycées"
					description="Établissements ouverts, publics et privés, situés sur la commune."
				>
					{profile.schools && (
						<Grid minColumnWidth="12rem">
							<KeyFigure
								label="Écoles"
								icon="book"
								value={formatInteger(profile.schools.primarySchools)}
							/>
							<KeyFigure
								label="Collèges"
								icon="book"
								value={formatInteger(profile.schools.middleSchools)}
							/>
							<KeyFigure
								label="Lycées"
								icon="book"
								value={formatInteger(profile.schools.highSchools)}
							/>
						</Grid>
					)}
				</DataSection>

				<DataSection
					id="services"
					title="Services et connectivité"
					description="Équipements du quotidien recensés sur la commune et éligibilité des locaux à la fibre optique."
				>
					{(profile.localServices ?? profile.broadband) && (
						<Services
							broadband={profile.broadband}
							localServices={profile.localServices}
						/>
					)}
				</DataSection>

				<DataSection
					id="securite"
					title="Sécurité"
					description="Crimes et délits enregistrés par la police et la gendarmerie sur la commune."
				>
					{profile.crime && <Safety crime={profile.crime} />}
				</DataSection>

				<DataSection
					id="risques"
					title="Risques naturels et technologiques"
					description="Risques recensés sur le territoire de la commune : à vérifier à l'échelle de la parcelle avant tout achat de terrain."
				>
					{profile.naturalRisks && <NaturalRisks naturalRisks={profile.naturalRisks} />}
				</DataSection>

				<Sources />
			</Stack>
		</PageLayout>
	);
};

const KeyFigures = ({ profile }: { profile: CityProfileOutput }) => {
	const housePrice = profile.realEstate?.houses?.medianPricePerSquareMeter;

	return (
		<Grid minColumnWidth="14rem">
			<KeyFigure
				label="Population"
				icon="heart"
				value={`${formatInteger(profile.population)} hab.`}
			/>
			<KeyFigure
				label="Densité"
				hint={
					profile.areaKm2 === undefined
						? undefined
						: `Superficie : ${formatArea(profile.areaKm2)}`
				}
				icon="grid"
				value={
					profile.density === undefined
						? undefined
						: `${formatInteger(profile.density)} hab./km²`
				}
			/>
			<KeyFigure
				label="Prix médian d'une maison"
				hint={
					profile.realEstate === undefined
						? undefined
						: `Ventes ${profile.realEstate.year}`
				}
				icon="star"
				value={housePrice === undefined ? undefined : `${formatEuros(housePrice)} / m²`}
			/>
			<KeyFigure
				label="Prix médian d'un terrain"
				hint={
					profile.landPrices === undefined
						? undefined
						: `Terrains à bâtir, ${profile.landPrices.fromYear}-${profile.landPrices.toYear}`
				}
				icon="grid"
				value={formatOptional(profile.landPrices?.medianPricePerSquareMeter, (value) => {
					return `${formatEuros(value)} / m²`;
				})}
			/>
			<KeyFigure
				label="Taxe foncière (bâti)"
				hint={
					profile.localTaxes === undefined
						? undefined
						: `Taux global voté en ${profile.localTaxes.year}`
				}
				icon="calendar"
				value={formatOptional(profile.localTaxes?.developedLandRate, formatPercent)}
			/>
			<KeyFigure
				label="Niveau de vie médian"
				hint="Revenu disponible médian par unité de consommation"
				icon="sparkle"
				value={formatOptional(profile.income?.medianLivingStandard, (value) => {
					return `${formatEuros(value)} / an`;
				})}
			/>
			<KeyFigure
				label="Taux de chômage"
				hint="Part des actifs de 15 à 64 ans"
				icon="assign"
				value={formatOptional(profile.employment?.unemploymentRate, formatPercent)}
			/>
		</Grid>
	);
};

const LocalTaxes = ({ localTaxes }: { localTaxes: LocalTaxesOutput }) => {
	const { estimate } = localTaxes;
	const breakdown = localTaxes.developedLandBreakdown;

	const rows = [
		{ label: "Taxe foncière sur les propriétés bâties", rate: localTaxes.developedLandRate },
		...(breakdown === undefined
			? []
			: [
					{ label: "dont part de la commune", rate: breakdown.city },
					{ label: "dont part de l'intercommunalité", rate: breakdown.intercommunality },
					{ label: "dont syndicats et taxes spéciales", rate: breakdown.others },
				]),
		{
			label: "Taxe foncière sur les propriétés non bâties (terrain)",
			rate: localTaxes.undevelopedLandRate,
		},
		{
			label: "Taxe d'enlèvement des ordures ménagères",
			rate: localTaxes.wasteCollectionRate,
		},
		{
			label: "Taxe d'habitation (résidences secondaires)",
			rate: localTaxes.secondaryHousingRate,
		},
	].map(({ label, rate }) => {
		return { label, rate: formatOptional(rate, formatPercent) ?? UNAVAILABLE_LABEL };
	});

	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Table
				columns={[
					{ key: "label", label: `Taxe (${localTaxes.year})` },
					{ key: "rate", label: "Taux" },
				]}
				rows={rows}
			/>
			<Typography variant="caption">
				Le taux de taxe foncière affiché est le taux global, qui additionne les parts de la
				commune, de l’intercommunalité, des syndicats et des taxes spéciales : c’est lui qui
				s’applique sur l’avis d’imposition. Certains sites n’affichent que la part
				communale.
			</Typography>
			{estimate.propertyTax !== undefined && (
				<Callout title="Estimation pour une maison">
					{`Pour une valeur locative cadastrale de ${formatEuros(estimate.rentalValue)} par an (ordre de grandeur d'une maison récente d'environ 100 m²), la taxe foncière s'élèverait à environ ${formatEuros(estimate.propertyTax)} par an${estimate.wasteCollectionTax === undefined ? "" : `, plus ${formatEuros(estimate.wasteCollectionTax)} de taxe d'ordures ménagères`}. Une construction neuve peut être exonérée de taxe foncière pendant deux ans, totalement ou partiellement selon la délibération de la commune.`}
				</Callout>
			)}
		</Stack>
	);
};

const RealEstate = ({ realEstate }: { realEstate: RealEstateOutput }) => {
	const markets = [
		{ label: "Maisons", market: realEstate.houses },
		{ label: "Appartements", market: realEstate.apartments },
	];

	return (
		<Grid minColumnWidth="16rem">
			{markets.map(({ label, market }) => {
				return (
					<KeyFigure
						key={label}
						label={`${label} : prix médian`}
						hint={
							market?.salesCount === undefined
								? `Ventes ${realEstate.year}`
								: `${formatInteger(market.salesCount)} ventes en ${realEstate.year}`
						}
						icon="star"
						value={formatOptional(market?.medianPricePerSquareMeter, (value) => {
							return `${formatEuros(value)} / m²`;
						})}
					/>
				);
			})}
		</Grid>
	);
};

const Education = ({ education }: { education: EducationOutput }) => {
	const levels = [
		{ label: "Diplôme du supérieur (bac+2 et plus)", share: education.higherEducationShare },
		{ label: "Baccalauréat", share: education.baccalaureateShare },
		{ label: "CAP, BEP ou brevet", share: education.secondaryShare },
		{ label: "Aucun diplôme ou certificat d'études", share: education.noDiplomaShare },
	];

	return (
		<Card label={`Recensement ${education.year}`}>
			<Stack
				alignItems="stretch"
				gap={5}
			>
				{levels.map(({ label, share }) => {
					return (
						<Progress
							key={label}
							label={label}
							value={Math.round(share)}
						/>
					);
				})}
			</Stack>
		</Card>
	);
};

const SEISMIC_ZONES: Record<
	number,
	{ label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
	1: { label: "très faible", variant: "success" },
	2: { label: "faible", variant: "success" },
	3: { label: "modérée", variant: "warning" },
	4: { label: "moyenne", variant: "danger" },
	5: { label: "forte", variant: "danger" },
};

const CLAY_EXPOSURES: Record<
	ClayShrinkSwellExposure,
	{ label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
	high: { label: "fort", variant: "danger" },
	low: { label: "faible", variant: "success" },
	medium: { label: "moyen", variant: "warning" },
	none: { label: "non exposée", variant: "success" },
};

const RADON_POTENTIALS: Record<
	number,
	{ label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
	1: { label: "faible", variant: "success" },
	2: { label: "faible avec facteurs aggravants", variant: "warning" },
	3: { label: "significatif", variant: "danger" },
};

const NaturalRisks = ({ naturalRisks }: { naturalRisks: NaturalRisksOutput }) => {
	const seismic =
		naturalRisks.seismicZone === undefined
			? undefined
			: SEISMIC_ZONES[naturalRisks.seismicZone];

	const clay =
		naturalRisks.clayShrinkSwellExposure === undefined
			? undefined
			: CLAY_EXPOSURES[naturalRisks.clayShrinkSwellExposure];

	const radon =
		naturalRisks.radonPotential === undefined
			? undefined
			: RADON_POTENTIALS[naturalRisks.radonPotential];

	return (
		<Stack
			alignItems="stretch"
			gap={4}
		>
			<Grid minColumnWidth="14rem">
				<Card label="Sismicité">
					{seismic === undefined ? (
						<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
					) : (
						<Badge variant={seismic.variant}>
							{`Zone ${naturalRisks.seismicZone} : ${seismic.label}`}
						</Badge>
					)}
				</Card>
				<Card label="Potentiel radon">
					{radon === undefined ? (
						<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
					) : (
						<Badge variant={radon.variant}>
							{`Catégorie ${naturalRisks.radonPotential} : ${radon.label}`}
						</Badge>
					)}
				</Card>
				<Card label="Retrait-gonflement des argiles">
					{clay === undefined ? (
						<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
					) : (
						<Badge variant={clay.variant}>{`Aléa ${clay.label}`}</Badge>
					)}
				</Card>
				<KeyFigure
					label="Catastrophes naturelles"
					hint="Arrêtés de reconnaissance de catastrophe naturelle"
					icon="alertOctagon"
					value={formatOptional(naturalRisks.naturalDisasterCount, formatInteger)}
				/>
			</Grid>
			<Card label="Risques recensés">
				{naturalRisks.hazards.length === 0 ? (
					<Typography variant="caption">Aucun risque majeur recensé.</Typography>
				) : (
					<Box
						display="flex"
						flexWrap="wrap"
						gap={2}
					>
						{naturalRisks.hazards.map((hazard) => {
							return (
								<Badge
									key={hazard}
									icon="alertTriangle"
									variant="warning"
								>
									{hazard}
								</Badge>
							);
						})}
					</Box>
				)}
			</Card>
			<Callout
				title="Avant de construire"
				variant="warning"
			>
				Consultez l’état des risques de votre future parcelle sur Géorisques et le plan
				local d’urbanisme (PLU) en mairie. Dans les zones exposées au retrait-gonflement des
				argiles, une étude géotechnique est obligatoire lors de la vente d’un terrain
				constructible.
			</Callout>
		</Stack>
	);
};

const SOURCES = [
	{
		label: "API Découpage administratif : communes, population, superficie",
		href: "https://geo.api.gouv.fr/decoupage-administratif",
	},
	{
		label: "DGFiP, fiscalité locale des particuliers (REI) : taux d'imposition",
		href: "https://data.economie.gouv.fr/explore/dataset/fiscalite-locale-des-particuliers/",
	},
	{
		label: "INSEE, API Melodi : Filosofi et recensement de la population",
		href: "https://portail-api.insee.fr/catalog/api/a890b735-159c-4c91-90b7-35159c7c9126",
	},
	{
		label: "Cerema, DV3F : prix immobiliers issus des DVF",
		href: "https://apidf-preprod.cerema.fr/",
	},
	{
		label: "Géorisques : risques, sismicité, radon, catastrophes naturelles",
		href: "https://www.georisques.gouv.fr/doc-api",
	},
	{
		label: "Annuaire de l'éducation : établissements scolaires",
		href: "https://data.education.gouv.fr/explore/dataset/fr-en-annuaire-education/",
	},
	{
		label: "DVF géolocalisées (Etalab) : ventes de terrains à bâtir",
		href: "https://files.data.gouv.fr/geo-dvf/",
	},
	{
		label: "DGFiP : délibérations de taxe d'aménagement",
		href: "https://data.economie.gouv.fr/explore/dataset/delta_deliberation_tam_17_01_23/",
	},
	{
		label: "Géoportail de l'urbanisme : documents d'urbanisme",
		href: "https://www.geoportail-urbanisme.gouv.fr/",
	},
	{
		label: "Ministère du Logement : zonage ABC",
		href: "https://www.data.gouv.fr/fr/datasets/liste-des-communes-selon-le-zonage-abc/",
	},
	{
		label: "Arcep, Ma connexion internet : éligibilité à la fibre",
		href: "https://data.arcep.fr/fixe/maconnexioninternet/",
	},
	{
		label: "INSEE : base permanente des équipements, populations historiques, logement",
		href: "https://www.insee.fr/fr/metadonnees/source/serie/s1161",
	},
	{
		label: "SSMSI : délinquance enregistrée par commune",
		href: "https://www.data.gouv.fr/fr/datasets/bases-statistiques-communale-departementale-et-regionale-de-la-delinquance-enregistree-par-la-police-et-la-gendarmerie-nationales/",
	},
];

const Sources = () => {
	return (
		<DataSection
			id="sources"
			title="Sources"
			description="Toutes les données proviennent d'API publiques, interrogées lors de la génération du site."
		>
			<Stack gap={2}>
				{SOURCES.map((source) => {
					return (
						<Link
							key={source.href}
							href={source.href}
							isExternal
						>
							{source.label}
						</Link>
					);
				})}
			</Stack>
		</DataSection>
	);
};

const describeCity = ({ code, department, intercommunality, region }: CityProfileOutput) => {
	return [
		region === undefined ? undefined : `Région ${region.name}`,
		`Département ${department.name} (${department.code})`,
		intercommunality?.name,
		`Code INSEE ${code}`,
	]
		.filter((part) => {
			return part !== undefined;
		})
		.join(" · ");
};
