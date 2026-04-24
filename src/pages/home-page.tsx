import { Link } from 'react-router-dom'

import { Button } from '@/components/ui'

export function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-12 sm:px-6 lg:px-8">
      <section className="flex w-full justify-center gap-8 bg-linear-to-br from-background via-background to-muted/20 lg:gap-12">
        <div className="space-y-6 text-center">
          <p className="inline-flex rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            AI-powered gem analysis
          </p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Identify gemstones instantly and estimate their market value with confidence.
          </h1>

          <p className="max-w-2xl mx-auto text-base text-muted-foreground sm:text-lg">
            Upload a gemstone image, get an accurate class prediction, and receive a data-driven price estimate based on key gem characteristics.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row justify-center">
            <Button asChild size="lg">
              <Link to="/sign-up">Get Started</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/sign-in">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}
