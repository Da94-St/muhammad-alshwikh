import type { AboutConfig, ContactConfig } from '../data/seedData.js';
import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core';

export interface StatItem {
  label: string;
  value: string;
}

export interface FooterLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
}

export type SectionVisibilityMap = Record<string, boolean>;

export interface ThemeConfig {
  glassBlur?: number;
  accentPreset?: 'cyan' | 'purple' | 'teal';
}

export const profileSettings = pgTable('profile_settings', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  headline: text('headline').notNull(),
  subheadline: text('subheadline').notNull(),
  bio: text('bio').notNull(),
  location: text('location').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  availabilityText: text('availability_text').notNull(),
  resumeUrl: text('resume_url').notNull(),
  statsJson: jsonb('stats_json').$type<StatItem[]>().notNull().default([]),
  footerLinksJson: jsonb('footer_links_json').$type<FooterLinkItem[]>().notNull().default([]),
  sectionVisibilityJson: jsonb('section_visibility_json').$type<SectionVisibilityMap>().notNull().default({}),
  themeConfigJson: jsonb('theme_config_json').$type<ThemeConfig>().notNull().default({}),
  aboutConfigJson: jsonb('about_config_json').$type<AboutConfig>().notNull().default({} as AboutConfig),
  contactConfigJson: jsonb('contact_config_json').$type<ContactConfig>().notNull().default({} as ContactConfig),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  status: text('status').notNull().default('live'),
  year: integer('year').notNull().default(2025),
  summary: text('summary').notNull(),
  architectureNotes: text('architecture_notes').notNull().default(''),
  metricsBadge: text('metrics_badge').notNull().default(''),
  techStack: jsonb('tech_stack').$type<string[]>().notNull().default([]),
  thumbnailUrl: text('thumbnail_url').notNull().default(''),
  liveUrl: text('live_url').notNull().default(''),
  repoUrl: text('repo_url').notNull().default(''),
  featured: boolean('featured').notNull().default(false),
  published: boolean('published').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const experiences = pgTable('experiences', {
  id: serial('id').primaryKey(),
  type: text('type').notNull().default('work'),
  title: text('title').notNull(),
  organization: text('organization').notNull(),
  location: text('location').notNull().default(''),
  period: text('period').notNull(),
  highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const skills = pgTable('skills', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  name: text('name').notNull(),
  proficiency: integer('proficiency').notNull().default(85),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  topic: text('topic').notNull().default('General Inquiry'),
  message: text('message').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const configRevisions = pgTable('config_revisions', {
  id: serial('id').primaryKey(),
  snapshotJson: jsonb('snapshot_json').notNull(),
  note: text('note').notNull().default('Configuration update'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
