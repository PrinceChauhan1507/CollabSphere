import { Link } from "react-router-dom";
import { Layers3, ArrowUpRight } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-[#f5f4ef] text-[#292e28] dark:bg-[#1d211d] dark:text-[#f0f0e9]">
      <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
        {/* Brand panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-[#e2e1d9] bg-[#eeefe8] p-10 lg:flex xl:p-14 dark:border-[#353a33] dark:bg-[#252c25]">
          <Link to="/login" className="flex w-fit items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#344b38] text-white dark:bg-[#526b58]">
              <Layers3 size={21} strokeWidth={1.8} />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              CollabSphere
            </span>
          </Link>

          <div className="relative z-10 max-w-lg py-16">
            <p className="mb-6 text-xs font-semibold tracking-[0.2em] text-[#71806e] dark:text-[#a9b9a4]">
              A BETTER WAY TO WORK TOGETHER
            </p>

            <h1 className="text-4xl font-medium leading-[1.15] tracking-[-0.045em] xl:text-5xl">
              Good work happens
              <span className="block text-[#657d66] dark:text-[#a8bca5]">
                together.
              </span>
            </h1>

            <p className="mt-7 max-w-sm text-base leading-7 text-[#777d72] dark:text-[#b3b8ad]">
              Bring your projects, tasks, and people into one organised
              workspace. Focus on progress, not scattered conversations.
            </p>

            <div className="mt-12 border-t border-[#d8d9d0] pt-6 dark:border-[#41483f]">
              <p className="text-sm text-[#777d72] dark:text-[#b3b8ad]">
                Plan clearly. Work together. Move forward.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#92978c] dark:text-[#92998e]">
            <span>© {new Date().getFullYear()} CollabSphere</span>
            <span>Built for focused teams</span>
          </div>

          {/* Subtle decorative geometry */}
          <div className="pointer-events-none absolute -bottom-32 -right-28 h-96 w-96 rounded-full border border-[#d9ddd3] dark:border-[#41483f]" />
          <div className="pointer-events-none absolute -bottom-20 -right-16 h-72 w-72 rounded-full border border-[#d9ddd3] dark:border-[#41483f]" />
        </aside>

        {/* Form panel */}
        <main className="flex min-h-screen flex-col bg-[#fafaf7] dark:bg-[#1d211d]">
          <header className="flex h-[76px] items-center justify-between px-6 sm:px-10">
            <Link to="/login" className="flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#344b38] text-white dark:bg-[#526b58]">
                <Layers3 size={19} />
              </div>
              <span className="font-semibold tracking-tight">CollabSphere</span>
            </Link>

            <div className="hidden lg:block" />

            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </header>

          <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
            <section className="w-full max-w-[420px]">
              <div className="mb-9">
                <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-[#788474] dark:text-[#a9b9a4]">
                  COLLABSPHERE ACCOUNT
                </p>

                <h2 className="text-3xl font-semibold tracking-[-0.04em] text-[#292e28] dark:text-[#f0f0e9]">
                  {title}
                </h2>

                {subtitle && (
                  <p className="mt-2 text-sm leading-6 text-[#858980] dark:text-[#a5aaa1]">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}
            </section>
          </div>

          <footer className="flex items-center justify-center gap-1 px-6 py-5 text-xs text-[#999d94]">
            <span>CollabSphere</span>
            <span>·</span>
            <span>Workspace management</span>
            <ArrowUpRight size={12} />
          </footer>
        </main>
      </div>
    </div>
  );
}

export default AuthLayout;
