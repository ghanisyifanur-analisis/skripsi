import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChecklistProgress,
  computeGroupSummaries,
  computeKruskalWallisEfficiency,
  computeMedian,
  computeQualityAdjustedEfficiency,
  filterReferences,
  generateMarkdownReportExport,
} from './researchStats';
import {
  HUMAN_APPROVAL_CHECKLIST,
  SEED_EXPERIMENT_OBSERVATIONS,
  VERIFIED_REFERENCES,
} from '../data/researchReportData';

test('computeQualityAdjustedEfficiency calculates quality points per hour accurately', () => {
  assert.equal(computeQualityAdjustedEfficiency(90, 60), 90);
  assert.equal(computeQualityAdjustedEfficiency(80, 120), 40);
  // Clamps sub-1 minute safely without division by zero
  assert.equal(computeQualityAdjustedEfficiency(50, 0), 3000);
});

test('computeMedian handles odd, even, and empty arrays', () => {
  assert.equal(computeMedian([]), 0);
  assert.equal(computeMedian([10, 30, 20]), 20);
  assert.equal(computeMedian([10, 40, 20, 30]), 25);
});

test('computeGroupSummaries aggregates all 3 experimental arms accurately', () => {
  const summaries = computeGroupSummaries(SEED_EXPERIMENT_OBSERVATIONS);
  assert.equal(summaries.length, 3);
  const manual = summaries.find((s) => s.group === 'control_manual')!;
  const multiAgent = summaries.find((s) => s.group === 'multi_agent_supervised')!;
  assert.equal(manual.count, 3);
  assert.equal(multiAgent.count, 3);
  assert.ok(multiAgent.meanEfficiency > manual.meanEfficiency);
  assert.ok(multiAgent.meanMinutes < manual.meanMinutes);
});

test('computeKruskalWallisEfficiency detects separation across groups and guards sparse inputs', () => {
  const result = computeKruskalWallisEfficiency(SEED_EXPERIMENT_OBSERVATIONS);
  assert.equal(result.valid, true);
  assert.equal(result.degreesOfFreedom, 2);
  assert.ok(result.hStatistic > 5);
  assert.ok(result.pValueApprox < 0.08);

  const singleGroup = computeKruskalWallisEfficiency(SEED_EXPERIMENT_OBSERVATIONS.slice(0, 2));
  assert.equal(singleGroup.valid, false);
});

test('filterReferences filters by cluster and free-text query including DOI', () => {
  const isRefs = filterReferences(VERIFIED_REFERENCES, '', 'Kerangka Teori Sistem Informasi');
  assert.equal(isRefs.length, 6);

  const utautRefs = filterReferences(VERIFIED_REFERENCES, 'UTAUT', 'Kerangka Teori Sistem Informasi');
  assert.ok(utautRefs.length >= 3);

  const doiMatch = filterReferences(VERIFIED_REFERENCES, '10.1038/s41586-026-10644-y', 'ALL');
  assert.equal(doiMatch.length, 1);
  assert.match(doiMatch[0].title, /Co-Scientist/i);
});

test('computeChecklistProgress and generateMarkdownReportExport format progress accurately', () => {
  const keys = HUMAN_APPROVAL_CHECKLIST.map((i) => i.key);
  const progress = computeChecklistProgress(keys, {
    ethics_irb_consent: true,
    fulltext_reference_audit: true,
  });
  assert.equal(progress.completed, 2);
  assert.equal(progress.total, 5);
  assert.equal(progress.percent, 40);

  const md = generateMarkdownReportExport({
    references: VERIFIED_REFERENCES,
    observations: SEED_EXPERIMENT_OBSERVATIONS,
    checkedMap: { ethics_irb_consent: true },
    checklistTitles: HUMAN_APPROVAL_CHECKLIST,
  });
  assert.match(md, /17 Sumber/);
  assert.match(md, /- \[x\] Persetujuan Etik/);
});
