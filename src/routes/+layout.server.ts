import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals, url }) => {
	const onLogin = url.pathname === '/login';
	if (!locals.user && !onLogin) redirect(302, '/login');
	if (locals.user && onLogin) redirect(302, '/');
	return { user: locals.user ? { name: locals.user.name, email: locals.user.email } : null };
};
