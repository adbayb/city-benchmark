import { Box, Link, Stack, Typography } from "@adbayb/design-system";
import type { ListCitiesPort } from "../../../../hexagon";
import { formatInteger, getCityHref, getDepartmentAnchor } from "./format";
import { PageLayout } from "./page-layout";

type CitiesPageProps = {
	baseUrl: string;
	cities: readonly CitySummaryOutput[];
	isDemoData: boolean;
	snapshotExportedAt?: string | undefined;
};

type CitySummaryOutput = Awaited<ReturnType<ListCitiesPort["listCities"]>>[number];

type TerritoryOutput = CitySummaryOutput["department"];

export const CitiesPage = ({
	baseUrl,
	cities,
	isDemoData,
	snapshotExportedAt,
}: CitiesPageProps) => {
	const departments = groupByDepartment(cities);

	return (
		<PageLayout
			baseUrl={baseUrl}
			isDemoData={isDemoData}
			snapshotExportedAt={snapshotExportedAt}
		>
			<Stack
				alignItems="stretch"
				gap={10}
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					<Typography variant="title">Toutes les communes</Typography>
					<Typography variant="body">
						{`${formatInteger(cities.length)} communes réparties dans ${formatInteger(departments.length)} départements, classées par ordre alphabétique.`}
					</Typography>
				</Stack>
				{departments.map(({ department, departmentCities }) => {
					return (
						<Box
							as="section"
							id={getDepartmentAnchor(department.code)}
							key={department.code}
							display="flex"
							flexDirection="column"
							gap={3}
						>
							<Typography variant="subTitle">
								{`${department.name} (${department.code})`}
							</Typography>
							<Box
								display="flex"
								flexWrap="wrap"
								gap={4}
							>
								{departmentCities.map((city) => {
									return (
										<Link
											key={city.code}
											href={getCityHref(baseUrl, city.slug)}
										>
											{city.name}
										</Link>
									);
								})}
							</Box>
						</Box>
					);
				})}
			</Stack>
		</PageLayout>
	);
};

const groupByDepartment = (cities: readonly CitySummaryOutput[]) => {
	const groups = new Map<
		string,
		{ department: TerritoryOutput; departmentCities: CitySummaryOutput[] }
	>();

	for (const city of cities) {
		const group = groups.get(city.department.code) ?? {
			department: city.department,
			departmentCities: [],
		};

		group.departmentCities.push(city);
		groups.set(city.department.code, group);
	}

	return [...groups.values()].toSorted((left, right) => {
		return left.department.code.localeCompare(right.department.code, "fr", { numeric: true });
	});
};
