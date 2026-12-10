const fieldValidation = {
  login: {
    username: {
      required: "Username or email is required",
      maxLength: {
        value: 320,
        message: "Must be 320 characters or fewer",
      },
      setValueAs: (value: string) => value.trim(),
      validate: (value: string) => {
        if (value.includes("@")) {
          return (
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value) ||
            "Enter a valid email address"
          );
        }

        return value.length > 0 || "Username or email is required";
      },
    },
    password: {
      required: "Password is required",
    },
  },
  register: {
    email: {
      required: "Email is required",
      maxLength: {
        value: 320,
        message: "Email must be 320 characters or fewer",
      },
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
      maxLength: {
        value: 150,
        message: "Username must be 150 characters or fewer",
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
