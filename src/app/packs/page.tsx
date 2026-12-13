import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resource Pack - Creator Splash",
  description: "Download the Creator Splash resource pack ahead of time and fix common joining problems.",
};

// Re-read the published pack once a minute, so the link follows every pack update.
export const revalidate = 60;

const PACK_INFO_URL = "https://pub-67ad0ed1662d4a3ca25a3e1784f44c23.r2.dev/packs/latest.json";
// The folder Minecraft keeps our pack in. It is the same for every player.
const PACK_FOLDER = "5ac397f0-4bec-3e93-8351-1cb50b382b6a";

type Pack = { url: string; sha1: string; size: number; published: string };

async function loadPack(): Promise<Pack | null> {
  try {
    const response = await fetch(PACK_INFO_URL, { next: { revalidate } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const valid =
      typeof data.url === "string" &&
      data.url.startsWith("https://") &&
      /^[0-9a-f]{40}$/.test(data.sha1) &&
      Number.isFinite(data.size) &&
      typeof data.published === "string";
    if (!valid) throw new Error("unexpected pack info");
    return data as Pack;
  } catch (error) {
    console.error("Could not read the pack info:", error);
    return null;
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 sm:p-8">
      <h2 className="mb-4 text-2xl font-bold text-[#22d3ee]">{title}</h2>
      <div className="space-y-3 text-gray-300 leading-relaxed">{children}</div>
    </section>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="break-all rounded bg-black/50 px-1.5 py-0.5 text-sm text-white">{children}</code>;
}

export default async function Packs() {
  const pack = await loadPack();

  return (
    <main className="min-h-screen bg-black px-4 py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="text-center">
          <h1 className="text-4xl font-bold text-white sm:text-5xl">Resource Pack</h1>
          <p className="mt-3 text-gray-400">
            You get the pack automatically when you join. Use this page if the download is slow or you are stuck.
          </p>
        </header>

        <Section title="Download it ahead of time">
          {pack ? (
            <>
              <a
                href={pack.url}
                className="inline-block rounded-xl bg-[#fb64b6] px-6 py-3 font-bold text-black hover:brightness-110"
              >
                Download pack ({Math.round(pack.size / 1_000_000)} MB)
              </a>
              <p className="text-sm text-gray-400">
                Updated{" "}
                {new Date(pack.published).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}. If the
                pack has updated since you downloaded it, download it again.
              </p>
              <ol className="list-decimal space-y-2 pl-5">
                <li>
                  Open your Minecraft downloads folder. Windows: press Win+R and enter{" "}
                  <Code>%appdata%\.minecraft\downloads</Code>. Mac:{" "}
                  <Code>~/Library/Application Support/minecraft/downloads</Code>.
                </li>
                <li>
                  Open the folder <Code>{PACK_FOLDER}</Code>, or create it.
                </li>
                <li>
                  Move the file there and rename it to <Code>{pack.sha1}</Code> with no <Code>.zip</Code> on the end. On
                  Windows, turn on View, then File name extensions, to see it.
                </li>
                <li>Join as normal. The pack still needs to load, but it will not download again.</li>
              </ol>
              <p className="text-sm text-gray-400">
                Using Prism, Modrinth or CurseForge? The <Code>downloads</Code> folder is inside that launcher&apos;s
                instance folder.
              </p>
            </>
          ) : (
            <p>The download link is not available right now. Join the server and the pack will download there.</p>
          )}
        </Section>

        <Section title="Stuck on the loading screen">
          <ul className="list-disc space-y-2 pl-5">
            <li>Wait at least 3 minutes. Slower computers take a while to load the pack.</li>
            <li>Turn shaders off while joining, then turn them back on.</li>
            <li>In Video Settings, set Mipmap Levels to Off.</li>
            <li>Give Minecraft 4 GB of memory and close other apps.</li>
          </ul>
        </Section>

        <Section title="Game crashes while loading the pack">
          <p>
            If your crash file mentions <Code>ig</Code> followed by <Code>icd64.dll</Code>, the Intel graphics driver
            crashed.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>Play on Minecraft 1.21.8, the version the server runs.</li>
            <li>Update your Intel graphics driver from Intel&apos;s website.</li>
            <li>
              If your computer also has an NVIDIA or AMD graphics card, set Minecraft to use it. On a desktop, make sure
              the monitor is plugged into that card.
            </li>
          </ul>
        </Section>

        <Section title="Report a bug">
          <p>Send staff these on Discord, with your Minecraft name and what you were doing:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <Code>latest.log</Code> from <Code>.minecraft\logs</Code>. Copy it before you start the game again.
            </li>
            <li>
              If the game crashed, the newest <Code>hs_err_pid</Code> file from <Code>.minecraft</Code> or the newest
              file in <Code>.minecraft\crash-reports</Code>.
            </li>
            <li>A screenshot of the error message.</li>
          </ul>
        </Section>
      </div>
    </main>
  );
}
