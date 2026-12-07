import { CodeRain } from "@/components/hero/CodeRain";

const BANNER = [
  " _   _  ____ __  __",
  "| | | |/ ___|\\ \\/ /",
  "| |_| | |     \\  / ",
  "|  _  | |___  /  \\ ",
  "|_| |_|\\____|/_/\\_\\",
].join("\n");

/** Left side of the admin sign-in: code rain behind a restricted-access banner. */
export function AdminLoginPanel() {
  return (
    <div className="relative hidden min-h-screen overflow-hidden border-r border-[#00ff8c]/15 bg-black md:block" aria-hidden="true">
      <CodeRain className="absolute inset-0 h-full w-full opacity-50" />
      <div className="absolute inset-0 [background:radial-gradient(ellipse_70%_60%_at_50%_50%,rgba(0,0,0,0.92),rgba(0,0,0,0.45)_70%,rgba(0,0,0,0.2))]" />
      <div className="hcx-crt-lines absolute inset-0" />
      <div className="relative flex min-h-screen flex-col justify-between p-10 font-tech text-[12px] text-[#6fbf97]">
        <div className="flex items-center justify-between tracking-[0.16em]">
          <span className="text-[#00ff8c]">HIMALCYBERX // SOC</span>
          <span className="inline-flex items-center gap-2 text-[#ff4d6d]">
            <span className="hcx-blink h-2 w-2 rounded-full bg-[#ff4d6d]" />
            RESTRICTED
          </span>
        </div>

        <div>
          <pre className="hcx-logo-glow text-[22px] leading-[1.1] text-[#00ff8c] lg:text-[28px]">{BANNER}</pre>
          <p className="mt-6 text-2xl font-semibold tracking-tight text-white lg:text-3xl" style={{ fontFamily: "var(--font-sans)" }}>
            Security operations console
          </p>
          <div className="mt-6 space-y-1.5 leading-6">
            <p>&gt; node ............... himalcyberx.com</p>
            <p>&gt; auth ............... supabase / mfa-ready</p>
            <p>&gt; channel ............ tls 1.3 · aes-256</p>
            <p>&gt; audit log .......... <span className="text-[#00ff8c]">enabled</span></p>
          </div>
        </div>

        <p className="max-w-md leading-relaxed text-[#2f7d57]">
          All activity on this system is logged. Access is limited to authorised HimalCyberX operators.
        </p>
      </div>
    </div>
  );
}
