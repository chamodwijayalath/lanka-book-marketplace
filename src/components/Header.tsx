
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./LogoutButton";

export default async function Header() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    isAdmin = profile?.role === "admin";
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[#e7e5dc] bg-[#f7f5ef]/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="text-2xl font-black tracking-tight">
          Potha<span className="text-[#47765c]">Pola.</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-bold">
          <Link href="/books">Books</Link>

          {user && (
            <Link href="/dashboard">Dashboard</Link>
          )}

          {isAdmin && (
            <Link href="/admin">Admin</Link>
          )}

          <Link className="btn !px-4 !py-2" href="/sell">
            Sell a book
          </Link>

          {user ? (
            <LogoutButton />
          ) : (
            <Link href="/login">Sign In</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
