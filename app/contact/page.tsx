import { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Football Pulse",
  description: "Get in touch with the Football Pulse team for inquiries, partnerships, or support.",
  alternates: { canonical: "https://www.footballpulse.online/contact" },
};

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-5xl mx-auto flex flex-col gap-12">

        <div className="text-center max-w-2xl mx-auto flex flex-col gap-4">
          <h1 className="text-4xl font-black uppercase tracking-tight">Get in Touch</h1>
          <p className="text-muted-foreground text-lg">
            Have a question, feedback, or business inquiry? Reach out to the Football Pulse team using the form below or by email.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

          {/* Contact Information */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="flex gap-6 items-start">
              <div className="p-4 rounded-2xl bg-primary/10 text-primary">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">Email Us</h3>
                <p className="text-muted-foreground text-sm mb-2">For support and inquiries</p>
                <a href="mailto:kaium4619@gmail.com" className="text-primary font-black hover:underline">
                  kaium4619@gmail.com
                </a>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="p-4 rounded-2xl bg-primary/10 text-primary">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">Social Media</h3>
                <p className="text-muted-foreground text-sm mb-2">Follow us for live updates</p>
                <div className="flex gap-4 font-black text-sm uppercase">
                  <a href="https://x.com/football_pulse_" target="_blank" rel="noreferrer" className="hover:text-primary">X</a>
                  <a href="https://www.instagram.com/football_pulse.official/" target="_blank" rel="noreferrer" className="hover:text-primary">Instagram</a>
                  <a href="https://www.facebook.com/profile.php?id=61597002143423" target="_blank" rel="noreferrer" className="hover:text-primary">Facebook</a>
                  <a href="https://fr.pinterest.com/footballpulseofficial/" target="_blank" rel="noreferrer" className="hover:text-primary">Pinterest</a>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-card border border-border p-8 md:p-10 rounded-[40px]">
            <ContactForm />
          </div>

        </div>
      </div>
    </div>
  );
}
