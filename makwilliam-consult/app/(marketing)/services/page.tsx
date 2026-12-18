import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function ServicesPage() {
  const supabase = await createClient();
  
  const { data: services } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  return (
    <div className="section-brand">
      <div className="container-brand">
        <div className="max-w-2xl mb-16">
          <p className="eyebrow mb-3">Our Expertise</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6">
            Solutions built for growth.
          </h1>
          <p className="text-lg text-muted-foreground">
            We provide the technical foundation and strategic guidance your business needs to scale in the modern digital landscape.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services?.map((service) => {
            const hasDiscount = service.discount_percentage > 0;
            const hasFixedPrice = service.price_type === 'Fixed' && service.price_amount;
            const originalPrice = hasFixedPrice ? service.price_amount : 0;
            const discountedPrice = hasDiscount ? originalPrice * (1 - service.discount_percentage / 100) : originalPrice;

            return (
              <Link 
                key={service.id} 
                href={`/services/${service.slug}`}
                className="card-brand group relative flex flex-col !p-0 overflow-hidden hover:-translate-y-2 hover:bg-white hover:border-brand-lime hover:shadow-[0_20px_40px_-15px_rgba(199,243,60,0.3)] transition-all duration-300 cursor-pointer"
              >
                {/* Discount Tag */}
                {hasDiscount && (
                  <div className="absolute top-4 right-4 z-20 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg border-2 border-white/20 backdrop-blur-sm animate-pulse">
                    -{service.discount_percentage}% OFF
                  </div>
                )}

                {/* Image Section */}
                <div className="aspect-[16/10] w-full relative overflow-hidden bg-surface-muted border-b border-border/50">
                  {service.image_url ? (
                    <img 
                      src={service.image_url} 
                      alt={service.name} 
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm font-medium">
                      No Image Uploaded
                    </div>
                  )}
                </div>

                {/* Content Section */}
                <div className="p-6 flex flex-col flex-1 bg-white/40 backdrop-blur-sm">
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-brand-ink transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-sm text-muted-foreground flex-1 mb-4 leading-relaxed">
                    {service.short_desc}
                  </p>

                  {/* Price Display */}
                  <div className="mb-4 flex items-baseline gap-2">
                    {hasFixedPrice ? (
                      hasDiscount ? (
                        <>
                          <span className="text-xl font-bold text-brand-ink">${discountedPrice.toFixed(2)}</span>
                          <span className="text-sm text-muted-foreground line-through decoration-red-500/50 decoration-2">${originalPrice.toFixed(2)}</span>
                        </>
                      ) : (
                        <span className="text-xl font-bold text-brand-ink">${originalPrice.toFixed(2)}</span>
                      )
                    ) : (
                      <span className="text-sm font-semibold text-brand-ink bg-brand-lime-soft/40 px-3 py-1 rounded-full">
                        {hasDiscount ? `Get ${service.discount_percentage}% off custom quotes` : "Custom Quotation"}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-sm font-medium mt-auto pt-4 border-t border-border/50 group-hover:border-brand-lime/30 transition-colors">
                    <span>View Details</span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted group-hover:bg-brand-lime transition-colors duration-300">
                      <ArrowRight size={16} className="text-foreground group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}