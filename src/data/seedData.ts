import type {
  Artist,
  ArtistSubmission,
  CatalogueItem,
  ChannelSubscriber,
  Exhibition,
  NewsPost,
  Order,
  StudioProject,
} from '@/types/database';

export interface HeroShowcasePlate {
  id: string;
  title: string;
  artist: string;
  medium: string;
  description: string;
  imageUrl: string;
  linkTo: string;
  contextLabel: string;
  objectPosition?: string;
}

export const HERO_SHOWCASE_PLATES: HeroShowcasePlate[] = [
  {
    id: '01950000-0000-4000-8000-000000000001',
    title: 'UMPHAKATHI Group Exhibition',
    artist: '16 on Lerotholi · Langa, Cape Town',
    medium: 'Curated by Nqaba Shakes Mbolekwana',
    description:
      'Bringing together sixteen visual practitioners in Langa to imagine spaces of care, collective authorship, and creative possibility.',
    imageUrl: '/assets/archive/umphakathi-exhibition-07.jpg',
    linkTo: '/exhibitions/umphakathi-group-exhibition',
    contextLabel: 'Featured Exhibition',
    objectPosition: 'object-center',
  },
  {
    id: '01950000-0000-4000-8000-000000000002',
    title: 'UMPHAKATHI 2023 Playshops',
    artist: 'Peter Clarke Art Centre · Cape Town',
    medium: 'Playshop 2: Smoke Drawing with Ofentse Seshabela',
    description:
      'Hands-on candle flame and carbon-soot drawing studies led by Ofentse Seshabela as part of the seven-module UMPHAKATHI Artist Development Programme.',
    imageUrl: '/assets/archive/playshop-2-cover.jpg',
    linkTo: '/projects/umphakathi-2023',
    contextLabel: 'UMPHAKATHI Programme',
    objectPosition: 'object-center',
  },
  {
    id: '01950000-0000-4000-8000-000000000003',
    title: 'UMPHAKATHI at 16 on Lerotholi',
    artist: '16 Lerotholi Ave · Langa, Cape Town',
    medium: 'Group Exhibition Exterior & Sculpture',
    description:
      'Hosted in Langa, the oldest township in Cape Town, opening contemporary visual art onto the street and inviting community dialogue.',
    imageUrl: '/assets/archive/umphakathi-exhibition-12.jpg',
    linkTo: '/exhibitions/umphakathi-group-exhibition',
    contextLabel: 'Exhibition Archive',
    objectPosition: 'object-[50%_35%]',
  },
  {
    id: '01950000-0000-4000-8000-000000000004',
    title: 'Playshops',
    artist: 'UMPHAKATHI 2023 · Peter Clarke Art Centre',
    medium: 'Artist Development Programme',
    description:
      'Seven interdisciplinary Saturday workshops spanning cyanotype printing, smoke drawing, performance art, music production, 35mm film photography, graffiti art, and darkroom development.',
    imageUrl: '/assets/hero/hero-graffiti-mural.jpg',
    linkTo: '/projects/umphakathi-2023',
    contextLabel: 'UMPHAKATHI 2023',
    objectPosition: 'object-[50%_25%]',
  },
];

// All archive fallback records use strictly valid RFC-4122 UUIDs (zero string slug IDs)
export const SEED_EXHIBITIONS: Exhibition[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'umphakathi-group-exhibition',
    title: 'UMPHAKATHI Group Exhibition',
    subtitle: 'Curated by Nqaba Shakes Mbolekwana · 16 on Lerotholi',
    status: 'past',
    date_label: '20 August 2023',
    venue: '16 on Lerotholi, 16 Lerotholi Ave, Langa, Cape Town',
    curator: 'Nqaba Shakes Mbolekwana',
    overview:
      'UMPHAKATHI translates to community and is derived from the prefix "umu" and the adverb "phakathi" meaning to be in the centre. The artists in this show are anything but at the centre of the art world. Ofentse Seshabela recognises this and has created a space of care and community for young artists, bringing together visual practitioners working in varying mediums to share knowledge. Hosted in Langa, the oldest township in Cape Town, the exhibition asks: What do we imagine community to look like? What responsibility do we have towards each other as artists and people? How can we continue to foster spaces of possibility and resistance?',
    participating_artists: [
      'Amanda Botha',
      'Likhona Cophiso',
      'Nqaba Shakes Mbolekwana',
      'Lindisipho Gulwa',
      'Litha Mayiya',
      'Chandy Matinise',
      'Khanya Mlaladle',
      'Khanyi Mawayhi',
      'Senzo Tiko',
      'Sive Mraulana',
      'Sibulele Daki',
      'Boipelo Mpye',
      'Simthembile Mdzwana',
      'Jesse Kelly',
      'Ofentse Seshabela',
      'Sbusiso Songelwa',
    ],
    banner_url: '/assets/archive/umphakathi-poster.jpg',
    gallery_urls: [
      '/assets/archive/umphakathi-exhibition-07.jpg',
      '/assets/archive/umphakathi-exhibition-12.jpg',
      '/assets/archive/umphakathi-exhibition-06.jpg',
      '/assets/archive/umphakathi-exhibition-05.jpg',
      '/assets/archive/umphakathi-exhibition-01.jpg',
      '/assets/archive/umphakathi-exhibition-02.jpg',
      '/assets/archive/umphakathi-exhibition-03.jpg',
      '/assets/archive/umphakathi-exhibition-04.jpg',
      '/assets/archive/umphakathi-exhibition-08.jpg',
      '/assets/archive/umphakathi-exhibition-09.jpg',
      '/assets/archive/umphakathi-exhibition-10.jpg',
      '/assets/archive/umphakathi-exhibition-11.jpg',
      '/assets/archive/umphakathi-community.jpg',
      '/assets/archive/umphakathi-opening.jpg',
    ],
    youtube_url: 'https://youtu.be/yfiIMbMKrV4?feature=shared',
    archive_links: [
      { label: 'YouTube Exhibition Documentary', url: 'https://youtu.be/yfiIMbMKrV4?feature=shared' },
      { label: 'Instagram Archive — Opening Night', url: 'https://www.instagram.com/p/Cw7cGYdt5XZ/' },
      { label: 'Instagram Archive — Curatorial Views', url: 'https://www.instagram.com/p/Cw4mwd2NJPm/' },
      { label: 'Instagram Archive — Exhibition Details', url: 'https://www.instagram.com/p/Cwpdvqzt3Xm/' },
      { label: 'Instagram Archive — Community Dialogues', url: 'https://www.instagram.com/p/CwXeiZUtFCM/' },
    ],
    created_at: '2023-08-20T12:00:00Z',
  },
];

export const SEED_PROJECTS: StudioProject[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    slug: 'playshop-1-cyanotype-printing',
    programme: 'UMPHAKATHI – Artist Development Programme',
    sequence_number: 1,
    title: 'Playshop 1: Cyanotype Printing',
    facilitator: 'Khanyi Mawayhi',
    discipline: 'Alternative Printmaking & Cyanotype',
    date_label: 'Saturday, 14 January 2023',
    venue: 'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
    summary:
      'An introductory sun-printing playshop examining Prussian-blue cyanotype photograms, hand-drawn transparencies, and botanical composition.',
    facilitator_notes:
      'Khanyi Mawayhi guided the inaugural UMPHAKATHI cohort through coating archival cotton paper with light-sensitive iron-salt emulsion, staging layered objects and portraits in direct sunlight, and washing out luminous Prussian-blue impressions.',
    cover_url: '/assets/archive/playshop-1-cover.jpg',
    gallery_urls: [
      '/assets/archive/playshop-1-cover.jpg',
      '/assets/archive/playshop-1-cyanotypes.jpg',
      '/assets/archive/playshop-1-group.jpg',
      '/assets/archive/playshop-1-poster.jpg',
    ],
    archive_url: 'https://www.instagram.com/p/CnXYLQ7jowa/',
    created_at: '2023-01-14T10:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    slug: 'playshop-2-smoke-drawing',
    programme: 'UMPHAKATHI – Artist Development Programme',
    sequence_number: 2,
    title: 'Playshop 2: Smoke Drawing',
    facilitator: 'Ofentse Seshabela',
    discipline: 'Smoke Drawing & Experimental Mark-Making',
    date_label: 'Saturday, 21 January 2023',
    venue: 'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
    summary:
      'A hands-on studio investigation into candle flame, carbon soot deposits, and subtractive drawing led by Ofentse Seshabela.',
    facilitator_notes:
      'Sharing the material language central to his own exhibition practice, Ofentse Seshabela demonstrated how open flame deposits velvet carbon onto heavy paper, allowing artists to lift highlights and carve figurative silhouettes with brushes, erasers, and improvised implements.',
    cover_url: '/assets/archive/playshop-2-cover.jpg',
    gallery_urls: [
      '/assets/archive/playshop-2-cover.jpg',
      '/assets/archive/playshop-2-session.jpg',
      '/assets/archive/playshop-2-group.jpg',
      '/assets/archive/playshop-2-poster.jpg',
    ],
    archive_url: 'https://www.instagram.com/p/Cnop34-j3OK/',
    created_at: '2023-01-21T10:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    slug: 'playshop-3-performance-art',
    programme: 'UMPHAKATHI – Artist Development Programme',
    sequence_number: 3,
    title: 'Playshop 3: Performance Art',
    facilitator: 'Nasfa Ncanywa',
    discipline: 'Performance Art & Embodied Practice',
    date_label: 'Saturday, 28 January 2023',
    venue: 'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
    summary:
      'An embodied studio workshop focusing on breath, stillness, gesture, and the body as a site of visual and political storytelling.',
    facilitator_notes:
      'Nasfa Ncanywa opened the studio floor to live movement scores, vocal release, and collaborative spatial compositions—encouraging visual artists to think beyond static surfaces toward presence and duration.',
    cover_url: '/assets/archive/playshop-3-cover.jpg',
    gallery_urls: [
      '/assets/archive/playshop-3-cover.jpg',
      '/assets/archive/playshop-3-group.jpg',
      '/assets/archive/playshop-3-poster.jpg',
    ],
    archive_url: 'https://www.instagram.com/p/Cn6It40gTqt/',
    created_at: '2023-01-28T10:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    slug: 'playshop-4-music-production',
    programme: 'UMPHAKATHI – Artist Development Programme',
    sequence_number: 4,
    title: 'Playshop 4: Music Production',
    facilitator: 'Lindisipho Gulwa',
    discipline: 'Sound Design & Music Production',
    date_label: 'Saturday, 04 February 2023',
    venue: 'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
    summary:
      'Bridging visual art and acoustic culture through collaborative rhythm, vocal storytelling, and production fundamentals.',
    facilitator_notes:
      "Led by Lindisipho 'Bhele ka Langa' Gulwa, participants translated drawings and smoke studies produced in earlier playshops into sonic textures, spoken reflections, and layered rhythmic structures.",
    cover_url: '/assets/archive/playshop-4-cover.jpg',
    gallery_urls: [
      '/assets/archive/playshop-4-cover.jpg',
      '/assets/archive/playshop-4-session.jpg',
      '/assets/archive/playshop-4-group.jpg',
      '/assets/archive/playshop-4-poster.jpg',
    ],
    archive_url: 'https://www.instagram.com/p/CoM9KYLALW7/',
    created_at: '2023-02-04T10:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    slug: 'playshop-5-film-photography',
    programme: 'UMPHAKATHI – Artist Development Programme',
    sequence_number: 5,
    title: 'Playshop 5: Film Photography',
    facilitator: 'Nqaba Shakes Mbolekwana',
    discipline: '35mm Analogue Film Photography',
    date_label: 'Saturday, 11 February 2023',
    venue: 'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
    summary:
      'Shooting 35mm film in the field: deliberate framing, natural light metering, portraiture, and ethical visual archiving.',
    facilitator_notes:
      "Nqaba 'Shakes' Mbolekwana introduced participants to analogue cameras and the discipline of limited frames, guiding outdoor portrait studies and peer-to-peer documentation across Newlands.",
    cover_url: '/assets/archive/playshop-5-cover.jpg',
    gallery_urls: [
      '/assets/archive/playshop-5-cover.jpg',
      '/assets/archive/playshop-5-cameras.jpg',
      '/assets/archive/playshop-5-studio.jpg',
      '/assets/archive/playshop-5-session.jpg',
      '/assets/archive/playshop-5-poster.jpg',
    ],
    archive_url: 'https://www.instagram.com/p/CocB7VbgJ9U/',
    created_at: '2023-02-11T10:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    slug: 'playshop-6-graffiti-art',
    programme: 'UMPHAKATHI – Artist Development Programme',
    sequence_number: 6,
    title: 'Playshop 6: Graffiti Art',
    facilitator: 'Baddie Bailey',
    discipline: 'Graffiti, Aerosol & Public Muralism',
    date_label: 'Saturday, 18 February 2023',
    venue: 'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
    summary:
      'Large-scale aerosol control, letterform architecture, and collective outdoor mural painting with street artist Baddie Bailey.',
    facilitator_notes:
      'Moving outdoors onto monumental canvas banners, Baddie Bailey taught can pressure, colour gradients, and collaborative public composition—culminating in a shared UMPHAKATHI mural.',
    cover_url: '/assets/archive/playshop-6-cover.jpg',
    gallery_urls: [
      '/assets/archive/playshop-6-cover.jpg',
      '/assets/archive/playshop-6-banner.jpg',
      '/assets/archive/playshop-6-session.jpg',
      '/assets/archive/playshop-6-group.jpg',
      '/assets/archive/playshop-6-poster.jpg',
    ],
    archive_url: 'https://www.instagram.com/p/CouHjSWAc8T/',
    created_at: '2023-02-18T10:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222207',
    slug: 'playshop-7-film-photographs-development',
    programme: 'UMPHAKATHI – Artist Development Programme',
    sequence_number: 7,
    title: 'Playshop 7: Film Photographs Development',
    facilitator: 'Aniek Neiwenhuis',
    discipline: 'Darkroom Chemistry & Print Development',
    date_label: 'Saturday, 25 February 2023',
    venue: 'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
    summary:
      'Hands-on analogue darkroom processing: developing negatives, enlarging under safelight, chemical baths, and archival silver prints.',
    facilitator_notes:
      'Closing the seven-week UMPHAKATHI cycle, Aniek Neiwenhuis guided participants inside the darkroom to process and hand-print the 35mm rolls captured in Playshop 5.',
    cover_url: '/assets/archive/playshop-7-cover.jpg',
    gallery_urls: [
      '/assets/archive/playshop-7-cover.jpg',
      '/assets/archive/playshop-7-darkroom.jpg',
      '/assets/archive/playshop-7-prints.jpg',
      '/assets/archive/playshop-7-poster.jpg',
    ],
    archive_url: 'https://www.instagram.com/p/CpCtb1_gmyR/',
    created_at: '2023-02-25T10:00:00Z',
  },
];

export const SEED_ARTISTS: Artist[] = [
  // ARTISTS
  {
    id: '33333333-3333-4333-8333-333333333301',
    slug: 'ofentse-seshabela',
    name: 'Ofentse Seshabela',
    role: 'Visual Artist & Art Educator · Founder & Director',
    section: 'artist',
    disciplines: ['Smoke Drawing', 'Mixed Media', 'Painting', 'Art Education'],
    bio: 'Ofentse Seshabela is a Cape Town–based visual artist, art educator, and founder of Ofentse Seshabela Studio and Projects. Working with candle smoke, charcoal, and layered mixed media, his practice examines social memory, urban thresholds, and contemporary South African civic life. Previously represented by Eclectica Contemporary—where he presented two solo exhibitions and multiple group presentations—his work has been exhibited at FNB Art Joburg, Turbine Art Fair, and Investec Cape Town Art Fair.',
    portrait_url: '/assets/artists/ofentse-seshabela-portrait.jpg',
    catalogue_pdf_url: '',
    works: [],
    featured: true,
    sort_order: 1,
    created_at: '2023-01-01T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333302',
    slug: 'umphakathi-2023-artists',
    name: 'UMPHAKATHI 2023 Exhibiting Artists',
    role: 'Group Exhibition Cohort · 16 on Lerotholi',
    section: 'artist',
    disciplines: ['Printmaking', 'Smoke Drawing', 'Photography', 'Mixed Media'],
    bio: 'Sixteen emerging and collaborating Cape Town artists presented together in the UMPHAKATHI Group Exhibition at 16 on Lerotholi in Langa: Amanda Botha, Likhona Cophiso, Nqaba Shakes Mbolekwana, Lindisipho Gulwa, Litha Mayiya, Chandy Matinise, Khanya Mlaladle, Khanyi Mawayhi, Senzo Tiko, Sive Mraulana, Sibulele Daki, Boipelo Mpye, Simthembile Mdzwana, Jesse Kelly, Ofentse Seshabela, and Sbusiso Songelwa.',
    portrait_url: '/assets/artists/umphakathi-cohort.jpg',
    catalogue_pdf_url: '',
    works: [
      {
        title: 'UMPHAKATHI Installation View I',
        medium: '16 on Lerotholi, Langa, Cape Town',
        year: '2023',
        image_url: '/assets/archive/umphakathi-exhibition-07.jpg',
      },
      {
        title: 'UMPHAKATHI Installation View II',
        medium: '16 on Lerotholi, Langa, Cape Town',
        year: '2023',
        image_url: '/assets/archive/umphakathi-exhibition-04.jpg',
      },
      {
        title: 'UMPHAKATHI Installation View III',
        medium: '16 on Lerotholi, Langa, Cape Town',
        year: '2023',
        image_url: '/assets/archive/umphakathi-exhibition-06.jpg',
      },
      {
        title: 'Cyanotype Cohort Studies',
        medium: 'Solar cyanotype on cotton paper',
        year: '2023',
        image_url: '/assets/archive/playshop-1-cover.jpg',
      },
    ],
    featured: false,
    sort_order: 2,
    created_at: '2023-08-20T00:00:00Z',
  },

  // FACILITATORS (All 7 Playshop posters preserved intact here)
  {
    id: '33333333-3333-4333-8333-333333333311',
    slug: 'khanyi-mawayhi',
    name: 'Khanyi Mawayhi',
    role: 'Playshop 1 Facilitator · Cyanotype Printing',
    section: 'facilitator',
    disciplines: ['Cyanotype Printing', 'Alternative Printmaking'],
    bio: 'Cape Town visual artist and printmaker specialising in solar cyanotype processes and tactile photographic impressions. Exhibited in the UMPHAKATHI Group Exhibition at 16 on Lerotholi.',
    portrait_url: '/assets/archive/playshop-1-poster.jpg',
    featured: false,
    sort_order: 11,
    created_at: '2023-01-14T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333312',
    slug: 'ofentse-seshabela-facilitator',
    name: 'Ofentse Seshabela',
    role: 'Playshop 2 Facilitator · Smoke Drawing',
    section: 'facilitator',
    disciplines: ['Smoke Drawing', 'Experimental Mark-Making'],
    bio: 'Practising visual artist and founder of Ofentse Seshabela Studio and Projects. Facilitated UMPHAKATHI Playshop 2 introducing emerging artists to flame and carbon-soot drawing.',
    portrait_url: '/assets/archive/playshop-2-poster.jpg',
    featured: false,
    sort_order: 12,
    created_at: '2023-01-21T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333313',
    slug: 'nasfa-ncanywa',
    name: 'Nasfa Ncanywa',
    role: 'Playshop 3 Facilitator · Performance Art',
    section: 'facilitator',
    disciplines: ['Performance Art', 'Embodied Movement'],
    bio: 'Multidisciplinary performance artist investigating presence, voice, and spatial storytelling. Facilitated the UMPHAKATHI Performance Art Playshop at Peter Clarke Art Centre.',
    portrait_url: '/assets/archive/playshop-3-poster.jpg',
    featured: false,
    sort_order: 13,
    created_at: '2023-01-28T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333314',
    slug: 'lindisipho-gulwa',
    name: 'Lindisipho Gulwa',
    role: 'Playshop 4 Facilitator · Music Production',
    section: 'facilitator',
    disciplines: ['Music Production', 'Sound Design', 'Visual Arts'],
    bio: "Known as 'Bhele ka Langa', Lindisipho Gulwa bridges contemporary sound production and visual arts education. Exhibited in the UMPHAKATHI Group Exhibition in Langa.",
    portrait_url: '/assets/archive/playshop-4-poster.jpg',
    featured: false,
    sort_order: 14,
    created_at: '2023-02-04T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333315',
    slug: 'nqaba-shakes-facilitator',
    name: 'Nqaba Shakes Mbolekwana',
    role: 'Playshop 5 Facilitator · Film Photography',
    section: 'facilitator',
    disciplines: ['Film Photography', 'Visual Archiving'],
    bio: 'Cape Town analogue photographer guiding emerging practitioners through 35mm camera craft, natural light portraiture, and visual storytelling.',
    portrait_url: '/assets/archive/playshop-5-poster.jpg',
    featured: false,
    sort_order: 15,
    created_at: '2023-02-11T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333316',
    slug: 'baddie-bailey',
    name: 'Baddie Bailey',
    role: 'Playshop 6 Facilitator · Graffiti Art',
    section: 'facilitator',
    disciplines: ['Graffiti Art', 'Aerosol Muralism', 'Typography'],
    bio: 'Cape Town graffiti artist and muralist working across public letterforms, layered aerosol canvases, and collaborative youth workshops.',
    portrait_url: '/assets/archive/playshop-6-poster.jpg',
    featured: false,
    sort_order: 16,
    created_at: '2023-02-18T00:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333317',
    slug: 'aniek-neiwenhuis',
    name: 'Aniek Neiwenhuis',
    role: 'Playshop 7 Facilitator · Photo Developing',
    section: 'facilitator',
    disciplines: ['Darkroom Development', 'Silver Gelatin Printing', 'Analogue Film'],
    bio: 'Analogue darkroom specialist and educator dedicated to preserving hands-on film processing and traditional photographic printmaking with emerging South African artists.',
    portrait_url: '/assets/archive/playshop-7-poster.jpg',
    featured: false,
    sort_order: 17,
    created_at: '2023-02-25T00:00:00Z',
  },

  // CURATORS
  {
    id: '33333333-3333-4333-8333-333333333321',
    slug: 'nqaba-shakes',
    name: 'Nqaba Shakes',
    role: 'Curator · UMPHAKATHI Group Exhibition',
    section: 'curator',
    disciplines: ['Exhibition Curation', 'Curatorial Writing', 'Community Archiving'],
    bio: 'Nqaba Shakes (Nqaba Shakes Mbolekwana) is a Cape Town curator and photographer who curated the UMPHAKATHI Group Exhibition at 16 on Lerotholi in Langa. His curatorial work centres spaces of care, collective authorship, and creative possibility for emerging South African artists.',
    portrait_url: '/assets/archive/playshop-5-studio.jpg',
    featured: true,
    sort_order: 21,
    created_at: '2023-08-20T00:00:00Z',
  },
];

// Storefront cleared of placeholder/demo items; ready for live uploads via /admin
export const SEED_CATALOGUE: CatalogueItem[] = [];

export const SEED_NEWS_POSTS: NewsPost[] = [
  {
    id: '44444444-4444-4444-8444-444444444401',
    title: 'UMPHAKATHI — Call for Visual Artists',
    category: 'open_call',
    summary:
      'UMPHAKATHI, an initiative by Ofentse Seshabela Studio and Projects, invites applications from aspiring, emerging, self-taught, and community-based visual artists based in Cape Town.',
    details:
      'Programme offers practical art workshops (Playshops), mentorship from established practising artists, materials and creative resources, a fixed monthly participation stipend, development of an individual body of work, and participation in a curated group exhibition. Disciplines include Drawing, Painting, Printmaking, Photography, Performance Art, Spray Painting, Mural Art, and Ceramics. Programme dates: 9 January – 27 March 2027.',
    poster_url: '/assets/news/call-visual-artists-cover.jpg',
    secondary_poster_url: '/assets/news/call-visual-artists-details.jpg',
    application_url: 'https://forms.gle/1Up6DDmUb5GDX2WM7',
    opens_label: '1 December 2026',
    deadline_label: '5 January 2027',
    location: 'Cape Town',
    published: true,
    sort_order: 1,
    created_at: '2026-12-01T09:00:00Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444402',
    title: 'We Are Hiring: Content Creator & Digital Communications Assistant',
    category: 'job_opportunity',
    summary:
      'Ofentse Seshabela Studio and Projects is seeking a creative, digitally skilled individual passionate about visual storytelling, contemporary art, and social media to document and promote UMPHAKATHI.',
    details:
      'Key responsibilities include creating and managing social media content, photographing and filming artists, artworks, workshops and exhibitions, producing reels and digital campaigns, managing studio platforms, and documenting the UMPHAKATHI Artist Development Programme.',
    poster_url: '/assets/news/hiring-content-creator-cover.jpg',
    secondary_poster_url: '/assets/news/hiring-content-creator-details.jpg',
    application_url: 'https://forms.gle/ns8sBMFWfddG5Z8eA',
    opens_label: '1 December 2026',
    deadline_label: '5 January 2027',
    location: 'Cape Town',
    published: true,
    sort_order: 2,
    created_at: '2026-12-01T08:50:00Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444403',
    title: 'We Are Hiring: Arts Programme Administrator',
    category: 'job_opportunity',
    summary:
      'Seeking an organised, resourceful, and detail-oriented individual to support the administration and coordination of studio programmes, exhibitions, and creative projects.',
    details:
      'Key responsibilities include administrative support for studio programmes, coordinating workshop schedules and meetings, maintaining artist and participant records, assisting with exhibition planning and procurement, preparing reports and minutes, and maintaining financial documentation.',
    poster_url: '/assets/news/hiring-arts-administrator-cover.jpg',
    secondary_poster_url: '/assets/news/hiring-arts-administrator-details.jpg',
    application_url: 'https://forms.gle/et98LrxugykxuaC9A',
    opens_label: '1 December 2026',
    deadline_label: '5 January 2027',
    location: 'Cape Town',
    published: true,
    sort_order: 3,
    created_at: '2026-12-01T08:40:00Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444404',
    title: 'We Are Hiring: Videographer & Visual Storyteller',
    category: 'job_opportunity',
    summary:
      'Looking for a creative and technically skilled videographer with a passion for contemporary art, documentary filmmaking, and visual storytelling to document studio exhibitions and programmes.',
    details:
      'Key responsibilities include filming and documenting exhibitions, workshops and artistic activities, producing short documentaries and artist profile videos, conducting artist interviews, editing digital campaigns, operating camera/lighting/sound gear, and maintaining the studio audiovisual archive.',
    poster_url: '/assets/news/hiring-videographer-cover.jpg',
    secondary_poster_url: '/assets/news/hiring-videographer-details.jpg',
    application_url: 'https://forms.gle/NiJxNBpbSN9TNUvh6',
    opens_label: '1 December 2026',
    deadline_label: '5 January 2027',
    location: 'Cape Town',
    published: true,
    sort_order: 4,
    created_at: '2026-12-01T08:30:00Z',
  },
];

export const SEED_SUBSCRIBERS: ChannelSubscriber[] = [];
export const SEED_SUBMISSIONS: ArtistSubmission[] = [];
export const SEED_ORDERS: Order[] = [];
