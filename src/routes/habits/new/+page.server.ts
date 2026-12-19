import { fail, redirect } from '@sveltejs/kit';
import { requestDb } from '#lib/server/db/index.ts';
import { habit } from '#lib/server/db/schema.ts';
import { requireUser } from '#lib/server/user.ts';
import { nextSortOrder, parseHabit } from '#lib/server/habits.ts';
import type { Actions } from './$types';

export const actions: Actions = {
	create: async ({ locals, request }) => {
		const user = requireUser(locals);
		const parsed = parseHabit(await request.formData());
		if (!parsed.ok) return fail(400, { error: parsed.error, values: parsed.value });

		await requestDb()
			.insert(habit)
			.values({ ...parsed.value, userId: user.id, sortOrder: await nextSortOrder(user.id) });
		redirect(303, '/');
	}
};
