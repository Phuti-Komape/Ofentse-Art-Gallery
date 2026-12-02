import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const CORE_PILLARS = [
  {
    title: 'Gallery and exhibition projects',
    description:
      'Planning and presenting curated solo and group exhibitions, public programmes, and collaborative presentations across Cape Town venues.',
  },
  {
    title: 'Artist development and mentorship',
    description:
      'Supporting emerging artists through practical learning, portfolio development, critical engagement, mentorship, and exposure to professional art contexts.',
  },
  {
    title: 'Curatorial and project development',
    description:
      'Developing exhibition concepts, curatorial texts, artistic programmes, institutional partnerships, and end-to-end project plans.',
  },
  {
    title: 'Creative skills development',
    description:
      'Facilitating workshops, playshops, and practical studio programmes across visual art disciplines alongside practising artists and specialist facilitators.',
  },
  {
    title: 'Community arts and access',
    description:
      'Creating opportunities for participation and creative expression, with particular attention to artists and young people from under-resourced communities.',
  },
  {
    title: 'Creative industry partnerships',
    description:
      'Collaborating with artists, galleries, cultural institutions, educational organisations, funders, businesses, and public-sector stakeholders.',
  },
];

export function AboutPage() {
  return (
    <div className="bg-[#FAFAFA]">
      {/* Hero & Studio Overview */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs tracking-[0.14em] text-[#737373]">
                Cape Town, Western Cape · Contemporary Visual Arts
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] leading-[1.06] text-[#111111]">
                Ofentse Seshabela Studio and Projects
              </h1>
              <div className="space-y-4 text-[15px] leading-[1.8] text-[#404040] editorial-measure">
                <p>
                  Ofentse Seshabela Studio and Projects is a South African contemporary visual arts
                  organisation and creative enterprise based in Cape Town. Operating as a
                  project-based studio, gallery, and artist-development platform, the organisation
                  brings artists, audiences, institutions, and creative partners together through
                  exhibitions, collaborative projects, skills development, and community-facing
                  initiatives.
                </p>
                <p>
                  Committed to strengthening participation in the visual arts, OSSP creates
                  meaningful opportunities for artists whose access to professional networks,
                  resources, exhibition platforms, and the art market may be limited—combining
                  artistic excellence with a practical understanding of the structures that support
                  a sustainable creative practice.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg">
                  <Link to="/exhibitions">Explore Exhibitions</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/shop">Visit Shop</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="museum-plate p-4 sm:p-6">
                <div className="aspect-[4/4] w-full overflow-hidden bg-[#F4F4F4]">
                  <img
                    src="/assets/artworks/asina-mali-supermarket.jpg"
                    alt="Asina Mali Supermarket by Ofentse Seshabela — smoke drawing, charcoal and acrylic on Fabriano paper"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="mt-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 text-xs text-[#525252]">
                  <span>
                    Ofentse Seshabela, <em className="font-serif text-sm text-[#111111]">Asina Mali Supermarket</em>
                  </span>
                  <span className="text-[#737373]">Smoke drawing &amp; mixed media</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Vision, Mission & Collaborative Model */}
      <section className="border-b border-[#E5E5E5] py-16 sm:py-24">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 md:grid-cols-3 md:gap-12">
            <div className="space-y-3 border-t border-[#111111] pt-5">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#111111]">Vision</h2>
              <p className="text-sm leading-[1.8] text-[#404040]">
                To contribute to a dynamic, inclusive, and sustainable visual arts sector in which
                artists from diverse backgrounds can develop their practices, access professional
                opportunities, and participate meaningfully in the cultural and creative economy.
              </p>
            </div>

            <div className="space-y-3 border-t border-[#111111] pt-5">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#111111]">Mission</h2>
              <p className="text-sm leading-[1.8] text-[#404040]">
                To develop and present contemporary visual art, support emerging and established
                artists, create platforms for exchange and learning, and build partnerships that
                expand access to artistic resources, professional development, and audiences.
              </p>
            </div>

            <div className="space-y-3 border-t border-[#111111] pt-5">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#111111]">Our Approach</h2>
              <p className="text-sm leading-[1.8] text-[#404040]">
                Rather than relying exclusively on a conventional permanent gallery space, the
                studio follows a collaborative and adaptable model—developing seasonal exhibitions,
                partnerships, and projects across different sites and formats while maintaining a
                clear curatorial and developmental focus.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Areas of Work (6 Pillars) */}
      <section className="border-b border-[#E5E5E5] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">Core Areas of Work</h2>
            <p className="text-sm sm:text-[15px] text-[#525252] leading-relaxed">
              The organisation values artistic integrity, collaboration, access, professional
              practice, community participation, and the long-term development of artists.
            </p>
          </div>

          <div className="grid gap-px bg-[#E5E5E5] border border-[#E5E5E5] sm:grid-cols-2 lg:grid-cols-3">
            {CORE_PILLARS.map((pillar) => (
              <div key={pillar.title} className="bg-white p-7 sm:p-8 space-y-3">
                <h3 className="font-serif text-2xl text-[#111111] leading-snug">{pillar.title}</h3>
                <p className="text-sm leading-[1.75] text-[#525252]">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Founder Profile */}
      <section className="border-b border-[#E5E5E5] py-16 sm:py-24">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-4">
              <figure className="museum-plate p-4">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4F4F4]">
                  <img
                    src="/assets/artworks/silhouettes-in-smoke.jpg"
                    alt="Threshold (Silhouettes in Smoke) by Ofentse Seshabela"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-xs text-[#737373]">
                  Study in candle smoke and carbon soot — Ofentse Seshabela
                </figcaption>
              </figure>
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-[#E5E5E5] bg-white p-4">
                  <div className="font-serif text-2xl text-[#111111]">Since 2022</div>
                  <div className="mt-1 text-xs text-[#525252]">High-school Visual Arts educator</div>
                </div>
                <div className="border border-[#E5E5E5] bg-white p-4">
                  <div className="font-serif text-2xl text-[#111111]">3 Major Fairs</div>
                  <div className="mt-1 text-xs text-[#525252]">
                    FNB Art Joburg, Turbine &amp; Investec CT Art Fair
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs tracking-[0.12em] text-[#737373]">
                  Leadership and Industry Experience
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">
                  Ofentse Seshabela — Founder &amp; Director
                </h2>
              </div>

              <div className="space-y-4 text-[15px] leading-[1.8] text-[#404040] editorial-measure">
                <p>
                  Ofentse Seshabela Studio and Projects is led by its founder and director, Ofentse
                  Seshabela—a practising visual artist, curator, and arts educator based in Cape
                  Town.
                </p>
                <p>
                  As an artist, Ofentse Seshabela was previously represented by Eclectica
                  Contemporary, where he presented two solo exhibitions and participated in multiple
                  group exhibitions. His work has also been presented at recognised South African
                  art platforms including FNB Art Joburg, Turbine Art Fair, and Investec Cape Town
                  Art Fair. This experience provides the organisation with direct insight into
                  contemporary artistic practice, exhibition-making, gallery representation,
                  professional development, and the dynamics of the South African art market.
                </p>
                <p>
                  Since 2022, Ofentse has also worked as a high-school Visual Arts educator. This
                  pedagogical grounding directly informs the studio&apos;s approach to mentorship
                  and artist development—combining practical artistic knowledge with structured
                  teaching and creative skills development.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="outline">
                  <Link to="/projects">UMphakathi Programme</Link>
                </Button>
                <Button asChild variant="subtle">
                  <Link to="/artists">Meet Facilitators &amp; Artists</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Working With Us & Organisational Ledger */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">Working With Us</h2>
              <p className="text-[15px] leading-[1.8] text-[#404040] editorial-measure">
                Ofentse Seshabela Studio and Projects works with emerging and established visual
                artists, independent practitioners, curators, facilitators, cultural organisations,
                educational institutions, galleries, community organisations, public and private
                sector partners, and businesses interested in supporting the arts.
              </p>
              <p className="text-[15px] leading-[1.8] text-[#404040] editorial-measure">
                Our objective is to build considered, practical, and lasting collaborations that
                contribute to the development of artists and the wider visual arts sector.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-6 sm:p-8">
                <h3 className="font-serif text-2xl text-[#111111] mb-5">
                  Organisational Information
                </h3>
                <dl className="divide-y divide-[#E5E5E5] text-sm">
                  <div className="py-3 grid grid-cols-12 gap-2">
                    <dt className="col-span-5 text-[#737373]">Registered Name</dt>
                    <dd className="col-span-7 text-[#111111]">
                      Ofentse Seshabela Studio and Projects
                    </dd>
                  </div>
                  <div className="py-3 grid grid-cols-12 gap-2">
                    <dt className="col-span-5 text-[#737373]">CIPC Registration</dt>
                    <dd className="col-span-7 text-[#111111]">2025/310963/07</dd>
                  </div>
                  <div className="py-3 grid grid-cols-12 gap-2">
                    <dt className="col-span-5 text-[#737373]">Entity Type</dt>
                    <dd className="col-span-7 text-[#111111]">Private company (Pty) Ltd</dd>
                  </div>
                  <div className="py-3 grid grid-cols-12 gap-2">
                    <dt className="col-span-5 text-[#737373]">Director</dt>
                    <dd className="col-span-7 text-[#111111]">Ofentse Seshabela</dd>
                  </div>
                  <div className="py-3 grid grid-cols-12 gap-2">
                    <dt className="col-span-5 text-[#737373]">Studio Address</dt>
                    <dd className="col-span-7 text-[#111111]">
                      101 Plein Street, Cape Town, 8000, Western Cape, South Africa
                    </dd>
                  </div>
                  <div className="py-3 grid grid-cols-12 gap-2">
                    <dt className="col-span-5 text-[#737373]">Telephone</dt>
                    <dd className="col-span-7 text-[#111111]">061 452 1890</dd>
                  </div>
                  <div className="py-3 grid grid-cols-12 gap-2">
                    <dt className="col-span-5 text-[#737373]">Email</dt>
                    <dd className="col-span-7 text-[#111111]">ogseshabela@gmail.com</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
