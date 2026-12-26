// All copy for the site lives here.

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

/* ───────── Cinematic site (docs/BRIEF.md) ───────── */

// Beat 3: skills grouped by what they're for (from the newer CV).
export const capabilities = [
  { name: 'XR development', items: ['Unity 3D', 'C#', 'OpenXR', 'Meta Quest', 'Pico', 'AR Foundation', 'Hand tracking', 'Mixed reality'] },
  { name: 'Computer vision & ML', items: ['Face tracking', 'Re-identification', 'Image tracking', 'Gaussian splatting', 'OpenCV', 'PyTorch', 'TensorFlow', 'ONNX', 'Python'] },
  { name: 'Multiplayer & digital twins', items: ['Netcode', 'Photon', 'Agora', 'Point clouds', 'MongoDB', 'Networking'] },
  { name: 'Graphics & performance', items: ['Three.js', 'React Three Fiber', 'Shader Graph', 'Blender', 'LOD', 'Procedural generation'] },
  { name: 'Research & user studies', items: ['Expert studies', 'Classroom trials', 'XR interface guidelines', 'Data visualisation'] },
]

// Beat 4: one line per stop on the road.
export const stops = [
  { company: 'Studio-Deussen', role: 'XR Software Engineer', when: '2025 – now', logo: 'img/experience/studio-deussen-hd.png',
    line: 'Mixed-reality medical training on Meta Quest 3, and a VR learning lab trialled with school classes.' },
  { company: 'Fraunhofer HHI', role: 'Research Assistant', when: '2023 – 25', logo: 'img/experience/fraunhofer-hd.png',
    line: 'Real-time authoring for point clouds and 3D geometry, shared across VR, AR, tablet and desktop.' },
  { company: 'Mercedes-Benz AG', role: 'Intern, VR research', when: '2022', logo: 'img/experience/mercedes-star-hd.webp',
    line: 'Procedural landscapes that follow the real road, on standalone VR.' },
  { company: 'TU Dresden', role: 'Research Assistant', when: '2021 – 22', logo: 'img/experience/tud-hd.png',
    line: 'Geheim!, an AR Foundation campus tour, released on Android and iOS.' },
  { company: 'Infosys', role: 'Intern', when: '2019', logo: 'img/experience/infosys-hd.png',
    line: 'Web applications in Java and Spring, SQL and Python back ends.' },
  { company: 'Entransys', role: 'Intern', when: '2018', logo: 'img/experience/entransys-hd.png',
    line: 'Prototype number-plate recognition (ANPR) built on early OCR research.' },
]

// Beat 5: featured case studies. Facts only; TODOs mark material from brief §2.
// `does` is what the app does, `use` is how the client or its users use it.
// `links` are public pages: the first shows on the page, all of them in the case study.
// `mine` is David's own part; `numbers` are measured results, with how they were measured in `measured`.
export const caseStudies = [
  {
    id: 'synesthe', kicker: 'Computer vision · Mixed reality', title: 'Synesthe: Who Is Speaking?', platform: 'Meta Quest 3', year: '2026',
    image: 'img/projects/synesthe.webp', video: null,
    // Frames from headset recordings, faces blurred. Captions quote the bubbles as the app wrote them.
    wide: true,
    platforms: [
      { name: 'Two speakers', image: 'img/synesthe/two-speakers.webp', alt: 'Two people in a café, each with their own speech bubble', caption: 'Each person has their own bubble and colour. Doctor: “Great, I\'m glad me,” Friend: “Do you like coffee …”' },
      { name: 'Hindi to English', image: 'img/synesthe/hindi.webp', alt: 'A person speaking, with an English speech bubble beside them', caption: 'Spoken in Hindi, read in English: “I\'m absolutely fine how you are”' },
      { name: 'Spanish to English', image: 'img/synesthe/spanish.webp', alt: 'A person pointing the way, with an English speech bubble beside them', caption: 'Directions given in Spanish, read in English: “Take the subway”' },
      { name: 'German captions', image: 'img/synesthe/german.webp', alt: 'A person in a café, with a German speech bubble beside them', caption: '“Ich freue mich, dass wir uns treffen. Wenn nicht anders dann virtuell.”' },
    ],
    links: [{ label: 'See the code', href: 'https://github.com/thepianist9/Synesthe' }],
    does: "A headset app for people who are deaf or hard of hearing. It writes what each person says in a speech bubble beside them, and can translate it.",
    use: "Wearers follow a group conversation, directions or an announcement by reading it in the room, with no internet needed.",
    constraints: ['Everything on the headset, with no internet', 'Shares the processor with live speech recognition', 'People leave and re-enter the view whenever the wearer turns their head'],
    approach: [
      'Detect: BlazeFace finds faces in the passthrough camera, and Face Mesh landmarks follow the lips',
      'Place in 3D: the depth sensor gives the distance to each face, and a One Euro filter steadies it',
      'Recognise: SFace embeddings give returning people their name back, and a track changes owner only after two mismatches in a row',
      'Decide who is talking: LR-ASD compares mouth movement with the sound',
    ],
    mine: 'I built the tracking pipeline around these published models, tuned it for the headset, and tested the parts on recorded conversations.',
    numbers: [
      { value: '14 ms', label: 'to detect faces on the CPU, against 83 ms on the GPU' },
      { value: '72 fps', label: 'held while tracking two faces' },
      { value: '99%', label: 'of front-facing faces matched to the right person' },
      { value: '94%', label: 'right speaker picked, up from 87% with the earlier model' },
    ],
    measured: 'Speed measured on Quest 3. Accuracy measured offline, part by part: faces on EasyCom, speakers on six AVA clips.',
    limits: 'Faces seen from the side are skipped, because they are easily mistaken for someone else. Next step: score the whole tracker with HOTA and IDF1.',
    result: 'Matches front-facing faces to the right person 99% of the time in offline tests, and holds 72 fps with two people in view.',
    tags: ['Unity 6', 'C#', 'Passthrough Camera API', 'Unity Inference Engine', 'ONNX', 'sherpa-onnx', 'llama.cpp'],
  },
  {
    id: 'prufibry', kicker: 'Mixed reality · Healthcare', title: 'Fibrinogen Medication Training', platform: 'Meta Quest 3', year: '2025', org: 'Studio-Deussen',
    image: 'img/projects/fibrinogen-training.webp', video: 'video/fibrinogen-training.mp4', // headset capture (Quest 3, mixed reality)
    overlay: { label: 'Ghost hands show each step' },
    does: "Teaches healthcare professionals to prepare a medicine step by step. Virtual vials sit on a table in the real room, and ghost hands show each movement.",
    use: "The client runs it on its own Meta Quest 3 headsets to train healthcare professionals, who practise the procedure with their own hands.",
    constraints: ['First-time headset users', 'Sterile parts that must not be touched', 'A fixed order of steps, and a mixture that must never be shaken', 'Low cognitive load while learning'],
    approach: ['Virtual vials, transfer system and packaging on a table in the real room', 'Guided training in seven steps, each with a drawing and a short instruction', 'Ghost hands show each movement, and a ring turns from yellow to green when the vial is in place', 'Hand tracking instead of controllers', 'Product details, a demo video and a simulation in the same app'],
    mine: 'I designed and developed the app, and iterated on its interaction and guidance.',
    tags: ['Unity 3D', 'Mixed reality', 'Hand tracking', 'Meta Quest 3'],
  },
  {
    id: 'kreafors', kicker: 'VR · Education', title: 'KreaFors VR Learning Lab', platform: 'VR', year: '2025 – now', org: 'Studio-Deussen',
    links: [{ label: 'Project page', href: 'https://ews.uni-greifswald.de/mitarbeitende/lehrstuhl-fuer-schulpaedagogik/mitarbeitende/hoferichter-frances/kreativlabor-zum-forschenden-lernen-kreafors/' }],
    image: 'img/projects/kreafors.webp', video: 'video/kreafors.mp4',
    does: "Trains three types of thinking, divergent, figurative and convergent, through games. Each has its own creative workshop lab in VR.",
    use: "School classes play through the labs in trials for the University of Greifswald, as part of its research on inquiry-based learning.",
    constraints: ['Schoolchildren, many new to VR', 'Learning through open exploration, not instructions', 'Refined through trials with real classes'],
    approach: ['Divergent thinking, in the garden: children craft their own plants and grow a spatial-audio orchestra', 'Figurative thinking, in the Creative Lab: find shapes in the stars and draw your own constellations', 'Convergent thinking, at the Superbrain: solve puzzles, plan and find patterns to repair the ship\'s brain', 'Iterated with the research team after each classroom trial'],
    mine: 'I develop the app and refine its interactions after each round of trials.',
    result: 'Shown at the Studio-Deussen booth at Xplorer Day 2026, Deutsches Museum Verkehrszentrum, Munich.',
    tags: ['Unity 3D', 'VR', 'Spatial audio', 'User testing'],
  },
  {
    id: 'smartsite', kicker: 'Digital twin · Cross-platform XR', title: 'Smart-Site', platform: 'Desktop · VR · AR · MR', year: '2023 – 25', org: 'Fraunhofer HHI',
    links: [
      { label: 'Project page', href: 'https://www.hhi.fraunhofer.de/en/departments/vit/projects/smartsite.html' },
      { label: 'Code of the study app', href: 'https://github.com/thepianist9/XR-CrossPlatform-Interfaces' },
    ],
    image: 'img/smartsite/mr.webp', video: null,
    // One shared scene on four platforms, from the Master's thesis (Figures 3.15, 3.18, 3.20, 3.21).
    platforms: [
      { name: 'Desktop', image: 'img/smartsite/desktop.webp', caption: 'Mouse and keyboard, with a 3D graph control and a 2D toolbar.' },
      { name: 'VR', image: 'img/smartsite/vr.webp', caption: 'The virtual museum in a headset, with a hand menu and controller ray.' },
      { name: 'AR', image: 'img/smartsite/ar.webp', caption: 'Tablet AR in the real room, anchored by image tracking.' },
      { name: 'MR', image: 'img/smartsite/mr.webp', caption: 'Headset passthrough, with the data objects placed in the real room.' },
    ],
    does: "Lets people explore, edit and work with 3D spatiotemporal data together, on desktop, VR, AR and MR at the same time.",
    use: "Built for Fraunhofer HHI's digital twin project, so that teams in different places can work on the same data, each on the platform that suits them.",
    constraints: ['Four device classes in one session', 'Large point clouds in real time', 'Non-specialist users'],
    approach: ['Real-time authoring system for point clouds and 3D geometry', 'Scenes synchronised with Netcode across desktop, VR, AR and MR, with a server and RPCs for shared authoring', 'One OpenXR / Unity URP code base for every platform, with 3D data exploration through the Immersive Analytics Toolkit', "Master's thesis: an expert study comparing the four platforms on navigation, data exploration and authoring"],
    mine: 'I built the authoring system and the Netcode scene sharing, and ran the expert study for my thesis.',
    result: 'In an expert study, mixed reality was rated best for navigation, authoring and data exploration, and 3D interfaces were preferred over 2D.',
    tags: ['Unity 3D', 'Netcode', 'Point clouds', 'MongoDB', 'Cross-platform'],
  },
  {
    id: 'mercedes', kicker: 'Automotive VR', title: 'Mercedes-Benz In-Car VR', platform: 'Pico Neo 3', year: '2022', org: 'Mercedes-Benz AG',
    image: 'img/projects/p2.webp', video: null, // TODO(brief §2.1)
    // text drawn over the still on its 3D screen
    overlay: { label: 'The view from the virtual car' },
    does: "Shows passengers in a VR headset a virtual forest during a real drive. The landscape follows the road the car is on, including its climbs and descents.",
    use: "Built for Mercedes-Benz research into how passengers can travel through virtual worlds while the car is moving.",
    constraints: ['Standalone headset', 'Any road network', 'Slopes that match the real road', 'Rendering in real time, with a forest full of detail'],
    approach: ['Procedural forest in Unity that recreates the mapped road around the real car in real time, with the Mapbox Maps SDK', 'Virtual car placed in the scene with the Mercedes-Benz VR SDK', 'Trees and grass placed automatically beside any road, with trees that sway in the wind', 'Climbs and descents taken from Mapbox elevation data, with C# scripts to make that data work with the VR SDK', 'Level of detail to keep it running in real time, with no visible loss of quality'],
    result: "It works on any road network and runs in real time, with no visible loss of quality from the optimisation.",
    mine: 'I built the landscape generation and the automatic placement, solved the mismatch between the map data and the VR SDK, and optimised the scene, during a five-month internship in the Augmented and Virtual Reality team.',
    tags: ['Unity 3D', 'C#', 'MB VR-SDK', 'Mapbox', 'LOD'],
  },
  {
    id: 'histocaching', kicker: 'AR · Cultural heritage', title: 'Histocaching: Geheim!', platform: 'Android · iOS', year: '2021 – 22', org: 'TU Dresden',
    links: [
      { label: 'Get it on the App Store', href: 'https://apps.apple.com/us/app/geheim-stasi-ander-tu-dresden/id1600862955' },
      { label: 'TU Dresden on the app', href: 'https://tu-dresden.de/tu-dresden/newsportal/news/geheim-stasi-an-der-tu-dresden' },
    ],
    image: 'img/projects/histocaching.webp', video: 'video/histocaching.mp4', full: 'video/histocaching-full.mp4', // user-flow video from the Histocaching II final presentation (08.10.2021)
    does: "A historical looking glass: hold up your phone and AR shows a building as it was in the past. Navigation leads you through a tour at real-world scale.",
    use: "Visitors walk it on the campus itself. Released on Android and iOS as Geheim!, about the Stasi at TU Dresden, made with the Stasi Records Archive Dresden and the university archive.",
    constraints: ['Outdoors, on everyday phones', 'Android and iOS from one code base', 'Archive material that needs context to make sense'],
    approach: ['Location-based histocaches that lead visitors from building to building', 'AR Foundation overlays historical views and archive documents on the buildings themselves', 'Walking routes and maps with Mapbox'],
    mine: 'I designed and developed the AR tours as part of a team, through to release on both platforms.',
    tags: ['Unity 3D', 'AR Foundation', 'Mapbox', 'Android', 'iOS'],
  },
]

// Other projects: still cards under the special projects (the case studies).
export const specialProjects = [
  { title: 'HomeSight', kind: 'Snap Spectacles AR glasses · Smart home', image: 'img/projects/homesight.webp',
    line: 'Shows the sounds of a smart home where they happen, puts the doorbell through as a live call, and controls every device with a pinch.',
    note: 'Lens Studio, TypeScript, Home Assistant, 3D Gaussian splats',
    link: { label: 'See the code', href: 'https://github.com/thepianist9/HomeSight' },
    credit: { label: 'Room scan: Walhar Gohar Mangi, CC BY 4.0', href: 'https://superspl.at/scene/3b3de8bc' } },
  { title: 'Veil AR', kind: 'Snap Spectacles AR glasses · 4D Gaussian splats', image: 'img/projects/veil-ar.webp',
    line: 'Image tracking finds a painting and brings it alive through the glasses. Pinch and pull, and its world steps out as a 3D scene.',
    note: 'Lens Studio, TypeScript, Python, SHARP (images to splats)' },
  { title: 'Mind Gardening', kind: 'WebXR · Gaussian splats', image: 'img/projects/mind-gardening.webp',
    line: 'Lets you walk through a real garden and plant in it, streamed as Gaussian splats to desktop, phone and VR from one codebase.',
    note: 'PlayCanvas, WebXR, JavaScript, Vite', link: { label: 'Open the demo', href: 'https://dist-dave99.vercel.app/' } },
  { title: 'The Encounter', kind: 'VR · Interactive story', image: 'img/projects/the-encounter.webp',
    line: 'Meet Alma, who died last year and lives on in a datacenter. A team project: I built the switching between Gaussian splat scans and the hand-dissolve effect.',
    note: 'Unity 6, Meta XR SDK, Gaussian splats, Ink', link: { label: 'Watch the trailer', href: 'https://drive.google.com/file/d/1294_Aur1dJdN-IhPKo_sijMOiJc6heG_/view?usp=sharing' } },
  { title: 'Immigration vs Emigration VR', kind: 'VR · Data visualisation', image: 'img/projects/p3.webp',
    line: "Lets you step inside Germany's immigration and emigration data on Meta Quest 2, so the patterns are easy to read.",
    note: 'Unity 3D, IATK, Blender', link: { label: 'See the code', href: 'https://github.com/thepianist9/ImmigrationVsEmigration_DeutschlandVR' } },
  { title: 'Bird Song Classification', kind: 'Machine learning · Audio', image: 'img/projects/p4.webp',
    line: 'Takes a recording of a bird song and classifies it, using a convolutional neural network on mel-spectrograms.',
    note: 'TensorFlow, Python' },
]

// The rest, as a list behind "View other projects".
export const archive = [
  { title: 'Number-plate recognition', image: 'img/projects/number-plate.webp', kind: 'Computer vision', line: 'OCR-based ANPR prototype for the Parkeze project.' },
  { title: 'HoloLens marker tracking', kind: 'AR + Computer vision', line: 'Custom markers found in 3D on the Microsoft HoloLens with YOLOv3 in Unity, at TU Dresden.' },
  { title: 'XR Talker', href: 'https://github.com/thepianist9/XRTalker', kind: 'XR + AI', line: 'Speak to a portrait and it answers, using speech recognition, a small language model and a generated voice.' },
  { title: 'Hybrid Spaces', href: 'https://github.com/thepianist9/HybridSpaces', image: 'img/projects/p5.webp', kind: 'AR + VR', line: 'A networked space between physical and digital, with live audio and video.' },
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
