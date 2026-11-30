const fieldValidation = {
  login: {
    username: {
      required: "Username or email is required",
      minLength: {
        value: 4,
        message: "Must be at least 4 characters",
      },
      setValueAs: (value: string) => value.trim(),
      validate: (value: string) => {
        if (value.includes("@")) {
          return (
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value) ||
            "Enter a valid email address"
          );
        }

        return (
          /^[a-zA-Z0-9_]{4,}$/u.test(value) ||
          "Username must be at least 4 characters"
        );
      },
    },
    password: {
      required: "Password is required",
      minLength: {
        value: 8,
        message: "Must be at least 8 characters",
      },
      validate: (value: string) => {
        if (/\s/u.test(value)) {
          return "Password must not contain whitespace";
        }

        if (!/[A-Z]/u.test(value)) {
          return "Must include at least one uppercase letter";
        }

        if (!/[^A-Za-z0-9\s]/u.test(value)) {
          return "Must include at least one symbol";
        }

        return true;
      },
    },
  },
  register: {
    email: {
      required: "Email is required",
      setValueAs: (value: string) => value.trim(),
      validate: (value: string) => {
        return (
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value) ||
          "Enter a valid email address"
        );
      },
    },
    username: {
      required: "Username is required",
      minLength: {
        value: 4,
        message: "Username must be at least 4 characters",
      },
      setValueAs: (value: string) => value.trim(),
      pattern: {
        value: /^[a-zA-Z0-9_]{4,}$/u,
        message: "Use at least 4 letters, numbers, or underscores",
      },
    },
    password: {
      required: "Password is required",
      minLength: {
        value: 8,
        message: "The password must contain at least 8 characters.",
      },
      validate: (value: string) => {
        if (/\s/u.test(value)) {
          return "Password must not contain whitespace";
        }

        if (!/[A-Z]/u.test(value)) {
          return "Must include at least one uppercase letter";
        }

        if (!/[^A-Za-z0-9\s]/u.test(value)) {
          return "Must include at least one symbol";
        }

        return true;
      },
    },
  },
};

export default fieldValidation;
