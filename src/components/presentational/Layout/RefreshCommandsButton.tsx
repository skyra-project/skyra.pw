import type { FlattenedCommand } from '@config/types/ApiData';
import Tooltip from '@material/Tooltip';
import CachedIcon from '@mui/icons-material/Cached';
import { fetchCommands } from '@utils/util';
import { useCallback, useMemo, useState, type FC, type SetStateAction } from 'react';

import { Box, Fab, useScrollTrigger, Zoom } from '@mui/material';

interface RefreshCommandsButtonProps {
	setCommands: (value: SetStateAction<FlattenedCommand[]>) => void;
}

const RefreshCommandsButton: FC<RefreshCommandsButtonProps> = ({ setCommands }) => {
	const [disabled, setDisabled] = useState(false);

	const trigger = useScrollTrigger({
		disableHysteresis: true,
		threshold: 100
	});

	const handleClick = useCallback(async () => {
		try {
			setDisabled(true);

			setCommands(await fetchCommands(true));

			setDisabled(false);
		} catch (err) {
			if ((err as any).status >= 400) {
				setDisabled(true);
			}
		}
	}, [setCommands]);

	const componentCode = useMemo(
		() => (
			<div>
				<Tooltip
					title={
						<>
							Click to force refresh commands
							<br />
							<br />
							<strong>Note:</strong> If this button is not clickable (greyed out) then you've ran into a rate limit. You can try
							refreshing again at a later time. The commands are also refreshed when you visit the website an hour later.
						</>
					}
				>
					<Box
						position="fixed"
						sx={{
							bottom: (theme) => theme.spacing(2),
							zIndex: (theme) => theme.zIndex.drawer + 2,
							right: (theme) => theme.spacing(trigger ? 8 : 2)
						}}
					>
						<Fab onClick={handleClick} color="primary" size="small" aria-label="scroll back to top" disabled={disabled}>
							<CachedIcon />
						</Fab>
					</Box>
				</Tooltip>
			</div>
		),
		[disabled, handleClick, trigger]
	);

	return (
		<>
			<Zoom in={trigger}>{componentCode}</Zoom>
			<Zoom in={!trigger}>{componentCode}</Zoom>
		</>
	);
};

export default RefreshCommandsButton;
