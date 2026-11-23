
import { localizedMetadata } from "@/lib/seo";
import Link from "next/link";
import {
  freeWebinar,
  activeWorkshop,
  openEducations,
  corporateEducations,
} from "../../../data/educations";

export const metadata = localizedMetadata(
  "educations",
  "en",
  "AI Training, Workshops and Webinars | ThumbsAd",
  "Explore ThumbsAd AI training programmes, live webinars and practical workshops."
);

export default function EducationsPageEN() {
  return (
    <div className="min-h-screen bg-[#f8fafc] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">

        {/* HERO SECTION */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-xs font-semibold uppercase tracking-wider">
            Training Language: Turkish
          </span>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Build Practical AI Skills for Your Work and Team
          </h1>

          <p className="text-gray-600 text-base sm:text-lg font-normal leading-relaxed">
            Learn to use AI across everyday workflows, marketing and
            sales through live, practical training.
          </p>
        </div>

        {/* 1. UPCOMING PROGRAMS */}
        <div className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Upcoming Programs
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {openEducations.map((item) => (
              <Link
                key={item.id}
                href={`/en/educations/${item.slug}`}
                className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 flex flex-col justify-between group cursor-pointer"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                      {item.duration.en}
                    </span>

                    <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
                      Pre-order
                    </span>

                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                      Language: {item.language}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 leading-snug group-hover:text-[#0a246b] transition-colors">
                    {item.title.en}
                  </h3>

                  <p className="text-sm text-gray-600 leading-relaxed">
                    {item.shortDescription.en}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-gray-100 flex items-center justify-end">
                  <span className="text-xs font-bold text-blue-600 group-hover:text-blue-800 transition-colors">
                    Notify Me When Available →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* 2. CORPORATE TRAINING PROGRAMS */}
        <div className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Corporate Training Programs
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {corporateEducations.map((item) => (
              <Link
                key={item.id}
                href={`/en/educations/${item.slug}`}
                className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 flex flex-col justify-between group cursor-pointer"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-100 px-3 py-1 rounded-full inline-block">
                      Corporate • {item.duration.en}
                    </span>

                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 inline-block">
                      Language: {item.language}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 leading-snug group-hover:text-[#0a246b] transition-colors">
                    {item.title.en}
                  </h3>

                  <p className="text-sm text-gray-600 leading-relaxed">
                    {item.shortDescription.en}
                  </p>
                </div>

                <span className="w-full text-center border border-gray-200 group-hover:bg-[#0a246b] group-hover:text-white group-hover:border-[#0a246b] text-gray-800 font-semibold py-2.5 rounded-2xl transition-all text-sm mt-6 block">
                  Request Custom Quote
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* 3. COMPLETED EVENTS */}
        <div className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Completed Events
          </h2>

          {/* OCTOBER 24 WEBINAR */}
          <Link
            href={`/en/educations/${freeWebinar.slug}`}
            className="block bg-[#0a246b] text-white rounded-3xl p-8 sm:p-10 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group cursor-pointer"
          >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 relative z-10">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block px-3 py-1 bg-white/20 text-white border border-white/30 text-xs font-bold rounded-md uppercase tracking-wider">
                    This Event Has Ended
                  </span>

                  <span className="inline-block px-3 py-1 bg-white/10 text-blue-200 border border-white/20 text-xs font-bold rounded-md uppercase tracking-wider">
                    Language: {freeWebinar.language}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-white group-hover:text-blue-200 transition-colors">
                  {freeWebinar.title.en}
                </h3>

                <p className="text-blue-100/90 max-w-2xl text-base leading-relaxed">
                  {freeWebinar.shortDescription.en}
                </p>

                <div className="flex flex-wrap gap-6 pt-2 text-sm text-blue-200 font-medium">
                  <span>📅 {freeWebinar.date?.en}</span>
                  <span>⏰ {freeWebinar.time?.en}</span>
                </div>
              </div>

              <span className="w-full lg:w-auto text-center bg-white text-[#0a246b] group-hover:bg-blue-50 font-bold px-8 py-3.5 rounded-2xl transition-all shadow-md whitespace-nowrap">
                View Event Details →
              </span>
            </div>
          </Link>

          {/* NOVEMBER 14–15 WORKSHOP */}
          <Link
            href={`/en/educations/${activeWorkshop.slug}`}
            className="block bg-[#0a246b] text-white rounded-3xl p-8 sm:p-10 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden group cursor-pointer"
          >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 relative z-10">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block px-3 py-1 bg-white/20 text-white border border-white/30 text-xs font-bold rounded-md uppercase tracking-wider">
                    This Event Has Ended
                  </span>

                  <span className="inline-block px-3 py-1 bg-white/10 text-blue-200 border border-white/20 text-xs font-bold rounded-md uppercase tracking-wider">
                    Language: {activeWorkshop.language}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-white group-hover:text-blue-200 transition-colors">
                  {activeWorkshop.title.en}
                </h3>

                <p className="text-blue-100/90 max-w-2xl text-base leading-relaxed">
                  {activeWorkshop.shortDescription.en}
                </p>

                <div className="flex flex-wrap gap-6 pt-2 text-sm text-blue-200 font-medium">
                  <span>📅 November 14–15, 2026</span>
                  <span>⏰ 12:00–15:00 (TRT)</span>
                </div>
              </div>

              <span className="w-full lg:w-auto text-center bg-white text-[#0a246b] group-hover:bg-blue-50 font-bold px-8 py-3.5 rounded-2xl transition-all shadow-md whitespace-nowrap">
                View Event Details →
              </span>
            </div>
          </Link>
        </div>

      </div>
    </div>
  );
}
