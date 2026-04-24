import { Gem, Menu } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

const links = [
  { label: 'Identify Gems', href: '#' },
  { label: 'Price Predictor', href: '#' },
]

const authLinks = [
  { label: 'Sign In', to: '/sign-in', variant: 'ghost' as const },
  { label: 'Sign Up', to: '/sign-up', variant: 'default' as const },
]

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold">
          <Gem className="size-4" />
          Gemstone Vision
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <Button key={link.label} variant="ghost" asChild>
              <a href={link.href}>{link.label}</a>
            </Button>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {authLinks.map((link) => (
            <Button key={link.label} variant={link.variant} asChild>
              <Link to={link.to}>{link.label}</Link>
            </Button>
          ))}
        </div>

        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open navigation menu">
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-6">
              <SheetHeader>
                <SheetTitle className="inline-flex items-center gap-2">
                  <Gem className="size-4" />
                  Gemstone Vision
                </SheetTitle>
                <SheetDescription>Identify gems and estimate prices from real-world data.</SheetDescription>
              </SheetHeader>

              <nav className="mt-6 flex flex-col gap-2">
                {links.map((link) => (
                  <Button key={link.label} variant="ghost" className="justify-start" asChild>
                    <a href={link.href}>{link.label}</a>
                  </Button>
                ))}
              </nav>

              <div className="mt-6 space-y-2 border-t pt-6">
                {authLinks.map((link) => (
                  <Button key={link.label} variant={link.variant} className="w-full" asChild>
                    <Link to={link.to}>{link.label}</Link>
                  </Button>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
