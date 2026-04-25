import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "@/components/ui";
import { getMe, persistUserProfile, signIn } from "@/lib/api/auth";
import {
  type SignInFormValues,
  signInSchema,
} from "@/lib/validation/sign-in-schema";

export function SignInPage() {
  const navigate = useNavigate();

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = async (values: SignInFormValues) => {
    try {
      const result = await signIn(values);
      const token = result?.access_token ?? result?.token;
      if (token) {
        localStorage.setItem("auth_token", token);
      }

      persistUserProfile({
        role: result?.role ?? result?.user?.role,
        email: result?.email ?? result?.user?.email ?? values.email,
        first_name: result?.first_name ?? result?.user?.first_name,
        last_name: result?.last_name ?? result?.user?.last_name,
      });

      if (token && !(result?.role ?? result?.user?.role)) {
        try {
          const me = await getMe(token);
          if (me) {
            persistUserProfile(me);
          }
        } catch {
          // Keep successful login path; startup checks and guarded routes will handle auth state.
        }
      }

      const normalizedRole = localStorage
        .getItem("auth_role")
        ?.trim()
        .toLowerCase();

      toast.success("Signed in successfully.");
      navigate(normalizedRole === "admin" ? "/admin/dashboard" : "/");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";
      toast.error(message);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Sign in</CardTitle>
          <CardDescription>
            Sign in to identify gemstones and predict prices.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            className="space-y-4"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="........"
                autoComplete="current-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          New to Gemstone Vision?
          <Link to="/sign-up" className="ml-1 text-primary hover:underline">
            Create an account
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
