import { Mail, MapPin, Phone } from "lucide-react";
import { BRAND_NAME, CONTACT_EMAIL, PHONES } from "@/lib/brand";
import { ContactForm } from "@/components/contact-form";

export const metadata = {
  title: `Contact Us | ${BRAND_NAME}`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-border pb-6">
        <p className="text-xs uppercase tracking-[0.3em] text-primary">Get In Touch</p>
        <h1 className="mt-2 font-heading text-4xl">Contact Us</h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          Questions about an order, a piece, or a custom request? We&apos;d love
          to hear from you.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
        <ContactForm />

        <div className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-foreground/70">
              Studio
            </p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {BRAND_NAME}, Lahore, Pakistan
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-primary">
                  {CONTACT_EMAIL}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="flex flex-col gap-1">
                  {PHONES.map((p) => (
                    <a key={p.tel} href={`tel:${p.tel}`} className="hover:text-primary">
                      {p.display}
                    </a>
                  ))}
                </span>
              </li>
            </ul>
          </div>

          <div className="border-t border-border pt-6">
            <p className="text-xs uppercase tracking-widest text-foreground/70">
              Hours
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Monday – Saturday, 11am – 7pm PKT
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
