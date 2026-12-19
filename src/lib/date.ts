/** Today's date as YYYY-MM-DD in the given IANA timezone (falls back to UTC). */
export const todayIn = (timeZone?: string): string => {
	const fmt = (tz: string) =>
		new Intl.DateTimeFormat('en-CA', {
			timeZone: tz,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit'
		}).format(new Date());
	try {
		return fmt(timeZone || 'UTC');
	} catch {
		return fmt('UTC');
	}
};

/** True for a real calendar date written as YYYY-MM-DD. */
export const isDateString = (s: string): boolean => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
	const d = new Date(`${s}T00:00:00Z`);
	return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

/** "Saturday, 19 December" for a YYYY-MM-DD string (no timezone shifting). */
export const prettyDate = (s: string): string =>
	new Date(`${s}T00:00:00Z`).toLocaleDateString('en-GB', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		timeZone: 'UTC'
	});

/** Shifts a YYYY-MM-DD date by whole days (calendar math, no timezone involved). */
export const addDays = (s: string, n: number): string => {
	const d = new Date(`${s}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + n);
	return d.toISOString().slice(0, 10);
};

/** How far back check-ins can be edited. */
export const MAX_BACKFILL_DAYS = 365;

/** "Today", "Yesterday", or the weekday name, for a date relative to today. */
export const dayLabel = (date: string, today: string): string => {
	if (date === today) return 'Today';
	if (date === addDays(today, -1)) return 'Yesterday';
	return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
		weekday: 'long',
		timeZone: 'UTC'
	});
};
