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
import { DATA_SOURCES } from "./data-sources";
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
import { TransportSection } from "./transport-section";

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

				<KeyFigures
					baseUrl={baseUrl}
					profile={profile}
				/>
				<Link href={toHref(baseUrl, "score/")}>Comprendre le calcul du score</Link>

				<DataSection
					id="fiscalite"
					title="Fiscalité locale"
					description="Taux votés par la commune et ses groupements. À base cadastrale égale, un taux plus élevé augmente la taxe ; le montant dépend aussi du bien."
				>
					{profile.localTaxes && <LocalTaxes localTaxes={profile.localTaxes} />}
				</DataSection>

				<DataSection
					id="immobilier"
					title="Marché immobilier"
					description="Prix médians au mètre carré des logements existants : un prix élevé indique un marché plus coûteux, sans préjuger du prix d'un bien particulier."
				>
					{profile.realEstate && <RealEstate realEstate={profile.realEstate} />}
				</DataSection>

				<DataSection
					id="construire"
					title="Construire"
					description="Prix des terrains à bâtir, taxe d'aménagement et règles d'urbanisme. Un prix ou un taux élevé augmente le coût, mais ne renseigne pas sur la constructibilité d'une parcelle."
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
					description="Dynamique démographique et composition du parc au recensement. Une hausse de population indique une croissance, sans en expliquer les causes."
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
								hint={`Revenu disponible par unité de consommation. Plus élevé indique un niveau de vie médian supérieur. ${yearHint(profile.income?.year) ?? ""}`}
								icon="sparkle"
								sourceHref={DATA_SOURCES.insee}
								value={formatOptional(
									profile.income?.medianLivingStandard,
									formatEuros,
								)}
							/>
							<KeyFigure
								label="Taux de pauvreté"
								hint="Part sous 60 % du niveau de vie médian national ; plus faible signifie moins de ménages sous ce seuil."
								icon="alertTriangle"
								sourceHref={DATA_SOURCES.insee}
								value={formatOptional(profile.income?.povertyRate, formatPercent)}
							/>
							<KeyFigure
								label="Taux de chômage"
								hint={`Part des actifs sans emploi ; plus faible signifie moins de chômage au sens du recensement. ${yearHint(profile.employment?.year) ?? ""}`}
								icon="assign"
								sourceHref={DATA_SOURCES.insee}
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
					description="Diplôme le plus élevé obtenu par la population de 15 ans ou plus non scolarisée. Une part plus élevée décrit davantage de diplômés dans cette catégorie, pas la qualité des écoles locales."
				>
					{profile.education && <Education education={profile.education} />}
				</DataSection>

				<DataSection
					id="ecoles"
					title="Écoles, collèges et lycées"
					description="Établissements ouverts, publics et privés, situés sur la commune. Le nombre ne mesure ni les places disponibles ni les établissements voisins."
				>
					{profile.schools && (
						<Grid minColumnWidth="12rem">
							<KeyFigure
								label="Écoles"
								icon="book"
								sourceHref={DATA_SOURCES.schools}
								value={formatInteger(profile.schools.primarySchools)}
							/>
							<KeyFigure
								label="Collèges"
								icon="book"
								sourceHref={DATA_SOURCES.schools}
								value={formatInteger(profile.schools.middleSchools)}
							/>
							<KeyFigure
								label="Lycées"
								icon="book"
								sourceHref={DATA_SOURCES.schools}
								value={formatInteger(profile.schools.highSchools)}
							/>
						</Grid>
					)}
				</DataSection>

				<DataSection
					id="services"
					title="Services et connectivité"
					description="Équipements recensés dans la commune et éligibilité à la fibre. Des nombres plus élevés peuvent indiquer une offre plus large, sans mesurer la proximité ou la capacité."
				>
					{(profile.localServices ?? profile.broadband) && (
						<Services
							broadband={profile.broadband}
							localServices={profile.localServices}
						/>
					)}
				</DataSection>

				<TransportSection transport={profile.transport} />

				<DataSection
					id="securite"
					title="Sécurité"
					description="Crimes et délits enregistrés par la police et la gendarmerie. Un taux inférieur indique moins de faits enregistrés relativement à la population ou aux logements, pas l'absence de risque."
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

const KeyFigures = ({ baseUrl, profile }: { baseUrl: string; profile: CityProfileOutput }) => {
	const housePrice = profile.realEstate?.houses?.medianPricePerSquareMeter;

	const burglary = profile.crime?.offences.find((offence) => {
		return offence.label === "Cambriolages de logement";
	});

	return (
		<Grid minColumnWidth="14rem">
			<KeyFigure
				label="Score de la commune"
				hint="Indice comparatif indicatif sur 100 ; plus élevé est favorable. Voir le calcul et ses limites."
				icon="star"
				sourceHref={toHref(baseUrl, "score/")}
				value={formatOptional(profile.benchmark.score, (score) => {
					return `${score} / 100`;
				})}
			/>
			<KeyFigure
				label="Cambriolages de logement"
				hint={getBurglaryHint(profile)}
				icon="alertTriangle"
				sourceHref={DATA_SOURCES.crime}
				value={formatOptional(burglary?.count, formatInteger)}
			/>
			<Card
				label="Avis des habitants"
				icon="heart"
			>
				<Link
					href={`https://www.ville-ideale.fr/${profile.slug.slice(0, -(profile.code.length + 1))}_${encodeURIComponent(profile.code)}`}
				>
					Consulter les avis sur Ville Idéale
				</Link>
				<Typography variant="caption">
					Avis volontaires et subjectifs, pas nécessairement représentatifs.
				</Typography>
			</Card>
			<KeyFigure
				label="Population"
				icon="heart"
				sourceHref={DATA_SOURCES.cities}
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
				sourceHref={DATA_SOURCES.cities}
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
				sourceHref={DATA_SOURCES.property}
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
				sourceHref={DATA_SOURCES.land}
				value={formatOptional(profile.landPrices?.medianPricePerSquareMeter, (value) => {
					return `${formatEuros(value)} / m²`;
				})}
			/>
			<KeyFigure
				label="Taxe foncière (bâti)"
				hint={
					profile.localTaxes === undefined
						? undefined
						: `Taux global voté en ${profile.localTaxes.year}${profile.benchmark.taxComparison === undefined ? "" : ` ; médiane des ${formatInteger(profile.benchmark.taxComparison.peerCount)} communes couvertes : ${formatPercent(profile.benchmark.taxComparison.median)}`}. Un taux inférieur réduit la taxe à valeur locative égale.`
				}
				icon="calendar"
				sourceHref={DATA_SOURCES.taxes}
				value={formatOptional(profile.localTaxes?.developedLandRate, formatPercent)}
			/>
			<KeyFigure
				label="Niveau de vie médian"
				hint="Revenu disponible médian par unité de consommation"
				icon="sparkle"
				sourceHref={DATA_SOURCES.insee}
				value={formatOptional(profile.income?.medianLivingStandard, (value) => {
					return `${formatEuros(value)} / an`;
				})}
			/>
			<KeyFigure
				label="Taux de chômage"
				hint="Part des actifs de 15 à 64 ans"
				icon="assign"
				sourceHref={DATA_SOURCES.insee}
				value={formatOptional(profile.employment?.unemploymentRate, formatPercent)}
			/>
		</Grid>
	);
};

const getBurglaryHint = (profile: CityProfileOutput) => {
	const burglary = profile.crime?.offences.find((offence) => {
		return offence.label === "Cambriolages de logement";
	});

	const rate = burglary?.ratePerThousand;
	const comparison = profile.benchmark.burglaryComparison;

	if (rate === undefined) {
		return "Donnée non publiée ou indisponible.";
	}

	let comparisonText = "";

	if (comparison !== undefined) {
		let direction = "égal";

		if (rate < comparison.median) {
			direction = "inférieur";
		} else if (rate > comparison.median) {
			direction = "supérieur";
		}

		comparisonText = ` ; ${direction} à la médiane des ${formatInteger(comparison.peerCount)} communes couvertes (${comparison.median.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} pour 1 000)`;
	}

	return `${rate.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} pour 1 000 logements en ${profile.crime?.year}${comparisonText}. Un taux inférieur indique moins de faits enregistrés.`;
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
					{
						key: "label",
						label: `Taxe (${localTaxes.year})`,
						render: (row) => {
							return (
								<Link
									href={DATA_SOURCES.taxes}
									isExternal
								>
									{row.label}
								</Link>
							);
						},
					},
					{
						key: "rate",
						label: "Taux",
						render: (row) => {
							return (
								<Link
									href={DATA_SOURCES.taxes}
									isExternal
								>
									{row.rate}
								</Link>
							);
						},
					},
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
						sourceHref={DATA_SOURCES.property}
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
						<a
							key={label}
							href={DATA_SOURCES.insee}
						>
							<Progress
								label={label}
								value={Math.round(share)}
							/>
						</a>
					);
				})}
				<Link
					href={DATA_SOURCES.insee}
					isExternal
				>
					Source : recensement INSEE
				</Link>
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
						<a href={DATA_SOURCES.risks}>
							<Badge variant={seismic.variant}>
								{`Zone ${naturalRisks.seismicZone} : ${seismic.label}`}
							</Badge>
						</a>
					)}
				</Card>
				<Card label="Potentiel radon">
					{radon === undefined ? (
						<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
					) : (
						<a href={DATA_SOURCES.risks}>
							<Badge variant={radon.variant}>
								{`Catégorie ${naturalRisks.radonPotential} : ${radon.label}`}
							</Badge>
						</a>
					)}
				</Card>
				<Card label="Retrait-gonflement des argiles">
					{clay === undefined ? (
						<Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>
					) : (
						<a href={DATA_SOURCES.risks}>
							<Badge variant={clay.variant}>{`Aléa ${clay.label}`}</Badge>
						</a>
					)}
				</Card>
				<KeyFigure
					label="Catastrophes naturelles"
					hint={`Reconnaissances CatNat recensées depuis la création du régime en 1982${naturalRisks.naturalDisasterEvents?.at(-1) === undefined ? "" : ` ; premier événement recensé ici : ${naturalRisks.naturalDisasterEvents.at(-1)?.date}`}. Un nombre élevé traduit davantage de reconnaissances passées ; plusieurs peuvent concerner un même événement. Ce n'est pas un risque par parcelle.`}
					icon="alertOctagon"
					sourceHref={DATA_SOURCES.risks}
					value={formatOptional(naturalRisks.naturalDisasterCount, formatInteger)}
				/>
			</Grid>
			{naturalRisks.naturalDisasterEvents !== undefined &&
				naturalRisks.naturalDisasterEvents.length > 0 && (
					<details>
						<summary>Voir les événements reconnus</summary>
						<Table
							columns={[
								{
									key: "date",
									label: "Début de l'événement",
									render: (row) => {
										return (
											<Link
												href={DATA_SOURCES.risks}
												isExternal
											>
												{row.date}
											</Link>
										);
									},
								},
								{
									key: "hazard",
									label: "Phénomène reconnu",
									render: (row) => {
										return (
											<Link
												href={DATA_SOURCES.risks}
												isExternal
											>
												{row.hazard}
											</Link>
										);
									},
								},
							]}
							rows={naturalRisks.naturalDisasterEvents.map((event) => {
								return { date: event.date, hazard: event.hazard };
							})}
						/>
					</details>
				)}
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
								<a
									key={hazard}
									href={DATA_SOURCES.risks}
								>
									<Badge
										icon="alertTriangle"
										variant="warning"
									>
										{hazard}
									</Badge>
								</a>
							);
						})}
					</Box>
				)}
			</Card>
			<Link
				href={DATA_SOURCES.risks}
				isExternal
			>
				Source : Géorisques
			</Link>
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
	{
		label: "Île-de-France Mobilités : lignes et arrêts",
		href: "https://data.iledefrance-mobilites.fr/explore/dataset/arrets-lignes/",
	},
	{
		label: "Île-de-France Mobilités : stations en projet",
		href: "https://data.iledefrance-mobilites.fr/explore/dataset/projets_arrets_idf/",
	},
	{
		label: "SNCF : horaires théoriques et gares de voyageurs",
		href: "https://www.data.gouv.fr/datasets/horaires-sncf/",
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
