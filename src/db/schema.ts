import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const researchReferences = pgTable('research_references', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  authors: text('authors').notNull(),
  year: integer('year').notNull(),
  title: text('title').notNull(),
  venue: text('venue').notNull(),
  doi: text('doi').notNull(),
  cluster: text('cluster').notNull(),
  sourceType: text('source_type').notNull(),
  keyFinding: text('key_finding').notNull(),
  limitation: text('limitation').notNull(),
  verifiedFullText: boolean('verified_full_text').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const experimentLogs = pgTable('experiment_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  participantCode: text('participant_code').notNull(),
  studyGroup: text('study_group').notNull(),
  baselineGpa: real('baseline_gpa').notNull(),
  ttfScore: real('ttf_score').notNull(),
  peScore: real('pe_score').notNull(),
  eeScore: real('ee_score').notNull(),
  trustScore: real('trust_score').notNull(),
  verLitScore: real('ver_lit_score').notNull(),
  completionMinutes: real('completion_minutes').notNull(),
  verifiedCitationRatio: real('verified_citation_ratio').notNull(),
  blindQualityScore: real('blind_quality_score').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const checklistItems = pgTable(
  'checklist_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    itemKey: text('item_key').notNull(),
    checked: boolean('checked').default(false).notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('checklist_user_item_idx').on(table.userId, table.itemKey)]
);

export const auditNotes = pgTable('audit_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  severity: text('severity').notNull(),
  title: text('title').notNull(),
  impact: text('impact').notNull(),
  mitigation: text('mitigation').notNull(),
  status: text('status').default('open').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  sessionId: text('session_id').notNull(),
  role: text('role').notNull(),
  model: text('model').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  references: many(researchReferences),
  experimentLogs: many(experimentLogs),
  checklistItems: many(checklistItems),
  auditNotes: many(auditNotes),
  chatMessages: many(chatMessages),
}));

export const researchReferencesRelations = relations(researchReferences, ({ one }) => ({
  author: one(users, {
    fields: [researchReferences.userId],
    references: [users.id],
  }),
}));

export const experimentLogsRelations = relations(experimentLogs, ({ one }) => ({
  researcher: one(users, {
    fields: [experimentLogs.userId],
    references: [users.id],
  }),
}));

export const checklistItemsRelations = relations(checklistItems, ({ one }) => ({
  researcher: one(users, {
    fields: [checklistItems.userId],
    references: [users.id],
  }),
}));

export const auditNotesRelations = relations(auditNotes, ({ one }) => ({
  researcher: one(users, {
    fields: [auditNotes.userId],
    references: [users.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  researcher: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));
