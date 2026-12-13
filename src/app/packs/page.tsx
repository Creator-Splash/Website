import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SESSION_COOKIE, loadPackAuth, readSession } from "@/lib/packAuth";

export const metadata: Metadata = {
  title: "Resource Pack - Creator Splash",
  description: "Download the Creator Splash resource pack ahead of time and fix common joining problems.",
};

// Who is asking decides what is shown, so the page is rendered for every request.
export const dynamic = "force-dynamic";

const PACK_INFO_URL = "https://pub-67ad0ed1662d4a3ca25a3e1784f44c23.r2.dev/packs/latest.json";
// The folder Minecraft keeps our pack in. It is the same for every player.
const PACK_FOLDER = "5ac397f0-4bec-3e93-8351-1cb50b382b6a";

// Every publish rewrites this file. Some publishers leave out the size and date.
type Pack = { url: string; sha1: string; size?: number; published?: string };

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" });

async function loadPack(): Promise<Pack | null> {
  try {
    const response = await fetch(PACK_INFO_URL, { next: { revalidate: 60 } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const valid =
      typeof data.url === "string" &&
      data.url.startsWith("https://") &&
      /^[0-9a-f]{40}$/.test(data.sha1);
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

const SIGN_IN_PROBLEMS: Record<string, string> = {
  denied: "That Discord account does not have access to this page. Ask staff for the role.",
  failed: "Sign-in did not finish. Please try again.",
};

function SignIn({ problem, available }: { problem?: string; available: boolean }) {
  return (
    <main className="min-h-screen bg-black px-4 py-24 text-center">
      <h1 className="text-4xl font-bold text-white">Resource Pack</h1>
      <p className="mt-3 text-gray-400">This page is for members with access. Sign in to continue.</p>
      {problem && <p className="mx-auto mt-4 max-w-md text-[#fb64b6]">{problem}</p>}
      {available ? (
        <a
          href="/api/packs/login"
          className="mt-8 inline-block rounded-xl bg-[#5865f2] px-6 py-3 font-bold text-white hover:brightness-110"
        >
          Sign in with Discord
        </a>
      ) : (
        <p className="mt-8 text-gray-500">Sign-in is not set up yet. Please check back soon.</p>
      )}
    </main>
  );
}

export default async function Packs({ searchParams }: { searchParams: Promise<{ signin?: string }> }) {
  const auth = loadPackAuth();
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!auth || !readSession(auth, session)) {
    const { signin } = await searchParams;
    return <SignIn problem={SIGN_IN_PROBLEMS[signin ?? ""]} available={auth !== null} />;
  }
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
                Download pack{pack.size ? ` (${Math.round(pack.size / 1_000_000)} MB)` : ""}
              </a>
              <p className="text-sm text-gray-400">
                {pack.published && `Last updated ${formatDate(pack.published)} UTC. `}
                If the pack has updated since you downloaded it, download it again.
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
