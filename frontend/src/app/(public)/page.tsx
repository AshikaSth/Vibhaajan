"use client";

import { Button } from "@/components/ui/button";
import { ShareIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      <section className="flex flex-col items-center text-center px-4 py-24 bg-gradient-to-br from-purple-200 via-white to-white">
        <Link href="/" className="flex items-center space-x-3 mb-6 animate-fade-in">
          <ShareIcon className="h-10 w-10 text-purple-600 animate-bounce-slow" />
          <span className="font-bold text-3xl text-purple-700 tracking-tight">Vibhaajan</span>
        </Link>

        <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900 leading-tight tracking-tight">
          Split bills. Share smiles.
        </h2>
        <p className="text-lg md:text-xl max-w-2xl mb-10 text-gray-700">
          The easiest way to split group expenses and settle up — with friends, family, roommates or teams.
        </p>
        <Button
          size="lg"
          className="rounded-full px-10 py-5 text-lg shadow-lg bg-purple-600 hover:bg-purple-700 text-white transition"
          onClick={() => {
            const section = document.getElementById("features");
            section?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          Get Started
        </Button>
      </section>

      <section
        id="features"
        className="grid md:grid-cols-3 gap-6 px-6 py-20 bg-white"
      >
        <Feature
          icon="🧾"
          title="Track Expenses"
          description="Log shared expenses, add receipts, and keep everything organized by group."
        />
        <Feature
          icon="⚖️"
          title="Fair Splitting"
          description="Split equally, by percentage, or by amount — no math needed."
        />
        <Feature
          icon="💸"
          title="Instant Settlements"
          description="Know who owes whom at a glance. No more awkward reminders."
        />
      </section>
    </main>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-purple-50 p-6 rounded-xl shadow-sm text-center hover:shadow-md transition-all">
      <div className="text-4xl mb-2">{icon}</div>
      <h3 className="text-xl font-semibold mb-1 text-purple-800">{title}</h3>
      <p className="text-gray-700 text-sm">{description}</p>
    </div>
  );
}
