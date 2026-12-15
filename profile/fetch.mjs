import { mkdir, readFile, writeFile } from 'node:fs/promises';

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('GITHUB_TOKEN is not set: skipping fetch, cards will use sample data.');
  process.exit(0);
}

const { username } = JSON.parse(await readFile(new URL('./config.json', import.meta.url), 'utf8'));

const QUERY = `query($login:String!){user(login:$login){
  contributionsCollection{totalCommitContributions contributionCalendar{weeks{contributionDays{date contributionCount weekday}}}}
  pullRequests{totalCount} issues{totalCount}
  repositories(first:100, ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:10, orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
}}`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: QUERY, variables: { login: username } }),
});
if (!res.ok) throw new Error(`GitHub GraphQL answered ${res.status}`);
const { data, errors } = await res.json();
if (errors || !data?.user) throw new Error(`GitHub GraphQL error: ${JSON.stringify(errors ?? 'no user')}`);

const u = data.user;
const sizes = new Map();
u.repositories.nodes.forEach((r) => r.languages.edges.forEach((e) => sizes.set(e.node.name, (sizes.get(e.node.name) ?? 0) + e.size)));

const out = {
  fetchedAt: new Date().toISOString(),
  weeks: u.contributionsCollection.contributionCalendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({ date: d.date, wd: d.weekday, count: d.contributionCount }))),
  commits: u.contributionsCollection.totalCommitContributions,
  prs: u.pullRequests.totalCount,
  issues: u.issues.totalCount,
  stars: u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0),
  repos: u.repositories.totalCount,
  languages: [...sizes].map(([name, size]) => ({ name, size })).sort((a, b) => b.size - a.size),
};

await mkdir(new URL('./data/', import.meta.url), { recursive: true });
await writeFile(new URL('./data/github.json', import.meta.url), JSON.stringify(out));
console.log(`Fetched ${username}: ${out.commits} commits, ${out.repos} repos.`);
