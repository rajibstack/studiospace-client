"use client";

import Link from "next/link";
import { Camera } from "lucide-react";
import { useState, useEffect } from "react";

export default function Footer() {
  const [categories, setCategories] = useState([
    { name: "Photo Studios" },
    { name: "Sound Stages" },
    { name: "Podcast Rooms" },
    { name: "Music Suites" },
    { name: "Art Workshops" },
  ]);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    fetch(`${apiUrl}/api/studios`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch studios");
        }
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const uniqueCategories = [...new Set(data.map((studio) => studio.category))]
            .filter(Boolean)
            .map((cat) => ({ name: cat }));

          if (uniqueCategories.length > 0) {
            setCategories(uniqueCategories);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to fetch categories for footer:", err);
      });
  }, []);

  return (
    <footer className="bg-neutral-100 dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold text-neutral-900 dark:text-white tracking-wider"
          >
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-rose-500 rounded-xl text-black">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <span>
              Studio<span className="text-amber-500">Space</span>
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Peer-to-peer marketplace connecting creators with world-class production spaces,
            recording suites, and workshops.
          </p>
        </div>

        <div>
          <h3 className="text-neutral-900 dark:text-white font-semibold mb-4 text-sm tracking-wider uppercase">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                href="/"
                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/studios"
                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                Explore Studios
              </Link>
            </li>
            <li>
              <Link
                href="/#how-it-works"
                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                How It Works
              </Link>
            </li>
            <li>
              <Link
                href="/#about-us"
                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              >
                About Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-neutral-900 dark:text-white font-semibold mb-4 text-sm tracking-wider uppercase">
            Popular Categories
          </h3>
          <ul className="space-y-2 text-sm">
            {categories.map((cat) => (
              <li key={cat.name}>
                <Link
                  href={`/studios?category=${encodeURIComponent(cat.name)}`}
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-neutral-900 dark:text-white font-semibold mb-4 text-sm tracking-wider uppercase">
            Newsletter
          </h3>
          <p className="text-sm mb-3">Subscribe to get host updates &amp; studio discount offers.</p>
          <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors"
            />
            <button className="bg-amber-500 hover:bg-amber-400 text-neutral-950 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer">
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-neutral-900 py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
        <p>© 2026 StudioSpace Platform. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <svg
            className="w-4 h-4 fill-current hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
            viewBox="0 0 24 24"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>
      </div>
    </footer>
  );
}