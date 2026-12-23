import { createContext } from 'svelte';
import type { Settings } from './types.ts';

interface DashboardContext {
	/** The server's saved settings. */
	readonly settings: Settings;
	/** Updates the settings with the ones that saving answered with, unless another server is open by then. */
	update: (guildId: string, settings: Settings) => void;
}

export const [getDashboard, setDashboard] = createContext<DashboardContext>();
