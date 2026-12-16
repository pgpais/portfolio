import * as v from 'valibot';
import { EXTERNAL, KEBAB } from './paths';

const YEAR = /^\d{4}$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const HEX = /^#[0-9a-fA-F]{6}$/;

const text = v.pipe(v.string(), v.trim(), v.nonEmpty('must not be empty'));

export const MonthSchema = v.pipe(v.string(), v.regex(MONTH, 'must be a YYYY-MM date'));
export const DaySchema = v.pipe(v.string(), v.regex(DAY, 'must be a YYYY-MM-DD date'));
export const KebabIdSchema = v.pipe(v.string(), v.regex(KEBAB, 'must be a kebab-case id'));

export const YearSchema = v.pipe(v.string(), v.regex(YEAR, 'must be a YYYY year'));
const EndSchema = v.pipe(
	v.string(),
	v.regex(/^(\d{4}|current)$/, "must be a YYYY year or 'current'")
);

export const PeriodSchema = v.pipe(
	v.strictObject({ start: YearSchema, end: EndSchema }),
	v.check(
		(period) => period.end === 'current' || period.end >= period.start,
		'end must not be before start'
	)
);

export const LinkSchema = v.strictObject({
	label: text,
	url: v.pipe(v.string(), v.url('must be a URL'), v.startsWith('https:', 'must be an https: URL'))
});

const mediaSrc = v.pipe(
	v.string(),
	v.nonEmpty('must not be empty'),
	v.check((src) => !EXTERNAL.test(src), 'external media is not allowed (Decision 0007)')
);

export const CoverSchema = v.strictObject({ src: mediaSrc, alt: text });
export const MediaSchema = v.strictObject({ src: mediaSrc, alt: text });

const skillList = v.pipe(v.array(KebabIdSchema), v.minLength(1, 'needs at least one Skill tag'));

export const ContributionSchema = v.strictObject({
	text,
	skills: skillList,
	deepDive: v.optional(KebabIdSchema)
});

export const ProjectSchema = v.strictObject({
	title: text,
	pitch: text,
	status: v.picklist(
		['in-development', 'released', 'discontinued'],
		'must be in-development, released or discontinued'
	),
	featured: v.boolean(),
	order: v.number(),
	type: v.picklist(
		['game', 'tool', 'research-software'],
		'must be game, tool or research-software'
	),
	accent: v.pipe(v.string(), v.regex(HEX, 'must be a #rrggbb hex colour')),
	role: text,
	teamSize: v.pipe(v.number(), v.integer(), v.minValue(1, 'must be a positive integer')),
	period: PeriodSchema,
	skills: skillList,
	cover: CoverSchema,
	media: v.array(MediaSchema),
	links: v.array(LinkSchema),
	outcome: v.optional(text),
	contributions: v.pipe(
		v.array(ContributionSchema),
		v.minLength(1, 'needs at least one Contribution')
	)
});

export const JamEntrySchema = v.looseObject({
	title: text,
	pitch: text,
	status: v.literal('jam'),
	period: PeriodSchema,
	skills: skillList,
	links: v.array(LinkSchema)
});

export const DeepDiveSchema = v.pipe(
	v.strictObject({
		title: text,
		summary: text,
		published: DaySchema,
		updated: v.optional(DaySchema),
		skills: skillList
	}),
	v.check(
		(deepDive) => !deepDive.updated || deepDive.updated >= deepDive.published,
		'updated must not be before published'
	)
);

export const AvailabilitySchema = v.strictObject({
	jobs: v.picklist(['open', 'not-looking'], 'must be open or not-looking'),
	freelance: v.picklist(['available', 'limited', 'booked'], 'must be available, limited or booked'),
	relocation: v.boolean(),
	availableFrom: v.optional(MonthSchema)
});

export const EngagementSchema = v.strictObject({ title: text, summary: text });

const textList = (name: string) =>
	v.pipe(v.array(text), v.minLength(1, `needs at least one ${name}`));

export const ContactSchema = v.strictObject({
	description: text,
	freelanceLine: text,
	formKey: v.pipe(v.string(), v.uuid('must be a UUID')),
	timelines: textList('timeline')
});

const HomeSchema = v.strictObject({
	description: text,
	positioning: text,
	engines: text,
	research: text
});
const WorkPageSchema = v.strictObject({ description: text });
const ResearchPageSchema = v.strictObject({ description: text, intro: v.optional(text) });
const CvPageSchema = v.strictObject({ description: text, hiringLine: text });
const FreelancePageSchema = v.strictObject({
	description: text,
	intro: v.pipe(v.array(text), v.minLength(1, 'needs at least one paragraph')),
	introNote: v.optional(text),
	engagements: v.pipe(v.array(EngagementSchema), v.minLength(1, 'needs at least one Engagement')),
	startingFrom: v.optional(
		v.pipe(v.number(), v.integer(), v.minValue(1, 'must be a positive integer'))
	),
	startingFromText: v.pipe(
		text,
		v.check((value) => value.includes('{amount}'), 'must contain {amount}')
	),
	contactLine: text
});

export const SiteSchema = v.strictObject({
	name: text,
	url: v.pipe(
		v.string(),
		v.url('must be a URL'),
		v.startsWith('https:', 'must be an https: URL'),
		v.check((value) => !value.endsWith('/'), 'must not end with /')
	),
	email: v.pipe(v.string(), v.email('must be an email address')),
	links: v.array(LinkSchema),
	availability: AvailabilitySchema,
	bio: text,
	home: HomeSchema,
	work: WorkPageSchema,
	research: ResearchPageSchema,
	cv: CvPageSchema,
	freelance: FreelancePageSchema,
	contact: ContactSchema
});

export const SKILL_GROUPS = [
	'Game Development',
	'Programming Languages',
	'Libraries',
	'Databases'
] as const;

export const SkillSchema = v.strictObject({
	id: KebabIdSchema,
	label: text,
	group: v.picklist(
		SKILL_GROUPS,
		`must be ${SKILL_GROUPS.slice(0, -1).join(', ')} or ${SKILL_GROUPS.at(-1)}`
	)
});
export const SkillsSchema = v.array(SkillSchema);

const authors = v.pipe(v.array(text), v.minLength(1, 'needs at least one author'));

export const PublicationSchema = v.strictObject({
	id: KebabIdSchema,
	title: text,
	venue: text,
	year: YearSchema,
	authors,
	doi: v.pipe(v.string(), v.url('must be a URL'), v.startsWith('https:', 'must be an https: URL')),
	pdf: v.optional(
		v.pipe(
			v.string(),
			v.nonEmpty('must not be empty'),
			v.check((name) => !/[\\/]/.test(name), 'must be a file name without a path'),
			v.check((name) => !EXTERNAL.test(name), 'must not be an external URL')
		)
	),
	award: v.optional(text),
	project: v.optional(KebabIdSchema)
});
export const PublicationsSchema = v.array(PublicationSchema);

export const TimelineEntrySchema = v.strictObject({
	id: KebabIdSchema,
	title: text,
	organisation: text,
	category: v.picklist(
		['phd', 'scholarship', 'teaching', 'student-group', 'education'],
		'must be phd, scholarship, teaching, student-group or education'
	),
	period: PeriodSchema,
	summary: text
});
export const TimelineSchema = v.array(TimelineEntrySchema);

export const ServiceSchema = v.strictObject({
	id: KebabIdSchema,
	title: text,
	summary: text,
	projects: v.pipe(v.array(KebabIdSchema), v.minLength(1, 'needs at least one Project slug')),
	publications: v.optional(v.array(KebabIdSchema)),
	skill: v.optional(KebabIdSchema)
});
export const ServicesSchema = v.pipe(
	v.array(ServiceSchema),
	v.minLength(1, 'needs at least one Service')
);

export const TestimonialSchema = v.strictObject({
	quote: text,
	author: text,
	authorRole: text,
	project: v.optional(KebabIdSchema)
});
export const TestimonialsSchema = v.array(TestimonialSchema);

export type Period = v.InferOutput<typeof PeriodSchema>;
export type Link = v.InferOutput<typeof LinkSchema>;
export type Media = v.InferOutput<typeof MediaSchema>;
export type Contribution = v.InferOutput<typeof ContributionSchema>;
export type Availability = v.InferOutput<typeof AvailabilitySchema>;
export type Site = v.InferOutput<typeof SiteSchema>;
export type Skill = v.InferOutput<typeof SkillSchema>;
export type Project = v.InferOutput<typeof ProjectSchema> & { slug: string };
export type JamEntry = v.InferOutput<typeof JamEntrySchema> & { slug: string };
export type DeepDive = v.InferOutput<typeof DeepDiveSchema> & { slug: string; projectSlug: string };
export type Publication = v.InferOutput<typeof PublicationSchema>;
export type TimelineEntry = v.InferOutput<typeof TimelineEntrySchema>;
export type Contact = v.InferOutput<typeof ContactSchema>;
export type Engagement = v.InferOutput<typeof EngagementSchema>;
export type Service = v.InferOutput<typeof ServiceSchema>;
export type Testimonial = v.InferOutput<typeof TestimonialSchema>;

export type ProjectInput = v.InferInput<typeof ProjectSchema>;
export type JamEntryInput = v.InferInput<typeof JamEntrySchema>;
export type DeepDiveInput = v.InferInput<typeof DeepDiveSchema>;
export type PublicationInput = v.InferInput<typeof PublicationSchema>;
export type TimelineEntryInput = v.InferInput<typeof TimelineEntrySchema>;
export type ServiceInput = v.InferInput<typeof ServiceSchema>;
export type TestimonialInput = v.InferInput<typeof TestimonialSchema>;
