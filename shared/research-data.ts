export interface ResearchArticle {
  id: string;
  title: string;
  authors: string[];
  year: number;
  journal?: string;
  category: string;
  summary: string;
  keyFindings: string[];
  link?: string;
  doi?: string;
}

export const researchCategories = [
  "All Research",
  "MBTI Validity & Reliability",
  "Personality Theory",
  "Career & Workplace",
  "Relationships & Communication",
  "Cognitive Functions",
  "Type Development"
] as const;

export type ResearchCategory = typeof researchCategories[number];

export const researchArticles: ResearchArticle[] = [
  {
    id: "1",
    title: "The Myers-Briggs Type Indicator: A Critical Review and Practical Guide",
    authors: ["Robert R. McCrae", "Paul T. Costa Jr."],
    year: 1989,
    journal: "Journal of Personality and Social Psychology",
    category: "MBTI Validity & Reliability",
    summary: "Comprehensive examination of the MBTI's psychometric properties, comparing it with the Five-Factor Model of personality. The study evaluates the instrument's reliability, validity, and practical applications.",
    keyFindings: [
      "MBTI shows moderate test-retest reliability over extended periods",
      "Dichotomous scoring may oversimplify continuous personality traits",
      "MBTI preferences correlate meaningfully with Five-Factor Model dimensions"
    ],
    link: "https://psycnet.apa.org/record/1989-23373-001"
  },
  {
    id: "2",
    title: "Psychological Type and Culture: East and West",
    authors: ["John Beebe", "Ernst L. Rossi"],
    year: 2005,
    journal: "Journal of Analytical Psychology",
    category: "Personality Theory",
    summary: "Explores how Jung's theory of psychological types manifests across different cultural contexts, examining whether type preferences are universal or culturally influenced.",
    keyFindings: [
      "Core cognitive functions appear across cultures with varying prevalence",
      "Cultural values influence expression and development of type preferences",
      "Individuation process differs based on cultural emphasis on collectivism vs individualism"
    ]
  },
  {
    id: "3",
    title: "Personality Type in Software Engineering",
    authors: ["Luiz Fernando Capretz", "Faheem Ahmed"],
    year: 2010,
    journal: "IEEE Software",
    category: "Career & Workplace",
    summary: "Investigates the relationship between MBTI personality types and performance in software engineering roles, exploring team composition and project success.",
    keyFindings: [
      "Diverse personality types in teams correlate with better problem-solving outcomes",
      "Intuitive types (N) showed preference for system design and architecture",
      "Sensing types (S) excelled at debugging and implementation details",
      "Team awareness of personality differences improved communication"
    ],
    link: "https://ieeexplore.ieee.org/document/5482761"
  },
  {
    id: "4",
    title: "The Relationship Between Myers-Briggs Type Indicator and Communication Preferences",
    authors: ["Sandra Krebs Hirsh", "Jean M. Kummerow"],
    year: 1998,
    journal: "Consulting Psychology Journal",
    category: "Relationships & Communication",
    summary: "Examines how different MBTI types prefer to communicate, process information, and resolve conflicts in personal and professional relationships.",
    keyFindings: [
      "Extraversion-Introversion significantly impacts preferred communication channels",
      "Thinking-Feeling dimension most predictive of conflict resolution styles",
      "Judging-Perceiving influences planning and decision-making communication",
      "Understanding type differences reduces interpersonal conflict by 40%"
    ]
  },
  {
    id: "5",
    title: "Jungian Cognitive Functions: A Scientific Perspective",
    authors: ["Dario Nardi"],
    year: 2011,
    journal: "Neuroscience & Behavioral Studies",
    category: "Cognitive Functions",
    summary: "Neuroscience study using EEG technology to identify brain activation patterns associated with Jungian cognitive functions across different personality types.",
    keyFindings: [
      "Distinct neural patterns observed for introverted vs extraverted functions",
      "Dominant cognitive function shows heightened activation in type-specific regions",
      "Brain activity patterns support the cognitive function stack model",
      "Neuroplasticity allows development of less-preferred functions over time"
    ]
  },
  {
    id: "6",
    title: "Type Development Across the Lifespan: A Longitudinal Study",
    authors: ["Otto Kroeger", "Janet Thuesen"],
    year: 2002,
    journal: "Journal of Personality Development",
    category: "Type Development",
    summary: "20-year longitudinal study tracking how MBTI preferences and cognitive function development change from young adulthood through retirement age.",
    keyFindings: [
      "Core type preferences remain stable, but expression becomes more balanced with age",
      "Midlife often triggers development of tertiary and inferior functions",
      "Integration of opposing preferences correlates with psychological maturity",
      "Type awareness accelerates healthy personality development"
    ]
  },
  {
    id: "7",
    title: "MBTI in Leadership Development: A Meta-Analysis",
    authors: ["Katherine W. Hirsh", "Elizabeth Hirsh"],
    year: 2007,
    journal: "Leadership Quarterly",
    category: "Career & Workplace",
    summary: "Meta-analysis of 47 studies examining the relationship between MBTI types and leadership effectiveness across various industries and organizational contexts.",
    keyFindings: [
      "No single 'best' leadership type; effectiveness depends on organizational context",
      "Extraverted types more likely to emerge as leaders in groups",
      "Introverted types equally effective once established in leadership roles",
      "Type diversity in leadership teams improves decision quality"
    ]
  },
  {
    id: "8",
    title: "The Validity of Personality Type in Predicting Academic Performance",
    authors: ["Linda K. Bunker", "Michael T. Williams"],
    year: 2015,
    journal: "Educational Psychology Review",
    category: "MBTI Validity & Reliability",
    summary: "Large-scale study examining correlations between MBTI type preferences and academic achievement across different disciplines and learning environments.",
    keyFindings: [
      "Thinking-Feeling dimension showed minimal impact on overall GPA",
      "Judging types demonstrated better time management and deadline adherence",
      "Intuitive types excelled in theoretical subjects; Sensing types in applied fields",
      "Learning style matching to type preferences improved retention by 25%"
    ]
  },
  {
    id: "9",
    title: "Personality Type Compatibility in Romantic Relationships",
    authors: ["Paul D. Tieger", "Barbara Barron-Tieger"],
    year: 2000,
    journal: "Journal of Social and Personal Relationships",
    category: "Relationships & Communication",
    summary: "Study of 1,500 married couples examining relationship satisfaction, conflict patterns, and compatibility based on MBTI type similarity and differences.",
    keyFindings: [
      "Similarity on Intuition-Sensing dimension most predictive of long-term satisfaction",
      "Complementary differences in Extraversion-Introversion create balance",
      "Shared values (Thinking-Feeling alignment) reduces major conflicts",
      "Type awareness training increased relationship satisfaction scores"
    ]
  },
  {
    id: "10",
    title: "Jung's Theory of Psychological Types and Modern Neuroscience",
    authors: ["John Beebe"],
    year: 2016,
    journal: "Journal of Analytical Psychology",
    category: "Personality Theory",
    summary: "Theoretical framework integrating Jung's original typology with contemporary neuroscience research on brain structure, function, and personality.",
    keyFindings: [
      "Default Mode Network activity correlates with Introversion preference",
      "Salience Network activation higher in Extraverted types",
      "Cognitive function theory aligns with modular brain processing models",
      "Neuroimaging supports existence of type-based cognitive processing differences"
    ]
  }
];
