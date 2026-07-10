export function Footer() {
  return (
    <footer className="border-t border-graphite/15">
      <div className="mono mx-auto flex max-w-5xl flex-col gap-2 px-6 py-8 text-xs text-graphite sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} Judah Cagasan</span>
        <span>Built with React · Vite · Supabase</span>
      </div>
    </footer>
  )
}
