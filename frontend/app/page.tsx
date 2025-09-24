"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";

export default function Home() {
  const { data: session } = useSession();
  console.log("🚀 ~ Home ~ session:", session);

  return (
      <div className="p-6 text-center bg-white text-black w-screen h-screen flex flex-col justify-center items-center">
        {session ? (
            <div className="flex flex-col items-center gap-2">
                <div className="flex flex-col items-center gap-2">
                    <h1 className="text-xl mb-4">Hello, {session.user?.name}</h1>
                    <p>{session.user?.id}</p>
                    <p>{session.user?.email}</p>
                    <button
                        onClick={() => signOut()}
                        className="bg-red-500 text-white px-4 py-2 rounded"
                    >
                        Sign Out
                    </button>
                </div>
                <Link href='/organization' className="bg-blue-500 text-white px-4 py-2 rounded mt-4">
                    Create Organization
                </Link>
            </div>

        ) : (
            <button
                onClick={() => signIn("keycloak")}
                className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Sign In with Keycloak
            </button>
        )}
      </div>
  );
}