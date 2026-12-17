/**
 * Small test component verifying Tailwind CSS v4 utility classes.
 */
export default function TailwindCheck() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-emerald-500/30 bg-slate-900 p-6 shadow-xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
          FoodCircle Frontend
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
          Tailwind CSS is active
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Configured via <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">@tailwindcss/vite</code> and{' '}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">@import &quot;tailwindcss&quot;;</code>.
        </p>
      </div>
    </div>
  )
}
