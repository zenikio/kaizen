import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	google: async ({ locals }) => {
		const { url } = await locals.auth.api.signInSocial({
			body: { provider: 'google', callbackURL: '/', errorCallbackURL: '/login?error=1' }
		});
		redirect(302, url!, { external: ['https://accounts.google.com'] });
	}
};
