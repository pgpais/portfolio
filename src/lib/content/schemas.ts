import * as v from 'valibot';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const EXTERNAL = /^(?:https?:)?\/\//i;

const text = v.pipe(v.string(), v.trim(), v.nonEmpty('must not be empty'));

export const MonthSchema = v.pipe(v.string(), v.regex(MONTH, 'must be a YYYY-MM date'));
export const DaySchema = v.pipe(v.string(), v.regex(DAY, 'must be a YYYY-MM-DD date'));
export const SkillIdSchema = v.pipe(v.string(), v.regex(KEBAB, 'must be a kebab-case id'));

export const PeriodSchema = v.pipe(
	v.object({ start: MonthSchema, end: v.optional(MonthSchema) }),
	v.check((period) => !period.end || period.end >= period.start, 'end must not be before start')
);

export const LinkSchema = v.object({
	label: text,
	url: v.pipe(v.string(), v.url('must be a URL'), v.startsWith('https:', 'must be an https: URL'))
});

const mediaSrc = v.pipe(
	v.string(),
	v.nonEmpty('must not be empty'),
	v.check((src) => !EXTERNAL.test(src), 'external media is not allowed (Decision 0007)')
);

export const CoverSchema = v.object({ src: mediaSrc, alt: text });
export const MediaSchema = v.object({
	src: mediaSrc,
	alt: text,
	kind: v.picklist(['image', 'video'], 'must be image or video')
});

const skillList = v.pipe(v.array(SkillIdSchema), v.minLength(1, 'needs at least one Skill tag'));

export const ContributionSchema = v.object({
	text,
	skills: skillList,
	deepDive: v.optional(SkillIdSchema)
});

export const ProjectSchema = v.object({
	title: text,
	pitch: text,
	status: v.picklist(
		['in-development', 'released', 'discontinued'],
		'must be in-development, released, discontinued or jam'
	),
	featured: v.boolean(),
	order: v.number(),
	kind: v.picklist(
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
	outcome: text,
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
	v.object({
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

export const AvailabilitySchema = v.object({
	jobs: v.picklist(['open', 'not-looking'], 'must be open or not-looking'),
	freelance: v.picklist(['available', 'limited', 'booked'], 'must be available, limited or booked'),
	relocation: v.boolean(),
	availableFrom: v.optional(MonthSchema)
});

export const EngagementSchema = v.object({ title: text, summary: text });

const textList = (name: string) =>
	v.pipe(v.array(text), v.minLength(1, `needs at least one ${name}`));

export const ContactSchema = v.object({
	formKey: v.pipe(v.string(), v.uuid('must be a UUID')),
	budgets: textList('budget'),
	timelines: textList('timeline')
});

export const SiteSchema = v.object({
	name: text,
	url: v.pipe(
		v.string(),
		v.url('must be a URL'),
		v.startsWith('https:', 'must be an https: URL'),
		v.check((value) => !value.endsWith('/'), 'must not end with /')
	),
	positioning: text,
	engines: text,
	research: text,
	researchIntro: v.optional(text),
	bio: text,
	email: v.pipe(v.string(), v.email('must be an email address')),
	links: v.array(LinkSchema),
	availability: AvailabilitySchema,
	freelanceIntro: text,
	engagements: v.pipe(v.array(EngagementSchema), v.minLength(1, 'needs at least one Engagement')),
	startingFrom: v.pipe(v.number(), v.integer(), v.minValue(1, 'must be a positive integer')),
	contact: ContactSchema
});

export const SkillSchema = v.object({ id: SkillIdSchema, label: text, group: text });
export const SkillsSchema = v.array(SkillSchema);

const authors = v.pipe(v.array(text), v.minLength(1, 'needs at least one author'));

export const PublicationSchema = v.object({
	id: SkillIdSchema,
	title: text,
	venue: text,
	published: MonthSchema,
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
	project: v.optional(SkillIdSchema)
});
export const PublicationsSchema = v.array(PublicationSchema);

export const TimelineEntrySchema = v.object({
	id: SkillIdSchema,
	title: text,
	organisation: text,
	kind: v.picklist(
		['phd', 'scholarship', 'teaching', 'student-group', 'education'],
		'must be phd, scholarship, teaching, student-group or education'
	),
	period: PeriodSchema,
	summary: text
});
export const TimelineSchema = v.array(TimelineEntrySchema);

export const ServiceSchema = v.object({
	id: SkillIdSchema,
	title: text,
	summary: text,
	projects: v.pipe(v.array(SkillIdSchema), v.minLength(1, 'needs at least one Project slug')),
	publications: v.optional(v.array(SkillIdSchema)),
	skill: v.optional(SkillIdSchema)
});
export const ServicesSchema = v.pipe(
	v.array(ServiceSchema),
	v.minLength(1, 'needs at least one Service')
);

export const TestimonialSchema = v.object({
	quote: text,
	author: text,
	role: text,
	project: v.optional(SkillIdSchema)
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
