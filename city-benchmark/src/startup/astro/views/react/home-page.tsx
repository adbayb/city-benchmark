import { Card, Grid, Link, Stack, Typography } from "@adbayb/design-system";
import type { ReactNode } from "react";
import type { ListCitiesPort } from "../../../../hexagon";
import { formatInteger, toHref } from "./format";
import { PageLayout } from "./page-layout";

type CitySummaryOutput = Awaited<ReturnType<ListCitiesPort["listCities"]>>[number];

export const SEARCH_FORM_ID = "recherche-commune";
export const SEARCH_INPUT_NAME = "commune";

type HomePageProps = {
	children: ReactNode;
	baseUrl: string;
	cities: readonly CitySummaryOutput[];
	isDemoData: boolean;
	snapshotExportedAt?: string | undefined;
};

const TOPICS = [
	{ label: "Fiscalité locale", text: "Taux de taxe foncière et estimation pour une maison." },
	{ label: "Immobilier", text: "Prix médians au mètre carré des maisons et appartements." },
	{ label: "Revenus et emploi", text: "Niveau de vie médian, pauvreté et chômage." },
	{ label: "Éducation", text: "Diplômes de la population et établissements scolaires." },
	{ label: "Risques", text: "Sismicité, radon, inondations et catastrophes naturelles." },
] as const;

export const HomePage = ({
	children,
	baseUrl,
	cities,
	isDemoData,
	snapshotExportedAt,
}: HomePageProps) => {
	return (
		<PageLayout
			baseUrl={baseUrl}
			isDemoData={isDemoData}
			snapshotExportedAt={snapshotExportedAt}
		>
			<Stack
				alignItems="stretch"
				gap={12}
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="title">Ma future commune</Typography>
					<Typography variant="subTitle">
						Comparez les communes pour trouver celle qui vous correspond.
					</Typography>
					<Typography variant="body">
						{`Pour louer, acheter ou faire construire, découvrez la fiscalité, le logement, la sécurité, les transports, les écoles et les risques de chaque commune. ${formatInteger(cities.length)} communes sont disponibles.`}
					</Typography>
				</Stack>
				{children}
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="subTitle">Ce que vous y trouverez</Typography>
					<Grid minColumnWidth="12rem">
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
