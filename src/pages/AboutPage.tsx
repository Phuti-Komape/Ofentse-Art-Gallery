import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/Reveal';

export function AboutPage() {
  return (
    <div className="bg-[#FAFAFA]">
      {/* Editorial Studio Introduction */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="max-w-3xl space-y-6">
            <h1 className="font-serif text-4xl sm:text-5xl text-[#111111] leading-tight">
              Ofentse Seshabela Studio and Projects
            </h1>
            <div className="space-y-4 text-[15px] leading-[1.85] text-[#404040] editorial-measure">
              <p>
                Ofentse Seshabela Studio and Projects is a South African contemporary visual arts
                organisation and creative enterprise based in Cape Town. Operating as a
                project-based studio, gallery, and artist-development platform, Ofentse Seshabela
                Studio and Projects brings artists, audiences, institutions, and creative partners
                together through exhibitions, collaborative projects, skills development, and
                community-facing initiatives.
              </p>
              <p>
                Committed to strengthening participation in the visual arts, Ofentse Seshabela
                Studio and Projects creates meaningful opportunities for artists whose access to
                professional networks, resources, exhibition platforms, and the art market may be
                limited—combining artistic excellence with a practical understanding of the
                structures that support a sustainable creative practice.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Founder & Director Profile (Relocated strictly to /about) */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="border border-[#E5E5E5] bg-white p-6 sm:p-10 lg:p-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <figure className="border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#F4F4F4]">
                    <img
                      src="/assets/artists/ofentse-seshabela-portrait.jpg"
                      alt="Ofentse Seshabela — Founder and Director"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="mt-3 text-xs text-[#737373]">
                    Ofentse Seshabela — Visual Artist &amp; Art Educator
                  </figcaption>
                </figure>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2">
                  <p className="text-xs tracking-[0.12em] text-[#737373]">
                    Founder and Director
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">
                    Ofentse Seshabela
                  </h2>
                </div>

                <div className="space-y-4 text-[15px] leading-[1.85] text-[#404040] editorial-measure">
                  <p>
                    Ofentse Seshabela Studio and Projects is led by its founder and director,
                    Ofentse Seshabela—a practising visual artist and art educator based in Cape
                    Town.
                  </p>
                  <p>
                    As an artist, Ofentse Seshabela was previously represented by Eclectica
                    Contemporary, where he presented two solo exhibitions and participated in
                    multiple group exhibitions. His work has also been presented at recognised
                    South African art platforms, including FNB Art Joburg, Turbine Art Fair, and
                    Investec Cape Town Art Fair. This experience informs Ofentse Seshabela Studio
                    and Projects with direct insight into contemporary artistic practice,
                    exhibition-making, gallery representation, professional development, and the
                    dynamics of the South African art market.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Button asChild>
                    <Link to="/projects/umphakathi-2023">UMPHAKATHI 2023</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/artists">Artists, Facilitators &amp; Curators</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
