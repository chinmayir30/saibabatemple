"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-IN">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#fffdf8] px-6 text-center text-[#2b1f18]">
        <h1 className="text-3xl font-semibold text-[#641f25]">
          Something went wrong
        </h1>
        <p className="mt-3 max-w-md text-[#5e5146]">
          The application encountered an unexpected error. Please refresh or try
          again shortly.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 min-h-[44px] rounded-md bg-[#b8561d] px-6 py-3 font-semibold text-white"
        >
          Reload page
        </button>
      </body>
    </html>
  );
}
