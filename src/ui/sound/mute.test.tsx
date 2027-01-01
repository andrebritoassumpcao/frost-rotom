import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MuteButton } from "./MuteButton";
import { useUiSounds } from "./useUiSounds";

function App() {
  const { muted, toggleMuted } = useUiSounds();
  return <MuteButton muted={muted} onToggle={toggleMuted} />;
}

afterEach(() => vi.unstubAllGlobals());

describe("MuteButton", () => {
  it("mostra o estado em texto e em aria-pressed, sem som próprio", () => {
    const on = renderToStaticMarkup(
      <MuteButton muted={false} onToggle={() => {}} />,
    );
    expect(on).toContain("SOM LIGADO");
    expect(on).toContain('aria-pressed="true"');
    expect(on).toContain('data-sound="none"');

    const off = renderToStaticMarkup(<MuteButton muted onToggle={() => {}} />);
    expect(off).toContain("SOM DESLIGADO");
    expect(off).toContain('aria-pressed="false"');
  });
});

describe("useUiSounds", () => {
  it("começa ligado sem localStorage", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(renderToStaticMarkup(<App />)).toContain("SOM LIGADO");
  });

  it("respeita a preferência salva", () => {
    vi.stubGlobal("localStorage", { getItem: () => "true", setItem: () => {} });
    expect(renderToStaticMarkup(<App />)).toContain("SOM DESLIGADO");
  });
});
