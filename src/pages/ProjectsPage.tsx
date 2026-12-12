import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/ui/Reveal';

export function ProjectsPage() {
  return (
    <div className="bg-[#FAFAFA]">
      {/* Projects Directory Header */}
      <section className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-3">
          <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">Projects</h1>
          <p className="text-[15px] leading-relaxed text-[#525252] max-w-2xl">
            Artist-development programmes, collaborative studio playshops, and community-based
            visual arts initiatives produced by Ofentse Seshabela Studio and Projects.
          </p>
        </div>
      </section>

      {/* Studio Projects Directory Grid */}
      <section className="mx-auto max-w-gallery px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
        <Reveal>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12">
            <Link
              to="/projects/umphakathi-2023"
              data-cursor="Open"
              className="group relative lg:col-span-12 border border-[#E5E5E5] bg-white transition-colors duration-300 hover:border-[#111111] grid lg:grid-cols-12 overflow-hidden"
            >
              <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] origin-left scale-x-0 bg-[#111111] transition-transform duration-500 ease-out group-hover:scale-x-100" />
              <div className="lg:col-span-6 aspect-[16/11] lg:aspect-auto w-full overflow-hidden bg-[#F4F4F4] border-b lg:border-b-0 lg:border-r border-[#E5E5E5]">
                <img
                  src="/assets/archive/playshop-2-session.jpg"
                  alt="UMPHAKATHI 2023 Artist Development Programme"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">Flagship Programme</Badge>
                  <Badge variant="outline">7 Playshops · Group Exhibition</Badge>
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-serif text-3xl sm:text-4xl text-[#111111] group-hover:underline underline-offset-4">
                    UMPHAKATHI 2023
                  </h2>
                  <p className="text-sm text-[#737373]">
                    UMPHAKATHI – Artist Development Programme
                  </p>
                </div>

                <p className="text-sm leading-[1.8] text-[#404040]">
                  The inaugural cycle of the UMPHAKATHI Artist Development Programme brought
                  emerging Cape Town artists together across seven specialist Saturday playshops in
                  Cyanotype Printing, Smoke Drawing, Performance Art, Music Production, Film
                  Photography, Graffiti Art, and Darkroom Development—culminating in the UMPHAKATHI
                  Group Exhibition at 16 on Lerotholi in Langa.
                </p>

                <div className="space-y-1.5 pt-1 text-xs text-[#525252]">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[#111111]" />
                    <span>January – August 2023</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#111111]" />
                    <span>Peter Clarke Art Centre (Newlands) &amp; 16 on Lerotholi (Langa)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-5 text-xs font-medium text-[#111111]">
                <span>Open UMPHAKATHI 2023 Programme &amp; 7 Playshops</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
            </div>
          </Link>
        </div>
        </Reveal>
      </section>
    </div>
  );
}
