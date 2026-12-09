import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";

import { ApiError } from "@/api/apiError";
import { loginUser, registerUser } from "@/api/authAPI";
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
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { toast } from "@/components/ui/toast";
import fieldValidation from "@/constants/fieldValidation";
import { useAuthStore } from "@/stores/authStore";

import type { LoginFormValues } from "../LoginForm/LoginForm";

type RegisterFormValues = {
  email: string;
  username: string;
  password: string;
};

export const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      email: "",
      username: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<RegisterFormValues> = async (data) => {
    try {
      await registerUser(data);

      toast.add({
        title: "Account successfully created!",
        type: "success",
      });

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
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          setError("root", {
            message:
              error.message ||
              "An account with this email or username already exists.",
          });
          return;
        }

        const formFields = new Set<keyof RegisterFormValues>([
          "email",
          "username",
          "password",
        ]);
        let hasVisibleFieldError = false;

        Object.entries(error.fieldErrors).forEach(([field, message]) => {
          if (!formFields.has(field as keyof RegisterFormValues)) return;

          setError(field as keyof RegisterFormValues, {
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
          Create your account
        </CardTitle>
        <CardDescription className="text-center">
          Enter your username, email, and password to get started.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field
              className="gap-2"
              data-invalid={errors.email ? true : undefined}
            >
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                {...register("email", fieldValidation.register.email)}
                placeholder="Enter your email address"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={
                  errors.email ? "email-error" : "email-description"
                }
              />
              {errors.email && (
                <FieldError id="email-error">{errors.email.message}</FieldError>
              )}
            </Field>
            <Field
              className="gap-2"
              data-invalid={errors.username ? true : undefined}
            >
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                type="text"
                {...register("username", fieldValidation.register.username)}
                placeholder="Enter your username"
                aria-invalid={errors.username ? true : undefined}
                aria-describedby={
                  errors.username ? "username-error" : "username-description"
                }
              />
              {errors.username && (
                <FieldError id="username-error">
                  {errors.username.message}
                </FieldError>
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
                  {...register("password", fieldValidation.register.password)}
                  aria-invalid={errors.password ? true : undefined}
                  aria-describedby={
                    errors.password ? "password-error" : "password-description"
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
                    <EyeOff aria-hidden="true" className="text-foreground" />
                  ) : (
                    <Eye aria-hidden="true" className="text-foreground" />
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
                {isSubmitting ? "Creating..." : "Create account"}
              </Button>
              {errors.root && (
                <FieldError className="text-center">
                  {errors.root.message}
                </FieldError>
              )}
              <FieldDescription className="text-center">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-foreground">
                  Log in
                </Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
};
