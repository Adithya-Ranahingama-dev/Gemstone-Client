import { Gem, History, LayoutDashboard, LogOut, Menu } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import {
  Avatar,
  AvatarFallback,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { clearStoredAuth } from "@/lib/api/auth";

const links = [
  { label: "Identify Gems", to: "/identify-gems" },
  { label: "Price Predictor", to: "/price-predictions" },
];

const authLinks = [
  { label: "Sign In", to: "/sign-in", variant: "ghost" as const },
  { label: "Sign Up", to: "/sign-up", variant: "default" as const },
];

export function Navbar() {
  const navigate = useNavigate();
  const isAuthenticated = Boolean(localStorage.getItem("auth_token"));
  const role = localStorage.getItem("auth_role")?.trim().toLowerCase();
  const canViewMyPredictions = role === "user";
  const canViewAdminDashboard = role === "admin";
  const email = localStorage.getItem("auth_email");
  const firstName = localStorage.getItem("auth_first_name")?.trim() ?? "";
  const lastName = localStorage.getItem("auth_last_name")?.trim() ?? "";
  const fullName =
    [firstName, lastName].filter(Boolean).join(" ") || "Gemstone User";
  const displayEmail = email ?? "No email available";
  const nameInitials =
    `${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toUpperCase();
  const avatarFallback =
    nameInitials || (email ? email.slice(0, 2).toUpperCase() : "GV");

  const handleLogout = () => {
    clearStoredAuth();
    navigate("/sign-in");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold"
        >
          <Gem className="size-4" />
          Gemstone Vision
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <Button key={link.label} variant="ghost" asChild>
              <Link to={link.to}>{link.label}</Link>
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {!isAuthenticated && (
            <div className="hidden items-center gap-2 md:flex">
              {authLinks.map((link) => (
                <Button key={link.label} variant={link.variant} asChild>
                  <Link to={link.to}>{link.label}</Link>
                </Button>
              ))}
            </div>
          )}

          {isAuthenticated && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  aria-label="Account options"
                >
                  <Avatar className="size-8">
                    <AvatarFallback>{avatarFallback}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel className="space-y-0.5">
                  <p className="text-sm font-medium leading-none">{fullName}</p>
                  <p className="text-xs font-normal text-muted-foreground">
                    {displayEmail}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {canViewMyPredictions && (
                  <DropdownMenuItem asChild>
                    <Link to="/my-predictions">
                      <History className="size-4" />
                      My Predictions
                    </Link>
                  </DropdownMenuItem>
                )}
                {canViewAdminDashboard && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin/dashboard">
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="size-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation menu"
                >
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 p-6">
                <SheetHeader>
                  <SheetTitle className="inline-flex items-center gap-2">
                    <Gem className="size-4" />
                    Gemstone Vision
                  </SheetTitle>
                  <SheetDescription>
                    Identify gems and estimate prices from real-world data.
                  </SheetDescription>
                </SheetHeader>

                <nav className="mt-6 flex flex-col gap-2">
                  {links.map((link) => (
                    <Button
                      key={link.label}
                      variant="ghost"
                      className="justify-start"
                      asChild
                    >
                      <Link to={link.to}>{link.label}</Link>
                    </Button>
                  ))}
                  {canViewMyPredictions && (
                    <Button variant="ghost" className="justify-start" asChild>
                      <Link to="/my-predictions">My Predictions</Link>
                    </Button>
                  )}
                  {canViewAdminDashboard && (
                    <Button variant="ghost" className="justify-start" asChild>
                      <Link to="/admin/dashboard">Dashboard</Link>
                    </Button>
                  )}
                </nav>

                {!isAuthenticated && (
                  <div className="mt-6 space-y-2 border-t pt-6">
                    {authLinks.map((link) => (
                      <Button
                        key={link.label}
                        variant={link.variant}
                        className="w-full"
                        asChild
                      >
                        <Link to={link.to}>{link.label}</Link>
                      </Button>
                    ))}
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
