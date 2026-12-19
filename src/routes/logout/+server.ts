import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// POST only, so a stray link or prefetch can never sign someone out.
export const POST: RequestHandler = async ({ locals, request }) => {
	await locals.auth.api.signOut({ headers: request.headers });
	redirect(302, '/login');
};
