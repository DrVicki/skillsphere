import { ExternalLink, Gamepad2 } from "lucide-react";
import { SHIP_IT_GAME_URL } from "@/lib/shipItGame";

export default function ShipItGameEmbed() {
  return (
    <section
      aria-labelledby="shipit-game-heading"
      className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-[#080d1c] shadow-xl"
    >
      <div className="flex flex-col gap-3 border-b border-cyan-300/15 bg-gradient-to-r from-[#111a36] to-[#17102c] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-2 text-cyan-200" aria-hidden="true">
            <Gamepad2 className="h-5 w-5" />
          </div>
          <div>
            <h3 id="shipit-game-heading" className="font-semibold text-white">
              Interactive ShipIt game
            </h3>
            <p className="mt-1 text-sm leading-5 text-slate-300">
              Play the Full-Stack Sprint and guide an individual TECH460 senior building BookNook, an ecommerce bookstore.
            </p>
          </div>
        </div>
        <a
          href={SHIP_IT_GAME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-200 underline decoration-cyan-300/40 underline-offset-4 hover:text-white"
        >
          Open in new tab <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
      <div className="bg-black p-2 sm:p-3">
        <iframe
          title="ShipIt! The Full-Stack Sprint interactive game"
          src={SHIP_IT_GAME_URL}
          loading="lazy"
          className="h-[min(78vh,760px)] min-h-[560px] w-full rounded-xl border border-cyan-300/15 bg-[#080d1c]"
          sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-same-origin allow-scripts"
          allow="fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <p className="border-t border-cyan-300/15 px-4 py-3 text-xs leading-5 text-slate-400 sm:px-5">
        This interactive activity is hosted on the public ShipIt course site. Your progress in the game is separate from SkillSphere lesson completion.
      </p>
    </section>
  );
}
