import Barbell from 'phosphor-svelte/lib/Barbell';
import BookOpen from 'phosphor-svelte/lib/BookOpen';
import Drop from 'phosphor-svelte/lib/Drop';
import Moon from 'phosphor-svelte/lib/Moon';
import PersonSimpleRun from 'phosphor-svelte/lib/PersonSimpleRun';
import Brain from 'phosphor-svelte/lib/Brain';
import Heart from 'phosphor-svelte/lib/Heart';
import Coffee from 'phosphor-svelte/lib/Coffee';
import PencilSimple from 'phosphor-svelte/lib/PencilSimple';
import Leaf from 'phosphor-svelte/lib/Leaf';
import Sun from 'phosphor-svelte/lib/Sun';
import MusicNotes from 'phosphor-svelte/lib/MusicNotes';
import Bicycle from 'phosphor-svelte/lib/Bicycle';
import ForkKnife from 'phosphor-svelte/lib/ForkKnife';
import Bed from 'phosphor-svelte/lib/Bed';
import Target from 'phosphor-svelte/lib/Target';

export type IconComponent = typeof Target;

/** Icon keys are stored in the database, so never rename a key. */
export const icons: Record<string, IconComponent> = {
	target: Target,
	barbell: Barbell,
	run: PersonSimpleRun,
	bicycle: Bicycle,
	book: BookOpen,
	write: PencilSimple,
	brain: Brain,
	water: Drop,
	food: ForkKnife,
	coffee: Coffee,
	sleep: Bed,
	moon: Moon,
	sun: Sun,
	leaf: Leaf,
	heart: Heart,
	music: MusicNotes
};

/** Full class names so Tailwind can see them. Color keys are stored in the database. */
export const colors: Record<string, { soft: string; solid: string }> = {
	rose: { soft: 'bg-rose-500/15 text-rose-600', solid: 'bg-rose-500 text-white' },
	orange: { soft: 'bg-orange-500/15 text-orange-600', solid: 'bg-orange-500 text-white' },
	amber: { soft: 'bg-amber-500/15 text-amber-600', solid: 'bg-amber-500 text-white' },
	emerald: { soft: 'bg-emerald-500/15 text-emerald-600', solid: 'bg-emerald-500 text-white' },
	teal: { soft: 'bg-teal-500/15 text-teal-600', solid: 'bg-teal-500 text-white' },
	sky: { soft: 'bg-sky-500/15 text-sky-600', solid: 'bg-sky-500 text-white' },
	violet: { soft: 'bg-violet-500/15 text-violet-600', solid: 'bg-violet-500 text-white' },
	pink: { soft: 'bg-pink-500/15 text-pink-600', solid: 'bg-pink-500 text-white' }
};

export const DEFAULT_ICON = 'target';
export const DEFAULT_COLOR = 'emerald';
