import type {
  ExperimentObservation,
  ReferenceCluster,
  ScientificReference,
  StudyGroup,
} from '../data/researchReportData';

export interface GroupSummaryStats {
  group: StudyGroup;
  label: string;
  count: number;
  meanMinutes: number;
  medianMinutes: number;
  meanQuality: number;
  meanCitationRatio: number;
  meanEfficiency: number;
}

export interface KruskalWallisResult {
  hStatistic: number;
  degreesOfFreedom: number;
  pValueApprox: number;
  valid: boolean;
}

export const GROUP_LABELS: Record<StudyGroup, string> = {
  control_manual: 'Kontrol Manual',
  single_chatbot: 'Chatbot Tunggal',
  multi_agent_supervised: 'Multi-Agent Terawasi',
};

export function computeQualityAdjustedEfficiency(
  blindQualityScore: number,
  completionMinutes: number
): number {
  const safeMinutes = Math.max(1, completionMinutes);
  const hours = safeMinutes / 60;
  return Number((blindQualityScore / hours).toFixed(2));
}

export function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));
  }
  return Number(sorted[mid].toFixed(2));
}

export function computeMean(values: number[]): number {
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Number((sum / values.length).toFixed(2));
}

export function computeGroupSummaries(
  observations: ExperimentObservation[]
): GroupSummaryStats[] {
  const groups: StudyGroup[] = ['control_manual', 'single_chatbot', 'multi_agent_supervised'];
  return groups.map((group) => {
    const rows = observations.filter((row) => row.studyGroup === group);
    const minutes = rows.map((r) => r.completionMinutes);
    const qualities = rows.map((r) => r.blindQualityScore);
    const citations = rows.map((r) => r.verifiedCitationRatio * 100);
    const efficiencies = rows.map((r) =>
      computeQualityAdjustedEfficiency(r.blindQualityScore, r.completionMinutes)
    );

    return {
      group,
      label: GROUP_LABELS[group],
      count: rows.length,
      meanMinutes: computeMean(minutes),
      medianMinutes: computeMedian(minutes),
      meanQuality: computeMean(qualities),
      meanCitationRatio: computeMean(citations),
      meanEfficiency: computeMean(efficiencies),
    };
  });
}

/**
 * Exact tie-corrected Kruskal-Wallis H statistic for Quality-Adjusted Efficiency
 * with standard chi-square survival approximation for df = 2 (exact exp(-H/2)) or general df.
 */
export function computeKruskalWallisEfficiency(
  observations: ExperimentObservation[]
): KruskalWallisResult {
  const grouped = new Map<StudyGroup, number[]>();
  for (const obs of observations) {
    const eff = computeQualityAdjustedEfficiency(obs.blindQualityScore, obs.completionMinutes);
    const list = grouped.get(obs.studyGroup) ?? [];
    list.push(eff);
    grouped.set(obs.studyGroup, list);
  }

  const nonEmptyGroups = Array.from(grouped.entries()).filter(([, vals]) => vals.length > 0);
  if (nonEmptyGroups.length < 2) {
    return { hStatistic: 0, degreesOfFreedom: 0, pValueApprox: 1, valid: false };
  }

  const combined: Array<{ value: number; group: StudyGroup }> = [];
  for (const [group, vals] of nonEmptyGroups) {
    for (const value of vals) {
      combined.push({ value, group });
    }
  }

  const N = combined.length;
  if (N < 3) {
    return { hStatistic: 0, degreesOfFreedom: nonEmptyGroups.length - 1, pValueApprox: 1, valid: false };
  }

  combined.sort((a, b) => a.value - b.value);

  const rankSums = new Map<StudyGroup, number>();
  let tieCorrectionSum = 0;

  let i = 0;
  while (i < N) {
    let j = i;
    while (j + 1 < N && combined[j + 1].value === combined[i].value) {
      j++;
    }
    const tieCount = j - i + 1;
    const avgRank = (i + 1 + (j + 1)) / 2;
    if (tieCount > 1) {
      tieCorrectionSum += tieCount ** 3 - tieCount;
    }
    for (let k = i; k <= j; k++) {
      const grp = combined[k].group;
      rankSums.set(grp, (rankSums.get(grp) ?? 0) + avgRank);
    }
    i = j + 1;
  }

  let sumTerm = 0;
  for (const [group, vals] of nonEmptyGroups) {
    const rSum = rankSums.get(group) ?? 0;
    sumTerm += (rSum * rSum) / vals.length;
  }

  const rawH = (12 / (N * (N + 1))) * sumTerm - 3 * (N + 1);
  const denom = 1 - tieCorrectionSum / (N ** 3 - N);
  const h = denom > 0 ? Math.max(0, rawH / denom) : Math.max(0, rawH);
  const df = nonEmptyGroups.length - 1;

  // For df = 2, chi-square survival function is exact: exp(-H / 2).
  // For df = 1, erfc(sqrt(H / 2)) approximation.
  let pValue = 1;
  if (df === 2) {
    pValue = Math.exp(-h / 2);
  } else if (df === 1) {
    const z = Math.sqrt(h);
    // Abramowitz & Stegun 7.1.26 approximation for erfc(z / sqrt(2))
    const x = z / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const poly =
      t *
      (0.254829592 +
        t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    pValue = poly * Math.exp(-x * x);
  } else {
    pValue = Math.exp(-h / 2);
  }

  return {
    hStatistic: Number(h.toFixed(3)),
    degreesOfFreedom: df,
    pValueApprox: Number(Math.min(1, Math.max(0, pValue)).toFixed(4)),
    valid: true,
  };
}

export function filterReferences(
  references: ScientificReference[],
  query: string,
  cluster: 'ALL' | ReferenceCluster
): ScientificReference[] {
  const normalizedQuery = query.trim().toLowerCase();
  return references.filter((ref) => {
    if (cluster !== 'ALL' && ref.cluster !== cluster) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      ref.authors,
      String(ref.year),
      ref.title,
      ref.venue,
      ref.doi,
      ref.keyFinding,
      ref.cluster,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function computeChecklistProgress(
  keys: string[],
  checkedMap: Record<string, boolean>
): { completed: number; total: number; percent: number } {
  const total = keys.length;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  const completed = keys.filter((key) => Boolean(checkedMap[key])).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function generateMarkdownReportExport(params: {
  references: ScientificReference[];
  observations: ExperimentObservation[];
  checkedMap: Record<string, boolean>;
  checklistTitles: Array<{ key: string; title: string }>;
}): string {
  const summaries = computeGroupSummaries(params.observations);
  const kw = computeKruskalWallisEfficiency(params.observations);
  const refLines = params.references
    .map(
      (r, idx) =>
        `${idx + 1}. **${r.authors} (${r.year}).** *${r.title}.* ${r.venue}. DOI: https://doi.org/${r.doi}`
    )
    .join('\n');

  const groupLines = summaries
    .map(
      (s) =>
        `| ${s.label} | ${s.count} | ${s.meanMinutes} mnt | ${s.meanCitationRatio}% | ${s.meanQuality} | ${s.meanEfficiency} poin/jam |`
    )
    .join('\n');

  const checklistLines = params.checklistTitles
    .map((item) => `- [${params.checkedMap[item.key] ? 'x' : ' '}] ${item.title}`)
    .join('\n');

  return `# Laporan Penelitian: Penggunaan AI Agents untuk Meningkatkan Efisiensi Penelitian Mahasiswa Sistem Informasi

## 1. Daftar Referensi Ilmiah Terverifikasi (${params.references.length} Sumber)
${refLines}

## 2. Ringkasan Statistik Simulasi / Log Eksperimen
| Kelompok | N | Rata-Rata Waktu | Rasio Sitasi Valid | Skor Kualitas Buta | Quality-Adjusted Efficiency |
| :--- | :---: | :---: | :---: | :---: | :---: |
${groupLines}

- **Uji Kruskal-Wallis (Efisiensi):** H = ${kw.hStatistic} (df = ${kw.degreesOfFreedom}), p ≈ ${kw.pValueApprox}

## 3. Daftar Persetujuan Manusia (Human Approval Checklist)
${checklistLines}
`;
}
