import { eq, max } from 'drizzle-orm';
import { colors, icons } from '#lib/habit-style.ts';
import { requestDb } from '#lib/server/db/index.ts';
import { habit } from '#lib/server/db/schema.ts';
import { formString } from '#lib/server/form.ts';

export type HabitInput = { name: string; icon: string; color: string };

/** Validates the habit form; returns either clean values or an error message. */
export const parseHabit = (
	form: FormData
): { ok: true; value: HabitInput } | { ok: false; error: string; value: HabitInput } => {
	const value = {
		name: formString(form, 'name').trim(),
		icon: formString(form, 'icon'),
		color: formString(form, 'color')
	};
	if (!value.name) return { ok: false, error: 'Give your habit a name.', value };
	if (value.name.length > 60)
		return { ok: false, error: 'Keep the name under 60 characters.', value };
	if (!(value.icon in icons) || !(value.color in colors))
		return { ok: false, error: 'Pick an icon and a color.', value };
	return { ok: true, value };
};

/** Sort position that puts a habit at the end of the user's list. */
export const nextSortOrder = async (userId: string): Promise<number> => {
	const [row] = await requestDb()
		.select({ top: max(habit.sortOrder) })
		.from(habit)
		.where(eq(habit.userId, userId));
	return (row?.top ?? 0) + 1;
};
