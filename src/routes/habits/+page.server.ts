import { fail } from '@sveltejs/kit';
import { and, asc, eq, isNotNull, isNull } from 'drizzle-orm';
import { requestDb } from '#lib/server/db/index.ts';
import { habit } from '#lib/server/db/schema.ts';
import { formString } from '#lib/server/form.ts';
import { requireUser } from '#lib/server/user.ts';
import { nextSortOrder } from '#lib/server/habits.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const db = requestDb();
	const cols = { id: habit.id, name: habit.name, icon: habit.icon, color: habit.color };
	const [active, archived] = await db.batch([
		db
			.select(cols)
			.from(habit)
			.where(and(eq(habit.userId, user.id), isNull(habit.archivedAt)))
			.orderBy(asc(habit.sortOrder)),
		db
			.select(cols)
			.from(habit)
			.where(and(eq(habit.userId, user.id), isNotNull(habit.archivedAt)))
			.orderBy(asc(habit.sortOrder))
	]);
	return { active, archived };
};

export const actions: Actions = {
	// Swap sort order with the neighbour above or below.
	move: async ({ locals, request }) => {
		const user = requireUser(locals);
		const form = await request.formData();
		const id = formString(form, 'id');
		const dir = form.get('dir') === 'up' ? -1 : 1;

		const db = requestDb();
		const rows = await db
			.select({ id: habit.id, sortOrder: habit.sortOrder })
			.from(habit)
			.where(and(eq(habit.userId, user.id), isNull(habit.archivedAt)))
			.orderBy(asc(habit.sortOrder));
		const i = rows.findIndex((r) => r.id === id);
		const j = i + dir;
		if (i < 0 || j < 0 || j >= rows.length) return fail(400, { message: 'Cannot move' });

		await db.batch([
			db.update(habit).set({ sortOrder: rows[j].sortOrder }).where(eq(habit.id, rows[i].id)),
			db.update(habit).set({ sortOrder: rows[i].sortOrder }).where(eq(habit.id, rows[j].id))
		]);
		return { ok: true };
	},

	restore: async ({ locals, request }) => {
		const user = requireUser(locals);
		const id = formString(await request.formData(), 'id');
		const db = requestDb();
		await db
			.update(habit)
			.set({ archivedAt: null, sortOrder: await nextSortOrder(user.id) })
			.where(and(eq(habit.id, id), eq(habit.userId, user.id)));
		return { ok: true };
	}
};
