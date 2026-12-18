import Link from "next/link";
import { Suspense } from "react";
import { CurrentYear } from "./current-year";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-muted">
      <div className="container-brand py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-brand-lime flex items-center justify-center">
                <span className="text-xs font-bold text-brand-ink">M</span>
              </div>
              <span className="text-sm font-semibold">Makwilliam Tech Solutions</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Technology that moves your business forward.
            </p>
          </div>

          <div>
            <p className="eyebrow">Company</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-brand-ink hover:translate-x-1 inline-block transition-all duration-200">About</Link></li>
              <li><Link href="/services" className="hover:text-brand-ink hover:translate-x-1 inline-block transition-all duration-200">Services</Link></li>
              <li><Link href="/portfolio" className="hover:text-brand-ink hover:translate-x-1 inline-block transition-all duration-200">Portfolio</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow">Get in touch</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-brand-ink hover:translate-x-1 inline-block transition-all duration-200">Contact</Link></li>
              <li><Link href="/book-appointment" className="hover:text-brand-ink hover:translate-x-1 inline-block transition-all duration-200">Book Appointment</Link></li>
              <li><Link href="/request-quote" className="hover:text-brand-ink hover:translate-x-1 inline-block transition-all duration-200">Request Quote</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
          © <Suspense fallback={<span>2025</span>}><CurrentYear /></Suspense> Makwilliam Tech Solutions. All rights reserved.
        </div>
      </div>
    </footer>
  );
}