import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { type SubmitHandler, useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { ApiError } from "@/api/apiError";
import { loginUser } from "@/api/authAPI";
import { broadcastLogin } from "@/api/authSync";
import { Logo } from "@/components/atoms/Logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { toast } from "@/components/ui/toast";
import fieldValidation from "@/constants/fieldValidation";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/stores/authStore";

type LoginFormValues = {
  username: string;
  password: string;
};

export const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<LoginFormValues> = async (data) => {
    try {
      const { username, password } = data;
      const response = await loginUser(username, password);

      useAuthStore
        .getState()
        .setAccessToken(response.access_token, response.expires_in);
      useAuthStore.getState().setUser(response.user);
      useAuthStore.getState().setStatus("authenticated");

      broadcastLogin(
        response.user,
        response.access_token,

        useAuthStore.getState().accessTokenExpiresAt,
      );

      toast.add({
        title: "Successfully logged in!",
        type: "success",
      });
    } catch (error) {
      if (error instanceof ApiError) {
        const formFields = new Set<keyof LoginFormValues>([
          "username",
          "password",
        ]);
        let hasVisibleFieldError = false;

        Object.entries(error.fieldErrors).forEach(([field, message]) => {
          if (!formFields.has(field as keyof LoginFormValues)) return;

          setError(field as keyof LoginFormValues, {
            message,
          });
          hasVisibleFieldError = true;
        });

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (!hasVisibleFieldError) {
          setError("root", {
            message: error.message,
          });
        }

        return;
      }

      setError("root", {
        message: "Unexpected error. Please try again.",
      });
    }
  };

  return (
    <Card className="flex flex-col gap-6">
      <CardHeader className="items-center gap-2">
        <Logo className="m-auto h-10 w-10 rounded-md" />
        <CardTitle className="text-center text-xl font-semibold">
          Welcome to DAVL SOFT
        </CardTitle>
        <CardDescription className="text-center">
          Enter your username and password to log in.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field
              data-invalid={errors.username ? true : undefined}
              className="gap-2"
            >
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                {...register("username", fieldValidation.login.username)}
                placeholder="Enter your username or email address"
                aria-invalid={errors.username ? true : undefined}
                aria-describedby={
                  errors.username ? "username-error" : undefined
                }
              />
              {errors.username ? (
                <FieldError id="username-error">
                  {errors.username.message}
                </FieldError>
              ) : (
                <FieldDescription id="username-description">
                  You can use either your username or email address.
                </FieldDescription>
              )}
            </Field>
            <Field
              className="gap-2"
              data-invalid={errors.password ? true : undefined}
            >
              <div className="flex items-center">
                <FieldLabel htmlFor="password">Password</FieldLabel>
              </div>
              <InputGroup className="overflow-hidden bg-background! main:border-border">
                <InputGroupInput
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="pr-10"
                  {...register("password", fieldValidation.login.password)}
                  aria-invalid={errors.password ? true : undefined}
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
                />
                <InputGroupButton
                  type="button"
                  size="icon-sm"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-controls="password"
                  onClick={() => setShowPassword(!showPassword)}
                  className="h-full main:rounded-none main:border-none main:bg-chart-5"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" />
                  ) : (
                    <Eye aria-hidden="true" />
                  )}
                </InputGroupButton>
              </InputGroup>
              {errors.password && (
                <FieldError id="password-error">
                  {errors.password.message}
                </FieldError>
              )}
            </Field>
            <Field>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="main:border-ring main:bg-[image:var(--primary-gradient)] main:hover:brightness-95"
              >
                {isSubmitting ? "Logging in ..." : "Log in"}
              </Button>
              {errors.root && (
                <FieldError className="text-center">
                  {errors.root.message}
                </FieldError>
              )}
              <FieldDescription className="text-center">
                Don&apos;t have an account?{" "}
                <Link
                  to={ROUTES.register}
                  className="font-medium text-foreground"
                >
                  Create account
                </Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
};
