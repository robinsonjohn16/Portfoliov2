import React, { useState } from "react";

/**
 * Dr. William - Doctor Portfolio Landing Page
 * Single-file React + Tailwind clone.
 */

const NAV_LINKS = ["Home", "About", "Blog", "Services"];

const WHY_ME = [
  {
    title: "Expert Medical Care",
    desc: "Over decade of experience diagnosing and managing complex health conditions.",
  },
  {
    title: "Caring Approach",
    desc: "Every patient is treated with empathy, respect, and genuine care.",
  },
  {
    title: "Personal Care",
    desc: "Tailored care plans built around each patient's unique medical needs.",
  },
  {
    title: "Trusted Care",
    desc: "3,000+ patients served with consistency, transparency, and trust.",
  },
];

const SERVICES = [
  {
    title: "Chronic Disease Management",
    desc: "Long-term treatment plans for diabetes, hypertension, and more.",
    img: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&q=80",
  },
  {
    title: "General Health Checkup",
    desc: "Comprehensive health assessment for overall wellbeing.",
    img: "https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0?w=600&q=80",
  },
  {
    title: "Cardiac & Blood Pressure Care",
    desc: "Expert management for heart and BP-related conditions.",
    img: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=600&q=80",
  },
];

const TESTIMONIALS = [
  {
    name: "Mr John",
    role: "Patient",
    quote:
      "Dr William truly listens to his patients. He explained my diagnosis clearly and made me feel completely at ease throughout my treatment.",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    name: "Watson",
    role: "Patient",
    quote:
      "Professional, kind, and extremely knowledgeable. Dr William helped me manage my chronic condition with care and patience.",
    avatar: "https://randomuser.me/api/portraits/men/45.jpg",
  },
  {
    name: "Sara",
    role: "Patient",
    quote:
      "I've never met a more compassionate doctor. Real difference in my care.",
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
  },
];

const PLANS = [
  {
    name: "Regular",
    price: 59,
    features: [
      "Monthly health consultation",
      "Basic medical advice via chat",
      "Prescription support",
      "Follow-up reminders",
    ],
  },
  {
    name: "Standard",
    price: 79,
    features: [
      "Bi-weekly online consultations",
      "Personalized health plan",
      "24/7 chat support",
      "Routine health reports",
    ],
  },
  {
    name: "Premium",
    price: 89,
    features: [
      "Weekly consultation calls",
      "24/7 emergency support",
      "Full medical reports & analysis",
      "Wellness & nutrition guidance",
    ],
  },
];

const ARTICLES = [
  {
    tag: "Health",
    title: "Why Regular Checkups Matter More Than You Think",
    date: "January 27, 2025",
    read: "4 min read",
    img: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=600&q=80",
  },
  {
    tag: "Health",
    title: "Managing High Blood Pressure the Right Way",
    date: "January 27, 2025",
    read: "4 min read",
    img: "https://images.unsplash.com/photo-1550831107-1553da8c8464?w=600&q=80",
  },
  {
    tag: "Health",
    title: "Understanding Diabetes: A Lifestyle, Not Just a Diagnosis",
    date: "January 27, 2025",
    read: "4 min read",
    img: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&q=80",
  },
];

const FAQS = [
  "What should I bring to my first appointment?",
  "How long does a consultation usually take?",
  "Do you accept walk-in patients?",
  "Can I book an online consultation?",
];

const CASE_STUDIES = [
  {
    name: "Mr A. Rahman",
    concern: "Constant fatigue...",
    img: "https://randomuser.me/api/portraits/men/52.jpg",
  },
  {
    name: "Mr Daniel R.",
    concern: "Irregular heartbeat...",
    img: "https://randomuser.me/api/portraits/women/50.jpg",
  },
];

function StarRow() {
  return (
    <div className="flex gap-0.5 text-blue-500">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i}>★</span>
      ))}
    </div>
  );
}

function FaqItem({ question, isOpen, onClick }) {
  return (
    <div className="border-b border-gray-200 py-4">
      <button
        onClick={onClick}
        className="flex w-full items-center justify-between text-left font-medium text-gray-800"
      >
        {question}
        <span className="ml-4 text-xl">{isOpen ? "−" : "+"}</span>
      </button>
      {isOpen && (
        <p className="mt-2 text-sm text-gray-500">
          Bring your previous medical records, any required test reports, and a
          list of current medications if applicable.
        </p>
      )}
    </div>
  );
}

export default function DoctorPortfolio() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 flex items-center justify-between bg-white/90 px-6 py-4 backdrop-blur md:px-16">
        <div className="rounded-full border border-gray-300 px-4 py-1.5 text-sm font-semibold">
          Dr. William
        </div>
        <nav className="hidden gap-8 text-sm font-medium text-gray-700 md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link} href="#" className="hover:text-blue-600">
              {link}
            </a>
          ))}
        </nav>
        <button className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Contact Me
        </button>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-blue-50 px-6 pb-16 pt-10 md:px-16">
        <div className="relative mx-auto max-w-3xl text-center">
          <div className="absolute -left-4 top-4 hidden w-48 rounded-2xl bg-white p-4 text-left shadow-lg md:block">
            <p className="text-2xl font-bold text-blue-600">10+</p>
            <p className="text-xs text-gray-500">
              Years of Experience providing trusted, professional medical care
              since 2015.
            </p>
          </div>

          <div className="absolute -right-4 top-28 hidden w-52 rounded-2xl bg-white p-3 text-left shadow-lg md:block">
            <p className="text-xs font-semibold text-gray-700">
              10k+ Satisfied Patients
            </p>
            <p className="text-[11px] text-gray-500">
              MBBS, FCPS (Medicine) — Dedicated to better health through
              trusted care.
            </p>
          </div>

          <img
            src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=500&q=80"
            alt="Dr William"
            className="mx-auto h-64 w-64 rounded-3xl object-cover shadow-xl"
          />

          <h1 className="mt-6 text-3xl font-bold md:text-5xl">Meet Dr. William</h1>
          <p className="mt-2 text-sm text-gray-500">
            MBBS • FCPS (Medicine) • FRCS (UK)
          </p>

          <p className="mx-auto mt-4 max-w-md text-sm text-gray-500">
            Recommended by leading clinics and patients alike.
          </p>

          <button className="mt-6 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
            Book an Appointment →
          </button>
        </div>
      </section>

      {/* Why Me */}
      <section className="px-6 py-16 md:px-16">
        <h2 className="text-center text-2xl font-bold md:text-3xl">Why Me?</h2>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
          {WHY_ME.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                ✚
              </div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="px-6 py-16 md:px-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold md:text-3xl">My Services</h2>
          <button className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            More Services →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
          {SERVICES.map((s) => (
            <div key={s.title} className="overflow-hidden rounded-2xl bg-blue-50">
              <img src={s.img} alt={s.title} className="h-44 w-full object-cover" />
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold">{s.title}</h3>
                  <span className="text-blue-600">↗</span>
                </div>
                <p className="mt-2 text-sm text-gray-500">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-blue-50 px-6 py-16 md:px-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold md:text-3xl">
            Trusted by Patients, Driven by Care
          </h2>
          <div className="flex gap-2">
            <button className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300">
              ←
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white">
              →
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="rounded-2xl bg-white p-6 shadow-sm">
              <StarRow />
              <p className="mt-3 text-sm text-gray-600">{t.quote}</p>
              <div className="mt-5 flex items-center gap-3">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="h-9 w-9 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Info */}
      <section className="px-6 py-16 md:px-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">Contact Info</h2>
            <p className="mt-2 text-sm text-gray-500">
              Questions? Suggestions? We're just a message away.
            </p>

            <form className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">E-mail</label>
                <input
                  type="email"
                  placeholder="hello@domain.com"
                  className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Services</label>
                <select className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none">
                  <option>Select Service</option>
                  <option>Chronic Disease Management</option>
                  <option>General Health Checkup</option>
                  <option>Cardiac & Blood Pressure Care</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Message</label>
                <textarea
                  rows={3}
                  placeholder="Write here more about your service"
                  className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Book an Appointment
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <img
              src="https://images.unsplash.com/photo-1666214280557-f1b5022eb634?w=700&q=80"
              alt="Doctors"
              className="h-64 w-full rounded-2xl object-cover"
            />
            <div className="grid grid-cols-2 gap-4 rounded-2xl bg-blue-50 p-5 text-sm sm:grid-cols-4">
              <div>
                <p className="font-semibold">Location</p>
                <p className="text-gray-500">123 Maple Street, Springfield</p>
              </div>
              <div>
                <p className="font-semibold">Work Hours</p>
                <p className="text-gray-500">Monday-Friday 11AM-7PM</p>
                <p className="text-gray-500">Sunday 11AM-7PM</p>
              </div>
              <div>
                <p className="font-semibold">Support</p>
                <p className="text-gray-500">hello@william.com</p>
                <p className="text-gray-500">+8232 193 2231</p>
              </div>
              <div>
                <p className="mb-2 font-semibold">Follow</p>
                <div className="flex gap-2 text-gray-500">
                  <span>X</span>
                  <span>f</span>
                  <span>in</span>
                  <span>ig</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-16 text-center md:px-16">
        <h2 className="text-2xl font-bold md:text-3xl">
          Right Care Plan for Your Health
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Flexible options designed to match your personal medical needs.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className="rounded-2xl border border-gray-100 p-8 text-left shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                {plan.name}
              </p>
              <p className="mt-3 text-3xl font-bold">
                ${plan.price}
                <span className="text-sm font-normal text-gray-400">
                  {" "}
                  / per month
                </span>
              </p>
              <p className="mt-1 text-xs text-gray-400">⊙ Billed Annually</p>
              <button className="mt-5 w-full rounded-full bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                Choose Now
              </button>
              <ul className="mt-6 space-y-3 text-sm text-gray-600">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-blue-600">✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Articles */}
      <section className="px-6 py-16 md:px-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold md:text-3xl">Read Articles</h2>
          <button className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            See All →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
          {ARTICLES.map((a) => (
            <div key={a.title} className="overflow-hidden rounded-2xl">
              <img src={a.img} alt={a.title} className="h-44 w-full object-cover" />
              <div className="pt-4">
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-600">
                  {a.tag}
                </span>
                <h3 className="mt-3 font-semibold">{a.title}</h3>
                <p className="mt-2 text-xs text-gray-400">
                  {a.date} · {a.read}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="px-6 py-16 md:px-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold md:text-3xl">Any Question?</h2>
          <button className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            See All →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <img
            src="https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0?w=700&q=80"
            alt="Consultation"
            className="h-72 w-full rounded-2xl object-cover"
          />
          <div>
            {FAQS.map((q, i) => (
              <FaqItem
                key={q}
                question={q}
                isOpen={openFaq === i}
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Case Study */}
      <section className="px-6 py-16 md:px-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold md:text-3xl">My Case Study</h2>
          <button className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            See All →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {CASE_STUDIES.map((c) => (
            <div key={c.name} className="flex items-center gap-4 rounded-2xl border border-gray-100 p-4">
              <img src={c.img} alt={c.name} className="h-24 w-24 rounded-xl object-cover" />
              <div>
                <p className="text-xs text-gray-400">Patient Name</p>
                <p className="font-semibold">{c.name}</p>
                <p className="mt-1 text-xs text-gray-400">Initial Concern</p>
                <p className="text-sm text-gray-600">{c.concern}</p>
                <a href="#" className="mt-2 inline-block text-sm font-medium text-blue-600">
                  Full Case Study ›
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-16 md:px-16">
        <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-3xl bg-blue-100 p-8 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">
              Get in touch with me for Appointment
            </h2>
            <button className="mt-5 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
              Contact Me →
            </button>
          </div>
          <img
            src="https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0?w=700&q=80"
            alt="Doctor consultation"
            className="h-56 w-full rounded-2xl object-cover"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 px-6 py-12 text-gray-300 md:px-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
          <div className="md:col-span-2">
            <h3 className="text-lg font-bold text-white">Let's Connect With Me</h3>
            <div className="mt-4 flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full rounded-full bg-gray-800 px-4 py-2 text-sm focus:outline-none"
              />
              <button className="whitespace-nowrap rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                Get Started
              </button>
            </div>
          </div>
          <div>
            <p className="mb-3 font-semibold text-white">Explore</p>
            <ul className="space-y-2 text-sm">
              <li>Case Studies</li>
              <li>Blog & Insights</li>
              <li>Resources</li>
              <li>FAQs</li>
            </ul>
          </div>
          <div>
            <p className="mb-3 font-semibold text-white">Quick Links</p>
            <ul className="space-y-2 text-sm">
              <li>Home</li>
              <li>About</li>
              <li>Service</li>
              <li>Testimonials</li>
              <li>Pricing</li>
            </ul>
          </div>
          <div>
            <p className="mb-3 font-semibold text-white">Legal Links</p>
            <ul className="space-y-2 text-sm">
              <li>Privacy Policy</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-gray-700 pt-6 text-xs md:flex-row">
          <p>Copyright © 2025 Dr. William. All Rights Reserved.</p>
          <div className="flex gap-3">
            <span>X</span>
            <span>f</span>
            <span>in</span>
            <span>ig</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
