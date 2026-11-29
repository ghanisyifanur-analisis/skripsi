export type ReferenceCluster =
  | 'Arsitektur AI Agents & Otomasi Riset'
  | 'Produktivitas & Adopsi AI Mahasiswa'
  | 'Kerangka Teori Sistem Informasi';

export interface ScientificReference {
  id: string;
  dbId?: number;
  authors: string;
  year: number;
  title: string;
  venue: string;
  doi: string;
  url: string;
  cluster: ReferenceCluster;
  sourceType: string;
  epistemicStatus: 'FAKTA TERVERIFIKASI' | 'PREPRINT TERVERIFIKASI';
  keyFinding: string;
  limitation: string;
  verifiedFullText: boolean;
  isCustom?: boolean;
}

export interface ResearchGap {
  id: string;
  title: string;
  category: string;
  supportingEvidence: string;
  counterEvidence: string;
  proposedContribution: string;
  epistemicStatus: 'ANALISIS (TENTATIF)';
}

export interface ResearchVariable {
  code: string;
  role: 'Independen (X)' | 'Mediator (M)' | 'Moderator (W)' | 'Dependen (Y)' | 'Kontrol (C)';
  name: string;
  definition: string;
  indicators: string[];
  theoreticalBasis: string;
}

export interface HypothesisItem {
  code: string;
  rq: string;
  statement: string;
  path: string;
  testMethod: string;
}

export interface AuditFinding {
  id: string;
  dbId?: number;
  severity: 'TINGGI' | 'SEDANG' | 'RENDAH';
  title: string;
  impact: string;
  mitigation: string;
  status: 'open' | 'mitigated';
  isCustom?: boolean;
}

export interface ChecklistDefinition {
  key: string;
  title: string;
  description: string;
  category: string;
}

export type StudyGroup = 'control_manual' | 'single_chatbot' | 'multi_agent_supervised';

export interface ExperimentObservation {
  id: string;
  dbId?: number;
  participantCode: string;
  studyGroup: StudyGroup;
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
  isSimulationSeed?: boolean;
}

export const RESEARCH_METADATA = {
  topic: 'Penggunaan AI Agents untuk Meningkatkan Efisiensi Penelitian Mahasiswa Sistem Informasi',
  shortTitle: 'Efisiensi Riset Mahasiswa SI Berbasis AI Agents',
  domain: 'Sistem Informasi & Teknologi Pendidikan Tinggi',
  language: 'Bahasa Indonesia',
  epistemicNotice:
    'Seluruh 17 referensi primer di bawah ini menggunakan metadata dan DOI terverifikasi. Data observasi awal pada Laboratorium Eksperimen berstatus data simulasi ilustrasi hingga pengumpulan data riil disetujui Komisi Etik.',
};

export const VERIFIED_REFERENCES: ScientificReference[] = [
  {
    id: 'ref-01',
    authors: 'Gottweis, J., Weng, W.-H., Daryin, A., Tu, T., et al.',
    year: 2026,
    title: 'Accelerating scientific discovery with Co-Scientist',
    venue: 'Nature, 655(8122), 487–496',
    doi: '10.1038/s41586-026-10644-y',
    url: 'https://doi.org/10.1038/s41586-026-10644-y',
    cluster: 'Arsitektur AI Agents & Otomasi Riset',
    sourceType: 'Jurnal Peer-Reviewed (Nature)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Memperkenalkan sistem multi-agen Co-Scientist (agen Generation, Reflection, Ranking, Evolution, Proximity, dan Supervisor) dengan evolusi turnamen dan penskalaan test-time compute untuk merumuskan serta menyempurnakan hipotesis riset secara terstruktur bersama peneliti manusia.',
    limitation:
      'Validasi empiris utama dilakukan pada tiga domain biomedis, belum diuji pada mahasiswa maupun riset Sistem Informasi.',
    verifiedFullText: false,
  },
  {
    id: 'ref-02',
    authors: 'Ghareeb, A. E., Chang, B., Mitchener, L., Yiu, A., et al.',
    year: 2026,
    title: 'A multi-agent system for automating scientific discovery',
    venue: 'Nature, 655(8122), 497–505',
    doi: '10.1038/s41586-026-10652-y',
    url: 'https://doi.org/10.1038/s41586-026-10652-y',
    cluster: 'Arsitektur AI Agents & Otomasi Riset',
    sourceType: 'Jurnal Peer-Reviewed (Nature)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Memperkenalkan Robin, sistem multi-agen yang mengintegrasikan agen penelusuran literatur dan agen analisis data dalam siklus riset semi-otonom (hipotesis, usulan eksperimen, dan interpretasi data).',
    limitation:
      'Berfokus pada biologi eksperimental dan penemuan kandidat terapi; generalisasi ke alur riset mahasiswa SI belum diuji.',
    verifiedFullText: false,
  },
  {
    id: 'ref-03',
    authors: 'Lu, C., Lu, C., Lange, R. T., Yamada, Y., Hu, S., Foerster, J., Ha, D., & Clune, J.',
    year: 2026,
    title: 'Towards end-to-end automation of AI research',
    venue: 'Nature, 651(8107), 914–919',
    doi: '10.1038/s41586-026-10265-5',
    url: 'https://doi.org/10.1038/s41586-026-10265-5',
    cluster: 'Arsitektur AI Agents & Otomasi Riset',
    sourceType: 'Jurnal Peer-Reviewed (Nature)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Menyajikan The AI Scientist untuk mengotomatisasi ideasi, penulisan kode, eksperimen, grafik, penulisan naskah, dan automated peer review, sekaligus memperingatkan risiko pembebanan sistem peer review dan penambahan derau pada literatur ilmiah.',
    limitation:
      'Otomasi penuh masih rentan terhadap kualitas kebaruan dan risiko etika ilmiah tanpa kendali peneliti manusia.',
    verifiedFullText: false,
  },
  {
    id: 'ref-04',
    authors: 'Beel, J., Kan, M.-Y., & Baumgart, M.',
    year: 2025,
    title: "Evaluating Sakana's AI Scientist: Bold Claims, Mixed Results, and a Promising Future?",
    venue: 'ACM SIGIR Forum, 59(1), 1–20',
    doi: '10.1145/3769733.3769747',
    url: 'https://doi.org/10.1145/3769733.3769747',
    cluster: 'Arsitektur AI Agents & Otomasi Riset',
    sourceType: 'Evaluasi Independen (ACM SIGIR Forum)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Evaluasi independen menunjukkan efisiensi biaya ($6–$15 per makalah; ~3,5 jam keterlibatan manusia), tetapi 42% eksperimen gagal karena galat pemrograman, tinjauan pustaka dangkal (median 5 sitasi, banyak kedaluwarsa), penilaian kebaruan keliru, serta ditemukan angka hasil yang berhalusinasi.',
    limitation:
      'Menjadi bukti kritis bahwa alur AI otonom tanpa pengawasan manusia (human-in-the-loop) tidak dapat diandalkan untuk riset akademik.',
    verifiedFullText: false,
  },
  {
    id: 'ref-05',
    authors: 'Si, C., Hashimoto, T., & Yang, D.',
    year: 2025,
    title: 'The Ideation-Execution Gap: Execution Outcomes of LLM-Generated versus Human Research Ideas',
    venue: 'arXiv preprint arXiv:2506.20803',
    doi: '10.48550/arXiv.2506.20803',
    url: 'https://doi.org/10.48550/arXiv.2506.20803',
    cluster: 'Arsitektur AI Agents & Otomasi Riset',
    sourceType: 'Preprint (Stanford University)',
    epistemicStatus: 'PREPRINT TERVERIFIKASI',
    keyFinding:
      'Studi eksekusi acak terhadap 43 peneliti ahli (>100 jam kerja per ide): ide yang dihasilkan LLM tampak menarik di tahap ideasi, tetapi skor kualitasnya turun jauh lebih tajam dibanding ide manusia setelah dieksekusi (p < 0,05 pada metrik novelty, excitement, effectiveness, dan overall).',
    limitation:
      'Berstatus preprint pada arXiv; status publikasi prosiding final perlu diaudit langsung pada arsip konferensi sebelum sitasi akhir.',
    verifiedFullText: false,
  },
  {
    id: 'ref-06',
    authors: 'Xi, Z., Chen, W., Guo, X., He, W., et al.',
    year: 2025,
    title: 'The rise and potential of large language model based agents: a survey',
    venue: 'Science China Information Sciences, 68(2), 121101',
    doi: '10.1007/s11432-024-4222-0',
    url: 'https://doi.org/10.1007/s11432-024-4222-0',
    cluster: 'Arsitektur AI Agents & Otomasi Riset',
    sourceType: 'Survei Peer-Reviewed (Springer)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Merumuskan taksonomi konseptual agen berbasis LLM (otak/LLM, persepsi, perencanaan, memori, aksi/penggunaan alat eksternal, serta interaksi multi-agen) yang membedakan AI Agent dari chatbot pasif satu putaran.',
    limitation:
      'Bersifat tinjauan arsitektural umum dan tidak mengukur dampak kuantitatif pada produktivitas mahasiswa.',
    verifiedFullText: false,
  },
  {
    id: 'ref-07',
    authors: 'Noy, S., & Zhang, W.',
    year: 2023,
    title: 'Experimental evidence on the productivity effects of generative artificial intelligence',
    venue: 'Science, 381(6654), 187–192',
    doi: '10.1126/science.adh2586',
    url: 'https://doi.org/10.1126/science.adh2586',
    cluster: 'Produktivitas & Adopsi AI Mahasiswa',
    sourceType: 'Eksperimen Acak Peer-Reviewed (Science)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Eksperimen acak preregistrasi (N = 453 profesional berpendidikan tinggi) membuktikan asisten AI generatif menurunkan waktu rata-rata penyelesaian tugas menulis sebesar 40%, meningkatkan kualitas keluaran 18%, dan memperkecil ketimpangan performa antarpekerja berkemampuan awal lebih rendah.',
    limitation:
      'Menguji tugas menulis profesional durasi pendek dengan chatbot tunggal, bukan siklus penelitian skripsi mahasiswa SI.',
    verifiedFullText: false,
  },
  {
    id: 'ref-08',
    authors: 'Okulicz-Kozaryn, W.',
    year: 2026,
    title: 'Generative AI as a Student Research Assistant: The Relationship of Academic and Research Practices in Higher Education',
    venue: 'Sci, 8(1), 24',
    doi: '10.3390/sci8010024',
    url: 'https://doi.org/10.3390/sci8010024',
    cluster: 'Produktivitas & Adopsi AI Mahasiswa',
    sourceType: 'Jurnal Peer-Reviewed (MDPI Sci)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Melalui lensa Sociotechnical Systems (STS), ditemukan adopsi GenAI pada aktivitas kuliah rutin mahasiswa sudah tinggi (79,06%), namun pemanfaatannya secara khusus untuk praktik penelitian masih jauh lebih rendah (46,66%).',
    limitation:
      'Berbasis survei persepsi dan praktik umum perguruan tinggi, belum membedakan penggunaan chatbot tunggal vs multi-agen riset.',
    verifiedFullText: false,
  },
  {
    id: 'ref-09',
    authors: 'Álvarez-Jiménez, M., Cudco, G., Gamboa, D., & Páez, D.',
    year: 2026,
    title: "Generative AI in Technology-Oriented Higher Education: A Systematized Review and Survey on Students' Perceptions of Performance, Autonomy, and Ethical Implications",
    venue: 'Computers, 15(7), 466',
    doi: '10.3390/computers15070466',
    url: 'https://doi.org/10.3390/computers15070466',
    cluster: 'Produktivitas & Adopsi AI Mahasiswa',
    sourceType: 'Jurnal Peer-Reviewed (MDPI Computers)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Mengkaji persepsi mahasiswa pendidikan tinggi berorientasi teknologi terkait peningkatan performa, otonomi belajar, serta implikasi etika saat memanfaatkan GenAI.',
    limitation:
      'Mengukur persepsi subjektif mahasiswa tanpa eksperimen terkontrol terhadap akurasi keluaran riset.',
    verifiedFullText: false,
  },
  {
    id: 'ref-10',
    authors: 'Baek, C., Tate, T., & Warschauer, M.',
    year: 2024,
    title: '“ChatGPT seems too good to be true”: College students’ use and perceptions of generative AI',
    venue: 'Computers and Education: Artificial Intelligence, 7, 100294',
    doi: '10.1016/j.caeai.2024.100294',
    url: 'https://doi.org/10.1016/j.caeai.2024.100294',
    cluster: 'Produktivitas & Adopsi AI Mahasiswa',
    sourceType: 'Jurnal Peer-Reviewed (Elsevier)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Survei terhadap N = 1.001 mahasiswa AS memetakan pola adopsi lintas demografi dan disiplin ilmu, memperlihatkan adopsi luas disertai kehati-hatian terhadap akurasi dan keandalan jawaban sistem.',
    limitation:
      'Konteks pendidikan tinggi AS pada fase awal ChatGPT; belum mengevaluasi alur kerja AI Agents berorientasi verifikasi.',
    verifiedFullText: false,
  },
  {
    id: 'ref-11',
    authors: 'Strzelecki, A.',
    year: 2025,
    title: "ChatGPT in higher education: Investigating bachelor and master students' expectations towards AI tool",
    venue: 'Education and Information Technologies, 30, 10231–10255',
    doi: '10.1007/s10639-024-13222-9',
    url: 'https://doi.org/10.1007/s10639-024-13222-9',
    cluster: 'Produktivitas & Adopsi AI Mahasiswa',
    sourceType: 'Jurnal Peer-Reviewed (Springer)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Memvalidasi model UTAUT2 pada mahasiswa S1 dan S2; performance expectancy menjadi prediktor terkuat niat perilaku (R² = 65,3% pada S1 dan 73,5% pada S2; serta 49,3% dan 59,2% pada penggunaan aktual).',
    limitation:
      'Hanya mengevaluasi adopsi ChatGPT secara umum, bukan dampaknya pada kualitas metodologi atau efisiensi riset objektif.',
    verifiedFullText: false,
  },
  {
    id: 'ref-12',
    authors: 'Al-Emran, M., Al-Sharafi, M. A., Foroughi, B., Al-Qaysi, N., Mansoor, D., Beheshti, A., & Ali, N.',
    year: 2025,
    title: "Evaluating the influence of generative AI on students' academic performance through the lenses of TPB and TTF using a hybrid SEM-ANN approach",
    venue: 'Education and Information Technologies, 30(12), 17557–17587',
    doi: '10.1007/s10639-025-13485-w',
    url: 'https://doi.org/10.1007/s10639-025-13485-w',
    cluster: 'Kerangka Teori Sistem Informasi',
    sourceType: 'Jurnal Peer-Reviewed (Springer)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Menggabungkan Task-Technology Fit (TTF) dan Theory of Planned Behavior (TPB) dengan pendekatan hibrida SEM-ANN; karakteristik tugas dan teknologi membentuk TTF yang mendorong penggunaan GenAI dan performa akademik, sekaligus menyoroti risiko ketergantungan berlebih.',
    limitation:
      'Berbasis kuesioner cross-sectional self-report tanpa pengukuran objektif waktu penyelesaian atau akurasi sitasi.',
    verifiedFullText: false,
  },
  {
    id: 'ref-13',
    authors: 'Khandelwal, R., & Kapoor, D.',
    year: 2026,
    title: 'Extending UTAUT with task-technology fit and ethical awareness: the mediating role of perceived trust in AI adoption',
    venue: 'Asian Education and Development Studies, 1–21',
    doi: '10.1108/AEDS-06-2025-0269',
    url: 'https://doi.org/10.1108/AEDS-06-2025-0269',
    cluster: 'Kerangka Teori Sistem Informasi',
    sourceType: 'Jurnal Peer-Reviewed (Emerald)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Mengintegrasikan UTAUT dengan TTF dan ethical awareness dengan perceived trust sebagai variabel mediator dalam adopsi AI pada konteks pendidikan.',
    limitation:
      'Tidak secara spesifik menguji disiplin verifikasi sitasi maupun alur multi-agen dalam penelitian mahasiswa SI.',
    verifiedFullText: false,
  },
  {
    id: 'ref-14',
    authors: 'Huang, L., & Luo, W.',
    year: 2026,
    title: "Using Generative AI in Learning and Students' Innovative Behavior: A Dual-Path Examination Based on the UTAUT Model",
    venue: 'Behavioral Sciences, 16(6), 1002',
    doi: '10.3390/bs16061002',
    url: 'https://doi.org/10.3390/bs16061002',
    cluster: 'Kerangka Teori Sistem Informasi',
    sourceType: 'Jurnal Peer-Reviewed (MDPI)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Studi SEM laten (N = 430 mahasiswa) menunjukkan penggunaan GenAI meningkatkan effort expectancy dan performance expectancy yang mendorong perilaku belajar inovatif, dimoderasi oleh growth mindset.',
    limitation:
      'Berfokus pada perilaku belajar inovatif secara umum, bukan efisiensi tahapan riset ilmiah terukur.',
    verifiedFullText: false,
  },
  {
    id: 'ref-15',
    authors: 'Rasool, U., Li, J., & Liu, M.',
    year: 2025,
    title: 'Perceptions of generative AI in teaching and learning: UTAUT and TPACK model-based study of teachers and students',
    venue: 'Acta Psychologica, 261, 105827',
    doi: '10.1016/j.actpsy.2025.105827',
    url: 'https://doi.org/10.1016/j.actpsy.2025.105827',
    cluster: 'Kerangka Teori Sistem Informasi',
    sourceType: 'Jurnal Peer-Reviewed (Elsevier)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Menggabungkan UTAUT dan TPACK (244 mahasiswa dan 29 dosen); selain manfaat personalisasi dan akses sumber daya, mengidentifikasi kekhawatiran signifikan terkait privasi data, akurasi konten AI, dan pembatasan pemikiran kritis mandiri.',
    limitation:
      'Mengukur persepsi pembelajaran umum tanpa desain kuasi-eksperimen pada tugas penelitian.',
    verifiedFullText: false,
  },
  {
    id: 'ref-16',
    authors: 'Goodhue, D. L., & Thompson, R. L.',
    year: 1995,
    title: 'Task-Technology Fit and Individual Performance',
    venue: 'MIS Quarterly, 19(2), 213–236',
    doi: '10.2307/249689',
    url: 'https://doi.org/10.2307/249689',
    cluster: 'Kerangka Teori Sistem Informasi',
    sourceType: 'Teori Fondasi SI (MIS Quarterly)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Merumuskan Technology-to-Performance Chain (TPC): teknologi informasi hanya meningkatkan kinerja individu jika benar-benar dimanfaatkan dan memiliki kesesuaian kuat dengan tuntutan tugas (Task-Technology Fit).',
    limitation:
      'Dikembangkan sebelum era AI generatif dan agen otonom sehingga indikator kesesuaian tugas riset perlu diadaptasi.',
    verifiedFullText: false,
  },
  {
    id: 'ref-17',
    authors: 'Venkatesh, V., Morris, M. G., Davis, G. B., & Davis, F. D.',
    year: 2003,
    title: 'User Acceptance of Information Technology: Toward a Unified View',
    venue: 'MIS Quarterly, 27(3), 425–478',
    doi: '10.2307/30036540',
    url: 'https://doi.org/10.2307/30036540',
    cluster: 'Kerangka Teori Sistem Informasi',
    sourceType: 'Teori Fondasi SI (MIS Quarterly)',
    epistemicStatus: 'FAKTA TERVERIFIKASI',
    keyFinding:
      'Merumuskan Unified Theory of Acceptance and Use of Technology (UTAUT) dengan konstruk inti Performance Expectancy, Effort Expectancy, Social Influence, dan Facilitating Conditions.',
    limitation:
      'Tidak secara eksplisit memasukkan konstruk risiko halusinasi atau kalibrasi kepercayaan pada sistem AI probabilistik.',
    verifiedFullText: false,
  },
];

export const RESEARCH_GAPS: ResearchGap[] = [
  {
    id: 'gap-01',
    title: 'Kesenjangan Teknologi: Chatbot Tunggal vs. Alur Multi-Agent Riset',
    category: 'Arsitektur Teknologi',
    supportingEvidence:
      'Mayoritas studi adopsi AI pada mahasiswa (Baek et al., 2024; Strzelecki, 2025; Al-Emran et al., 2025; Huang & Luo, 2026) memperlakukan AI secara generik sebagai chatbot satu putaran. Sebaliknya, studi Multi-Agent AI ilmiah (Gottweis et al., 2026; Ghareeb et al., 2026; Xi et al., 2025) hampir seluruhnya diuji pada domain biomedis atau peneliti tingkat lanjut.',
    counterEvidence:
      'Kerangka TTF+TPB (Al-Emran et al., 2025) sudah menunjukkan kecocokan teknologi meningkatkan performa akademik umum sehingga replikasi model adopsi pasif tidak lagi cukup.',
    proposedContribution:
      'Membandingkan langsung penggunaan Chatbot Tunggal dengan Human-Supervised Multi-Agent Workflow yang memiliki pemisahan peran pencarian literatur, desain metodologi, dan audit bukti.',
    epistemicStatus: 'ANALISIS (TENTATIF)',
  },
  {
    id: 'gap-02',
    title: 'Kesenjangan Konteks: Tugas Kuliah Rutin vs. Praktik Riset Hibrida Mahasiswa SI',
    category: 'Konteks Disiplin SI',
    supportingEvidence:
      'Okulicz-Kozaryn (2026) mencatat jurang adopsi antara penggunaan GenAI pada aktivitas kuliah rutin (79,06%) dan praktik penelitian mahasiswa (46,66%). Riset mahasiswa SI bersifat hibrida: memadukan tinjauan literatur sosial-teknis, pemodelan variabel SI/SEM, dan eksperimen kode Python.',
    counterEvidence:
      'Studi persepsi pada mahasiswa teknologi (Álvarez-Jiménez et al., 2026) sudah mengeksplorasi otonomi dan etika secara umum, namun belum memetakan kesesuaian fitur AI Agent pada tiap fase riset SI.',
    proposedContribution:
      'Mengoperasionalkan Task-Technology Fit (TTF) khusus alur riset SI (sintesis DOI, pemodelan variabel X–Y, perancangan SEM/eksperimen, dan skrip reproduksibel).',
    epistemicStatus: 'ANALISIS (TENTATIF)',
  },
  {
    id: 'gap-03',
    title: 'Kesenjangan Kinerja–Reliabilitas (Ideation-Execution & Verification Gap)',
    category: 'Validitas & Kualitas Ilmiah',
    supportingEvidence:
      'Noy & Zhang (2023) membuktikan percepatan 40% dan kenaikan mutu 18% pada tugas menulis terstruktur, tetapi Beel et al. (2025) menemukan kegagalan eksperimen 42% dan sitasi dangkal pada AI otonom, sementara Si et al. (2025) membuktikan penurunan skor kualitas tajam saat ide LLM dieksekusi.',
    counterEvidence:
      'Integrasi TTF+UTAUT+Trust (Khandelwal & Kapoor, 2026) sudah menguji peran kepercayaan (perceived trust), namun kepercayaan berlebih tanpa verifikasi justru memperparah halusinasi.',
    proposedContribution:
      'Memasukkan Disiplin Verifikasi & Literasi AI (VER_LIT) sebagai moderator kunci serta mengukur Efisiensi Penelitian secara objektif (Quality-Adjusted Efficiency) melalui penilaian buta.',
    epistemicStatus: 'ANALISIS (TENTATIF)',
  },
];

export const RESEARCH_VARIABLES: ResearchVariable[] = [
  {
    code: 'TTF',
    role: 'Independen (X)',
    name: 'Task-Technology Fit AI Agents untuk Riset SI',
    definition:
      'Kesesuaian fungsionalitas AI Agent (penelusuran ber-DOI, ekstraksi gap, desain metode, pembangkitan skrip analisis) dengan kompleksitas tugas penelitian mahasiswa SI.',
    indicators: ['Kesesuaian penelusuran literatur', 'Kesesuaian sintesis kerangka teori', 'Dukungan perancangan metode & kode'],
    theoreticalBasis: 'Goodhue & Thompson (1995); Al-Emran et al. (2025)',
  },
  {
    code: 'PE',
    role: 'Independen (X)',
    name: 'Performance Expectancy',
    definition:
      'Keyakinan mahasiswa bahwa orkestrasi AI Agents akan mempercepat penyelesaian tahapan penelitian sekaligus menjaga kualitas akademik.',
    indicators: ['Percepatan sintesis pustaka', 'Peningkatan kelengkapan desain metode', 'Produktivitas penyusunan naskah'],
    theoreticalBasis: 'Venkatesh et al. (2003); Strzelecki (2025)',
  },
  {
    code: 'EE',
    role: 'Independen (X)',
    name: 'Effort Expectancy',
    definition:
      'Kemudahan mahasiswa dalam mengoperasikan, menyusun prompt terstruktur, dan meninjau luaran alur kerja multi-agen.',
    indicators: ['Kejelasan alur interaksi', 'Kemudahan belajar orkestrasi agen', 'Minimnya hambatan teknis'],
    theoreticalBasis: 'Venkatesh et al. (2003); Huang & Luo (2026)',
  },
  {
    code: 'USE_MA',
    role: 'Independen (X)',
    name: 'Penggunaan Terstruktur Multi-Agent AI',
    definition:
      'Pada Studi 1 (Survei): intensitas & kedalaman pemakaian AI Agent lintas fase riset. Pada Studi 2 (Eksperimen): kondisi perlakuan (Kontrol Manual vs Chatbot Tunggal vs Human-Supervised Multi-Agent).',
    indicators: ['Frekuensi pemanfaatan lintas tahap', 'Kedalaman delegasi sub-tugas', 'Kondisi eksperimen terkontrol'],
    theoreticalBasis: 'Xi et al. (2025); Okulicz-Kozaryn (2026)',
  },
  {
    code: 'TRUST',
    role: 'Mediator (M)',
    name: 'Calibrated Perceived Trust',
    definition:
      'Kepercayaan terkalibrasi mahasiswa pada dukungan alur kerja AI Agent dengan tetap memahami batas probabilistik model.',
    indicators: ['Keandalan proses penelusuran', 'Transparansi jejak sumber', 'Kewaspadaan terhadap batas model'],
    theoreticalBasis: 'Khandelwal & Kapoor (2026)',
  },
  {
    code: 'VER_LIT',
    role: 'Moderator (W)',
    name: 'Disiplin Verifikasi & Literasi AI',
    definition:
      'Kebiasaan dan kecakapan mahasiswa mengaudit DOI/sumber primer, mendeteksi halusinasi, serta meninjau kelayakan kode dan metode sebelum diadopsi.',
    indicators: ['Audit silang DOI primer', 'Deteksi klaim tak berbukti', 'Tinjauan ulang kode eksperimen'],
    theoreticalBasis: 'Beel et al. (2025); Rasool et al. (2025); Si et al. (2025)',
  },
  {
    code: 'RES_EFF',
    role: 'Dependen (Y)',
    name: 'Efisiensi Penelitian Mahasiswa SI (Objektif & Persepsi)',
    definition:
      'Lapisan Objektif (Studi 2): waktu penyelesaian (menit) dan Quality-Adjusted Efficiency (Skor Rubrik Penilai Buta dibagi jam penyelesaian). Lapisan Persepsi (Studi 1): penghematan waktu dan penurunan beban kognitif.',
    indicators: ['Time-to-Completion (menit)', 'Rasio sitasi ber-DOI valid', 'Skor rubrik penilai buta (0–100)', 'Quality-Adjusted Efficiency (poin/jam)'],
    theoreticalBasis: 'Noy & Zhang (2023); Goodhue & Thompson (1995)',
  },
  {
    code: 'CTRL',
    role: 'Kontrol (C)',
    name: 'Kovariat Kontrol Akademik',
    definition:
      'Karakteristik awal mahasiswa yang dikontrol dalam pengacakan terstratifikasi dan model regresi/ANCOVA.',
    indicators: ['IPK kumulatif (baseline GPA)', 'Semester / tahap skripsi', 'Pengalaman riset sebelumnya', 'Kemahiran bahasa Inggris akademik'],
    theoreticalBasis: 'Noy & Zhang (2023); Pengendalian Confounders',
  },
];

export const HYPOTHESES: HypothesisItem[] = [
  {
    code: 'H1',
    rq: 'RQ1',
    statement:
      'Task-Technology Fit (TTF) berpengaruh positif dan signifikan terhadap Calibrated Perceived Trust (TRUST) dan Penggunaan Terstruktur AI Agents (USE_MA).',
    path: 'TTF → TRUST & USE_MA',
    testMethod: 'PLS-SEM Bootstrapping (5.000 sub-sampel)',
  },
  {
    code: 'H2',
    rq: 'RQ1',
    statement:
      'Performance Expectancy (PE) dan Effort Expectancy (EE) berpengaruh positif dan signifikan terhadap Penggunaan Terstruktur AI Agents (USE_MA).',
    path: 'PE, EE → USE_MA',
    testMethod: 'PLS-SEM + Hybrid SEM-ANN Importance',
  },
  {
    code: 'H3',
    rq: 'RQ1',
    statement:
      'Calibrated Perceived Trust (TRUST) memediasi secara signifikan hubungan antara Task-Technology Fit (TTF) dan Penggunaan Terstruktur AI Agents (USE_MA).',
    path: 'TTF → TRUST → USE_MA',
    testMethod: 'Uji Efek Tidak Langsung (Indirect Effect CI 95%)',
  },
  {
    code: 'H4',
    rq: 'RQ2',
    statement:
      'Penggunaan Terstruktur AI Agents (USE_MA) berpengaruh positif dan signifikan terhadap Efisiensi Penelitian Mahasiswa SI (RES_EFF).',
    path: 'USE_MA → RES_EFF',
    testMethod: 'PLS-SEM + HistGradientBoosting & SHAP',
  },
  {
    code: 'H5',
    rq: 'RQ3',
    statement:
      'Disiplin Verifikasi & Literasi AI (VER_LIT) memoderasi secara positif pengaruh USE_MA terhadap kualitas dan efisiensi penelitian (RES_EFF), mencegah ilusi produktivitas.',
    path: 'USE_MA × VER_LIT → RES_EFF',
    testMethod: 'Uji Interaksi Moderasi & Simple Slope Analysis',
  },
  {
    code: 'H6',
    rq: 'RQ2 & RQ3',
    statement:
      'Pada kuasi-eksperimen, kelompok Human-Supervised Multi-Agent AI lebih cepat dari Kontrol Manual sekaligus meraih rasio sitasi valid dan skor kualitas lebih tinggi dibanding Chatbot Tunggal.',
    path: 'Multi-Agent > Chatbot & Manual',
    testMethod: 'Kruskal-Wallis + Post-Hoc Dunn / ANCOVA (Kontrol IPK)',
  },
];

export const ALGORITHMS_LIST = [
  {
    layer: 'Analisis Kuantitatif & Prediksi',
    name: 'PLS-SEM (Partial Least Squares SEM)',
    purpose: 'Menguji model struktural kompleks (TTF, UTAUT, mediasi TRUST, moderasi VER_LIT) tanpa asumsi normalitas multivariat ketat.',
    reference: 'Strzelecki (2025); Al-Emran et al. (2025)',
  },
  {
    layer: 'Analisis Kuantitatif & Prediksi',
    name: 'Hybrid SEM-ANN (Multilayer Perceptron)',
    purpose: 'Menangkap hubungan non-linear dari prediktor signifikan PLS-SEM dan menentukan peringkat kepentingan relatif (normalized importance).',
    reference: 'Al-Emran et al. (2025)',
  },
  {
    layer: 'Analisis Kuantitatif & Prediksi',
    name: 'Random Forest & HistGradientBoosting + SHAP',
    purpose: 'Memprediksi Quality-Adjusted Efficiency dari gabungan skor psikometrik, log waktu, dan VER_LIT dengan interpretabilitas SHAP lokal/global.',
    reference: 'Pipeline Eksperimen Python (Bagian 7)',
  },
  {
    layer: 'Analisis Kuantitatif & Prediksi',
    name: 'Ridge Regression Baseline & Kruskal-Wallis / ANCOVA',
    purpose: 'Menyediakan pembanding baseline transparan serta uji beda antarkelompok eksperimen dengan mengontrol IPK awal.',
    reference: 'Desain Studi 2 (3-Arm RCT)',
  },
  {
    layer: 'Orkestrasi AI Agents (Artefak)',
    name: 'Hybrid RAG (BM25 + Dense Embeddings + Cross-Encoder)',
    purpose: 'Menekan halusinasi sitasi dengan mengambil metadata langsung dari indeks ilmiah dan grounding penelusuran.',
    reference: 'Xi et al. (2025); Beel et al. (2025)',
  },
  {
    layer: 'Orkestrasi AI Agents (Artefak)',
    name: 'Supervisor-Worker Multi-Agent Orchestration',
    purpose: 'Memisahkan peran agen literatur, perumus hipotesis, perancang eksperimen, dan auditor bukti sebelum persetujuan mahasiswa.',
    reference: 'Gottweis et al. (2026); Ghareeb et al. (2026)',
  },
];

export const AUDIT_FINDINGS: AuditFinding[] = [
  {
    id: 'audit-01',
    severity: 'TINGGI',
    title: 'Bias Transfer Domain (Domain-Transfer Gap)',
    impact:
      'Bukti multi-agen riset paling kuat (Gottweis et al., 2026; Ghareeb et al., 2026) berasal dari domain biomedis tingkat ahli, bukan mahasiswa Sistem Informasi di Indonesia.',
    mitigation:
      'Jangan mengklaim temuan biomedis berlaku otomatis pada mahasiswa SI; gunakan arsitekturnya sebatas desain intervensi dan uji langsung lewat Studi 2.',
    status: 'open',
  },
  {
    id: 'audit-02',
    severity: 'TINGGI',
    title: 'Bias Self-Report & Ilusi Produktivitas',
    impact:
      'Mengukur efisiensi hanya lewat kuesioner persepsi rentan terhadap Common Method Bias dan illusion of competence (cepat selesai namun sitasi/argumen lemah).',
    mitigation:
      'Gabungkan metrik objektif (waktu pengerjaan, rasio sitasi ber-DOI valid, dan skor blind reviewer) pada Studi 2 serta uji full collinearity VIF & marker variable di Studi 1.',
    status: 'open',
  },
  {
    id: 'audit-03',
    severity: 'TINGGI',
    title: 'Privasi Data & Integritas Akademik',
    impact:
      'Mahasiswa berisiko mengunggah data rahasia organisasi mitra skripsi ke API eksternal atau menyalin keluaran AI tanpa telaah kritis.',
    mitigation:
      'Terapkan protokol data minimization, larangan unggah PII/data rahasia mitra, log verifikasi manusia (AI-use disclosure), dan persetujuan Komisi Etik (IRB) kampus.',
    status: 'open',
  },
  {
    id: 'audit-04',
    severity: 'SEDANG',
    title: 'Variabel Pengganggu (Confounders)',
    impact:
      'Kemampuan akademik awal (IPK), akses akun AI berbayar vs gratis, dan literasi bahasa Inggris dapat mengacaukan efek sebenarnya dari AI Agents.',
    mitigation:
      'Lakukan pengacakan terstratifikasi berdasarkan IPK di Studi 2, masukkan kovariat kontrol pada ANCOVA/regresi, dan standarkan akses alat selama eksperimen.',
    status: 'open',
  },
  {
    id: 'audit-05',
    severity: 'SEDANG',
    title: 'Heterogenitas Kualitas Sumber & Status Preprint',
    impact:
      'Daftar pustaka memadukan jurnal top-tier (Nature, Science, MISQ), jurnal akses terbuka bervariasi, serta 1 preprint (Si et al., 2025) yang status prosiding akhirnya belum terverifikasi langsung.',
    mitigation:
      'Tandai Si et al. (2025) secara eksplisit sebagai preprint dan wajibkan audit PDF naskah penuh (full-text) seluruh 17 referensi sebelum publikasi final.',
    status: 'open',
  },
  {
    id: 'audit-06',
    severity: 'RENDAH',
    title: 'Ketidakstabilan Versi Model & Prompt Drift',
    impact:
      'Performa AI Agents dapat berubah akibat pembaruan snapshot model oleh penyedia layanan.',
    mitigation:
      'Catat tanggal eksperimen, ID model persis, konfigurasi parameter, dan seluruh system prompt dalam repositori reproduksibilitas terbuka (OSF/GitHub).',
    status: 'open',
  },
];

export const HUMAN_APPROVAL_CHECKLIST: ChecklistDefinition[] = [
  {
    key: 'ethics_irb_consent',
    title: 'Persetujuan Etik (IRB) & Lembar Informed Consent',
    description:
      'Mendapatkan persetujuan Komisi Etik Penelitian/Prodi serta informed consent mahasiswa; memastikan nol pengiriman PII atau data rahasia perusahaan mitra skripsi ke API eksternal.',
    category: 'Etika & Privasi',
  },
  {
    key: 'fulltext_reference_audit',
    title: 'Audit Naskah Penuh (Full-Text PDF) 17 Referensi Primer',
    description:
      'Membaca dan memverifikasi PDF naskah penuh untuk ke-17 referensi ilmiah termasuk status publikasi akhir preprint Si et al. (2025) sebelum penulisan bab Tinjauan Pustaka final.',
    category: 'Validitas Pustaka',
  },
  {
    key: 'instrument_pilot_rubric',
    title: 'Validasi Instrumen Kuesioner & Rubrik Penilaian Buta',
    description:
      'Melaksanakan pilot study keterbacaan kuesioner bahasa Indonesia (N = 20–30) dan menyepakati rubrik blind grading antar-penilai (Cohen’s kappa / ICC >= 0,75).',
    category: 'Metodologi',
  },
  {
    key: 'compute_access_equity',
    title: 'Persetujuan Kuota & Kesetaraan Akses Alat Studi 2',
    description:
      'Menyetujui penyediaan kuota/akses setara bagi seluruh peserta kelompok eksperimen agar tidak terjadi bias kemampuan ekonomi.',
    category: 'Operasional',
  },
  {
    key: 'python_script_review',
    title: 'Tinjauan Skrip Python & Anonimisasi Dataset',
    description:
      'Memeriksa skrip analisis Python (anti-leakage pipeline & seed terkunci) dan memastikan berkas CSV lokal hanya berisi ID ter-hash tanpa identitas mahasiswa.',
    category: 'Reproduksibilitas',
  },
];

export const SEED_EXPERIMENT_OBSERVATIONS: ExperimentObservation[] = [
  {
    id: 'sim-01',
    participantCode: 'SIM-M01',
    studyGroup: 'control_manual',
    baselineGpa: 3.52,
    ttfScore: 3.1,
    peScore: 3.4,
    eeScore: 3.2,
    trustScore: 3.0,
    verLitScore: 4.1,
    completionMinutes: 112,
    verifiedCitationRatio: 0.92,
    blindQualityScore: 76,
    notes: 'Ilustrasi simulasi kelompok kontrol manual',
    isSimulationSeed: true,
  },
  {
    id: 'sim-02',
    participantCode: 'SIM-M02',
    studyGroup: 'control_manual',
    baselineGpa: 3.28,
    ttfScore: 2.9,
    peScore: 3.2,
    eeScore: 3.1,
    trustScore: 2.9,
    verLitScore: 3.8,
    completionMinutes: 118,
    verifiedCitationRatio: 0.88,
    blindQualityScore: 71,
    notes: 'Ilustrasi simulasi kelompok kontrol manual',
    isSimulationSeed: true,
  },
  {
    id: 'sim-03',
    participantCode: 'SIM-M03',
    studyGroup: 'control_manual',
    baselineGpa: 3.71,
    ttfScore: 3.2,
    peScore: 3.5,
    eeScore: 3.3,
    trustScore: 3.1,
    verLitScore: 4.3,
    completionMinutes: 105,
    verifiedCitationRatio: 0.95,
    blindQualityScore: 81,
    notes: 'Ilustrasi simulasi kelompok kontrol manual',
    isSimulationSeed: true,
  },
  {
    id: 'sim-04',
    participantCode: 'SIM-C01',
    studyGroup: 'single_chatbot',
    baselineGpa: 3.49,
    ttfScore: 3.7,
    peScore: 4.2,
    eeScore: 4.4,
    trustScore: 4.1,
    verLitScore: 3.1,
    completionMinutes: 74,
    verifiedCitationRatio: 0.62,
    blindQualityScore: 68,
    notes: 'Ilustrasi simulasi chatbot tunggal (cepat namun sitasi belum terverifikasi penuh)',
    isSimulationSeed: true,
  },
  {
    id: 'sim-05',
    participantCode: 'SIM-C02',
    studyGroup: 'single_chatbot',
    baselineGpa: 3.31,
    ttfScore: 3.6,
    peScore: 4.1,
    eeScore: 4.3,
    trustScore: 4.3,
    verLitScore: 2.8,
    completionMinutes: 69,
    verifiedCitationRatio: 0.55,
    blindQualityScore: 64,
    notes: 'Ilustrasi simulasi chatbot tunggal',
    isSimulationSeed: true,
  },
  {
    id: 'sim-06',
    participantCode: 'SIM-C03',
    studyGroup: 'single_chatbot',
    baselineGpa: 3.68,
    ttfScore: 3.9,
    peScore: 4.3,
    eeScore: 4.5,
    trustScore: 3.9,
    verLitScore: 4.0,
    completionMinutes: 78,
    verifiedCitationRatio: 0.79,
    blindQualityScore: 77,
    notes: 'Ilustrasi simulasi chatbot tunggal dengan literasi verifikasi tinggi',
    isSimulationSeed: true,
  },
  {
    id: 'sim-07',
    participantCode: 'SIM-A01',
    studyGroup: 'multi_agent_supervised',
    baselineGpa: 3.55,
    ttfScore: 4.6,
    peScore: 4.7,
    eeScore: 4.2,
    trustScore: 4.4,
    verLitScore: 4.5,
    completionMinutes: 68,
    verifiedCitationRatio: 0.96,
    blindQualityScore: 88,
    notes: 'Ilustrasi simulasi Human-Supervised Multi-Agent',
    isSimulationSeed: true,
  },
  {
    id: 'sim-08',
    participantCode: 'SIM-A02',
    studyGroup: 'multi_agent_supervised',
    baselineGpa: 3.29,
    ttfScore: 4.4,
    peScore: 4.6,
    eeScore: 4.1,
    trustScore: 4.2,
    verLitScore: 4.3,
    completionMinutes: 72,
    verifiedCitationRatio: 0.93,
    blindQualityScore: 84,
    notes: 'Ilustrasi simulasi Human-Supervised Multi-Agent',
    isSimulationSeed: true,
  },
  {
    id: 'sim-09',
    participantCode: 'SIM-A03',
    studyGroup: 'multi_agent_supervised',
    baselineGpa: 3.74,
    ttfScore: 4.8,
    peScore: 4.8,
    eeScore: 4.4,
    trustScore: 4.5,
    verLitScore: 4.7,
    completionMinutes: 64,
    verifiedCitationRatio: 0.98,
    blindQualityScore: 91,
    notes: 'Ilustrasi simulasi Human-Supervised Multi-Agent',
    isSimulationSeed: true,
  },
];

export const PYTHON_EXPERIMENT_TEMPLATE = `"""
Rancangan Pipeline Analisis Kuantitatif & Prediksi Efisiensi Riset Mahasiswa SI
PERINGATAN: Template eksperimen ini BELUM dijalankan pada data lapangan nyata.
Pastikan dataset telah dianonimkan (tanpa nama/NIM/email) sebelum diproses.
"""

from pathlib import Path
import numpy as np
import pandas as pd
from scipy import stats

from sklearn.model_selection import StratifiedKFold, cross_validate, train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import Ridge
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor
from sklearn.neural_network import MLPRegressor
from sklearn.metrics import make_scorer, mean_absolute_error, root_mean_squared_error, r2_score

RANDOM_STATE = 42

REQUIRED_COLUMNS = [
    "student_id",
    "group",                  # control_manual | single_chatbot | multi_agent_supervised
    "baseline_gpa",           # kovariat kontrol (0.00 - 4.00)
    "ttf_score",              # skor rata-rata Task-Technology Fit (1.0 - 5.0)
    "pe_score",               # Performance Expectancy (1.0 - 5.0)
    "ee_score",               # Effort Expectancy (1.0 - 5.0)
    "trust_score",            # Calibrated Perceived Trust (1.0 - 5.0)
    "ver_lit_score",          # Disiplin Verifikasi & Literasi AI (1.0 - 5.0)
    "completion_minutes",     # waktu penyelesaian tugas riset (menit)
    "verified_citation_ratio",# proporsi sitasi valid terverifikasi (0.0 - 1.0)
    "blind_quality_score",    # skor rubrik penilai buta (0 - 100)
]


def load_and_validate_dataset(csv_path: str) -> pd.DataFrame:
    """Membaca CSV lokal milik pengguna dan memvalidasi kelengkapan skema."""
    path = Path(csv_path)
    if not path.exists() or path.suffix.lower() != ".csv":
        raise FileNotFoundError(f"Berkas CSV tidak ditemukan atau tidak valid: {csv_path}")

    df = pd.read_csv(path)
    missing = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing:
        raise ValueError(f"Kolom wajib tidak ditemukan pada dataset: {missing}")

    if df["student_id"].duplicated().any():
        raise ValueError("Ditemukan duplikasi student_id; gunakan GroupKFold atau agregasi per mahasiswa.")

    df = df.copy()
    df["completion_hours"] = df["completion_minutes"].clip(lower=1.0) / 60.0
    df["quality_adjusted_efficiency"] = df["blind_quality_score"] / df["completion_hours"]
    return df


def run_experimental_group_tests(df: pd.DataFrame) -> dict:
    """Uji statistik non-parametrik antar 3 kelompok eksperimen (Studi 2)."""
    results = {}
    metrics = [
        "completion_minutes",
        "verified_citation_ratio",
        "blind_quality_score",
        "quality_adjusted_efficiency",
    ]
    groups = [g for _, g in df.groupby("group")]

    if len(groups) < 2:
        raise ValueError("Minimal diperlukan 2 kelompok eksperimen untuk uji perbandingan.")

    for metric in metrics:
        samples = [g[metric].dropna().values for g in groups]
        h_stat, p_val = stats.kruskal(*samples)
        summary = df.groupby("group")[metric].agg(["count", "median", "mean", "std"]).to_dict(orient="index")
        results[metric] = {
            "kruskal_H": float(h_stat),
            "p_value": float(p_val),
            "group_summary": summary,
        }
    return results


def build_and_evaluate_predictive_models(
    df: pd.DataFrame, target_col: str = "quality_adjusted_efficiency"
) -> pd.DataFrame:
    """
    Membandingkan Baseline (Ridge) vs Kandidat (RandomForest, HistGradientBoosting, MLP/ANN)
    dengan pencegahan kebocoran data menggunakan Pipeline & StratifiedKFold berdasarkan kelompok.
    """
    feature_num = ["baseline_gpa", "ttf_score", "pe_score", "ee_score", "trust_score", "ver_lit_score"]
    feature_cat = ["group"]

    X = df[feature_num + feature_cat]
    y = df[target_col]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, stratify=df["group"], random_state=RANDOM_STATE
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", Pipeline([
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler()),
            ]), feature_num),
            ("cat", Pipeline([
                ("imputer", SimpleImputer(strategy="most_frequent")),
                ("onehot", OneHotEncoder(handle_unknown="ignore")),
            ]), feature_cat),
        ]
    )

    models = {
        "Baseline_Ridge": Ridge(alpha=1.0, random_state=RANDOM_STATE),
        "RandomForest": RandomForestRegressor(n_estimators=300, max_depth=6, random_state=RANDOM_STATE),
        "HistGradientBoosting": HistGradientBoostingRegressor(max_iter=200, max_depth=4, random_state=RANDOM_STATE),
        "MLP_ANN": MLPRegressor(hidden_layer_sizes=(32, 16), max_iter=1000, early_stopping=True, random_state=RANDOM_STATE),
    }

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    scoring = {
        "rmse": make_scorer(root_mean_squared_error, greater_is_better=False),
        "mae": make_scorer(mean_absolute_error, greater_is_better=False),
        "r2": "r2",
    }

    records = []
    for name, estimator in models.items():
        pipe = Pipeline([("prep", preprocessor), ("model", estimator)])
        cv_res = cross_validate(
            pipe, X_train, y_train,
            cv=cv.split(X_train, X_train["group"]),
            scoring=scoring,
            n_jobs=1,
        )
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        records.append({
            "model": name,
            "cv_r2_mean": float(np.mean(cv_res["test_r2"])),
            "cv_r2_std": float(np.std(cv_res["test_r2"])),
            "cv_rmse_mean": float(-np.mean(cv_res["test_rmse"])),
            "test_r2": float(r2_score(y_test, preds)),
            "test_rmse": float(root_mean_squared_error(y_test, preds)),
            "test_mae": float(mean_absolute_error(y_test, preds)),
        })

    return pd.DataFrame(records).sort_values(by="cv_r2_mean", ascending=False)


if __name__ == "__main__":
    print("Template siap ditinjau. Tentukan jalur CSV anonim sebelum eksekusi.")
`;
