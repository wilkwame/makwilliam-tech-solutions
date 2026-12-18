import Link from "next/link";
import { ArrowRight, Code, Smartphone, Server, Briefcase, GraduationCap, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

const services = [
  { title: "Web Development", desc: "Corporate websites, e-commerce, and web applications.", icon: Code },
  { title: "Mobile Apps", desc: "Android, iOS, and cross-platform applications.", icon: Smartphone },
  { title: "IT Support", desc: "Email solutions, domain setup, and technical support.", icon: Server },
  { title: "ERP Consulting", desc: "Implementation, configuration, and user training.", icon: Briefcase },
  { title: "Virtual Training", desc: "Corporate training and individual technology education.", icon: GraduationCap },
  { title: "AI & Automation", desc: "AI-powered business solutions and workflow automation.", icon: Bot },
];

export default async function Home() {
  const supabase = await createClient();

  // Fetch Portfolio Projects & Settings in Parallel
  const [ { data: projects }, { data: settingsData } ] = await Promise.all([
    supabase.from("portfolio_projects").select("*").eq("is_published", true).order("created_at", { ascending: false }).limit(3),
    supabase.from("website_settings").select("key, value").in("key", ["founder_name", "founder_bio", "founder_image_url", "founder_section_enabled"])
  ]);

  const settings = settingsData?.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>) || {};

  const showFounderSection = settings.founder_section_enabled !== "false";

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-24 pb-32">
        <div className="container-brand relative z-10 text-center">
          <div className="mx-auto max-w-3xl">
            <span className="pill mb-6 border-brand-lime-soft bg-brand-lime-soft/30 text-brand-ink">
              Technology Consultancy
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
              Technology that moves your business <span className="text-muted-text">forward.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              We provide digital solutions, business systems, technical support, and technology education for forward-thinking organizations.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button asChild size="lg" variant="primary" className="w-full sm:w-auto h-12 px-8 rounded-full">
                <Link href="/book-appointment">Book Appointment</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8 rounded-full bg-white/50 backdrop-blur-sm">
                <Link href="/services">Explore Services</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute top-1/2 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-lime/10 blur-[120px]" />
      </section>

      {/* 2. SERVICES PREVIEW */}
      <section className="section-brand section-muted border-y border-border/50">
        <div className="container-brand">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <p className="eyebrow mb-2">Our Expertise</p>
              <h2 className="text-3xl font-semibold tracking-tight">What we do</h2>
            </div>
            <Link href="/services" className="hidden md:flex items-center gap-1 text-sm font-medium text-brand-ink hover:text-brand-lime transition-colors mt-4 md:mt-0">
              View all services <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => {
              const Icon = service.icon;
              return (
                <Link 
                  key={i} 
                  href={`/services/${service.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  className="card-brand group flex flex-col hover:-translate-y-2 hover:bg-white hover:border-brand-lime hover:shadow-[0_20px_40px_-15px_rgba(199,243,60,0.3)] transition-all duration-300 cursor-pointer"
                >
                  <div className="h-12 w-12 rounded-xl bg-surface-muted flex items-center justify-center mb-6 group-hover:bg-brand-lime group-hover:scale-110 transition-all duration-300">
                    <Icon className="h-6 w-6 text-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-brand-ink transition-colors">{service.title}</h3>
                  <p className="text-sm text-muted-foreground flex-1">{service.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. PORTFOLIO PREVIEW (DYNAMIC) */}
      <section className="section-brand">
        <div className="container-brand">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <p className="eyebrow mb-2">Selected Works</p>
              <h2 className="text-3xl font-semibold tracking-tight">Recent Projects</h2>
            </div>
            <Link href="/portfolio" className="hidden md:flex items-center gap-1 text-sm font-medium text-brand-ink hover:text-lime-600 transition-colors mt-4 md:mt-0">
              View portfolio <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects?.map((project) => (
              <Link key={project.id} href="/portfolio" className="group cursor-pointer block">
                <div className="aspect-[4/3] rounded-2xl bg-surface-muted border border-border/60 overflow-hidden relative transition-all duration-500 group-hover:-translate-y-2 group-hover:border-brand-lime group-hover:shadow-[0_20px_40px_-15px_rgba(199,243,60,0.3)]">
                  {project.image_url ? (
                    <img src={project.image_url} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm font-medium">
                      {project.title}
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <p className="text-xs text-brand-ink/60 uppercase tracking-wider font-semibold">{project.category}</p>
                  <h3 className="text-lg font-semibold mt-1 group-hover:underline flex items-center justify-between">
                    {project.title}
                    <ArrowRight size={16} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-brand-ink" />
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FOUNDER INTRODUCTION (DYNAMIC & TOGGLEABLE) */}
      {showFounderSection && (
        <section className="section-brand section-muted border-y border-border/50">
          <div className="container-brand">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="aspect-square md:aspect-[4/5] rounded-3xl bg-surface border border-border/60 relative overflow-hidden shadow-sm">
                 {settings.founder_image_url ? (
                   <img src={settings.founder_image_url} alt={settings.founder_name || "Founder"} className="w-full h-full object-cover" />
                 ) : (
                   <div className="absolute inset-0 flex items-center justify-center text-muted-foreground font-medium">
                     Founder Photo Placeholder
                   </div>
                 )}
              </div>
              <div>
                <p className="eyebrow mb-4">Meet the Founder</p>
                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-6">
                  Led by {settings.founder_name || "expertise"}, driven by technology.
                </h2>
                <p className="text-base text-muted-foreground leading-relaxed mb-6">
                  {settings.founder_bio || "Add a founder bio in the Admin Settings to display it here."}
                </p>
                <Button asChild variant="outline" className="h-11 px-6 rounded-full bg-white/50 backdrop-blur-sm hover:bg-white">
                  <Link href="/about">Read full story</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. FINAL CTA */}
      <section className="section-brand bg-brand-ink text-white">
        <div className="container-brand text-center">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white mb-6">
            Ready to move your business forward?
          </h2>
          <p className="text-lg text-white/60 mb-10 max-w-2xl mx-auto">
            Let&apos;s discuss your next project or technology challenge. Book a free discovery consultation today.
          </p>
          <Button asChild size="lg" variant="lime" className="h-12 px-8 rounded-full">
            <Link href="/book-appointment">Book an Appointment</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}