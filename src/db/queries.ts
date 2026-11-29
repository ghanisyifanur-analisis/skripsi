import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  auditNotes,
  chatMessages,
  checklistItems,
  experimentLogs,
  researchReferences,
  users,
} from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName ?? null,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Gagal menyinkronkan profil pengguna.', { cause: error });
  }
}

export async function getUserReferences(userId: number) {
  try {
    return await db
      .select()
      .from(researchReferences)
      .where(eq(researchReferences.userId, userId))
      .orderBy(desc(researchReferences.createdAt));
  } catch (error) {
    console.error('Failed to fetch user references:', error);
    throw new Error('Gagal memuat daftar referensi.', { cause: error });
  }
}

export async function createUserReference(
  userId: number,
  input: {
    authors: string;
    year: number;
    title: string;
    venue: string;
    doi: string;
    cluster: string;
    sourceType: string;
    keyFinding: string;
    limitation: string;
    verifiedFullText?: boolean;
  }
) {
  try {
    const result = await db
      .insert(researchReferences)
      .values({
        userId,
        authors: input.authors,
        year: input.year,
        title: input.title,
        venue: input.venue,
        doi: input.doi,
        cluster: input.cluster,
        sourceType: input.sourceType,
        keyFinding: input.keyFinding,
        limitation: input.limitation,
        verifiedFullText: Boolean(input.verifiedFullText),
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to create user reference:', error);
    throw new Error('Gagal menyimpan referensi baru.', { cause: error });
  }
}

export async function deleteUserReference(userId: number, id: number) {
  try {
    const result = await db
      .delete(researchReferences)
      .where(and(eq(researchReferences.id, id), eq(researchReferences.userId, userId)))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Failed to delete user reference:', error);
    throw new Error('Gagal menghapus referensi.', { cause: error });
  }
}

export async function getUserExperimentLogs(userId: number) {
  try {
    return await db
      .select()
      .from(experimentLogs)
      .where(eq(experimentLogs.userId, userId))
      .orderBy(desc(experimentLogs.createdAt));
  } catch (error) {
    console.error('Failed to fetch experiment logs:', error);
    throw new Error('Gagal memuat log eksperimen.', { cause: error });
  }
}

export async function createUserExperimentLog(
  userId: number,
  input: {
    participantCode: string;
    studyGroup: string;
    baselineGpa: number;
    ttfScore: number;
    peScore: number;
    eeScore: number;
    trustScore: number;
    verLitScore: number;
    completionMinutes: number;
    verifiedCitationRatio: number;
    blindQualityScore: number;
    notes?: string;
  }
) {
  try {
    const result = await db
      .insert(experimentLogs)
      .values({
        userId,
        participantCode: input.participantCode,
        studyGroup: input.studyGroup,
        baselineGpa: input.baselineGpa,
        ttfScore: input.ttfScore,
        peScore: input.peScore,
        eeScore: input.eeScore,
        trustScore: input.trustScore,
        verLitScore: input.verLitScore,
        completionMinutes: input.completionMinutes,
        verifiedCitationRatio: input.verifiedCitationRatio,
        blindQualityScore: input.blindQualityScore,
        notes: input.notes ?? null,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to create experiment log:', error);
    throw new Error('Gagal menyimpan observasi eksperimen.', { cause: error });
  }
}

export async function deleteUserExperimentLog(userId: number, id: number) {
  try {
    const result = await db
      .delete(experimentLogs)
      .where(and(eq(experimentLogs.id, id), eq(experimentLogs.userId, userId)))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Failed to delete experiment log:', error);
    throw new Error('Gagal menghapus observasi eksperimen.', { cause: error });
  }
}

export async function getUserChecklist(userId: number) {
  try {
    return await db
      .select()
      .from(checklistItems)
      .where(eq(checklistItems.userId, userId));
  } catch (error) {
    console.error('Failed to fetch checklist:', error);
    throw new Error('Gagal memuat daftar persetujuan.', { cause: error });
  }
}

export async function upsertChecklistItem(userId: number, itemKey: string, checked: boolean) {
  try {
    const result = await db
      .insert(checklistItems)
      .values({
        userId,
        itemKey,
        checked,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [checklistItems.userId, checklistItems.itemKey],
        set: {
          checked,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to upsert checklist item:', error);
    throw new Error('Gagal memperbarui status daftar persetujuan.', { cause: error });
  }
}

export async function getUserAuditNotes(userId: number) {
  try {
    return await db
      .select()
      .from(auditNotes)
      .where(eq(auditNotes.userId, userId))
      .orderBy(desc(auditNotes.createdAt));
  } catch (error) {
    console.error('Failed to fetch audit notes:', error);
    throw new Error('Gagal memuat catatan audit.', { cause: error });
  }
}

export async function createUserAuditNote(
  userId: number,
  input: {
    severity: string;
    title: string;
    impact: string;
    mitigation: string;
  }
) {
  try {
    const result = await db
      .insert(auditNotes)
      .values({
        userId,
        severity: input.severity,
        title: input.title,
        impact: input.impact,
        mitigation: input.mitigation,
        status: 'open',
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to create audit note:', error);
    throw new Error('Gagal menyimpan temuan audit.', { cause: error });
  }
}

export async function getUserChatMessages(userId: number, sessionId: string) {
  try {
    return await db
      .select()
      .from(chatMessages)
      .where(and(eq(chatMessages.userId, userId), eq(chatMessages.sessionId, sessionId)))
      .orderBy(chatMessages.createdAt);
  } catch (error) {
    console.error('Failed to fetch chat messages:', error);
    throw new Error('Gagal memuat riwayat percakapan.', { cause: error });
  }
}

export async function saveUserChatMessage(
  userId: number,
  input: {
    sessionId: string;
    role: string;
    model: string;
    content: string;
  }
) {
  try {
    const result = await db
      .insert(chatMessages)
      .values({
        userId,
        sessionId: input.sessionId,
        role: input.role,
        model: input.model,
        content: input.content,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to save chat message:', error);
    throw new Error('Gagal menyimpan pesan percakapan.', { cause: error });
  }
}
