import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { notFound } from "next/navigation";

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  
  const { data: service } = await supabase
    .from("services")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!service) notFound();

  const hasDiscount = service.discount_percentage > 0;
  const hasFixedPrice = service.price_type === 'Fixed' && service.price_amount;
  const originalPrice = hasFixedPrice ? service.price_amount : 0;
  const discountedPrice = hasDiscount ? originalPrice * (1 - service.discount_percentage / 100) : originalPrice;

  const features = ["Expert Consultation", "Scalable Solutions", "Dedicated Support", "Quality Assurance"];

  return (
    <div className="section-brand">
      <div className="container-brand">
        <Link href="/services" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back to Services
        </Link>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <p className="eyebrow">Service</p>
              {hasDiscount && (
                <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                  -{service.discount_percentage}% OFF
                </span>
              )}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6">{service.name}</h1>
            
            <div className="mb-6 flex items-baseline gap-3">
              {hasFixedPrice ? (
                hasDiscount ? (
                  <>
                    <span className="text-3xl font-bold text-brand-ink">${discountedPrice.toFixed(2)}</span>
                    <span className="text-lg text-muted-foreground line-through decoration-red-500/50 decoration-2">${originalPrice.toFixed(2)}</span>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-brand-ink">${originalPrice.toFixed(2)}</span>
                )
              ) : (
                <span className="text-lg font-semibold text-brand-ink bg-brand-lime-soft/40 px-4 py-2 rounded-full inline-block">
                  {hasDiscount ? `Enjoy ${service.discount_percentage}% off your custom quote` : "Custom Quotation Required"}
                </span>
              )}
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {service.description || service.short_desc}
            </p>
            
            <div className="space-y-4 mb-10">
              <h4 className="font-semibold">What&apos;s included:</h4>
              <ul className="space-y-3">
                {features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 size={18} className="text-brand-lime" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg" variant="primary" className="h-12 px-8 rounded-full">
                <Link href="/book-appointment">Book a Consultation</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-8 rounded-full bg-white/50 backdrop-blur-sm">
                <Link href="/request-quote">Request a Quote</Link>
              </Button>
            </div>
          </div>

          <div className="order-first md:order-last">
            <div className="aspect-square md:aspect-[4/5] rounded-3xl bg-surface-muted border border-border/60 overflow-hidden sticky top-24 shadow-sm">
              {service.image_url ? (
                <img 
                  src={service.image_url} 
                  alt={service.name} 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground p-8 text-center bg-white/40 backdrop-blur-md">
                  <span className="text-lg font-medium mb-2">No Image Uploaded</span>
                  <p className="text-sm">Upload a cover image in the Admin Panel to see it here.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}