const ttps = [
    { id: 'oxford-ttp', name: 'Oxford Secure TTP' },
    { id: 'shanghai-ttp', name: 'Shanghai Harmony TTP' },
];

const ttpNamePools = {
    'oxford-ttp': {
        first: [
            'Alice',
            'Benjamin',
            'Charlotte',
            'Daniel',
            'Eleanor',
            'Finn',
            'Grace',
            'Harriet',
            'Isabelle',
            'Jacob',
            'Lily',
            'Matthew',
            'Nora',
            'Oliver',
            'Penelope',
            'Quentin',
            'Rose',
            'Samuel',
            'Thomas',
            'Victoria'
        ],
        last: [
            'Anderson',
            'Bennett',
            'Carter',
            'Davies',
            'Evans',
            'Foster',
            'Green',
            'Hamilton',
            'Ingram',
            'Johnson',
            'Knight',
            'Lewis',
            'Morgan',
            'Nelson',
            'Owen',
            'Parker',
            'Quinn',
            'Roberts',
            'Stewart',
            'Turner'
        ]
    },
    'shanghai-ttp': {
        first: [
            'An',
            'Bao',
            'Chun',
            'Daiyu',
            'Enlai',
            'Fang',
            'Guang',
            'Haoran',
            'Jiayi',
            'Kai',
            'Ling',
            'Ming',
            'Ning',
            'Peizhi',
            'Qiu',
            'Rong',
            'Shan',
            'Tao',
            'Wei',
            'Ying'
        ],
        last: [
            'Chen',
            'Deng',
            'Fang',
            'Gao',
            'Han',
            'Huang',
            'Jiang',
            'Li',
            'Liu',
            'Ma',
            'Peng',
            'Qian',
            'Sun',
            'Tang',
            'Wang',
            'Xu',
            'Yang',
            'Zeng',
            'Zhang',
            'Zhou'
        ]
    }
};


const schools = [
    { id: 'oxford-high', name: 'Oxford High', ttpId: 'oxford-ttp' },
    { id: 'cherwell', name: 'Cherwell School', ttpId: 'oxford-ttp' },
    { id: 'magdalen', name: 'Magdalen College School', ttpId: 'oxford-ttp' },
    { id: 'pudong-high', name: 'Pudong High School', ttpId: 'shanghai-ttp' },
    { id: 'huangpu-academy', name: 'Huangpu Academy', ttpId: 'shanghai-ttp' }
];

const yearGroups = ['Year 9', 'Year 10', 'Year 11'];
const waves = ['Wave 1', 'Wave 2', 'Wave 3'];
const surveys = [
    { id: 'phq9', name: 'PHQ-9', items: 9 },
    { id: 'gad7', name: 'GAD-7', items: 7 }
];

const ethnicityByTtp = {
    'oxford-ttp': 'british',
    'shanghai-ttp': 'chinese',
};

const oppositeEthnicity = {
    british: 'chinese',
    chinese: 'british',
};

const genderOptions = [
    { value: 'Female', weight: 0.5 },
    { value: 'Male', weight: 0.45 },
    { value: 'Non-binary', weight: 0.05 },
];

const languageOptionsByEthnicity = {
    british: [
        { value: 'English', weight: 0.8 },
        { value: 'Spanish', weight: 0.07 },
        { value: 'Arabic', weight: 0.05 },
        { value: 'Mandarin', weight: 0.03 },
        { value: 'Other', weight: 0.05 },
    ],
    chinese: [
        { value: 'Mandarin', weight: 0.75 },
        { value: 'English', weight: 0.15 },
        { value: 'Arabic', weight: 0.03 },
        { value: 'Spanish', weight: 0.02 },
        { value: 'Other', weight: 0.05 },
    ],
    unicorn: [
        { value: 'English', weight: 0.4 },
        { value: 'Mandarin', weight: 0.25 },
        { value: 'Spanish', weight: 0.15 },
        { value: 'Arabic', weight: 0.1 },
        { value: 'Other', weight: 0.1 },
    ],
};

const baseSesOptions = [
    { value: 'SES-A', weight: 0.2 },
    { value: 'SES-B', weight: 0.35 },
    { value: 'SES-C', weight: 0.3 },
    { value: 'SES-D', weight: 0.15 },
];

const unicornNames = [
    'Starlight Glimmer',
    'Twilight Sparkle',
    'Moonbeam Whisper',
    'Silver Lining',
    'Rainbow Prancer',
    'Sunset Shimmer',
    'Velvet Sky',
    'Petal Dancer',
    'Crystal Charm',
    'Aurora Gleam',
    'Gossamer Glow',
    'Bramble Shine',
];


function createSeededRandom(seed = 1) {
    let state = seed >>> 0;
    return () => {
        state = (1664525 * state + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}

function sample(array, random) {
    return array[Math.floor(random() * array.length)];
}

function sampleWeighted(options, random) {
    const totalWeight = options.reduce((sum, opt) => sum + opt.weight, 0);
    let pick = random() * totalWeight;
    for (const opt of options) {
        pick -= opt.weight;
        if (pick <= 0) return opt.value;
    }
    return options[options.length - 1].value;
}

function getLanguageOptionsForEthnicity(ethnicity) {
    return languageOptionsByEthnicity[ethnicity] || languageOptionsByEthnicity.british;
}

function getSesOptionsForSchool(bias) {
    if (!bias) return baseSesOptions;
    const adjusted = baseSesOptions.map((opt) => {
        let weight = opt.weight;
        if (bias.boost?.includes(opt.value)) weight *= 1.35;
        if (bias.reduce?.includes(opt.value)) weight *= 0.65;
        return { ...opt, weight };
    });
    const total = adjusted.reduce((sum, opt) => sum + opt.weight, 0);
    return adjusted.map((opt) => ({ ...opt, weight: opt.weight / total }));
}

function buildStudents(random) {
    let counter = 1000;
    const students = [];
    const usedNames = new Set();
    const schoolToTtp = Object.fromEntries(schools.map((school) => [school.id, school.ttpId]));
    const unicornQueue = [...unicornNames];

    const pickUnicornName = () => {
        if (unicornQueue.length === 0) {
            return `Unicorn Spark ${shortHash(3)}`;
        }
        return unicornQueue.shift();
    };

    const ethnicityNamePool = {
        british: ttpNamePools['oxford-ttp'],
        chinese: ttpNamePools['shanghai-ttp'],
    };

    for (const school of schools) {
        const sesBias = (() => {
            const tilt = random();
            if (tilt < 0.25) return { boost: ['SES-A', 'SES-B'], reduce: ['SES-C', 'SES-D'] };
            if (tilt < 0.5) return { boost: ['SES-B', 'SES-C'], reduce: ['SES-A'] };
            if (tilt < 0.75) return { boost: ['SES-C'], reduce: ['SES-A'] };
            return { boost: ['SES-C', 'SES-D'], reduce: ['SES-A'] };
        })();
        for (const yearGroup of yearGroups) {
            const cohortSize = 8 + Math.floor(random() * 6);
            const ttpId = schoolToTtp[school.id];
            const primaryEthnicity = ethnicityByTtp[ttpId] || 'british';
            const secondaryEthnicity = oppositeEthnicity[primaryEthnicity] || primaryEthnicity;
            const unicornStudent = {
                ethnicity: 'unicorn',
                name: pickUnicornName(),
            };

            const remaining = cohortSize - 1;
            const minOpposite = Math.max(1, Math.ceil(cohortSize * 0.1));
            const oppositeCount = Math.min(remaining, minOpposite);
            const primaryCount = Math.max(0, remaining - oppositeCount);

            const plan = [
                unicornStudent,
                ...Array.from({length: primaryCount}, () => ({ethnicity: primaryEthnicity})),
                ...Array.from({length: oppositeCount}, () => ({ethnicity: secondaryEthnicity})),
            ];

            for (const entry of plan) {
                const namePool = entry.ethnicity === 'unicorn'
                    ? null
                    : ethnicityNamePool[entry.ethnicity] || ttpNamePools['oxford-ttp'];
                let name = entry.name || '';
                let attempts = 0;
                if (entry.ethnicity !== 'unicorn') {
                    do {
                        name = `${sample(namePool.first, random)} ${sample(namePool.last, random)}`;
                        attempts += 1;
                    } while (usedNames.has(name) && attempts < 50);
                }

                usedNames.add(name);
                const languagePool = getLanguageOptionsForEthnicity(entry.ethnicity);
                const sesPool = getSesOptionsForSchool(sesBias);

                students.push({
                    id: `${school.id.toUpperCase()}-${counter++}`,
                    schoolId: school.id,
                    yearGroup,
                    name,
                    ethnicity: entry.ethnicity,
                    gender: sampleWeighted(genderOptions, random),
                    firstLanguage: sampleWeighted(languagePool, random),
                    sesCode: sampleWeighted(sesPool, random),
                });
            }
        }
    }
    return students;
}

const shortHash = (len = 6) => Math.random().toString(36).substring(2, 2 + len);

function buildCredentials(students, random) {
    const allCredentials = [];
    for (const school of schools) {
        const base = Math.floor(random() * 90000) + 10000;
        const n_required = students.filter((s) => s.schoolId === school.id).length;
        const n = Math.ceil(n_required * 1.25);
        for (let i = 0; i < n; i++) {
            let hash = shortHash();
            while (allCredentials.find((cred) => cred.id === `${school.id}-${hash}`)) {
                hash = shortHash();
            }
            allCredentials.push({
                schoolId: school.id,
                id: `${school.id}-${hash}`,
                password: `${shortHash(4)}-${shortHash(8)}`
            });
        }
    }

    const studentCreds = [];
    students.forEach((student, index) => {
        const myCreds = allCredentials
            .filter((cred) => (cred.schoolId === student.schoolId))
            .filter((cred) => !studentCreds.find((sc) => sc.id === cred.id));
        if (myCreds.length === 0) {
            throw new Error(`Not enough credentials for student ${student.id} in school ${student.schoolId}`);
        }
        const creds = myCreds[0];
        studentCreds.push({
            schoolId: student.schoolId,
            ...creds,
            studentId: student.id,
            name: student.name,
            yearGroup: student.yearGroup,
            ethnicity: student.ethnicity,
            gender: student.gender,
            firstLanguage: student.firstLanguage,
            sesCode: student.sesCode,
        });
    });

    return { allCredentials, studentCreds };
}

function buildSurveyResponses(students, random) {
    const responses = [];
    for (const student of students) {
        let highResponseActive = random() < 0.1;
        for (const wave of waves) {
            let response = {
                studentId: student.id,
                schoolId: student.schoolId,
                yearGroup: student.yearGroup,
                ethnicity: student.ethnicity,
                gender: student.gender,
        firstLanguage: student.firstLanguage,
        sesCode: student.sesCode,
        loginId: '',
                wave
            };
            if (random() < 0.05) continue; // some missing data
            const elevatedThisWave = highResponseActive || random() < 0.1;
            for (const survey of surveys) {
                let total = 0;
                const items = Object.fromEntries(
                    Array.from({ length: survey.items }, (_, idx) => {
                        const normalScore = Math.floor(random() * 4);
                        const score = elevatedThisWave ? Math.min(3, 2 + Math.floor(random() * 2)) : normalScore;
                        total += score;
                        return [`${survey.id}-item-${idx + 1}`, score];
                    })
                );
                response = {
                    ...response, [`${survey.id}-total`]: total, ...items
                }
            }
            responses.push(response)
            if (highResponseActive && random() < 0.5) {
                highResponseActive = false;
            } else if (!highResponseActive && elevatedThisWave && random() < 0.5) {
                highResponseActive = true;
            }
        }
    }
    return responses;
}

function mean(array) {
    return array.reduce((a, b) => a + b, 0) / (array.length || 1);
}

function stddev(array) {
    if (array.length <= 1) return 0;
    const m = mean(array);
    return Math.sqrt(array.reduce((acc, val) => acc + (val - m) ** 2, 0) / (array.length - 1));
}

function ci95(values) {
    if (values.length === 0) return 0;
    return 1.96 * (stddev(values) / Math.sqrt(values.length));
}

function aggregateStatic(responses, { includeEthnicity = true } = {}) {
    const grouped = new Map();
    for (const resp of responses) {
        const ethnicity = includeEthnicity ? resp.ethnicity : 'All ethnicities';
        const key = [resp.schoolId, resp.yearGroup, ethnicity, resp.wave].join('|');
        if (!grouped.has(key)) {
            grouped.set(key, []);
        }
        grouped.get(key).push(resp);
    }

    const aggregates = [];
    for (const [key, group] of grouped.entries()) {
        const [schoolId, yearGroup, ethnicity, wave] = key.split('|');
        const stats = {};
        for (const survey of surveys) {
            const totals = group.map(response => response[`${survey.id}-total`] ?? 0);
            stats[`${survey.id}-total`] = totals.reduce((acc, val) => acc + val, 0);
            stats[`${survey.id}-n`] = totals.length;
            stats[`${survey.id}-mean`] = Number(mean(totals)).toFixed(2);
            stats[`${survey.id}-ci95`] = Number(ci95(totals)).toFixed(2);
        }
        aggregates.push({
            schoolId,
            yearGroup,
            ethnicity,
            wave,
            n: stats['phq9-n'] ?? 0,
            ...stats
        });
    }
    return aggregates;
}

function applySuppression(aggregates) {
    return aggregates.map((agg) => ({
        ...agg,
        suppressed: agg.n < 5,
        notes: agg.n < 5 ? 'Suppressed: fewer than 5 records' : 'Ready for responsive queries'
    }));
}

export function buildDataset(seed = 42) {
  const random = createSeededRandom(seed);
  const students = buildStudents(random);
  const { allCredentials, studentCreds } = buildCredentials(students, random);
  const surveysRaw = buildSurveyResponses(students, random);
  const studentLookup = Object.fromEntries(studentCreds.map((cred) => [cred.studentId, cred.id]));
  const surveysWithLogins = surveysRaw.map((resp) => ({
    ...resp,
    loginId: studentLookup[resp.studentId] || resp.studentId,
  }));
  const aggregatedAllEthnicities = aggregateStatic(surveysWithLogins, { includeEthnicity: false });
  const staticAggregated = applySuppression(aggregatedAllEthnicities);

  return {
    seed,
    schools,
    yearGroups,
    waves,
    surveys,
    students,
    credentials: allCredentials,
    studentCredentials: studentCreds,
    surveyResponses: surveysWithLogins,
    staticAggregated,
    staticAggregatedAgnostic: [],
    ttps
  };
}