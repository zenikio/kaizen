import { error, fail, redirect } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { requestDb } from '#lib/server/db/index.ts';
import { habit } from '#lib/server/db/schema.ts';
import { requireUser } from '#lib/server/user.ts';
import { parseHabit } from '#lib/server/habits.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requireUser(locals);
	const [row] = await requestDb()
		.select({ id: habit.id, name: habit.name, icon: habit.icon, color: habit.color })
		.from(habit)
		.where(and(eq(habit.id, params.id), eq(habit.userId, user.id)))
		.limit(1);
	if (!row) error(404, 'Habit not found');
	return { habit: row };
};

export const actions: Actions = {
	save: async ({ locals, params, request }) => {
		const user = requireUser(locals);
		const parsed = parseHabit(await request.formData());
		if (!parsed.ok) return fail(400, { error: parsed.error, values: parsed.value });

		await requestDb()
			.update(habit)
			.set(parsed.value)
			.where(and(eq(habit.id, params.id), eq(habit.userId, user.id)));
		redirect(303, '/habits');
	},

	archive: async ({ locals, params }) => {
		const user = requireUser(locals);
		await requestDb()
			.update(habit)
			.set({ archivedAt: new Date() })
			.where(and(eq(habit.id, params.id), eq(habit.userId, user.id)));
		redirect(303, '/habits');
	}
};
