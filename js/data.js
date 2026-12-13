/* Portfolio data: the single source of truth for every page.
   To add an entry: add a file node to JOURNAL (and an ACTIVITY if it was an activity).
   Dates are YYYY-MM-DD. Everything here is real; nothing is generated. */
(function () {
const PROFILE = {
  name: 'Clark T. Fecundo',
  subtitle: 'BSIT student · 3rd year',
  bio: 'A 3rd year BS Information Technology student at Holy Cross of Davao College, documenting what I learn inside and outside the classroom.',
  avatar: 'photos/portrait.jpg',
  status: 'Tour completed',
  details: [
    { icon: 'organization', text: 'Holy Cross of Davao College' },
    { icon: 'mortar-board', text: 'BS Information Technology, 3rd year' },
    { icon: 'location', text: 'Davao City, Philippines' },
    { icon: 'book', text: 'College of Engineering and Technology' }
  ],
  interests: ['Programming', 'Networking', 'Databases', 'Systems', 'Data centers', 'Software development'],
  links: []
};

const TERM = '1st semester, AY 2026–2027';
const TOUR = 'CET Educational Tour';

const SKILLS = {
  languages: [
    { n: 'HTML', k: 'Page structure', i: 'html5-plain' },
    { n: 'CSS', k: 'Styling and layout', i: 'css3-plain' },
    { n: 'JavaScript', k: 'Web interactivity', i: 'javascript-plain' },
    { n: 'PHP', k: 'Server-side web', i: 'php-plain' },
    { n: 'Python', k: 'Programming', i: 'python-plain' },
    { n: 'Java', k: 'Object-oriented programming', i: 'java-plain' },
    { n: 'C++', k: 'Programming fundamentals', i: 'cplusplus-plain' }
  ],
  tools: [
    { n: 'MySQL', k: 'Databases', i: 'mysql-original' },
    { n: 'Bootstrap', k: 'Responsive design', i: 'bootstrap-plain' },
    { n: 'Git', k: 'Version control', i: 'git-plain' },
    { n: 'GitHub', k: 'Code hosting', i: 'github-original' },
    { n: 'VS Code', k: 'Code editor', i: 'vscode-plain' },
    { n: 'Figma', k: 'UI design', i: 'figma-plain' },
    { n: 'Canva', k: 'Graphics and layouts', i: 'canva-original' }
  ],
  tour: [
    { n: 'Data center fundamentals', i: 'database' },
    { n: 'Network and connectivity infrastructure', i: 'workflow' },
    { n: 'Business continuity and disaster recovery', i: 'checklist' },
    { n: 'Agile software development', i: 'history' },
    { n: 'Low-code web development', i: 'code' },
    { n: 'Professional conduct in an industry setting', i: 'people' }
  ]
};

const AI_TOOLS = [
  { n: 'ChatGPT', url: 'https://chatgpt.com', host: 'chatgpt.com', logo: 'openai', cls: 'gpt',
    help: 'Explaining programming concepts in simpler words, and helping me find what was wrong when my code would not run.' },
  { n: 'Claude', url: 'https://claude.ai', host: 'claude.ai', logo: 'claude', cls: 'cl',
    help: 'Planning and building this portfolio website, and reviewing my writing so my reflections read clearly.' },
  { n: 'Gemini', url: 'https://gemini.google.com', host: 'gemini.google.com', logo: 'gemini', cls: 'gm',
    help: 'Quick research on topics and companies, like reading up on PLDT Vitro and Jairosoft for the tour.' }
];

const PHOTOS = {
  'jairosoft-group.jpg': { src: 'photos/jairosoft-group.jpg', cap: 'With classmates outside Jairosoft', tag: 'Jairosoft Inc. · Buhangin',
    desc: 'A few of us from the HCDC tour group in front of the Jairosoft and JIT building, wearing our College of Engineering and Technology tour shirts and holding our HCDC learning journals.' },
  'jairosoft-building.jpg': { src: 'photos/jairosoft-building.jpg', cap: 'Jairosoft and Jairo Institute of Technology', tag: 'Jairosoft Inc. · Buhangin',
    desc: 'The blue glass building in Buhangin is home to both Jairosoft Inc., a software company that builds solutions for businesses, and the Jairo Institute of Technology, which offers TESDA-accredited programs like Computer Servicing NCII and low-code web development.' },
  'journal.jpg': { src: 'photos/journal.jpg', cap: 'My HCDC learning journal', tag: 'Tour notes',
    desc: 'The Holy Cross of Davao College Learning Journal I carried during the tour, where I wrote down notes and reflections from each company visit.' },
  'vitro-lobby.jpg': { src: 'photos/vitro-lobby.jpg', cap: 'Our group at the Vitro Davao lobby', tag: 'PLDT Vitro Inc. · Poblacion',
    desc: "Our group at the Vitro Davao and ePLDT lobby. Vitro Davao is the PLDT Group's data center in the city, and when it opened in 2017 it became the first data center in Mindanao." },
  'innolab.jpg': { src: 'photos/innolab.jpg', cap: 'Session at PLDT InnoLab', tag: 'PLDT Vitro Inc. · Poblacion',
    desc: 'The whole tour group of IT, ECE and CpE students at the PLDT InnoLab, where we sat in on a session with the PLDT team during our visit.' }
};

const CERT = {
  src: 'photos/certificate.jpg', cap: 'Certificate of completion', tag: 'Nov 25, 2026',
  title: 'Certificate of completion: Educational Tour in Davao',
  issuer: 'World of Adventures Travel and Tours', date: '2026-11-25',
  desc: 'Awarded for completing the educational tour in Davao City on November 25, 2026, which visited PLDT Vitro Inc. in Poblacion District and Jairosoft Inc. in Buhangin. Signed by our DOT-accredited tour guide and the WATT operations manager.'
};

const ABOUT_MD = `## About me

I'm Clark T. Fecundo, a 3rd year BS Information Technology student at Holy Cross of Davao College in Davao City.

In my three years in IT, I've studied programming, networking, databases and systems, and I enjoy seeing how those pieces fit together to make technology that people rely on every day. I learn best by doing: building projects, troubleshooting problems and figuring out how things work under the hood.

## Educational background

| | |
|---|---|
| Program | BS Information Technology |
| Year level | 3rd year |
| School | Holy Cross of Davao College |
| Department | College of Engineering and Technology |
| Location | Davao City, Philippines |

## Technical interests

- **Networking and infrastructure:** how data and connections stay up, which the PLDT Vitro visit made real for me
- **Software development:** building solutions for real clients, as I saw at Jairosoft
- **Databases and systems:** how the pieces of an application fit together

## Career goals

- Keep improving my own projects and coding skills so I am ready for internships and work after graduation.
- Explore data center and infrastructure work as a possible career path for IT graduates here in Davao.
- Grow in the IT field without leaving Davao.

## Skills and technologies

:::skills

## AI tools that helped me

:::ai`;

const J = (o) => Object.assign({ type: 'file', updated: '2026-12-13' }, o);

const JOURNAL = { type: 'dir', name: 'portfolio-journal', updated: '2026-12-13', msg: 'Redesign the portfolio with 3D and motion', children: [
  { type: 'dir', name: 'educational-tour-2026', updated: '2026-12-13', msg: 'Add notes, photos and reflection from the CET educational tour', children: [
    { type: 'dir', name: 'photos', updated: '2026-12-13', msg: 'Add tour photos with captions', children: [
      J({ name: 'vitro-lobby.jpg', kind: 'img', photo: 'vitro-lobby.jpg', msg: 'Add photo from the Vitro Davao lobby' }),
      J({ name: 'innolab.jpg', kind: 'img', photo: 'innolab.jpg', msg: 'Add photo from the PLDT InnoLab session' }),
      J({ name: 'jairosoft-building.jpg', kind: 'img', photo: 'jairosoft-building.jpg', msg: 'Add photo of the Jairosoft building' }),
      J({ name: 'jairosoft-group.jpg', kind: 'img', photo: 'jairosoft-group.jpg', msg: 'Add group photo outside Jairosoft' }),
      J({ name: 'journal.jpg', kind: 'img', photo: 'journal.jpg', msg: 'Add photo of my HCDC learning journal' })
    ]},
    J({ name: '01-pldt-vitro.md', kind: 'md', msg: 'Add notes from the PLDT Vitro visit',
      meta: { title: 'PLDT Vitro Inc.', date: '2026-11-25', subject: TOUR, category: 'Company visit', term: TERM },
      md: `# PLDT Vitro Inc.

Data center and infrastructure · Poblacion District, Davao City

## Objective

See how the networking and systems topics we study in class actually look inside a real data center.

## About the company

VITRO Inc. is the data center company of the PLDT Group under ePLDT. Its Davao facility, at the PLDT Ponciano Exchange building on C. Bangoy Street, opened in 2017 as the first data center in Mindanao. It provides hosting, colocation and business continuity services, and it sits beside a cable landing station that connects Mindanao to PLDT's international gateways.

## What I accomplished

- Joined our group at the Vitro Davao and ePLDT lobby
- Attended a session with the PLDT team at the PLDT InnoLab
- Documented the visit with photos and notes in my HCDC learning journal

## Technologies observed

- Hosting, colocation and business continuity services
- Hot-aisle and cold-aisle cooling
- Layered physical security
- Gas-based fire suppression
- A cable landing station linking Mindanao to PLDT's international gateways

## Photos

![Our group at the Vitro Davao lobby](vitro-lobby.jpg)

![Session at PLDT InnoLab](innolab.jpg)

## What stood out

Our group was welcomed at the Vitro Davao lobby, and we joined a session at the PLDT InnoLab. It made concepts like uptime, redundancy and data security feel real: a facility like this is built around keeping servers cool, powered, protected and connected at all times.

## My reflection

This visit showed me that behind every app and website is physical infrastructure that someone has to design, monitor and protect. It made me appreciate networking and system administration more, and it opened my eyes to data center work as a possible career path for IT graduates here in Davao.

## Lessons learned

> Behind every app and website is physical infrastructure that has to be designed, monitored and protected.` }),
    J({ name: '02-jairosoft.md', kind: 'md', msg: 'Add notes from the Jairosoft visit',
      meta: { title: 'Jairosoft Inc.', date: '2026-11-25', subject: TOUR, category: 'Company visit', term: TERM },
      md: `# Jairosoft Inc.

Software development and training · Buhangin, Davao City

## Objective

See how a software company works day to day, and what skills developers need in the industry.

## About the company

Jairosoft Inc. is a Davao-based technology company that builds software solutions for businesses using Agile methods. Its building in Buhangin also houses the Jairo Institute of Technology, which offers TESDA-accredited programs such as Computer Servicing NCII and web development with Bubble.io, a low-code platform.

## What I accomplished

- Visited the Jairosoft and Jairo Institute of Technology building with my classmates
- Learned how the company and the training institute work together
- Documented the visit with photos and notes in my HCDC learning journal

## Technologies observed

- Agile software development
- Low-code web development with Bubble.io
- TESDA-accredited training such as Computer Servicing NCII

## Photos

![Jairosoft and Jairo Institute of Technology](jairosoft-building.jpg)

![With classmates outside Jairosoft](jairosoft-group.jpg)

## What stood out

Seeing a software company and a training institute under one roof showed me how closely the industry and education can work together. It highlighted the skills companies look for in developers today, from teamwork and project management to newer tools like low-code platforms.

## My reflection

Jairosoft made software development feel closer and more achievable. A company like this, right here in Davao, building software for real clients, reminded me that I don't need to leave the city to grow in the IT field. It motivated me to keep improving my own projects and coding skills.

## Lessons learned

> Industry and education work closely together, and companies value teamwork and willingness to learn new tools.` }),
    J({ name: 'reflection.md', kind: 'md', msg: 'Write my final tour reflection',
      meta: { title: 'Final reflection: what the tour taught me', date: '2026-12-13', subject: TOUR, category: 'Reflection', term: TERM },
      md: `# What the tour taught me

> I don't need to leave Davao to grow in the IT field.

Before the tour, networking, systems and software development were mostly topics in lectures and lab activities. Walking through PLDT Vitro and Jairosoft showed me how those topics fit together in real work: one company keeps the infrastructure running every hour of the day, and the other builds software for clients on top of it.

The tour also changed how I see my own path. There are real careers here in Davao, in data centers, in software teams and in training, and the skills they ask for are ones I can start building now as a student.

## Lessons learned

- Behind every app and website is physical infrastructure that has to be designed, monitored and protected.
- Industry and education work closely together, and companies value teamwork and willingness to learn new tools.
- I want to keep improving my own projects and coding skills so I am ready for internships and work after graduation.` }),
    J({ name: 'README.md', kind: 'md', msg: 'Add overview of the CET educational tour',
      meta: { title: 'CET educational tour 2026', date: '2026-11-25', subject: TOUR, category: 'Overview', term: TERM },
      md: `# CET educational tour 2026

A day inside Davao's IT industry.

| Date | Destination | Companies | Organized by |
|---|---|---|---|
| Nov 25, 2026 | Davao City | PLDT Vitro Inc., Jairosoft Inc. | World of Adventures Travel and Tours |

On November 25, 2026, I joined the College of Engineering and Technology educational tour with my fellow IT, ECE and CpE students from Holy Cross of Davao College. We visited PLDT Vitro Inc. and Jairosoft Inc., two companies that show two sides of the IT industry: the infrastructure that keeps data and connections running, and the software teams that build solutions on top of it.

Going in, I wanted to see how the topics we study in class, like networking, systems and software development, actually look in a real workplace.

## Entries

1. **01-pldt-vitro.md:** the data center visit and the InnoLab session
2. **02-jairosoft.md:** the software company and training institute
3. **reflection.md:** what the whole tour taught me
4. **photos/:** five photos from the day, each with a description` })
  ]},
  { type: 'dir', name: 'certificates', updated: '2026-12-13', msg: 'Add certificate of completion', children: [
    J({ name: 'certificate-of-completion.jpg', kind: 'img', cert: true, msg: 'Add certificate of completion from WATT',
      meta: { title: CERT.title, date: '2026-11-25', subject: TOUR, category: 'Certificate', term: TERM } })
  ]},
  J({ name: 'about-me.md', kind: 'md', msg: 'Add about me, interests and career goals',
    meta: { title: 'About me', date: '2026-12-13', subject: 'Portfolio', category: 'Profile', term: TERM }, md: '# About me\n\n' + ABOUT_MD.replace('## About me\n\n', '') }),
  J({ name: 'README.md', kind: 'md', msg: 'Redesign the portfolio with 3D and motion',
    meta: { title: 'portfolio-journal', date: '2026-12-13', subject: 'Portfolio', category: 'Overview', term: TERM },
    md: `# portfolio-journal

My BSIT portfolio journal: notes, photos, reflections and certificates from my academic activities at Holy Cross of Davao College.

## What's inside

| Folder or file | What it holds |
|---|---|
| educational-tour-2026/ | CET educational tour on Nov 25, 2026: company visits, photos and reflection |
| certificates/ | Certificates I have received |
| about-me.md | Who I am, my interests and my career goals |

## How it's organized

Each activity gets its own folder. Inside, every entry is a Markdown file with the date, subject and category at the top, followed by my objectives, what I accomplished, what I observed, photos, my reflection and the lessons I learned.

New activities will be added here as the semester goes on.` })
]};

/* Activities feed the timeline and the contribution graph. */
const ACTIVITIES = [
  { date: '2026-11-25', title: 'Visited PLDT Vitro Inc. (Vitro Davao)', subject: TOUR, type: 'Company visit', term: TERM, status: 'Completed',
    desc: 'Welcomed with my group at the Vitro Davao and ePLDT lobby in Poblacion District.', entry: 'educational-tour-2026/01-pldt-vitro.md' },
  { date: '2026-11-25', title: 'Attended a session at PLDT InnoLab', subject: TOUR, type: 'Seminar', term: TERM, status: 'Completed',
    desc: 'Sat in on a session with the PLDT team together with IT, ECE and CpE classmates.', entry: 'educational-tour-2026/01-pldt-vitro.md' },
  { date: '2026-11-25', title: 'Visited Jairosoft Inc. and Jairo Institute of Technology', subject: TOUR, type: 'Company visit', term: TERM, status: 'Completed',
    desc: 'Saw a software company and a TESDA-accredited training institute under one roof in Buhangin.', entry: 'educational-tour-2026/02-jairosoft.md' },
  { date: '2026-11-25', title: 'Kept notes in my HCDC learning journal', subject: TOUR, type: 'Documentation', term: TERM, status: 'Completed',
    desc: 'Wrote down notes and reflections from each company visit during the tour.', entry: 'educational-tour-2026/photos/journal.jpg' },
  { date: '2026-11-25', title: 'Received my certificate of completion', subject: TOUR, type: 'Certificate', term: TERM, status: 'Completed',
    desc: 'Awarded by World of Adventures Travel and Tours for completing the educational tour.', entry: 'certificates/certificate-of-completion.jpg' },
  { date: '2026-12-13', title: 'Wrote my final tour reflection', subject: TOUR, type: 'Reflection', term: TERM, status: 'Completed',
    desc: 'Put together what the whole tour taught me and the lessons I am taking forward.', entry: 'educational-tour-2026/reflection.md' },
  { date: '2026-12-13', title: 'Published my portfolio journal', subject: 'Portfolio', type: 'Project', term: TERM, status: 'Completed',
    desc: 'Built and published this website from the clarky repository.', project: 'clarky' }
];

const PROJECTS = [
  { name: 'clarky', desc: 'Source code of this portfolio journal website.', langs: ['HTML', 'CSS', 'JavaScript'], status: 'Active',
    updated: '2026-12-13', shot: 'photos/screens/overview.png',
    commits: [
      ['be9a299', '2026-12-13', 'Add educational tour portfolio'],
      ['c9efe3c', '2026-12-13', 'Improve portfolio page'],
      ['364f029', '2026-12-13', 'Remove edit mode and add About me section'],
      ['48f1f7a', '2026-12-13', 'Photo viewer: fit to screen, click to zoom, per-photo descriptions'],
      ['477a5b2', '2026-12-13', 'Redesign nav bar and replace text glyphs with SVG icons'],
      ['659ff1b', '2026-12-13', 'Skills: two-row scrolling marquee with icons'],
      ['b42a61e', '2026-12-13', 'Skills: language and tool logos in scrolling rows, tour skills below'],
      ['e334ebb', '2026-12-13', 'Add AI tools section (ChatGPT, Claude, Gemini)'],
      ['4198137', '2026-12-13', 'Restyle portfolio with a GitHub-inspired theme'],
      ['2445cd5', '2026-12-13', 'Rebuild as a GitHub-style portfolio journal'],
      ['4e5dc1a', '2026-12-13', 'Add latest commit to project history'],
      ['d8d0446', '2026-12-13', 'Remove GitHub username and repository links from the site'],
      ['a824794', '2026-12-13', 'Preview: 3D hero on the Overview page'],
      ['c8212ab', '2026-12-13', 'Redesign: monochrome editorial portfolio with 3D hero and motion system']
    ],
    md: `# clarky

Source code of this portfolio journal website.

![Overview page of the portfolio journal](screens/overview.png)

## Objectives

- Document the CET educational tour in one place: notes, photos, reflection and certificate
- Present my skills and the tools I use
- Make the journal easy to browse, like a well-kept folder of notes

## Features

- Home page with an interactive 3D hero, an about section, skills, selected work and an activity graph built from my real activity records
- Portfolio journal organized into folders and Markdown entries, with a file tree, breadcrumbs, search and filters
- Motion throughout: scroll reveals, page transitions, hover tilt on cards and magnetic buttons, all switched off when a visitor prefers reduced motion
- Activity timeline with filters by semester, subject and type
- Photo and certificate viewer with zoom and descriptions
- Light and dark themes, and a layout that works on phones

## Technologies

- HTML, CSS and JavaScript with no framework or build step
- Three.js for the 3D hero, loaded only on the home page, with a static drawing when WebGL is unavailable
- Inter and JetBrains Mono for type
- Devicon for language and tool logos
- Octicons for interface icons

## Development progress

:::commits

## Documentation

The site is plain files: open index.html in a browser. All content lives in js/data.js, so a new journal entry only needs a new object in that file.` }
];

window.PJ = window.PJ || {};
window.PJ.data = { PROFILE, SKILLS, AI_TOOLS, PHOTOS, CERT, ABOUT_MD, JOURNAL, ACTIVITIES, PROJECTS };
})();
