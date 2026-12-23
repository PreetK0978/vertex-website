/* =====================================================================
   VERTEX — shared content data (used by the browser AND by build.mjs)
   Facts verified 22 Dec 2026 — see reports/Jaipur campus photos and design.md.
   Photos are real campus photographs:
     • official-site images — rights belong to each university (permission needed before publishing)
     • Wikimedia Commons images — CC BY-SA 4.0 / Free Art License, credited below
   ===================================================================== */
(function (root) {
  const P = 'assets/campus/';

  const UNIVERSITIES = [
    {
      code: 'VGU', slug: 'vgu',
      name: 'Vivekananda Global University', short: 'VGU',
      value: 'Vivekananda Global University (VGU), Jaipur',
      area: 'Jagatpura, Jaipur',
      address: 'Sector-36, Sisyawas, NRI Road, Jagatpura, Jaipur 303012',
      est: '2012',
      naac: 'A+',
      badge: 'NAAC A+ Accredited',
      tagline: 'Design-led, entrepreneurial and future-facing.',
      description: 'Established in 2012 under Rajasthan Act 11 of 2012, VGU is a UGC-recognised private university on a landscaped campus off NRI Road, Jagatpura. It is known for design, architecture, agriculture, law and entrepreneurship programmes alongside engineering and management.',
      highlights: [
        ['Recognition', 'UGC-recognised · NAAC A+ (as published by the university)'],
        ['Established', '2012 · Rajasthan Act 11 of 2012'],
        ['Known for', 'Design, architecture, agriculture, law, entrepreneurship'],
        ['Campus life', 'Residential hostels, sports arena, innovation hub']
      ],
      programs: ['B.Tech', 'MBA', 'Law (BA/BBA LL.B)', 'Design (B.Des)', 'Agriculture', 'Pharmacy'],
      website: 'https://vgu.ac.in',
      hero: { src: P + 'vgu-hero.webp', w: 1400, h: 917, alt: 'Main academic building of Vivekananda Global University, Jaipur' },
      gallery: [
        { src: P + 'vgu-academic.webp', alt: 'VGU academic block with columned porch' },
        { src: P + 'vgu-hostel.webp', alt: 'VGU hostel towers' },
        { src: P + 'vgu-lounge.webp', alt: 'VGU hostel lounge' },
        { src: P + 'vgu-sports.webp', alt: 'Students playing basketball at the VGU sports arena' }
      ],
      credit: 'Photos: vgu.ac.in'
    },
    {
      code: 'JECRC', slug: 'jecrc',
      name: 'JECRC University', short: 'JECRC',
      value: 'JECRC University, Jaipur',
      area: 'Sitapura, Jaipur',
      address: 'Plot IS-2036 to 2039, Ramchandrapura Industrial Area, Vidhani, Sitapura Extension, Jaipur 303905',
      est: '2012',
      naac: 'B+',
      badge: 'Engineering & IT Focus',
      tagline: 'Technology-first, with a lively red-brick campus.',
      description: 'Established in 2012 and recognised under UGC Sections 2(f) and 12(B), JECRC University occupies a 32-acre red-brick and sandstone campus in Sitapura Extension. Its strength is engineering and computing, supported by an active placement cell and student-club culture.',
      highlights: [
        ['Recognition', 'UGC 2(f) & 12(B) · NAAC B+ (per university public disclosure)'],
        ['Established', '2012 · 32-acre campus'],
        ['Placements', '1,300+ offers in 2026-27 (university-reported)'],
        ['Known for', 'B.Tech CSE / AI, BCA, BBA, MBA']
      ],
      programs: ['B.Tech (CSE / AI)', 'BCA', 'BBA', 'MBA', 'Sciences'],
      website: 'https://jecrcuniversity.edu.in',
      hero: { src: P + 'jecrc-9843.webp', w: 400, h: 350, alt: 'JECRC University red-brick academic block lit up at blue hour' },
      gallery: [
        { src: P + 'jecrc-lawn.jpg', alt: 'Students on the central lawn of JECRC University' },
        { src: P + 'jecrc-9842.webp', alt: 'Carved sandstone JECRC arch' },
        { src: P + 'jecrc-9845.webp', alt: 'Wide lawn and campus skyline at JECRC University' },
        { src: P + 'jecrc-9848.webp', alt: 'Students studying together at JECRC University' },
        { src: P + 'jecrc-lab.jpg', alt: 'Students in a JECRC University laboratory' }
      ],
      credit: 'Photos: jecrcuniversity.edu.in'
    },
    {
      code: 'SGVU', slug: 'sgvu',
      name: 'Suresh Gyan Vihar University', short: 'SGVU',
      value: 'Suresh Gyan Vihar University (SGVU), Jaipur',
      area: 'Jagatpura, Jaipur',
      address: 'Gyan Vihar Marg, Jagatpura, Jaipur 302017',
      est: '2008',
      naac: 'A+',
      badge: 'NAAC A+ · 2nd Cycle (2024)',
      tagline: 'Research, pharmacy and innovation at its core.',
      description: 'Founded in 2008 under Rajasthan Act 16 of 2008, SGVU is a UGC-listed private university in Jagatpura. It was re-accredited NAAC A+ (CGPA 3.32) in its second cycle in 2024 and is recognised for pharmacy, engineering, research and its startup incubator.',
      highlights: [
        ['Recognition', 'UGC 2(f) · NAAC A+, 2nd cycle, May 2024 (CGPA 3.32)'],
        ['Established', '2008 · Rajasthan Act 16 of 2008'],
        ['Known for', 'Pharmacy, engineering, research & Ph.D'],
        ['Innovation', 'Campus incubator with a Startup India Seed Fund–backed startup']
      ],
      programs: ['Pharmacy (B.Pharm)', 'Engineering', 'Research & Ph.D', 'MBA / BBA'],
      website: 'https://www.gyanvihar.org',
      hero: { src: P + 'sgvu-main.jpg', w: 1920, h: 1040, alt: 'Main building of Suresh Gyan Vihar University with curved glass centre and lawn' },
      gallery: [
        { src: P + 'sgvu-twin.jpg', alt: 'Twin towers at Suresh Gyan Vihar University' },
        { src: P + 'sgvu-circular.jpg', alt: 'Circular building at Suresh Gyan Vihar University' },
        { src: P + 'sgvu-campus.webp', alt: 'Gyan Vihar circular academic building' }
      ],
      credit: 'Photos: Jaipursharma / Wikimedia Commons (CC BY-SA 4.0); gyanvihar.org'
    },
    {
      code: 'NIMS', slug: 'nims',
      name: 'NIMS University', short: 'NIMS',
      value: 'NIMS University, Jaipur',
      area: 'Jaipur–Delhi Highway',
      address: 'Dr. B.S. Tomar City, Jaipur–Delhi Highway, Jaipur 303121',
      est: '2008',
      naac: null,
      badge: 'Medical & Healthcare Sciences Hub',
      tagline: 'A medical township with its own teaching hospital.',
      description: 'Established in 2008 under the NIMS University Rajasthan, Jaipur Act, NIMS is a large health-sciences campus on the Jaipur–Delhi Highway. It houses a medical college with a teaching hospital, a dental college, and schools of nursing, pharmacy, physiotherapy and allied health.',
      highlights: [
        ['Approvals', 'NMC, PCI, BCI, INC, DCI and COA (as listed by the university)'],
        ['Established', '2008 · NIMS University Rajasthan, Jaipur Act'],
        ['Known for', 'MBBS, BDS, nursing, pharmacy, physiotherapy'],
        ['Clinical exposure', 'Attached teaching hospital on campus']
      ],
      programs: ['Medical (MBBS)', 'Dental (BDS)', 'Nursing', 'Pharmacy', 'Physiotherapy', 'Engineering'],
      website: 'https://nimsuniversity.org',
      hero: { src: P + 'nims-gate.jpg', w: 960, h: 2133, alt: 'NIMS University entrance pylon with the university crest', position: '50% 22%' },
      gallery: [
        { src: P + 'nims-life-3.webp', alt: 'Students at NIMS University' },
        { src: P + 'nims-life-1.webp', alt: 'A student on the NIMS University campus' }
      ],
      credit: 'Photos: TrikityTikki / Wikimedia Commons (CC BY-SA 4.0); nimsuniversity.org'
    },
    {
      code: 'JNU', slug: 'jnu',
      name: 'Jaipur National University', short: 'JNU',
      value: 'Jaipur National University (JNU), Jaipur',
      area: 'Jagatpura, Jaipur',
      address: 'Jaipur-Agra Bypass, near New RTO Office, Jagatpura, Jaipur 302017',
      est: '2007',
      naac: 'A+',
      badge: 'UGC-recognised · NAAC A+',
      tagline: 'Multidisciplinary, with its own medical institute.',
      description: 'Founded on 22 October 2007, Jaipur National University is a multidisciplinary university in Jagatpura, re-accredited NAAC A+ in 2024. Its campus includes the JNU Institute for Medical Sciences and Research Centre with JNU Hospital, moot courts and media studios.',
      highlights: [
        ['Recognition', 'UGC-recognised · NAAC A+ (2024)'],
        ['Established', '22 October 2007'],
        ['Medical institute', 'JNU Institute for Medical Sciences & Research Centre, JNU Hospital'],
        ['Known for', 'Medical, law, media, engineering, management']
      ],
      programs: ['Medical', 'Engineering', 'Law', 'Management', 'Media Studies', 'Nursing'],
      website: 'https://www.jnujaipur.ac.in',
      hero: { src: P + 'jnu-4.webp', w: 638, h: 572, alt: 'Curved red-sandstone main building of Jaipur National University with fountains' },
      gallery: [
        { src: P + 'jnu-8.webp', alt: 'Jaipur National University main building lit at night' },
        { src: P + 'jnu-7.webp', alt: 'JNU Institute for Medical Sciences and Research Centre' },
        { src: P + 'jnu-1.webp', alt: 'Aerial view of students gathered in the JNU amphitheatre' },
        { src: P + 'jnu-3.webp', alt: 'Media studies students with a video camera at JNU' },
        { src: P + 'jnu-6.webp', alt: 'Modern academic blocks at JNU' }
      ],
      credit: 'Photos: jnujaipur.ac.in'
    }
  ];

  const UNIVERSITY_OPTIONS = [
    ['Vivekananda Global University (VGU), Jaipur', 'Vivekananda Global University (VGU) — Jaipur'],
    ['JECRC University, Jaipur', 'JECRC University — Jaipur'],
    ['Suresh Gyan Vihar University (SGVU), Jaipur', 'Suresh Gyan Vihar University (SGVU) — Jaipur'],
    ['NIMS University, Jaipur', 'NIMS University — Jaipur'],
    ['Jaipur National University (JNU), Jaipur', 'Jaipur National University (JNU) — Jaipur'],
    ['Lovely Professional University (LPU), Punjab', 'Lovely Professional University (LPU) — Punjab'],
    ['Graphic Era University, Dehradun', 'Graphic Era University — Dehradun'],
    ['Dev Bhoomi Uttarakhand University (DBUU), Dehradun', 'Dev Bhoomi Uttarakhand University (DBUU) — Dehradun'],
    ['Amity University, Jaipur', 'Amity University — Jaipur'],
    ['Amity University, Gurugram', 'Amity University — Gurugram'],
    ['Amity University, Noida', 'Amity University — Noida'],
    ['IILM University, Gurugram / Greater Noida', 'IILM University — Gurugram / Greater Noida'],
    ['Need Help Deciding', 'Not Sure — Help Me Choose']
  ];

  const DISCIPLINES = [
    { key: 'Engineering (B.Tech)', short: 'Engineering', icon: 'cpu', blurb: 'Computer science, AI, civil, mechanical and robotics — with labs, workshops and campus recruitment.', image: P + 'jecrc-lab.jpg' },
    { key: 'Management (MBA/BBA)', short: 'Management', icon: 'trend', blurb: 'Case-led MBA and BBA programmes with internships, mentoring and specialisations.', image: P + 'jecrc-9848.webp' },
    { key: 'Medical & Pharmacy', short: 'Medical & Pharmacy', icon: 'steth', blurb: 'MBBS, BDS, nursing and pharmacy at campuses with attached teaching hospitals.', image: P + 'jnu-7.webp' },
    { key: 'Computer Apps (BCA/MCA)', short: 'Computer Apps', icon: 'code', blurb: 'BCA and MCA built around full-stack development, cloud and cyber security.', image: P + 'jecrc-9841.webp' },
    { key: 'Law', short: 'Law', icon: 'scale', blurb: 'Integrated BA/BBA LL.B and LL.B/LL.M with moot courts and legal-aid clinics.', image: P + 'jnu-2.webp' }
  ];

  const COURSES = [
    { title: 'B.Tech Computer Science (AI, ML & Cloud)', category: 'Engineering (B.Tech)', duration: '4 Years · Full-Time', icon: 'cpu', description: 'Industry-integrated curriculum featuring hands-on coding bootcamps, cloud labs, and campus recruitment.', unis: ['JECRC', 'VGU', 'SGVU', 'JNU', 'NIMS'] },
    { title: 'B.Tech Civil, Mechanical & Robotics', category: 'Engineering (B.Tech)', duration: '4 Years · Full-Time', icon: 'cog', description: 'Core engineering degrees backed by CAD/CAM workshops, smart infrastructure labs, and PSU/core company tie-ups.', unis: ['VGU', 'SGVU', 'JECRC', 'NIMS', 'JNU'] },
    { title: 'MBA (Finance, Marketing, HR & Analytics)', category: 'Management (MBA/BBA)', duration: '2 Years · Dual Specialization', icon: 'trend', description: 'Case-study driven management program with corporate mentorship, summer internships, and leadership summits.', unis: ['VGU', 'JECRC', 'JNU', 'SGVU', 'NIMS'] },
    { title: 'BBA (Global Business & Entrepreneurship)', category: 'Management (MBA/BBA)', duration: '3 Years · Honours Available', icon: 'briefcase', description: 'Build strong foundations in corporate finance, digital marketing, startup incubation, and business communication.', unis: ['JECRC', 'VGU', 'JNU', 'SGVU'] },
    { title: 'MBBS, BDS & Allied Health Sciences', category: 'Medical & Pharmacy', duration: '4.5–5.5 Years · Clinical Training', icon: 'steth', description: 'Medical & dental programs attached to multi-specialty teaching hospitals for intensive clinical exposure.', unis: ['NIMS', 'JNU'] },
    { title: 'B.Pharm & D.Pharm (PCI Approved)', category: 'Medical & Pharmacy', duration: '2–4 Years · Research Labs', icon: 'flask', description: 'Pharmaceutical sciences focused on clinical pharmacology, formulation R&D, and placements in pharma companies.', unis: ['SGVU', 'NIMS', 'VGU', 'JNU'] },
    { title: 'BCA (Cyber Security & Full-Stack Dev)', category: 'Computer Apps (BCA/MCA)', duration: '3 Years · Industry Certified', icon: 'code', description: 'Skill-first software degree covering Python, React, cloud architecture, and ethical hacking.', unis: ['JECRC', 'VGU', 'SGVU', 'JNU', 'NIMS'] },
    { title: 'MCA (Master of Computer Applications)', category: 'Computer Apps (BCA/MCA)', duration: '2 Years · Tech Leadership', icon: 'terminal', description: 'Advanced postgraduate computing program tailored for software engineering and data architect roles.', unis: ['JECRC', 'VGU', 'SGVU', 'JNU'] },
    { title: 'BA LL.B / BBA LL.B (Integrated 5-Year)', category: 'Law', duration: '5 Years · BCI Approved', icon: 'scale', description: 'Integrated legal studies featuring moot court competitions, legal aid clinics, and judicial coaching.', unis: ['VGU', 'JNU', 'JECRC', 'NIMS'] },
    { title: 'LL.B (3-Year) & LL.M', category: 'Law', duration: '1–3 Years · Postgraduate/Grad', icon: 'gavel', description: 'Specialized programs in Corporate Law, Constitutional Law, and Intellectual Property Rights for aspiring advocates.', unis: ['VGU', 'JNU', 'NIMS'] }
  ];

  const JAIPUR = [
    { src: P + 'jaipur-hawa-mahal.jpg', name: 'Hawa Mahal', credit: 'Chainwit. / Wikimedia Commons, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:East_facade_Hawa_Mahal_Jaipur_from_ground_level_(July_2022)_-_img_01.jpg' },
    { src: P + 'jaipur-jal-mahal.jpg', name: 'Jal Mahal', credit: 'A.Savin / Wikimedia Commons, Free Art License', page: 'https://commons.wikimedia.org/wiki/File:Jaipur_03-2016_39_Jal_Mahal_-_Water_Palace.jpg' },
    { src: P + 'jaipur-albert-hall.jpg', name: 'Albert Hall Museum', credit: 'Ajit Kumar Majhi / Wikimedia Commons, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Albert_Hall_(_Jaipur_).jpg' },
    { src: P + 'jaipur-patrika-gate.jpg', name: 'Patrika Gate', credit: 'Bibhas87 / Wikimedia Commons, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Patrika_Gate,_Jawahar_Circle,_Jaipur.jpg' }
  ];

  const CREDITS = [
    ['Suresh Gyan Vihar University — main building, twin towers, circular building', 'Jaipursharma / Wikimedia Commons, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:MainBuildingSGVU.jpg'],
    ['NIMS University — entrance pylon', 'TrikityTikki / Wikimedia Commons, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:NIMS_University.jpg'],
    ...JAIPUR.map((j) => [j.name + ', Jaipur', j.credit, j.page]),
    ['VGU, JECRC, JNU, NIMS (campus life) and SGVU (circular building) photographs', 'Courtesy of each university’s official website (rights reserved by the university)', '']
  ];

  // Background sliders (gate + hero)
  const SLIDES = [
    { src: P + 'sgvu-main.jpg', caption: 'Suresh Gyan Vihar University' },
    { src: P + 'vgu-hero.webp', caption: 'Vivekananda Global University' },
    { src: P + 'jnu-8.webp', caption: 'Jaipur National University' },
    { src: P + 'jecrc-9843.webp', caption: 'JECRC University' },
    { src: P + 'jaipur-albert-hall.jpg', caption: 'Jaipur — the city of your campus' }
  ];

  const data = { UNIVERSITIES, UNIVERSITY_OPTIONS, DISCIPLINES, COURSES, JAIPUR, CREDITS, SLIDES };
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.VERTEX = data;
})(typeof window !== 'undefined' ? window : globalThis);
