import { Link, Stack, Table, Typography } from "@adbayb/design-system";
import type { Transport } from "../../hexagon";
import { DataSection, UNAVAILABLE_LABEL } from "./data-display";

const CURRENT_SOURCE = "https://data.iledefrance-mobilites.fr/explore/dataset/arrets-lignes/";
const PLANNED_SOURCE = "https://data.iledefrance-mobilites.fr/explore/dataset/projets_arrets_idf/";
const SNCF_SOURCE = "https://www.data.gouv.fr/datasets/horaires-sncf/";
const SNCF_STATIONS_SOURCE = "https://www.data.gouv.fr/datasets/gares-de-voyageurs-1/";

export const TransportSection = ({ transport }: { transport: Transport | undefined }) => {
	return (
		<DataSection
			id="transports"
			title="Transports ferroviaires"
			description="Lignes et stations situées dans la commune. La desserte des communes voisines n'est pas incluse."
		>
			{transport === undefined ? (
				<Typography variant="caption">
					Desserte détaillée indisponible ou non trouvée dans les sources consultées. Hors
					Île-de-France, seuls les trains SNCF sont recherchés.
				</Typography>
			) : (
				<TransportData transport={transport} />
			)}
		</DataSection>
	);
};

const TransportData = ({ transport }: { transport: Transport }) => {
	const isSncf = transport.source === "sncf";
	const source = isSncf ? SNCF_SOURCE : CURRENT_SOURCE;

	return (
		<Stack
			alignItems="stretch"
			gap={3}
		>
			{transport.lines.length === 0 ? (
				<Typography variant="body">
					Aucune station ferroviaire recensée dans la commune.
				</Typography>
			) : (
				<Table
					columns={[
						{
							key: "line",
							label: "Ligne",
							render: (row) => {
								return (
									<Link
										href={source}
										isExternal
									>
										{row.line}
									</Link>
								);
							},
						},
						{
							key: "stations",
							label: "Stations",
							render: (row) => {
								return (
									<Link
										href={source}
										isExternal
									>
										{row.stations}
									</Link>
								);
							},
						},
					]}
					rows={transport.lines.map((line) => {
						return {
							line: `${line.mode} ${line.name}`,
							stations: line.stations.join(", "),
						};
					})}
				/>
			)}
			{isSncf ? (
				<Typography variant="caption">
					Trains SNCF prévus dans les horaires publiés pour les prochains mois. Les autres
					opérateurs, les métros, les tramways et les projets ne sont pas inclus.
				</Typography>
			) : (
				<>
					<Typography variant="body">
						Projets de stations de train, métro ou tramway :
					</Typography>
					<PlannedStations planned={transport.planned} />
				</>
			)}
			<Link
				href={source}
				isExternal
			>
				{isSncf
					? "Source : horaires SNCF"
					: "Source : lignes et arrêts, Île-de-France Mobilités"}
			</Link>
			{isSncf && (
				<Link
					href={SNCF_STATIONS_SOURCE}
					isExternal
				>
					Source : gares de voyageurs SNCF
				</Link>
			)}
			{!isSncf && (
				<>
					<Link
						href={PLANNED_SOURCE}
						isExternal
					>
						Source : stations en projet, Île-de-France Mobilités
					</Link>
					<Typography variant="caption">
						Un projet n&apos;est pas une desserte en service : son tracé et son
						calendrier peuvent évoluer.
					</Typography>
				</>
			)}
		</Stack>
	);
};

const PlannedStations = ({ planned }: { planned: Transport["planned"] }) => {
	if (planned === undefined) {
		return <Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>;
	}

	if (planned.length === 0) {
		return (
			<Typography variant="caption">
				Aucun projet de station recensé dans la commune.
			</Typography>
		);
	}

	return (
		<Table
			columns={[
				{
					key: "project",
					label: "Projet",
					render: (row) => {
						return (
							<Link
								href={PLANNED_SOURCE}
								isExternal
							>
								{row.project}
							</Link>
						);
					},
				},
				{
					key: "station",
					label: "Station",
					render: (row) => {
						return (
							<Link
								href={PLANNED_SOURCE}
								isExternal
							>
								{row.station}
							</Link>
						);
					},
				},
				{
					key: "status",
					label: "État",
					render: (row) => {
						return (
							<Link
								href={PLANNED_SOURCE}
								isExternal
							>
								{row.status}
							</Link>
						);
					},
				},
			]}
			rows={planned.map((project) => {
				return { project: project.name, station: project.station, status: project.status };
			})}
		/>
	);
};
