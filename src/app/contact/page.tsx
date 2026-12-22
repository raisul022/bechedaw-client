'use client';

import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Thank you! Our support team will reply within 24 hours.');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Get in Touch</span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Contact Bechedaw.com</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Have a question about an order, seller verification, or reporting a suspicious listing?
            Reach out to our moderation and support team.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <MapPin className="mt-0.5 h-5 w-5 text-teal-700" />
              <div>
                <p className="text-sm font-bold text-slate-900">Office Address</p>
                <p className="text-sm text-slate-600">Road 11, Banani, Dhaka 1213, Bangladesh</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <Phone className="mt-0.5 h-5 w-5 text-teal-700" />
              <div>
                <p className="text-sm font-bold text-slate-900">Phone Support</p>
                <p className="text-sm text-slate-600">+880 1711-000000 (Sat–Thu, 10 AM – 7 PM)</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <Mail className="mt-0.5 h-5 w-5 text-teal-700" />
              <div>
                <p className="text-sm font-bold text-slate-900">Email</p>
                <p className="text-sm text-slate-600">support@bechedaw.com</p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">Send a Message</h2>
          <div>
            <label className="text-xs font-semibold text-slate-700">Your Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ayman Chowdhury"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Message</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help you?"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            <Send className="h-4 w-4" /> Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
