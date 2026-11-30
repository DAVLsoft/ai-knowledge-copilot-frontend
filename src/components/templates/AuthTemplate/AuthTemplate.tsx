import { Outlet } from "react-router-dom";

export const AuthTemplate = () => {
  return (
    <section>
      <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-113.5">
          <Outlet />
        </div>
      </div>
    </section>
  );
};
