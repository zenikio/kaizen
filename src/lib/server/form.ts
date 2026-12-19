/** A form field as a string ('' if missing or a file). */
export const formString = (form: FormData, key: string): string => {
	const v = form.get(key);
	return typeof v === 'string' ? v : '';
};
