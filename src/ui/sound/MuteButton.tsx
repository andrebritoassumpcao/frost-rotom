type Props = { muted: boolean; onToggle: () => void };

/** data-sound="none": quem toca o aviso ao religar é o useUiSounds. */
export function MuteButton({ muted, onToggle }: Props) {
  return (
    <button
      type="button"
      className="snd-toggle"
      aria-pressed={!muted}
      data-sound="none"
      onClick={onToggle}
    >
      {muted ? "SOM DESLIGADO" : "SOM LIGADO"}
    </button>
  );
}
