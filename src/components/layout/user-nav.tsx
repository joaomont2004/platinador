import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/dal";

/** Lê a sessão: renderize sempre dentro de <Suspense>. */
export async function UserNav() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      // Link comum (não <Link>): a rota redireciona para fora do site.
      <a
        href="/auth/steam"
        className="text-foreground hover:underline"
        rel="nofollow"
      >
        Entrar com a Steam
      </a>
    );
  }
  return (
    <Link
      href="/conta"
      className="text-foreground flex items-center gap-2 hover:underline"
    >
      {user.avatarUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- avatar da CDN da Steam
        <img
          src={user.avatarUrl}
          alt=""
          width={24}
          height={24}
          className="rounded"
        />
      )}
      {user.name}
    </Link>
  );
}
