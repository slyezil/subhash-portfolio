// Featured projects. Shown as cards on /journey and as full entries on /minimal.
// `repo` is set only for repositories that are public on GitHub.
export const PROJECTS = [
  {
    id: '01',
    title: 'goSysOne',
    desc: 'A Go runtime embedding a System One decision model, so robots act on calibrated probabilities instead of if/else rules.',
    highlights: [
      'Runs Laya (ModernBERT-large, 421M parameters) in-process through ONNX Runtime, answering typed choice, score and yes/no questions in one forward pass.',
      'Policy gate enforces a deadline, one call in flight and per-question confidence thresholds, so the 1 kHz controller never waits on the model.',
      'Simulated warehouse robot with a terminal sim and a live web dashboard shipped as a single Go binary.'
    ],
    link: '/post/system-one-decisions-for-robots',
    tags: ['Go', 'ONNX', 'Robotics']
  },
  {
    id: '02',
    title: 'robot-s1',
    desc: 'A tiny decision model for the goSysOne robot, distilled from its heuristic and trained on a 2 GB laptop GPU.',
    highlights: [
      'Multi-head MLP (140k parameters) answers behavior, hazard and needs-human in a single pass, about 70 µs p50 on one CPU core.',
      'Samples fresh robot states on the GPU every step and distills a vectorized teacher, so no dataset is stored on disk.',
      'Exports to ONNX with a feature spec for the Go caller; benchmarked CPU against CUDA graphs and found CPU wins below ~1M parameters.'
    ],
    link: '#',
    repo: 'https://github.com/slyezil/robot-s1',
    tags: ['PyTorch', 'CUDA', 'ONNX']
  },
  {
    id: '03',
    title: 'AgentFlow',
    desc: 'A Java memory layer enabling stateful conversations with local LLMs.',
    highlights: [
      'Spring Boot 3 service that keeps per-conversation history and formats it into prompts for a local Llama.cpp server.',
      'Thread-safe in-memory conversation store, with stateless and stateful endpoints side by side to show the difference.'
    ],
    link: '/post/building-agentflow',
    repo: 'https://github.com/slyezil/agentFlow',
    tags: ['Java', 'Spring Boot', 'LLM']
  },
  {
    id: '04',
    title: 'ML Study Coach',
    desc: 'A local study coach for machine learning and robotics that plans what to learn next without using a language model.',
    highlights: [
      'FSRS-5 spaced repetition schedules flashcards, with its 19 parameters fitted to your own review history by gradient descent.',
      'Bayesian Knowledge Tracing updates topic mastery from every quiz answer.',
      'Prerequisite graph of 56 topics in 6 tracks orders the path to a goal, and every recommendation shows its reasons.'
    ],
    link: '#',
    repo: 'https://github.com/slyezil/ml-study-coach',
    tags: ['Python', 'FastAPI', 'ML']
  },
  {
    id: '05',
    title: 'Thread Peek',
    desc: 'A Chrome and Edge extension that adds a TL;DR button to every post on X and summarizes the whole thread in place.',
    highlights: [
      'Fetches the full thread in the background through the same request x.com makes, following pagination cursors.',
      'Three summarizers: offline TF-IDF + TextRank, Chrome’s on-device Gemini Nano, or Claude through the API.',
      'Manifest V3, with a test suite on Node’s built-in test runner.'
    ],
    link: '#',
    repo: 'https://github.com/slyezil/thread-peek',
    tags: ['JavaScript', 'Chrome Extension', 'NLP']
  },
  {
    id: '06',
    title: 'TransferLight',
    desc: 'Lightweight file transfer between your own devices over the local network. No cloud, no account, nothing to install on the phone.',
    highlights: [
      'Phones connect by scanning a QR code and send or receive files in the browser.',
      'Computers running it find each other automatically, with an Allow / Decline prompt on first contact.',
      'Works over a phone or laptop hotspot with no router or internet, and runs as a tray icon on Windows, macOS and Linux.'
    ],
    link: '#',
    tags: ['Python', 'Networking']
  },
  {
    id: '07',
    title: 'job-helper',
    desc: 'A local, LLM-free assistant that finds relevant job openings and prepares each application.',
    highlights: [
      'Pulls open roles from Greenhouse, Lever and Ashby public APIs and ranks them with transparent rules that show their reasons.',
      'Tailors a résumé per job by selecting and ordering bullets from one master file, then exports a PDF.',
      'Tracks applications in SQLite and builds a scheduled daily digest; nothing is submitted automatically.'
    ],
    link: '#',
    tags: ['Python', 'SQLite', 'Automation']
  },
  {
    id: '08',
    title: 'India TA Dashboard',
    desc: 'A local technical-analysis dashboard for NSE stocks, built around a top-down market, sector, stock method.',
    highlights: [
      'Screener, candlestick charts and detectors for chart and candlestick patterns, support and resistance, and Dow theory trends.',
      'Sector strength view with ratio charts against NIFTY 50 and relative returns over 1 to 12 months.',
      'Walk-forward backtest of every signal on about 10 years of daily data, measured against an all-days baseline.'
    ],
    link: '#',
    tags: ['Python', 'Data Analysis', 'Finance']
  },
  {
    id: '09',
    title: 'SyncSpace',
    desc: 'Real-time collaborative workspace using Operational Transformation and WebSockets.',
    link: '#',
    tags: ['React', 'Node.js']
  }
];
