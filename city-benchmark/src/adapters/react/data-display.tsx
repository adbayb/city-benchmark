import { Box, Card, Link, Typography } from "@adbayb/design-system";
import type { IconName } from "@adbayb/design-system";
import type { ReactNode } from "react";

export const UNAVAILABLE_LABEL = "Donnée indisponible";

type KeyFigureProps = {
	label: string;
	hint?: string | undefined;
	icon: IconName;
	/** `undefined` renders the unavailable state. */
	value: string | undefined;
};

export const KeyFigure = ({ label, hint, icon, value }: KeyFigureProps) => {
	return (
		<Card
			label={label}
			icon={icon}
		>
			<Box
				as="p"
				color={value === undefined ? "foregroundSecondary" : "foregroundPrimary"}
				fontFamily="display"
				fontSize={value === undefined ? "base" : "2xl"}
				fontWeight="bold"
				lineHeight="tight"
			>
				{value ?? UNAVAILABLE_LABEL}
			</Box>
			{hint !== undefined && <Typography variant="caption">{hint}</Typography>}
		</Card>
	);
};

type DataSectionProps = {
	/** `undefined` renders the unavailable state instead of the children. */
	children: ReactNode | undefined;
	/** Anchor of the section, for in-page links. */
	id: string;
	title: string;
	description: string;
	sources?: readonly { label: string; href: string }[];
};

export const DataSection = ({ children, id, title, description, sources }: DataSectionProps) => {
	return (
		<Box
			as="section"
			id={id}
			display="flex"
			flexDirection="column"
			gap={4}
		>
			<Box
				display="flex"
				flexDirection="column"
				gap={2}
			>
				<Typography variant="subTitle">{title}</Typography>
				<Typography variant="body">{description}</Typography>
			</Box>
			{children ?? <Typography variant="caption">{UNAVAILABLE_LABEL}</Typography>}
			{sources !== undefined && <SourceLinks sources={sources} />}
		</Box>
	);
};

export const SourceLinks = ({
	sources,
}: {
	sources: readonly { label: string; href: string }[];
}) => {
	return (
		<Box
			display="flex"
			flexWrap="wrap"
			gap={3}
		>
			<Typography variant="caption">Sources :</Typography>
			{sources.map((source) => {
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
		</Box>
	);
};
