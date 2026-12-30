// Everything the site says lives here. Edit this file and the page updates itself.
// Projects, experience and skills each follow one format, so you can add, remove or reorder them freely.

export const me = {
  name: 'Devan Goyal',
  line: 'AI and software engineer in the making, building systems people can rely on.',
  email: 'devan23191@iiitd.ac.in',
  resume: '/Devan_Goyal_Resume.pdf',
  links: [
    ['LinkedIn', 'https://www.linkedin.com/in/devan-goyal-66922222b/'],
    ['GitHub', 'https://github.com/devan191'],
    ['Codolio', 'https://codolio.com/profile/devangoyal'],
  ],
  quote: ['There will always be something worth living for.', 'Find it!'],
};

export const about = {
  title: 'About me',
  text: [
    'I’m a final-year Computer Science and Artificial Intelligence student at IIIT Delhi. I work across machine learning and software engineering, and I enjoy carrying an idea all the way from a first experiment to something people can use.',
    'What motivates me is the point where a hard problem turns into something simple and useful. I like learning things from the ground up, asking whether a result really holds, and improving it until it does.',
    'I do my best work with curious people who care about the details, on problems where the answer isn’t obvious yet.',
  ],
};

// org, role, when, summary (one sentence), points (two or three)
export const experience = [
  {
    org: 'Flipkart', role: 'UI Intern', when: 'May – Jul 2026', also: ['React Native', 'TypeScript', 'SQLite', 'Java'],
    summary: 'Led the modernization of FirstMile, an Android app for field staff, to a newer tech stack.',
    points: ['Reduced app size by **40%** and native code by **62%**', 'Cut database reads and writes in bulk scanning by **98%**', 'Raised test coverage above **80%**'],
  },
  {
    org: 'IIIT Delhi', role: 'UG Researcher (BTech Thesis)', when: 'Aug 2025 – May 2026', also: ['CrewAI', 'LangChain', 'Python'],
    summary: 'Designed a multi-agent LLM framework that automates hazard analysis and risk assessment for cars.',
    points: ['**First-author paper accepted** at the CASE2Space workshop, co-located with **ICSE 2027**', 'Evaluated across **5** frontier LLMs, including ASIL determination'],
  },
];

// kind (one or two words), name, what (one sentence), result (one line of proof), tools (up to five), live, code
// The picture on each card is generated from the name, so a new project needs no artwork.
export const projects = [
  {
    kind: 'AI security', name: 'MCP Security Gateway',
    what: 'A security proxy that checks every tool call between AI agents and the servers they use.',
    result: '15 of 15 attack scenarios stopped, with 3.6 ms of added median latency',
    tools: ['Python', 'MCP', 'OAuth 2.1', 'PostgreSQL', 'Docker'], also: ['SQL', 'SQLite', 'scikit-learn', 'GitHub Actions'],
    live: 'https://pypi.org/project/mcp-security-gateway/', code: 'https://github.com/devan191/MCP-Security-Gateway',
  },
  {
    kind: 'Deep learning', name: 'EVA',
    what: 'A multimodal model that reads sentiment in video from text, face and voice together.',
    result: '65.8% accuracy in 3-class sentiment on the MELD benchmark',
    tools: ['PyTorch', 'Transformers', 'Whisper', 'FastAPI'], also: ['Python', 'OpenCV', 'scikit-learn', 'JavaScript'],
    live: 'https://devangoyal-eva-multimodal-video-sentiment-analysis-model.hf.space', code: 'https://github.com/devan191/EVA-multimodal-video-sentiment-analysis-model',
  },
  {
    kind: 'Voice AI', name: 'OnCue',
    what: 'A video meeting platform with a voice agent that joins the call, answers and takes notes.',
    result: '33 of 36 scripted group conversations handled without a mistake',
    tools: ['TypeScript', 'Next.js', 'WebRTC', 'LiveKit', 'Docker'], also: ['React', 'Node.js', 'PostgreSQL', 'SQL', 'GitHub Actions'],
    live: 'https://oncue-meet.malaysiawest.cloudapp.azure.com/', code: 'https://github.com/devan191/oncue',
  },
  {
    kind: 'Web app', name: 'AniVerse',
    what: 'A self-updating anime catalog with ratings, reviews and a release calendar.',
    result: '4,400+ titles, refreshed every 3 hours',
    tools: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'], also: ['React', 'SQL', 'GitHub Actions'],
    live: 'https://ani-verse-xi.vercel.app', code: 'https://github.com/devan191/AniVerse',
  },
  {
    kind: 'Browser game', name: 'Flingdom',
    what: 'A physics-based destruction game with a four-part story and a replayable free-play mode.',
    result: '31 materials that break differently, across 53 kinds of building',
    tools: ['TypeScript', 'Phaser', 'Planck.js', 'Vite'], also: ['GitHub Actions'],
    live: 'https://devan191.github.io/flingdom/', code: 'https://github.com/devan191/flingdom',
  },
];

export const skills = [
  ['Languages', ['Python', 'C++', 'TypeScript', 'JavaScript', 'Java', 'SQL']],
  ['AI and machine learning', ['PyTorch', 'Transformers', 'LangChain', 'CrewAI', 'scikit-learn', 'OpenCV']],
  ['Web and mobile', ['React', 'Next.js', 'React Native', 'Node.js', 'FastAPI', 'Tailwind CSS']],
  ['Data and tools', ['PostgreSQL', 'MongoDB', 'SQLite', 'Docker', 'GitHub Actions', 'Linux']],
];
