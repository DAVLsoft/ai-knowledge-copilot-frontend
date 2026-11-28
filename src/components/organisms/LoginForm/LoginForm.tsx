import { cn } from "cn";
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
import { useForm, type SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useAuthStore } from "@/stores/authStore";
import { ApiError } from "@/api/api-error";
import { loginUser } from "@/api/auth-api";
import fieldValidation from "@/constants/fieldValidaiton";

type LoginFormValues = {
  username: string;
  password: string;
};

export const LoginForm = ({
  className,
  ...props
}: React.ComponentProps<"div">) => {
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

      useAuthStore.getState().setSession(response.access_token, response.user);

      //navigate()
    } catch (error) {
      if (error instanceof ApiError) {
        Object.entries(error.fieldErrors).forEach(([field, message]) => {
          setError(field as keyof LoginFormValues, {
            message,
          });
        });

        if (Object.keys(error.fieldErrors).length === 0) {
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
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="items-center gap-2">
          <img
            className="m-auto h-10 w-10 rounded-md"
            src="/Logo.webp"
            alt="Logo"
          />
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
                <InputGroup>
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
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-controls="password"
                    onClick={() => setShowPassword(!showPassword)}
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
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Logging in ..." : "Log in"}
                </Button>
                {errors.root && (
                  <FieldError className="text-center">
                    {errors.root.message}
                  </FieldError>
                )}
                <FieldDescription className="text-center">
                  Don&apos;t have an account?{" "}
                  <Link to="/register" className="font-medium text-foreground">
                    Create account
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
