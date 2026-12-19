import { error } from '@sveltejs/kit';

/** Every load/action that touches user data starts here: layout guards don't protect actions. */
export const requireUser = (locals: App.Locals) => {
	if (!locals.user) error(401, 'Not signed in');
	return locals.user;
};
