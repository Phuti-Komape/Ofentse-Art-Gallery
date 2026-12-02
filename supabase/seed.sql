-- =============================================================================
-- Ofentse Seshabela Studio and Projects (OSSP) — Initial Seed Data
-- Run after 001_ossp_schema.sql to populate exhibitions, playshops, artists,
-- and studio artworks/merchandise.
-- =============================================================================

insert into public.exhibitions (slug, title, subtitle, status, date_label, venue, curator, overview, participating_artists, banner_url, gallery_urls, youtube_url, archive_links)
values
(
  'genesis',
  'Genesis',
  'Inaugural Group Exhibition',
  'current',
  'Seasonal Showcase · Cape Town',
  '101 Plein Street, Cape Town',
  'Ofentse Seshabela',
  'The studio''s inaugural group exhibition, Genesis, brought together established and emerging artists as an introduction to the organisation''s curatorial direction and collaborative ethos. Conceived under OSSP''s adaptable, project-led model, Genesis establishes a dialogue between material experimentation, lived Cape Town geographies, and sustainable artistic practice.',
  array['Ofentse Seshabela', 'Khanyi Mawayhi', 'Nqaba Shakes Mbolekwana', 'Nasfa Ncanywa', 'Lindisipho Gulwa', 'Baddie Bailey', 'Aniek Nieuwenhuis'],
  '/assets/artworks/asina-mali-supermarket.jpg',
  array[
    '/assets/artworks/asina-mali-supermarket.jpg',
    '/assets/artworks/silhouettes-in-smoke.jpg',
    '/assets/artworks/formation-in-soot.jpg',
    '/assets/artworks/township-lines.jpg'
  ],
  '',
  '[{"label":"Studio Overview","url":"/about"}]'::jsonb
),
(
  'umphakathi-group-exhibition',
  'Umphakathi Group Exhibition',
  'Artist Development Showcase at 16 on Lerotholi',
  'past',
  '20 August 2023',
  '16 on Lerotholi, 16 Lerotholi Ave, Langa, Cape Town',
  'Nqaba Shakes Mbolekwana',
  'Umphakathi translates to community and is derived from the prefix "umu" and the adverb "phakathi" meaning to be in the centre. The artists in this show are anything but at the centre of the art world. Ofentse Seshabela recognises this and has created a space of care and community for young artists, bringing together visual practitioners working in varying mediums to share knowledge. Hosted in Langa, the oldest township in Cape Town, the exhibition asks: What do we imagine community to look like? What responsibility do we have towards each other as artists and people? How can we continue to foster spaces of possibility and resistance?',
  array[
    'Amanda Botha', 'Likhona Cophiso', 'Nqaba Shakes Mbolekwana', 'Lindisipho Gulwa',
    'Litha Mayiya', 'Chandy Matinise', 'Khanya Mlaladle', 'Khanyi Mawayhi',
    'Senzo Tiko', 'Sive Mraulana', 'Sibulele Daki', 'Boipelo Mpye',
    'Simthembile Mdzwana', 'Jesse Kelly', 'Ofentse Seshabela', 'Sbusiso Songelwa'
  ],
  '/assets/archive/umphakathi-install-1.jpg',
  array[
    '/assets/archive/umphakathi-poster.jpg',
    '/assets/archive/umphakathi-window.jpg',
    '/assets/archive/umphakathi-install-1.jpg',
    '/assets/archive/umphakathi-install-2.jpg',
    '/assets/archive/umphakathi-install-3.jpg',
    '/assets/archive/umphakathi-install-4.jpg',
    '/assets/archive/umphakathi-install-5.jpg',
    '/assets/archive/umphakathi-install-6.jpg',
    '/assets/archive/umphakathi-install-7.jpg',
    '/assets/archive/umphakathi-install-8.jpg',
    '/assets/archive/umphakathi-community.jpg',
    '/assets/archive/umphakathi-opening.jpg'
  ],
  'https://youtu.be/yfiIMbMKrV4?feature=shared',
  '[
    {"label":"Exhibition Documentary (YouTube)","url":"https://youtu.be/yfiIMbMKrV4?feature=shared"},
    {"label":"Opening Archive I","url":"https://www.instagram.com/p/Cw7cGYdt5XZ/"},
    {"label":"Opening Archive II","url":"https://www.instagram.com/p/Cw4mwd2NJPm/"},
    {"label":"Gallery Walkthrough","url":"https://www.instagram.com/p/Cwpdvqzt3Xm/"},
    {"label":"Artist Reflections","url":"https://www.instagram.com/p/CwXeiZUtFCM/"}
  ]'::jsonb
)
on conflict (slug) do nothing;

insert into public.projects (slug, programme, sequence_number, title, facilitator, discipline, date_label, venue, summary, facilitator_notes, cover_url, gallery_urls, archive_url)
values
(
  'playshop-1-cyanotype-printing',
  'UMphakathi – Artist Development Programme',
  1,
  'Playshop 1: Cyanotype Printing',
  'Khanyi Mawayhi',
  'Alternative Printmaking & Cyanotype',
  'Saturday, 14 January 2023',
  'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
  'An introductory photographic printmaking playshop exploring Prussian-blue sun prints, photograms, and botanical and portrait negatives.',
  'Khanyi Mawayhi guided emerging artists through hand-coating paper with light-sensitive iron salts, composing tactile objects and drawn transparencies, and exposing plates under the Cape Town summer sun.',
  '/assets/archive/playshop-1-cyanotypes.jpg',
  array['/assets/archive/playshop-1-poster.jpg', '/assets/archive/playshop-1-cyanotypes.jpg', '/assets/archive/playshop-1-group.jpg'],
  'https://www.instagram.com/p/CnXYLQ7jowa/'
),
(
  'playshop-2-smoke-drawing',
  'UMphakathi – Artist Development Programme',
  2,
  'Playshop 2: Smoke Drawing',
  'Ofentse Seshabela',
  'Smoke Drawing & Experimental Mark-Making',
  'Saturday, 21 January 2023',
  'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
  'A studio inquiry into flame, carbon soot, and subtractive drawing techniques developed by OSSP founder Ofentse Seshabela.',
  'Participants worked directly with candle flames and soot deposits on prepared paper, carving light and figurative form back out of atmospheric carbon grounds using brushes, erasers, and found tools.',
  '/assets/archive/playshop-2-session.jpg',
  array['/assets/archive/playshop-2-poster.jpg', '/assets/archive/playshop-2-session.jpg', '/assets/archive/playshop-2-group.jpg'],
  'https://www.instagram.com/p/Cnop34-j3OK/'
),
(
  'playshop-3-performance-art',
  'UMphakathi – Artist Development Programme',
  3,
  'Playshop 3: Performance Art',
  'Nasfa Ncanywa',
  'Live Performance & Embodied Practice',
  'Saturday, 28 January 2023',
  'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
  'An embodied studio session examining presence, breath, gesture, and the body as primary sculptural medium.',
  'Nasfa Ncanywa led participants through grounding exercises, spatial awareness scores, and durational movement studies that bridge personal narrative with live visual composition.',
  '/assets/archive/playshop-3-session.jpg',
  array['/assets/archive/playshop-3-poster.jpg', '/assets/archive/playshop-3-session.jpg', '/assets/archive/playshop-3-group.jpg'],
  'https://www.instagram.com/p/Cn6It40gTqt/'
),
(
  'playshop-4-music-production',
  'UMphakathi – Artist Development Programme',
  4,
  'Playshop 4: Music Production',
  'Lindisipho Gulwa',
  'Sound Design & Music Production',
  'Saturday, 04 February 2023',
  'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
  'Exploring rhythm, acoustic storytelling, and sonic composition alongside visual artwork in collaborative exhibition contexts.',
  'Facilitated by Lindisipho ''Bhele ka Langa'' Gulwa, this session bridged visual expression and music production, inviting artists to translate visual textures and lived memory into soundscapes.',
  '/assets/archive/playshop-4-session.jpg',
  array['/assets/archive/playshop-4-poster.jpg', '/assets/archive/playshop-4-session.jpg', '/assets/archive/playshop-4-group.jpg'],
  'https://www.instagram.com/p/CoM9KYLALW7/'
),
(
  'playshop-5-film-photography',
  'UMphakathi – Artist Development Programme',
  5,
  'Playshop 5: Film Photography',
  'Nqaba Shakes Mbolekwana',
  '35mm Analogue Film Photography',
  'Saturday, 11 February 2023',
  'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
  'Slowing down the photographic gaze through analogue cameras, framing, natural light metering, and visual storytelling.',
  'Nqaba ''Shakes'' Mbolekwana introduced participants to shooting on 35mm film, pairing technical camera craft with intimate portraiture and visual archiving within their communities.',
  '/assets/archive/playshop-5-session.jpg',
  array['/assets/archive/playshop-5-poster.jpg', '/assets/archive/playshop-5-session.jpg', '/assets/archive/playshop-5-facilitator.jpg'],
  'https://www.instagram.com/p/CocB7VbgJ9U/'
),
(
  'playshop-6-graffiti-art',
  'UMphakathi – Artist Development Programme',
  6,
  'Playshop 6: Graffiti Art',
  'Baddie Bailey',
  'Graffiti, Lettering & Public Muralism',
  'Saturday, 18 February 2023',
  'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
  'Large-scale aerosol composition, street typography, and collective mural painting outdoors at Peter Clarke Art Centre.',
  'Baddie (Badee) Bailey guided the cohort through aerosol can control, layering colour fields, and collaboratively painting a monumental UMphakathi banner.',
  '/assets/archive/playshop-6-session.jpg',
  array['/assets/archive/playshop-6-poster.jpg', '/assets/archive/playshop-6-session.jpg', '/assets/archive/playshop-6-group.jpg'],
  'https://www.instagram.com/p/CouHjSWAc8T/'
),
(
  'playshop-7-film-photographs-development',
  'UMphakathi – Artist Development Programme',
  7,
  'Playshop 7: Film Photographs Development',
  'Aniek Neiwenhuis',
  'Darkroom Chemistry & Silver Gelatin Printing',
  'Saturday, 25 February 2023',
  'Peter Clarke Art Centre, Vredenhof, Keurboom Rd, Newlands',
  'Completing the analogue cycle in the red-lit darkroom: developing negatives, enlarging, chemical baths, and hanging archival prints.',
  'Aniek Neiwenhuis (Nieuwenhuis) walked participants through traditional darkroom processing, transforming the rolls shot during Playshop 5 into tactile hand-printed exhibition photographs.',
  '/assets/archive/playshop-7-darkroom.jpg',
  array['/assets/archive/playshop-7-poster.jpg', '/assets/archive/playshop-7-darkroom.jpg', '/assets/archive/playshop-7-prints.jpg'],
  'https://www.instagram.com/p/CpCtb1_gmyR/'
)
on conflict (slug) do nothing;

insert into public.artists (name, role, disciplines, bio, portrait_url, featured, sort_order)
values
(
  'Ofentse Seshabela',
  'Founder, Director & Visual Artist',
  array['Smoke Drawing', 'Mixed Media', 'Curatorial Practice', 'Arts Education'],
  'Founder and director of Ofentse Seshabela Studio and Projects, Ofentse is a Cape Town–based visual artist, curator, and high-school Visual Arts educator (since 2022). Previously represented by Eclectica Contemporary—where he presented two solo exhibitions and multiple group shows—his work has been shown at FNB Art Joburg, Turbine Art Fair, and Investec Cape Town Art Fair.',
  '/assets/archive/playshop-2-poster.jpg',
  true,
  1
),
(
  'Khanyi Mawayhi',
  'Playshop Facilitator & Printmaker',
  array['Cyanotype Printing', 'Alternative Photography', 'Printmaking'],
  'Visual artist and printmaking specialist who facilitated UMphakathi Playshop 1 on cyanotype printing and exhibited in the Umphakathi Group Exhibition at 16 on Lerotholi.',
  '/assets/archive/playshop-1-poster.jpg',
  false,
  2
),
(
  'Nasfa Ncanywa',
  'Playshop Facilitator & Performance Artist',
  array['Performance Art', 'Movement', 'Embodied Storytelling'],
  'Multidisciplinary performance practitioner exploring breath, presence, and spatial memory. Facilitator of UMphakathi Playshop 3 on Performance Art.',
  '/assets/archive/playshop-3-poster.jpg',
  false,
  3
),
(
  'Lindisipho Gulwa',
  'Playshop Facilitator & Music Producer',
  array['Music Production', 'Sound Design', 'Interdisciplinary Arts'],
  'Known as ''Bhele ka Langa'', Lindisipho Gulwa works across sound design, music production, and community arts. Facilitator of UMphakathi Playshop 4 and exhibiting artist in the Umphakathi Group Exhibition.',
  '/assets/archive/playshop-4-poster.jpg',
  false,
  4
),
(
  'Nqaba Shakes Mbolekwana',
  'Curator, Photographer & Playshop Facilitator',
  array['Film Photography', 'Curatorial Practice', 'Visual Archiving'],
  'Cape Town photographer and curator who facilitated UMphakathi Playshop 5 on Film Photography and curated the Umphakathi Group Exhibition at 16 on Lerotholi in Langa.',
  '/assets/archive/playshop-5-poster.jpg',
  false,
  5
),
(
  'Baddie Bailey',
  'Playshop Facilitator & Street Artist',
  array['Graffiti Art', 'Muralism', 'Public Art'],
  'Visual artist and graffiti practitioner specialising in aerosol lettering and collaborative public murals. Facilitator of UMphakathi Playshop 6 on Graffiti Art.',
  '/assets/archive/playshop-6-poster.jpg',
  false,
  6
),
(
  'Aniek Neiwenhuis',
  'Playshop Facilitator & Darkroom Specialist',
  array['Darkroom Printing', 'Analogue Film Development', 'Photography'],
  'Analogue photography and darkroom practitioner guiding emerging artists in silver gelatin chemistry and tactile print development during UMphakathi Playshop 7.',
  '/assets/archive/playshop-7-poster.jpg',
  false,
  7
);

insert into public.catalogue_items (title, category, artist_name, price_zar, medium, dimensions, year, edition, description, image_url, status, featured)
values
(
  'Asina Mali Supermarket',
  'artwork',
  'Ofentse Seshabela',
  18500,
  'Smoke drawing, charcoal and acrylic on Fabriano paper',
  '90 × 70 cm',
  '2024',
  'Unique original work',
  'Three figures stand framed by the threshold of a neighbourhood spaza shop, rendered through Ofentse Seshabela''s signature interplay of candle soot, crisp architectural framing, and graphic signage.',
  '/assets/artworks/asina-mali-supermarket.jpg',
  'available',
  true
),
(
  'Threshold (Silhouettes in Smoke)',
  'artwork',
  'Ofentse Seshabela',
  22000,
  'Candle smoke and mixed media on cotton paper (diptych)',
  '100 × 120 cm',
  '2024',
  'Unique original work',
  'A quiet, haunting congregation of silhouetted figures suspended above rising soot trails—meditating on collective presence, memory, and departure.',
  '/assets/artworks/silhouettes-in-smoke.jpg',
  'available',
  true
),
(
  'Service Delivery',
  'artwork',
  'Ofentse Seshabela',
  24500,
  'Mixed media collage, smoke drawing, and acrylic on canvas',
  '120 × 85 cm',
  '2024',
  'Unique original work',
  'Layered newsprint fragments, bold red signage, and informal settlement architecture converge in a stark social portrait of endurance and community resilience.',
  '/assets/artworks/service-delivery.jpg',
  'available',
  true
),
(
  'Formation in Soot',
  'artwork',
  'Ofentse Seshabela',
  19500,
  'Smoke drawing, gesso, and transfer on board',
  '110 × 78 cm',
  '2023',
  'Unique original work',
  'Historical authority figures dissolved into vertical columns of carbon smoke, questioning institutional power and the fragility of colonial archives.',
  '/assets/artworks/formation-in-soot.jpg',
  'available',
  false
),
(
  'Township Lines',
  'artwork',
  'Ofentse Seshabela',
  16800,
  'Smoke drawing, ink wash, and pigment on paper',
  '75 × 75 cm',
  '2023',
  'Unique original work',
  'Corrugated iron walls and overhead electrical wires rendered in translucent indigo and soot, tracing the intimate geometry of daily passage.',
  '/assets/artworks/township-lines.jpg',
  'available',
  false
),
(
  'War Is Peace',
  'artwork',
  'Ofentse Seshabela',
  21000,
  'Acrylic, oil stick, and smoke drawing on canvas',
  '115 × 82 cm',
  '2023',
  'Unique original work',
  'Set against visceral washes of crimson and yellow, an obscured soldier figure confronts Orwellian doublespeak and cycles of state power.',
  '/assets/artworks/war-is-peace.jpg',
  'sold',
  false
),
(
  'Not Captured',
  'artwork',
  'Ofentse Seshabela',
  26000,
  'Mixed media, smoke drawing, and acrylic on paper',
  '130 × 95 cm',
  '2023',
  'Unique original work',
  'A dense visual archive of South African civic discourse, combining hand-lettered protest banners, portraiture, and soot pillars.',
  '/assets/artworks/not-captured.jpg',
  'available',
  false
),
(
  'UMphakathi Edition Heavyweight Tee',
  'merchandise',
  'Ofentse Seshabela Studio',
  650,
  '100% heavyweight 260gsm combed cotton, front wordmark & back metallic-gold artwork print',
  'Unisex Relaxed Fit · S / M / L / XL',
  '2025',
  'Limited Studio Edition',
  'Black heavyweight crewneck tee featuring minimal tracked UMPHAKATHI typography across the chest and a monochrome linework figure holding gold bullion bars printed across the back. Proceeds support the UMphakathi Artist Development Programme in Cape Town.',
  '/assets/merchandise/umphakathi-black-tee.jpg',
  'available',
  true
),
(
  'OSSP Heavyweight Gallery Tote',
  'merchandise',
  'Ofentse Seshabela Studio',
  450,
  '100% unbleached 380gsm cotton canvas, screen-printed wordmark',
  '42 × 38 × 10 cm',
  '2025',
  'Studio Edition',
  'Minimalist gallery carryall screen-printed in Cape Town with the Ofentse Seshabela Studio | Projects monochrome wordmark. Proceeds directly support UMphakathi Playshop materials.',
  '/assets/brand/logo-black.png',
  'available',
  false
),
(
  'UMphakathi 2023 Archive Catalogue',
  'product',
  'Ofentse Seshabela Studio & Contributors',
  650,
  'Softcover archival monograph, 96 pages on Munken Lynx 130gsm',
  '24 × 17 cm',
  '2024',
  'First Printing · Edition of 250',
  'Complete visual documentation of the seven UMphakathi Playshops at Peter Clarke Art Centre and the Umphakathi Group Exhibition at 16 on Lerotholi, with curatorial essay by Nqaba Shakes Mbolekwana.',
  '/assets/archive/umphakathi-poster.jpg',
  'available',
  false
);
