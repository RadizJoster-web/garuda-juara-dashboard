"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/providers/auth-provider";
import { QueryProvider } from "@/providers/query-provider";
import { Toaster } from "sonner";

export { AuthProvider, useAuth } from "@/providers/auth-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <QueryProvider>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1d1e22",
              border: "1px solid #2a2b30",
              color: "#ffffff",
            },
          }}
        />
      </QueryProvider>
    </AuthProvider>
  );
}
