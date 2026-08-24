import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/layout/legal";

export const Route = createFileRoute("/about")({ component: About });

function About() {
  return (
    <LegalLayout title="About">
      <p>
        Keystone Command is an unofficial PUG-first companion for World of Warcraft: Midnight Season
        2. It plans gear, keys, raids, and weekly time without guild requirements.
      </p>
      <p>
        Keystone Command is an unofficial fan application and is not affiliated with, endorsed by,
        or sponsored by Blizzard Entertainment. World of Warcraft, Warcraft, Battle.net, and related
        marks are trademarks of Blizzard Entertainment.
      </p>
    </LegalLayout>
  );
}
