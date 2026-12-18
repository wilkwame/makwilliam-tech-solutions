import { createClient } from "@/lib/supabase/server";

export default async function AboutPage() {
  const supabase = await createClient();

  // Fetch the same founder settings used on the homepage
  const { data: settingsData } = await supabase
    .from("website_settings")
    .select("key, value")
    .in("key", ["founder_name", "founder_bio", "founder_image_url"]);

  const settings = settingsData?.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>) || {};

  return (
    <div>
      <section className="section-brand">
        <div className="container-brand">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <p className="eyebrow mb-3">About Us</p>
              <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6">
                We build technology that actually works.
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                Makwilliam Tech Solutions was founded on a simple principle: technology should move your business forward, not hold it back. 
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                We cut through the jargon and deliver practical, robust digital solutions tailored to your specific operational needs.
              </p>
            </div>
            
            {/* Dynamic Founder Image */}
            <div className="aspect-square md:aspect-[4/5] rounded-3xl bg-surface-muted border border-border/60 overflow-hidden relative shadow-sm">
               {settings.founder_image_url ? (
                 <img 
                   src={settings.founder_image_url} 
                   alt={settings.founder_name || "Founder"} 
                   className="w-full h-full object-cover" 
                 />
               ) : (
                 <div className="absolute inset-0 flex items-center justify-center text-muted-foreground font-medium">
                   Founder Photo Placeholder
                 </div>
               )}
            </div>
          </div>
        </div>
      </section>

      {/* Founder Bio Section */}
      <section className="section-brand section-muted border-y border-border/50">
        <div className="container-brand">
          <div className="max-w-3xl mx-auto text-center">
            <p className="eyebrow mb-4">Meet the Founder</p>
            <h2 className="text-3xl font-semibold tracking-tight mb-6">
              {settings.founder_name || "Mawuko"}
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {settings.founder_bio || "Mawuko leads Makwilliam Tech Solutions with a vision to bridge the gap between complex technology and everyday business needs. We partner with you to build systems that actually work."}
            </p>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="section-brand">
        <div className="container-brand">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-brand bg-white">
              <h3 className="text-xl font-semibold mb-3">Our Mission</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                To empower businesses with reliable, scalable, and innovative technology solutions that drive growth and efficiency.
              </p>
            </div>
            <div className="card-brand bg-white">
              <h3 className="text-xl font-semibold mb-3">Our Vision</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                To be the leading technology consultancy of choice for forward-thinking organizations in Africa and beyond.
              </p>
            </div>
            <div className="card-brand bg-white">
              <h3 className="text-xl font-semibold mb-3">Core Values</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Simplicity in execution</li>
                <li>• Uncompromising quality</li>
                <li>• Client-first partnership</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}