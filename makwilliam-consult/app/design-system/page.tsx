import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function DesignSystemPage() {
  return (
    <div className="container-brand py-16 space-y-16">
      <div>
        <p className="eyebrow">Internal Reference</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Design System
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Makwilliam Consult visual language. Not linked from public navigation.
        </p>
      </div>

      {/* Colors */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Colors</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {[
            { name: "Brand Lime", value: "#C7F33C", class: "bg-brand-lime text-black" },
            { name: "Lime Soft", value: "#E1F2AE", class: "bg-brand-lime-soft text-black" },
            { name: "Ink", value: "#000000", class: "bg-brand-ink text-white" },
            { name: "Ink Soft", value: "#171717", class: "bg-brand-ink-soft text-white" },
            { name: "Surface", value: "#FFFFFF", class: "bg-surface border border-border text-black" },
            { name: "Surface Muted", value: "#F4F4F4", class: "bg-surface-muted text-black" },
            { name: "Muted Text", value: "#777777", class: "bg-muted-text text-white" },
            { name: "Border", value: "#EAEAEA", class: "bg-border text-black" },
          ].map((color) => (
            <div key={color.name} className="rounded-xl border border-border overflow-hidden">
              <div className={`h-20 ${color.class}`} />
              <div className="p-3">
                <p className="text-xs font-medium">{color.name}</p>
                <p className="text-xs text-muted-foreground">{color.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Typography</h2>
        <div className="card-brand-flat space-y-6">
          <div>
            <p className="eyebrow mb-2">Hero</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
              Technology that moves your business forward.
            </h1>
          </div>
          <div>
            <p className="eyebrow mb-2">Section Title</p>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
              What we do
            </h2>
          </div>
          <div>
            <p className="eyebrow mb-2">Card Title</p>
            <h3 className="text-lg font-semibold">Web Development</h3>
          </div>
          <div>
            <p className="eyebrow mb-2">Body</p>
            <p className="text-base text-muted-foreground leading-relaxed">
              We build corporate websites, e-commerce platforms, and web applications designed for growth.
            </p>
          </div>
        </div>
      </section>

      {/* Buttons */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Buttons</h2>
        <div className="card-brand-flat flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="lime">Lime</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button variant="primary" size="lg">Large CTA</Button>
          <Button variant="primary" size="sm">Small</Button>
        </div>
      </section>

      {/* Cards */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Cards</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <Badge variant="secondary" className="w-fit">Service</Badge>
              <CardTitle className="mt-3 text-lg">Web Development</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Corporate and business websites, e-commerce, and web applications.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-brand-ink text-white border-brand-ink">
            <CardHeader>
              <CardTitle className="text-lg text-white">Featured</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-white/70">
                Dark card variant for emphasis.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-brand-lime border-brand-lime">
            <CardHeader>
              <CardTitle className="text-lg text-brand-ink">Accent</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-brand-ink/70">
                Lime card used sparingly for highlights.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Badges and Pills */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Badges & Pills</h2>
        <div className="card-brand-flat flex flex-wrap items-center gap-3">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <span className="pill">Pending</span>
          <span className="pill bg-brand-lime-soft border-brand-lime-soft text-brand-ink">
            Confirmed
          </span>
        </div>
      </section>
    </div>
  );
}