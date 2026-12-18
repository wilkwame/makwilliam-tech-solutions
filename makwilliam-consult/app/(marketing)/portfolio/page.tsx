import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function PortfolioPage() {
  const supabase = await createClient();
  const { data: projects } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  return (
    <div className="section-brand">
      <div className="container-brand">
        <div className="max-w-2xl mb-16">
          <p className="eyebrow mb-3">Selected Works</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6">
            Recent Projects
          </h1>
        </div>

        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
          {projects?.map((project) => (
            <Link 
              key={project.id} 
              href={project.external_link || "#"} 
              target={project.external_link ? "_blank" : "_self"}
              className="group cursor-pointer block"
            >
              <div className="aspect-[4/3] rounded-3xl bg-surface-muted border border-border/60 overflow-hidden mb-6 relative transition-all duration-500 group-hover:-translate-y-2 group-hover:border-brand-lime group-hover:shadow-[0_20px_40px_-15px_rgba(199,243,60,0.3)]">
                {project.image_url ? (
                  <img src={project.image_url} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm font-medium">
                    {project.title}
                  </div>
                )}
              </div>
              <p className="text-xs text-brand-ink/60 uppercase tracking-wider mb-2 font-semibold">{project.category}</p>
              <h3 className="text-2xl font-semibold flex items-center justify-between transition-colors duration-300 group-hover:text-brand-ink">
                {project.title}
                <div className="h-10 w-10 rounded-full border border-border/50 flex items-center justify-center opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 group-hover:bg-brand-lime group-hover:border-brand-lime">
                  <ArrowRight size={18} className="text-foreground" />
                </div>
              </h3>
              <p className="text-sm text-muted-foreground mt-2">{project.short_desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}