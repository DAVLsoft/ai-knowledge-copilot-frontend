import { Link } from "react-router-dom";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";

export const NotFoundPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-6 main:bg-[image:var(--muted-gradient)]">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="flex flex-col items-center gap-2">
          <CardTitle className="text-2xl font-semibold">
            Page not found
          </CardTitle>
          <CardDescription>
            The page you are looking for does not exist or has been moved.
          </CardDescription>
          <CardAction className="mt-2 self-center">
            <Link to={ROUTES.home} className={buttonVariants()}>
              Go home
            </Link>
          </CardAction>
        </CardHeader>
      </Card>
    </main>
  );
};
