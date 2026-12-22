import { createContext } from 'svelte';
import type { Settings } from './types.ts';

interface DashboardContext {
	/** The server's saved settings. */
	readonly settings: Settings;
	/** Replaces the settings with the ones that saving answered with. */
	replace: (settings: Settings) => void;
}

export const [getDashboard, setDashboard] = createContext<DashboardContext>();
