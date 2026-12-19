import { fail } from '@sveltejs/kit';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { requestDb } from '#lib/server/db/index.ts';
import { checkin, habit } from '#lib/server/db/schema.ts';
import { formString } from '#lib/server/form.ts';
import { requireUser } from '#lib/server/user.ts';
import { MAX_BACKFILL_DAYS, addDays, isDateString, todayIn } from '#lib/date.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, cookies, url }) => {
	const user = requireUser(locals);
	// The browser tells us its timezone through a cookie, so "today" is the user's local day.
	const today = todayIn(cookies.get('tz'));
	// ?date= lets you view and fix a past day; anything invalid, future or too old falls back to today.
	const asked = url.searchParams.get('date') ?? '';
	const date =
		isDateString(asked) && asked <= today && asked >= addDays(today, -MAX_BACKFILL_DAYS)
			? asked
			: today;
	const db = requestDb();

	// One round trip, two indexed queries: the habit list and today's check-ins.
	const [habits, done] = await db.batch([
		db
			.select({ id: habit.id, name: habit.name, icon: habit.icon, color: habit.color })
			.from(habit)
			.where(and(eq(habit.userId, user.id), isNull(habit.archivedAt)))
			.orderBy(asc(habit.sortOrder)),
		db
			.select({ habitId: checkin.habitId })
			.from(checkin)
			.where(and(eq(checkin.userId, user.id), eq(checkin.date, date)))
	]);

	return { today, date, habits, doneIds: done.map((c) => c.habitId) };
};

export const actions: Actions = {
	// Idempotent: the client says which state it wants, so retries and double taps are harmless.
	toggle: async ({ locals, request, cookies }) => {
		const user = requireUser(locals);
		const form = await request.formData();
		const habitId = formString(form, 'habitId');
		const date = formString(form, 'date');
		const done = form.get('done') === '1';

		const today = todayIn(cookies.get('tz'));
		if (
			!habitId ||
			!isDateString(date) ||
			date > today ||
			date < addDays(today, -MAX_BACKFILL_DAYS)
		)
			return fail(400, { message: 'Invalid check-in' });

		const db = requestDb();
		if (done) {
			const [owned] = await db
				.select({ id: habit.id })
				.from(habit)
				.where(and(eq(habit.id, habitId), eq(habit.userId, user.id)))
				.limit(1);
			if (!owned) return fail(404, { message: 'Habit not found' });
			await db.insert(checkin).values({ habitId, userId: user.id, date }).onConflictDoNothing();
		} else {
			await db
				.delete(checkin)
				.where(
					and(eq(checkin.habitId, habitId), eq(checkin.userId, user.id), eq(checkin.date, date))
				);
		}
		return { ok: true };
	}
};
