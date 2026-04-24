export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-center px-4 text-center text-sm text-muted-foreground sm:px-6 lg:px-8">
        © {new Date().getFullYear()} Gemstone Vision
      </div>
    </footer>
  )
}
