"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Send, MessageCircle, Mail, Phone, MapPin, CheckCircle } from "lucide-react";
import { siteConfig } from "@/lib/data/site";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Button } from "@/components/ui/button";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  projectType: z.string().min(1, "Please select a project type"),
  budget: z.string().min(1, "Please select a budget range"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  preferredDate: z.string().optional(),
});

type ContactForm = z.infer<typeof contactSchema>;

export function ContactPageClient() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactForm) => {
    // No backend: hand the enquiry to the visitor's email app, pre-filled
    setLoading(true);
    const subject = `Project enquiry — ${data.projectType} (${data.name})`;
    const body = [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone}`,
      `Project type: ${data.projectType}`,
      `Budget: ${data.budget}`,
      data.preferredDate ? `Preferred date: ${data.preferredDate}` : "",
      "",
      data.message,
    ]
      .filter((l, i) => l !== "" || i === 6)
      .join("\n");
    window.location.href = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
    reset();
    setLoading(false);
  };

  return (
    <div className="pt-24 section-padding ambient-gradient min-h-screen">
      <div className="max-w-7xl mx-auto">
        <RevealOnScroll>
          <p className="label-sm text-champagne mb-4">Get in Touch</p>
          <h1 className="heading-lg text-elegant-black mb-4">Book a Consultation</h1>
          <p className="text-soft-gray max-w-2xl mb-16">
            Share your vision and let&apos;s create something extraordinary together.
            We respond within 24 hours.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Contact info */}
          <RevealOnScroll className="lg:col-span-2 space-y-6">
            {[
              { icon: Mail, label: "Email", value: siteConfig.contact.email },
              { icon: Phone, label: "Phone", value: siteConfig.contact.phone },
              { icon: MapPin, label: "Location", value: siteConfig.contact.location },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="glass-card rounded-2xl p-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-champagne/10 flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-champagne" />
                </div>
                <div>
                  <p className="label-sm text-soft-gray">{label}</p>
                  <p className="text-elegant-black mt-1">{value}</p>
                </div>
              </div>
            ))}

            <a
              href={`https://wa.me/${siteConfig.contact.whatsapp}?text=Hi%20Vanshika,%20I'd%20like%20to%20discuss%20an%20interior%20design%20project.`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card rounded-2xl p-6 flex items-center gap-4 hover:border-champagne/30 transition-colors block"
            >
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                <MessageCircle size={18} className="text-green-600" />
              </div>
              <div>
                <p className="font-medium text-elegant-black">WhatsApp</p>
                <p className="text-sm text-soft-gray">Chat with us instantly</p>
              </div>
            </a>
          </RevealOnScroll>

          {/* Form */}
          <RevealOnScroll delay={0.2} className="lg:col-span-3">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card rounded-2xl p-12 text-center"
              >
                <CheckCircle size={48} className="text-champagne mx-auto mb-4" />
                <h2 className="heading-md text-elegant-black mb-2">Almost there!</h2>
                <p className="text-soft-gray">
                  Your email app should now be open with your message ready — just press send. You can also reach Vanshika on WhatsApp.
                </p>
                <Button variant="outline" className="mt-6" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="glass-card rounded-2xl p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="label-sm text-elegant-black block mb-2">Full Name</label>
                    <input
                      {...register("name")}
                      className="w-full px-4 py-3 rounded-xl bg-ivory border border-warm-beige focus:border-champagne focus:outline-none transition-colors"
                      placeholder="Your name"
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="label-sm text-elegant-black block mb-2">Email</label>
                    <input
                      {...register("email")}
                      type="email"
                      className="w-full px-4 py-3 rounded-xl bg-ivory border border-warm-beige focus:border-champagne focus:outline-none transition-colors"
                      placeholder="you@email.com"
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="label-sm text-elegant-black block mb-2">Phone</label>
                    <input
                      {...register("phone")}
                      className="w-full px-4 py-3 rounded-xl bg-ivory border border-warm-beige focus:border-champagne focus:outline-none transition-colors"
                      placeholder="+971 ..."
                    />
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label className="label-sm text-elegant-black block mb-2">Preferred Date</label>
                    <input
                      {...register("preferredDate")}
                      type="date"
                      className="w-full px-4 py-3 rounded-xl bg-ivory border border-warm-beige focus:border-champagne focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="label-sm text-elegant-black block mb-2">Project Type</label>
                    <select
                      {...register("projectType")}
                      className="w-full px-4 py-3 rounded-xl bg-ivory border border-warm-beige focus:border-champagne focus:outline-none transition-colors"
                    >
                      <option value="">Select type</option>
                      {["Residential", "Luxury Villa", "Commercial", "Office", "Hospitality", "Renovation"].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    {errors.projectType && <p className="text-red-500 text-xs mt-1">{errors.projectType.message}</p>}
                  </div>
                  <div>
                    <label className="label-sm text-elegant-black block mb-2">Budget Range</label>
                    <select
                      {...register("budget")}
                      className="w-full px-4 py-3 rounded-xl bg-ivory border border-warm-beige focus:border-champagne focus:outline-none transition-colors"
                    >
                      <option value="">Select budget</option>
                      {["₹5L - ₹15L", "₹15L - ₹30L", "₹30L - ₹50L", "₹50L - ₹1Cr", "₹1Cr+"].map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                    {errors.budget && <p className="text-red-500 text-xs mt-1">{errors.budget.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="label-sm text-elegant-black block mb-2">Tell Us About Your Project</label>
                  <textarea
                    {...register("message")}
                    rows={5}
                    className="w-full px-4 py-3 rounded-xl bg-ivory border border-warm-beige focus:border-champagne focus:outline-none transition-colors resize-none"
                    placeholder="Describe your vision, space, and requirements..."
                  />
                  {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>}
                </div>

                <Button type="submit" variant="gold" size="lg" disabled={loading} className="w-full md:w-auto">
                  {loading ? "Sending..." : "Send Consultation Request"}
                  <Send size={16} />
                </Button>
              </form>
            )}
          </RevealOnScroll>
        </div>
      </div>
    </div>
  );
}
