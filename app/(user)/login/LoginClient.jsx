"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "@/components/AuthProvider";
import Link from "next/link";
import Image from "next/image";
import GoogleAuthButton from "./GoogleAuthButton";
import { useState, useEffect } from "react";

export default function LoginClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { status } = useSession();
  const [authError, setAuthError] = useState("");

  const rawCallbackUrl = searchParams.get("callbackUrl");
  const callbackUrl =
    rawCallbackUrl && rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//") && !rawCallbackUrl.startsWith("/\\")
      ? rawCallbackUrl
      : "/";

  useEffect(() => {
    if (status === "authenticated") {
      router.push(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam) {
      if (errorParam === "Callback" || errorParam === "AccessDenied") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAuthError("Authentication was cancelled. Please try again.");
      } else {
        setAuthError("An error occurred during login. Please try again.");
      }
    }
  }, [searchParams]);

  return (
    <div className="flex items-center justify-center px-4 py-12 sm:py-16 w-full">
      <div className="w-full max-w-md relative z-10">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] border border-slate-200 dark:border-gray-800 ring-1 ring-black/[0.03] dark:ring-white/[0.06] p-8 sm:p-10 relative overflow-hidden flex flex-col items-center">
          <div className="text-center mb-8 w-full">
            <div className="w-20 h-20 mx-auto mb-6 relative rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-gray-800">
              <Image
                src="/brand/jee-challenger-icon-512-rounded.png"
                alt="JEE Challenger Icon"
                fill
                style={{ objectFit: 'cover' }}
                sizes="80px"
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
              Sign in
            </h1>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              to continue to JEE Challenger
            </p>
          </div>

          {authError && (
            <div className="w-full bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-md mb-8">
              <p className="text-red-600 dark:text-red-400 text-sm font-medium">{authError}</p>
            </div>
          )}

          <div className="w-full space-y-6">
            <GoogleAuthButton
              callbackUrl={callbackUrl}
              onLoginError={(msg) => setAuthError(msg)}
            />
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              New to JEE Challenger?<br />
              Signing in will automatically create your account.
            </p>
          </div>

          <div className="text-center mt-8 w-full border-t border-gray-200 dark:border-gray-800 pt-6">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              By signing in, you agree to our{" "}
              <Link href="/terms-of-service" className="text-blue-600 dark:text-blue-400 hover:underline">
                Terms of Service
              </Link>
              {" "}and{" "}
              <Link href="/privacy-policy" className="text-blue-600 dark:text-blue-400 hover:underline">
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
