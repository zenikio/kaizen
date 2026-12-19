import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { user } from './auth.schema';

export const habit = sqliteTable(
	'habit',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		icon: text('icon').notNull(),
		color: text('color').notNull(),
		sortOrder: integer('sort_order').notNull(),
		// Habits are archived, never deleted, so their history stays intact.
		archivedAt: integer('archived_at', { mode: 'timestamp_ms' }),
		createdAt: integer('created_at', { mode: 'timestamp_ms' })
			.notNull()
			.$defaultFn(() => new Date())
	},
	(t) => [index('habit_user_sort_idx').on(t.userId, t.sortOrder)]
);

// One row per habit per day that was done. `date` is the user's LOCAL date (YYYY-MM-DD),
// never a UTC timestamp, so a late-night check-in can't land on the wrong day.
// The composite primary key also makes double check-ins impossible.
export const checkin = sqliteTable(
	'checkin',
	{
		habitId: text('habit_id')
			.notNull()
			.references(() => habit.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		date: text('date').notNull(),
		createdAt: integer('created_at', { mode: 'timestamp_ms' })
			.notNull()
			.$defaultFn(() => new Date())
	},
	(t) => [
		primaryKey({ columns: [t.habitId, t.date] }),
		// "everything this user did on day X" and date-range scans (heatmaps) are index-only lookups.
		index('checkin_user_date_idx').on(t.userId, t.date)
	]
);

export * from './auth.schema';
