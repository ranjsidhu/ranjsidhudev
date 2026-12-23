type Verdict = "direct" | "related" | "missing";
type Match = { label: string; verdict: Verdict };
type Span = { text: string; match?: Match };
type Comparison = { spans: Span[] } & Record<Verdict, string[]>;

/**
 * What the page says about Ranj. `direct` patterns are the thing itself;
 * `related` ones are neighbours, reported as close and never as a match.
 */
const SKILLS: { label: string; direct: string; related?: string }[] = [
  { label: "Python", direct: "python", related: "django|pandas" },
  { label: "FastAPI", direct: "fast ?api" },
  { label: "Flask", direct: "flask" },
  { label: "First class degree", direct: "degree|bsc|bachelor['’]?s" },
  { label: "Next.js", direct: "next\\.?js", related: "remix|gatsby|ssr" },
  { label: "React", direct: "react(?:\\.?js)?" },
  {
    label: "TypeScript",
    direct: "typescript",
    related: "javascript|node\\.?js",
  },
  {
    label: "PostgreSQL",
    direct: "postgres(?:ql)?",
    related: "sql|mysql|relational databases?",
  },
  { label: "Prisma", direct: "prisma", related: "orms?" },
  { label: "SQLAlchemy", direct: "sqlalchemy" },
  {
    label: "Database design",
    direct: "(?:database|schema) design|data model(?:l?ing)?",
  },
  {
    label: "Kubernetes",
    direct: "kubernetes|k8s",
    related: "docker|containers?|containeri[sz]ation|helm|eks|aks",
  },
  {
    label: "Terraform",
    direct: "terraform",
    related: "infrastructure[- ]as[- ]code|iac|pulumi|cloudformation",
  },
  { label: "AWS", direct: "aws|amazon web services", related: "cloud" },
  { label: "Azure", direct: "azure" },
  {
    label: "CI/CD pipelines",
    direct: "ci ?/ ?cd|(?:deployment|build) pipelines?",
    related:
      "continuous (?:integration|delivery|deployment)|github actions|jenkins",
  },
  {
    label: "Machine learning pipelines",
    direct: "(?:machine learning|ml) pipelines?",
    related: "machine learning|mlops",
  },
  {
    label: "Generative AI",
    direct: "gen(?:erative)?[- ]?ai|chatbots?",
    related: "llms?|large language models?|rag|nlp",
  },
  {
    label: "Microservices",
    direct: "micro-?services?",
    related: "distributed systems?|apis?",
  },
  {
    label: "System design",
    direct: "system design|(?:software |system |technical )?architecture",
    related: "scalab(?:le|ility)|design patterns",
  },
  {
    label: "Leading a team",
    direct:
      "tech(?:nical)? lead(?:ership)?|team lead|lead(?:ing)? (?:a |the )?(?:engineering |development )?teams?",
    related: "mentor(?:ing|ship)?|coach(?:ing)?|line manage(?:r|ment)?",
  },
  {
    label: "Stakeholder management",
    direct: "stakeholders?(?: management| engagement)?",
    related: "consulting|client[- ]facing",
  },
  {
    label: "Working with data scientists",
    direct: "data scien(?:ce|tists?)",
    related: "data engineer(?:s|ing)?",
  },
  {
    label: "QA",
    direct: "qa|quality assurance",
    related: "automated test(?:s|ing)|unit test(?:s|ing)",
  },
  { label: "DevOps", direct: "devops", related: "sre|platform engineering" },
  {
    label: "Public sector",
    direct: "public sector",
    related: "government|nhs|civil service",
  },
  {
    label: "SC clearance",
    direct: "sc[- ](?:security )?clear(?:ed|ance)|security check(?: \\(sc\\))?",
    related: "security[- ]clear(?:ed|ance)|bpss",
  },
  {
    label: "Full-stack development",
    direct: "full[- ]?stack",
    related: "front[- ]?end|back[- ]?end",
  },
];

/** Things adverts often ask for that this page makes no claim about. */
const NOT_HERE: [label: string, pattern: string][] = [
  ["DV clearance", "dv[- ](?:security )?clear(?:ed|ance)|developed vetting"],
  ["Java", "java"],
  ["Kotlin", "kotlin"],
  ["Scala", "scala"],
  ["Golang", "golang"],
  ["C#", "c#"],
  [".NET", "\\.net"],
  ["C++", "c\\+\\+"],
  ["PHP", "php"],
  ["Ruby", "ruby(?: on rails)?"],
  ["Angular", "angular(?:js)?"],
  ["Vue", "vue(?:\\.?js)?"],
  ["Svelte", "svelte(?:kit)?"],
  ["GraphQL", "graphql"],
  ["MongoDB", "mongo(?:db)?"],
  ["Redis", "redis"],
  ["Kafka", "kafka"],
  ["Elasticsearch", "elasticsearch"],
  ["Google Cloud", "gcp|google cloud(?: platform)?"],
  ["Ansible", "ansible"],
  ["Snowflake", "snowflake"],
  ["Salesforce", "salesforce"],
  ["Swift", "swiftui"],
  ["React Native", "react native"],
];

const RULES = [
  ...SKILLS.flatMap(({ label, direct, related }) => [
    { label, verdict: "direct" as const, pattern: direct },
    ...(related
      ? [{ label, verdict: "related" as const, pattern: related }]
      : []),
  ]),
  ...NOT_HERE.map(([label, pattern]) => ({
    label,
    verdict: "missing" as const,
    pattern,
  })),
].map(({ pattern, ...match }) => ({
  match,
  // No letters, digits or symbol suffixes either side: "java" must not match
  // inside "javascript", and "c#" must still match before a space.
  regex: new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${pattern})(?![\\p{L}\\p{N}+#])`,
    "giu",
  ),
}));

/** Reads a job description against Ranj's career. Pure, so nothing leaves the browser. */
const compareText = (text: string): Comparison => {
  const found = RULES.flatMap(({ match, regex }) =>
    [...text.matchAll(regex)].map((hit) => ({
      match,
      start: hit.index,
      end: hit.index + hit[0].length,
    })),
  ).sort((a, b) => a.start - b.start || b.end - a.end);

  const spans: Span[] = [];
  const labels: Record<Verdict, Set<string>> = {
    direct: new Set(),
    related: new Set(),
    missing: new Set(),
  };
  let at = 0;
  for (const { match, start, end } of found) {
    if (start < at) continue;
    if (start > at) spans.push({ text: text.slice(at, start) });
    spans.push({ text: text.slice(start, end), match });
    labels[match.verdict].add(match.label);
    at = end;
  }
  if (at < text.length) spans.push({ text: text.slice(at) });

  return {
    spans,
    direct: [...labels.direct],
    related: [...labels.related].filter((label) => !labels.direct.has(label)),
    missing: [...labels.missing],
  };
};

const SAMPLE_ADVERT = `We're looking for a senior full-stack engineer to join a growing product team.

You'll build features in React and TypeScript, own the PostgreSQL data model, and run your services on Kubernetes in AWS. We value people who care about system design, are happy talking to stakeholders, and enjoy mentoring.

Experience with LLMs, infrastructure as code or a little Python would be a bonus. We also use Kafka and Redis.`;

export type { Comparison, Verdict };
export { compareText, SAMPLE_ADVERT };
