import { Box, Card, Link, Typography } from "@adbayb/design-system";
import type { IconName } from "@adbayb/design-system";
import type { ReactNode } from "react";

export const UNAVAILABLE_LABEL = "Donnée indisponible";

type KeyFigureProps = {
	label: string;
	hint?: string | undefined;
	icon: IconName;
	sourceHref?: string | undefined;
	/** `undefined` renders the unavailable state. */
	value: string | undefined;
};

export const KeyFigure = ({ label, hint, icon, sourceHref, value }: KeyFigureProps) => {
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
				{value !== undefined && sourceHref !== undefined ? (
					<Link
						hasTrailingIcon={false}
						href={sourceHref}
					>
						{value}
					</Link>
				) : (
					(value ?? UNAVAILABLE_LABEL)
				)}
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
};

export const DataSection = ({ children, id, title, description }: DataSectionProps) => {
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
		</Box>
	);
};
