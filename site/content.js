// All copy for the site lives here. Carried over from the original
// "Metaverse" site (src/store.js); swap in the newer CV text when ready.

export const profile = {
  name: 'David Anthony',
  initials: 'DA',
  photo: 'img/profile.webp',
  role: 'XR & Computer Vision Engineer',
  location: 'Berlin',
  badge: 'Research Assistant at Fraunhofer HHI',
  statement:
    'I work at the intersection of *3D and computer vision*, building augmented, virtual and mixed reality software for automotive, construction, healthcare and education.',
  // The cinematic hero: one short line, then the detail.
  hook: 'I work at the intersection of 3D and computer vision.',
  sub: 'XR software engineer at Studio-Deussen in Berlin. Before that, digital twins at Fraunhofer HHI, in-car VR at Mercedes-Benz and AR apps at TU Dresden.',
  open: "I'd love to hear from you, whether it's a project, a collaboration or just a hello.",
  // TODO(brief §2.7): drop the CV PDF in public/ and set its path here to show the download button.
  cv: null,
  summary:
    'At Studio-Deussen I build mixed-reality medical training for Meta Quest 3 and an educational VR lab for school classes. Before that I built a cross-platform digital twin at Fraunhofer HHI, in-car VR at Mercedes-Benz AG and AR apps at TU Dresden. I also work on 3D for the web with Three.js and on applied machine learning.',
}

export const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/david-victor-anthony/', icon: 'linkedin' },
  { label: 'Email', href: 'mailto:anthonydavidvictor@gmail.com', icon: 'mail' },
  { label: 'GitHub', href: 'https://github.com/thepianist9', icon: 'github' },
]

/* The contact form. GitHub Pages can't send email itself, so messages go
   through Formspree (free): create a form at https://formspree.io with your
   email address, then paste its ID here (the part after /f/, e.g. 'xyzabcd').
   Until an ID is set, Send opens the visitor's email app with the message
   filled in instead. */
export const contactForm = {
  formspreeId: 'xvkgeeed',
  email: 'anthonydavidvictor@gmail.com',
}

export const nav = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'toolset', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

// The word cloud and the chip list both read from these groups.
export const skills = [
  { group: 'Languages', items: ['Python', 'JavaScript', 'Java', 'C++', 'C#'] },
  {
    group: 'Tools & frameworks',
    items: ['Unity 3D', 'Three.js', 'React.js', 'React-three-fiber', 'TensorFlow', 'PyTorch', 'Docker', 'Node.js', 'MongoDB', 'Blender', 'Git'],
  },
  {
    group: 'Fields',
    items: ['Augmented Reality', 'Virtual Reality', 'Extended Reality', 'Machine Learning', 'Neural Networks', 'Networking', 'Cloud Computing'],
  },
]

// Newest first.
export const experience = [
  {
    company: 'Studio-Deussen',
    position: 'XR Software Engineer',
    duration: 'Feb 2025 – Present',
    logo: 'img/experience/studio-deussen.webp',
    tasks: [
      'Designed and developed a mixed reality training application for Meta Quest 3, iterating on interaction and guidance design to make a fibrinogen medication administration process easy to learn for healthcare professionals.',
      'Developing an educational VR application for KreaFors, a University of Greifswald research project on inquiry-based learning, refined through ongoing trials with school classes.',
    ],
    tags: ['Unity 3D', 'Mixed reality', 'Meta Quest 3', 'Hand tracking', 'VR', 'C#'],
  },
  {
    company: 'Fraunhofer Institute',
    position: 'Research Assistant',
    duration: 'April 2023 – March 2025',
    logo: 'img/experience/hhi.webp',
    tasks: [
      'Developed a cross-platform architectural template for immersive extended reality experiences, encompassing AR, VR, desktop, and tablet platforms.',
      'Contributed to the testing and deployment of the Compair application for Android and iOS app stores.',
      'Implemented new system design patterns for the Smartsite and Econom projects, including the development of a new UI system for both.',
      "Participated in demonstrating projects at various conferences and expos, showcasing the institute's technological advancements.",
    ],
    tags: ['AR', 'VR', 'Cross-platform development', 'UI/UX design', 'MongoDB', 'Networking', 'Unity 3D'],
    link: 'https://www.fraunhofer.de/en.html',
  },
  {
    company: 'Mercedes-Benz AG',
    position: 'Intern',
    duration: 'June 2022 – Oct 2022',
    logo: 'img/experience/mercedesbenz-square.webp',
    tasks: [
      'Implemented an approach for procedural generation of landscapes and placement of content relative to the road in a VR research project.',
      'Placed a virtual vehicle in the scene using Mercedes-Benz Virtual Reality SDK (MB VR-SDK) and Mapbox SDK compatible with any road network.',
      'Automated placement of detailed content like trees and grass along virtual roads, compatible with any road network.',
      'Optimized the scene for real-time performance using Level-of-Detail (LOD) techniques.',
    ],
    tags: ['Unity 3D', 'Maps SDK for Unity', 'MB VR-SDK', 'Mapbox', 'LOD', 'C#'],
    link: 'https://www.mercedes-benz.com',
  },
  {
    company: 'Technische Universität Dresden',
    position: 'Research Assistant',
    duration: 'Oct 2021 – April 2022',
    logo: 'img/experience/tud.webp',
    tasks: [
      "Developed the Geheim! app, leveraging Unity's AR Foundation to bring historical buildings to life in virtual tours, providing users with an immersive experience of the campus's past.",
      'Successfully deployed the app on the Android and iOS App stores.',
    ],
    tags: ['Unity', 'Mapbox', 'AR Foundation', 'C#'],
    link: 'https://hccms.inf.tu-dresden.de/',
  },
  {
    company: 'Infosys',
    position: 'Intern',
    duration: '2019',
    logo: 'img/experience/infosys.webp',
    tasks: [
      'Developed web applications using Java with Spring framework.',
      'Worked on database management and optimization using SQL.',
      'Implemented backend logic and data processing with Python.',
    ],
    tags: ['Spring Framework', 'SQL', 'Web Development', 'Java', 'Python'],
  },
  {
    company: 'Entransys Private Limited',
    position: 'Intern',
    duration: '2018',
    logo: 'img/experience/entransys-square.webp',
    tasks: [
      'Developed a prototype for the Automatic Number Plate Recognition (ANPR) system of the Parkeze project.',
      'Conducted research and development on early stage optical character recognition (OCR) algorithms.',
    ],
    tags: ['OCR', 'OpenCV', 'TensorFlow', 'Python'],
  },
]

// The Experience section groups work by domain. A domain only shows once it
// has at least one entry in `work`. Text comes from the employer entries
// above; Medical is from the newer CV (portfolio-webild). `logo` is optional
// (work without one shows the domain icon); `tint` colours its 3D object.
export const domains = [
  {
    name: 'Automotive', icon: 'car', tint: '#15616d',
    blurb: 'Virtual reality inside the car, and vision systems around it.',
    work: [
      {
        title: 'In-car VR landscapes', org: 'Mercedes-Benz AG', when: '2022', logo: 'img/experience/mercedesbenz-square.webp',
        text: 'Procedurally generated landscapes placed along any real road network, with a virtual vehicle driven by the MB VR-SDK and Mapbox, optimised with level-of-detail for real-time VR.',
        tags: ['Unity 3D', 'MB VR-SDK', 'Mapbox', 'LOD'],
      },
      {
        title: 'Number-plate recognition', org: 'Entransys', when: '2018', logo: 'img/experience/entransys-square.webp',
        text: 'A prototype automatic number plate recognition (ANPR) system for the Parkeze parking project, built on early-stage OCR research.',
        tags: ['OpenCV', 'TensorFlow', 'OCR'],
      },
    ],
  },
  {
    name: 'Medical', icon: 'medical', tint: '#ff7d00',
    blurb: 'Safe practice for safety-critical procedures.',
    work: [
      {
        title: 'Fibrinogen Medication Training', org: 'Studio-Deussen', when: '2025',
        text: 'A mixed-reality app guiding healthcare professionals through medication administration, with hand tracking and guidance cues tuned to keep cognitive load low.',
        tags: ['Mixed Reality', 'Hand tracking', 'Unity 3D'],
      },
    ],
  },
  {
    name: 'Education', icon: 'education', tint: '#78290f',
    blurb: 'Learning by exploring, in AR on campus and in VR in the classroom.',
    work: [
      {
        title: 'KreaFors VR learning lab', org: 'Studio-Deussen', when: '2025–now',
        text: 'An inquiry-based-learning VR app for a University of Greifswald research project, where school classes explore and create on their own, refined through classroom trials.',
        tags: ['Unity 3D', 'VR', 'Spatial audio'],
      },
      {
        title: 'Geheim! campus app', org: 'TU Dresden', when: '2021–22', logo: 'img/experience/tud.webp',
        text: "An AR Foundation app that brings the campus's historical buildings back to life in virtual tours, released on the Android and iOS app stores.",
        tags: ['Unity', 'AR Foundation', 'Mapbox'],
      },
    ],
  },
  {
    name: 'Construction', icon: 'construction', tint: '#001524',
    blurb: 'Shared digital twins for building sites, on every device.',
    work: [
      {
        title: 'Smartsite & Econom', org: 'Fraunhofer HHI', when: '2023–25', logo: 'img/experience/hhi.webp',
        text: 'A cross-platform template for immersive XR on AR, VR, desktop and tablet, plus new system design patterns and a new UI system for both construction projects.',
        tags: ['AR', 'VR', 'Networking', 'MongoDB', 'Unity 3D'],
      },
    ],
  },
  {
    name: 'Tourism', icon: 'tourism', tint: '#f2a65a',
    blurb: 'Cities you can explore through their past.',
    work: [
      {
        title: 'Histocaching', org: 'Dresden',
        text: 'An augmented reality app that shows historical buildings and their archives where they once stood around Dresden.',
        tags: ['Unity 3D', 'AR Foundation', 'Mapbox'],
      },
    ],
  },
  // Add a project to `work` and these appear on the site automatically.
  { name: 'Fitness', icon: 'fitness', tint: '#15616d', blurb: '', work: [] },
  { name: 'Gaming', icon: 'gaming', tint: '#78290f', blurb: '', work: [] },
]

export const projects = [
  {
    title: 'Histocaching',
    tag: 'Augmented Reality',
    image: 'img/projects/p1.webp',
    description: 'An augmented reality mobile app to visualize historical buildings and related archives for the city of Dresden.',
    tags: ['Unity 3D', 'C#', 'AR Foundation', 'Mapbox'],
  },
  {
    title: 'In-Car VR Prototype',
    tag: 'Virtual Reality',
    image: 'img/projects/p2.webp',
    description: 'A prototype in-car virtual reality experience to visualize nature scenes from the comfort of your car.',
    tags: ['Unity 3D', 'Mapbox', 'MB VR-SDK'],
  },
  {
    title: 'Immigration vs Emigration VR',
    tag: 'Data Visualisation',
    image: 'img/projects/p3.webp',
    description: 'An immersive VR data visualisation for the Meta Quest 2 to make easy inferences on the immigration and emigration dataset of Germany.',
    tags: ['Unity 3D', 'IATK', 'Blender'],
  },
  {
    title: 'Bird Song Classification',
    tag: 'Machine Learning',
    image: 'img/projects/p4.webp',
    description: 'A multi-label image classifier (ResNet-50) for bird songs converted to mel-spectrograms.',
    tags: ['TensorFlow', 'Python'],
  },
  {
    title: 'Hybrid Spaces',
    tag: 'AR + VR',
    image: 'img/projects/p5.webp',
    description: 'A prototype hybrid space between the physical and digital world using AR and VR, with networked audio and video streaming.',
    tags: ['Unity 3D', 'Photon', 'Agora'],
  },
  {
    title: 'Netflix Clone Recommender',
    tag: 'Web + ML',
    image: 'img/projects/p6.webp',
    description: 'A Netflix clone with a recommendation system based on the text similarity of movie descriptions.',
    tags: ['React', 'Python', 'TensorFlow', 'JavaScript'],
  },
  {
    title: '3D Door Configurator',
    tag: 'Web 3D',
    image: 'img/projects/p7.webp',
    description: 'A 3D configurator that lets users visualize and customize doors with complex configurations.',
    tags: ['React', 'Three.js', 'Blender'],
  },
]

// Only domains with work are shown.
export const activeDomains = domains.filter(d => d.work.length)

/* ───────── Cinematic site (docs/BRIEF.md) ───────── */

// Beat 3: skills grouped by what they're for (from the newer CV).
export const capabilities = [
  { name: 'XR development', items: ['Unity 3D', 'C#', 'OpenXR', 'Meta Quest', 'Pico', 'AR Foundation', 'Hand tracking', 'Mixed reality'] },
  { name: 'Multiplayer & digital twins', items: ['Netcode', 'Photon', 'Agora', 'Point clouds', 'MongoDB', 'Networking'] },
  { name: 'Graphics & performance', items: ['Three.js', 'React Three Fiber', 'Shader Graph', 'Blender', 'LOD', 'Procedural generation'] },
  { name: 'ML & computer vision', items: ['Python', 'TensorFlow', 'PyTorch', 'OpenCV', 'OCR', 'Neural networks'] },
  { name: 'Research & user studies', items: ['Expert studies', 'Classroom trials', 'XR interface guidelines', 'Data visualisation'] },
]

// Beat 4: one line per stop on the road; `metric` only where it was measured.
export const stops = [
  { company: 'Studio-Deussen', role: 'XR Software Engineer', when: '2025 – now', logo: 'img/experience/studio-deussen-hd.png',
    line: 'Mixed-reality medical training on Meta Quest 3, and a VR learning lab trialled with school classes.' },
  { company: 'Fraunhofer HHI', role: 'Research Assistant', when: '2023 – 25', logo: 'img/experience/fraunhofer-hd.png',
    line: 'Real-time authoring for point clouds and 3D geometry, shared across VR, AR, tablet and desktop.' },
  { company: 'Mercedes-Benz AG', role: 'Intern, VR research', when: '2022', logo: 'img/experience/mercedes-star-hd.webp',
    line: 'Procedural landscapes that follow the real road, on standalone VR.', metric: '~60% lower frame cost' },
  { company: 'TU Dresden', role: 'Research Assistant', when: '2021 – 22', logo: 'img/experience/tud-hd.png',
    line: 'Geheim!, an AR Foundation campus tour, released on Android and iOS.' },
  { company: 'Infosys', role: 'Intern', when: '2019', logo: 'img/experience/infosys-hd.png',
    line: 'Web applications in Java and Spring, SQL and Python back ends.' },
  { company: 'Entransys', role: 'Intern', when: '2018', logo: 'img/experience/entransys-hd.png',
    line: 'Prototype number-plate recognition (ANPR) built on early OCR research.' },
]

// Beat 5: featured case studies. Facts only; TODOs mark material from brief §2.
export const caseStudies = [
  {
    id: 'prufibry', kicker: 'Mixed reality · Healthcare', title: 'Fibrinogen Medication Training', platform: 'Meta Quest 3', year: '2025', org: 'Studio-Deussen',
    image: 'img/projects/fibrinogen-training.webp', video: 'video/fibrinogen-training.mp4', // headset capture (Quest 3, mixed reality)
    problem: 'Medication administration is safety-critical, and trainees need to practise it without risk to patients.',
    constraints: ['First-time headset users', 'A procedure where mistakes matter', 'Low cognitive load while learning'],
    approach: ['Mixed-reality app that guides healthcare professionals step by step', 'Hand tracking instead of controllers', 'Guidance cues tuned to keep cognitive load low'],
    result: 'Deployed on the client\'s Meta Quest 3 headsets and used in training.',
    tags: ['Unity 3D', 'Mixed reality', 'Hand tracking', 'Meta Quest 3'],
  },
  {
    id: 'kreafors', kicker: 'VR · Education', title: 'KreaFors VR Learning Lab', platform: 'VR', year: '2025 – now', org: 'Studio-Deussen',
    image: 'img/projects/kreafors.webp', video: 'video/kreafors.mp4',
    problem: 'A University of Greifswald research project on inquiry-based learning needed a space where schoolchildren explore and create on their own.',
    constraints: ['Schoolchildren, many new to VR', 'Learning through open exploration, not instructions', 'Refined through trials with real classes'],
    approach: ['Stations that invite children to explore and build, such as a garden they plant to grow a spatial-audio orchestra', 'Puzzle minigames around a shared "Superbrain"', 'Iterated with the research team after each classroom trial'],
    result: 'Shown at the Studio-Deussen booth at Xplorer Day 2026, Deutsches Museum Verkehrszentrum, Munich.',
    tags: ['Unity 3D', 'VR', 'Spatial audio', 'User testing'],
  },
  {
    id: 'smartsite', kicker: 'Digital twin · Cross-platform XR', title: 'Smart-Site', platform: 'Desktop · VR · AR · MR', year: '2023 – 25', org: 'Fraunhofer HHI',
    image: 'img/smartsite/mr.webp', video: null,
    // One shared scene on four platforms, from the Master's thesis (Figures 3.15, 3.18, 3.20, 3.21).
    platforms: [
      { name: 'Desktop', image: 'img/smartsite/desktop.webp', caption: 'Mouse and keyboard, with a 3D graph control and a 2D toolbar.' },
      { name: 'VR', image: 'img/smartsite/vr.webp', caption: 'The virtual museum in a headset, with a hand menu and controller ray.' },
      { name: 'AR', image: 'img/smartsite/ar.webp', caption: 'Tablet AR in the real room, anchored by image tracking.' },
      { name: 'MR', image: 'img/smartsite/mr.webp', caption: 'Headset passthrough, with the data objects placed in the real room.' },
    ],
    problem: 'Teams need to explore and edit one shared 3D scene from whatever device they have, whether that is a desktop, a tablet or a headset. Sharing one scene also makes it possible to combine platforms in a single session and to compare them on the same tasks.',
    constraints: ['Four device classes in one session', 'Large point clouds in real time', 'Non-specialist users'],
    approach: ['Real-time authoring system for point clouds and 3D geometry', 'Scenes synchronised with Netcode across desktop, VR, AR and MR, with a server and RPCs for shared authoring', 'One OpenXR / Unity URP code base for every platform, with 3D data exploration through the Immersive Analytics Toolkit', "Master's thesis: an expert study comparing the four platforms on navigation, data exploration and authoring"],
    result: 'In an expert study, mixed reality was rated best for navigation, authoring and data exploration, and 3D interfaces were preferred over 2D.',
    tags: ['Unity 3D', 'Netcode', 'Point clouds', 'MongoDB', 'Cross-platform'],
  },
  {
    id: 'mercedes', kicker: 'Automotive VR', title: 'Mercedes-Benz In-Car VR', platform: 'Pico Neo 3', year: '2022', org: 'Mercedes-Benz AG',
    image: 'img/projects/p2.webp', video: null, // TODO(brief §2.1)
    // text drawn over the still on its 3D screen
    overlay: { label: 'The landscape follows the real road' },
    problem: 'Passengers wearing VR in a moving car need a virtual world that follows the real road.',
    constraints: ['Standalone headset', 'Any road network', 'Steady frame rate to avoid motion sickness'],
    approach: ['Procedural landscape placed relative to the road, from Mapbox data and the MB VR-SDK', 'Automated placement of trees and grass along any road', 'Level of detail and on-demand rendering'],
    result: 'Roughly 60% lower frame cost on standalone hardware, with the visual quality intact.',
    tags: ['Unity 3D', 'C#', 'MB VR-SDK', 'Mapbox', 'LOD'],
  },
  {
    id: 'histocaching', kicker: 'AR · Cultural heritage', title: 'Histocaching: Geheim!', platform: 'Android · iOS', year: '2021 – 22', org: 'TU Dresden',
    image: 'img/projects/histocaching.webp', video: 'video/histocaching.mp4', full: 'video/histocaching-full.mp4', // user-flow video from the Histocaching II final presentation (08.10.2021)
    problem: 'Stories from the archives belong to real places on campus, but walking past a building tells you nothing about what happened there.',
    constraints: ['Outdoors, on everyday phones', 'Android and iOS from one code base', 'Archive material that needs context to make sense'],
    approach: ['Location-based histocaches that lead visitors from building to building', 'AR Foundation overlays historical views and archive documents on the buildings themselves', 'Walking routes and maps with Mapbox'],
    result: 'Released as Geheim!, a campus tour on the Stasi at TU Dresden, with the Stasi Records Archive Dresden and the TU Dresden University Archive.',
    tags: ['Unity 3D', 'AR Foundation', 'Mapbox', 'Android', 'iOS'],
  },
]

// Other projects: still cards under the special projects (the case studies).
export const specialProjects = [
  { title: 'Synesthe', kind: 'Mixed reality · Accessibility', image: 'img/projects/synesthe.webp',
    line: 'Live captions beside every speaker on Meta Quest 3, with a signing avatar and sign to speech, all on the headset.',
    note: 'Unity 6, Meta XR SDK, sherpa-onnx, Unity Inference Engine, llama.cpp' },
  { title: 'HomeSight', kind: 'Snap Spectacles AR glasses · Smart home', image: 'img/projects/homesight.webp',
    line: 'The sounds of a smart home shown where they happen, with a live doorbell call and a pinch to control every device.',
    note: 'Lens Studio, TypeScript, Home Assistant, 3D Gaussian splats',
    credit: { label: 'Room scan: Walhar Gohar Mangi, CC BY 4.0', href: 'https://superspl.at/scene/3b3de8bc' } },
  { title: 'Veil AR', kind: 'Snap Spectacles AR glasses · 4D Gaussian splats', image: 'img/projects/veil-ar.webp',
    line: 'A painting comes alive through the glasses. Pinch and pull, and its world steps out as a 3D scene.',
    note: 'Lens Studio, TypeScript, SHARP, Python' },
  { title: 'Mind Gardening', kind: 'WebXR · Gaussian splats', image: 'img/projects/mind-gardening.webp',
    line: 'A real garden you can walk through and plant in, streamed as Gaussian splats to desktop, phone and VR from one codebase.',
    note: 'PlayCanvas, WebXR, JavaScript, Vite', link: { label: 'Open the demo', href: 'https://dist-dave99.vercel.app/' } },
  { title: 'The Encounter', kind: 'VR · Interactive story', image: 'img/projects/the-encounter.webp',
    line: 'Meet Alma, who died last year and lives on in a datacenter. A team project: I built the switching between Gaussian splat scans and the hand-dissolve effect.',
    note: 'Unity 6, Meta XR SDK, Gaussian splats, Ink' },
  { title: 'Immigration vs Emigration VR', kind: 'VR · Data visualisation', image: 'img/projects/p3.webp',
    line: "Germany's immigration and emigration data as an immersive visualisation on Meta Quest 2, built to make the patterns easy to read.",
    note: 'Unity 3D, IATK, Blender' },
  { title: 'Bird Song Classification', kind: 'Machine learning · Audio', image: 'img/projects/p4.webp',
    line: 'Bird songs turned into mel-spectrograms and classified by a multi-label ResNet-50.',
    note: 'TensorFlow, Python' },
]

// The rest, as a list behind "View other projects".
export const archive = [
  { title: 'Number-plate recognition', image: 'img/projects/number-plate.webp', kind: 'Computer vision', line: 'OCR-based ANPR prototype for the Parkeze project.' },
  { title: 'HoloLens marker tracking', kind: 'AR + Computer vision', line: 'Custom markers found in 3D on the Microsoft HoloLens with YOLOv3 in Unity, at TU Dresden.' },
  { title: 'XR Talker', kind: 'XR + AI', line: 'Speak to a portrait and it answers, using speech recognition, a small language model and a generated voice.' },
  { title: 'Hybrid Spaces', image: 'img/projects/p5.webp', kind: 'AR + VR', line: 'A networked space between physical and digital, with live audio and video.' },
  { title: '3D Door Configurator', image: 'img/projects/p7.webp', kind: 'Web 3D', line: 'Customise doors with complex configurations in the browser.' },
  { title: 'Netflix Clone Recommender', image: 'img/projects/p6.webp', kind: 'Web + ML', line: 'Recommendations from the text similarity of descriptions.' },
]

// Beat 6. TODO(brief §2.3): confirm both people are happy to be quoted by name.
export const references = [
  { quote: 'He impressed us with his comprehensive, versatile and very good technical knowledge, which he applied confidently and purposefully in practice.',
    name: 'Sylvain Renault', title: 'Senior Project Manager, Visual Computing, Fraunhofer HHI' },
  { quote: 'He developed very good and efficient solutions. Even in difficult situations he was always resilient, acting calmly and with considered judgement.',
    name: 'Dr. Michael Rehme', title: 'MBUX AR Navigation, Mercedes-Benz AG' },
]
