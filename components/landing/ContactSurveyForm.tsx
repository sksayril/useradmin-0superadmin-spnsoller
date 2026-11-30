"use client";

import React, { useState } from "react";
import { SOLAR_IMAGES } from "@/lib/spn-solar-data";
import { CardBackdropImage } from "./CardBackdropImage";

/** Site survey and solar consultation request form with card backdrop image. */
export function ContactSurveyForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [systemType, setSystemType] = useState("Residential On-Grid (PM Surya Ghar)");
  const [capacity, setCapacity] = useState("3 kW");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (phone.trim().length < 8) {
      setError("Please enter a valid contact phone number.");
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="group relative overflow-hidden rounded-3xl border border-emerald-200 p-8 text-center">
        <CardBackdropImage src={SOLAR_IMAGES.grid} tone="light" />
        <div className="relative z-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0A7A25] text-lg font-bold text-white">
            ✓
          </div>
          <h3 className="mt-4 text-xl font-extrabold text-slate-900">
            Site Survey Request Received!
          </h3>
          <p className="mt-2 text-sm text-slate-700">
            Thank you, <strong>{name}</strong>. Our SPN Solar Energy engineering
            team will contact you on <strong>{phone}</strong> for your{" "}
            <strong>{capacity}</strong> {systemType} assessment.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName("");
              setPhone("");
              setCity("");
              setMessage("");
            }}
            className="mt-5 rounded-xl bg-[#0A7A25] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="group relative overflow-hidden rounded-3xl border border-slate-200/90 p-6 shadow-sm sm:p-8"
      noValidate
    >
      <CardBackdropImage src={SOLAR_IMAGES.engineer} tone="light" />

      <div className="relative z-10">
        <h3 className="text-lg font-extrabold text-slate-900">
          Book a Free Site Survey &amp; Quote
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Get a custom 3D rooftop layout, bill savings report &amp; PM Surya Ghar
          subsidy check.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1 block text-xs font-semibold text-slate-800"
            >
              Full Name *
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white/95 px-3.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-phone"
              className="mb-1 block text-xs font-semibold text-slate-800"
            >
              Phone / WhatsApp *
            </label>
            <input
              id="contact-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98300 00000"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white/95 px-3.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-city"
              className="mb-1 block text-xs font-semibold text-slate-800"
            >
              City / District
            </label>
            <input
              id="contact-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Kolkata, Siliguri, Durgapur..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white/95 px-3.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-capacity"
              className="mb-1 block text-xs font-semibold text-slate-800"
            >
              Estimated Capacity
            </label>
            <select
              id="contact-capacity"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white/95 px-3 text-sm focus:border-emerald-600 focus:outline-none"
            >
              <option value="1 kW">1 kW</option>
              <option value="2 kW">2 kW</option>
              <option value="3 kW">3 kW (Max Residential Subsidy)</option>
              <option value="5 kW">5 kW</option>
              <option value="10+ kW">10+ kW Commercial</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="contact-type"
            className="mb-1 block text-xs font-semibold text-slate-800"
          >
            Solution Type
          </label>
          <select
            id="contact-type"
            value={systemType}
            onChange={(e) => setSystemType(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white/95 px-3 text-sm focus:border-emerald-600 focus:outline-none"
          >
            <option value="Residential On-Grid (PM Surya Ghar)">
              Residential On-Grid (PM Surya Ghar)
            </option>
            <option value="Commercial & Industrial Solar">
              Commercial &amp; Industrial Solar
            </option>
            <option value="Hybrid Solar (Grid + Battery)">
              Hybrid Solar (Grid + Battery)
            </option>
            <option value="Off-Grid Solar">Off-Grid Solar</option>
          </select>
        </div>

        <div className="mt-4">
          <label
            htmlFor="contact-msg"
            className="mb-1 block text-xs font-semibold text-slate-800"
          >
            Roof / Monthly Bill Notes
          </label>
          <textarea
            id="contact-msg"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us your average monthly bill or roof area..."
            className="w-full rounded-xl border border-slate-200 bg-white/95 p-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-[#0A7A25] text-sm font-bold text-white shadow-sm hover:bg-[#08631D] cursor-pointer"
        >
          Schedule Free Site Survey →
        </button>
      </div>
    </form>
  );
}
