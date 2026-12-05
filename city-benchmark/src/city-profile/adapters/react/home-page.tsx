import { Box, Card, Grid, Link, Stack, TextInput, Typography } from "@adbayb/design-system";
import type { CitySummaryOutput } from "../../hexagon";
import { formatInteger, getCityHref, toHref } from "./format";
import { PageLayout } from "./page-layout";
import { SubmitButton } from "./submit-button";

export const SEARCH_FORM_ID = "recherche-commune";
export const SEARCH_INPUT_NAME = "commune";
export const CITY_OPTIONS_ID = "communes";

type HomePageProps = {
	baseUrl: string;
	cities: readonly CitySummaryOutput[];
	isDemoData: boolean;
};

const TOPICS = [
	{ label: "Fiscalité locale", text: "Taux de taxe foncière et estimation pour une maison." },
	{ label: "Immobilier", text: "Prix médians au mètre carré des maisons et appartements." },
	{ label: "Revenus et emploi", text: "Niveau de vie médian, pauvreté et chômage." },
	{ label: "Éducation", text: "Diplômes de la population et établissements scolaires." },
	{ label: "Risques", text: "Sismicité, radon, inondations et catastrophes naturelles." },
] as const;

export const HomePage = ({ baseUrl, cities, isDemoData }: HomePageProps) => {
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
					<Typography variant="title">Où faire construire votre maison ?</Typography>
					<Typography variant="body">
						{`Saisissez le nom d'une commune pour découvrir sa fiscalité, son marché immobilier, le niveau de vie de ses habitants, ses écoles et les risques de son territoire. ${formatInteger(cities.length)} communes sont disponibles.`}
					</Typography>
				</Stack>
				<Box
					as="form"
					id={SEARCH_FORM_ID}
					action={toHref(baseUrl, "villes/")}
					alignItems="flex-end"
					display="flex"
					flexWrap="wrap"
					gap={3}
					method="get"
				>
					<Box
						flexBasis="20rem"
						flexGrow={1}
					>
						<TextInput
							name={SEARCH_INPUT_NAME}
							accessibilityLabel="Nom de la commune"
							icon="search"
							placeholder="Nantes, Annecy, Vannes…"
						/>
					</Box>
					<SubmitButton>Voir la commune</SubmitButton>
					<datalist id={CITY_OPTIONS_ID}>
						{cities.map((city) => {
							return (
								<option
									key={city.code}
									data-href={getCityHref(baseUrl, city.slug)}
									value={getCityOptionLabel(city)}
								>
									{getCityOptionLabel(city)}
								</option>
							);
						})}
					</datalist>
				</Box>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="subTitle">Ce que vous y trouverez</Typography>
					<Grid minColumnWidth="14rem">
						{TOPICS.map((topic) => {
							return (
								<Card
									key={topic.label}
									label={topic.label}
								>
									<Typography variant="body">{topic.text}</Typography>
								</Card>
							);
						})}
					</Grid>
					<Link
						hasTrailingIcon
						href={toHref(baseUrl, "villes/")}
						icon="arrowRight"
					>
						Parcourir toutes les communes par département
					</Link>
				</Stack>
			</Stack>
		</PageLayout>
	);
};

/**
 * Label shown in the search suggestions: the department disambiguates homonyms.
 *
 * @param city - The commune.
 * @returns The label, e.g. `Nantes (44)`.
 */
export const getCityOptionLabel = (city: CitySummaryOutput) => {
	return `${city.name} (${city.department.code})`;
};
