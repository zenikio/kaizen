import { defineConfig, bindings } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'kaizen',
		compatibilityDate: '2026-12-19',
		domains: ['kaizen.zenika.in'],
		env: {
			DB: bindings.d1({ name: 'kaizen' }),
			ORIGIN: bindings.secret(),
			BETTER_AUTH_SECRET: bindings.secret(),
			GOOGLE_CLIENT_ID: bindings.secret(),
			GOOGLE_CLIENT_SECRET: bindings.secret()
		}
	}
});
