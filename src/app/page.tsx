import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";

export default function Home() {
  return (
    <WithSidebarAd>
      <h1 className="text-3xl font-bold tracking-tight">
        Guias de platina para jogos da Steam
      </h1>
      <p className="text-muted-foreground mt-3 max-w-prose">
        Roadmaps, checklists marcáveis e o seu progresso real puxado da Steam.
        Em construção.
      </p>
    </WithSidebarAd>
  );
}
