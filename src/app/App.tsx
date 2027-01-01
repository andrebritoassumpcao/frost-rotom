import { useEffect, useState } from "react";
import { saveForm } from "../modules/app/lastForm";
import { MODULES } from "../modules/app/modules";
import { goHub, initialView, openModule } from "../modules/app/navigation";
import { loadName, saveName } from "../modules/app/profile";
import { CoolingModule } from "../ui/CoolingModule";
import { initialForm, type Form } from "../ui/form";
import { HubScreen } from "../ui/hub/HubScreen";
import { NameScreen } from "../ui/hub/NameScreen";
import { MuteButton } from "../ui/sound/MuteButton";
import { useUiSounds } from "../ui/sound/useUiSounds";
import logo from "../../src-tauri/icon.svg";

const savedName = () => (typeof localStorage === "undefined" ? null : loadName(localStorage));

export function App() {
  const [name, setName] = useState(savedName);
  const [view, setView] = useState(() => initialView(name));
  // Fica aqui para não se perder ao voltar ao menu.
  const [form, setForm] = useState<Form>(initialForm);
  const { muted, toggleMuted } = useUiSounds();
  const toHub = () => setView(goHub());

  useEffect(() => {
    if (typeof localStorage !== "undefined") saveForm(localStorage, form);
  }, [form]);

  return (
    <div className="terminal">
      <div className="topbar">
        <img className="logo" src={logo} alt="" width={28} height={28} />
        <h1>FROST ROTOM</h1>
        {view.screen === "module" && (
          <>
            <span className="dim">{MODULES.find((m) => m.id === view.id)?.name}</span>
            <button type="button" className="button" data-sound="back" onClick={toHub}>
              ‹ voltar ao menu
            </button>
          </>
        )}
        <MuteButton muted={muted} onToggle={toggleMuted} />
      </div>
      {view.screen === "name" && (
        <NameScreen
          initial={name ?? ""}
          onSave={(typed) => {
            const saved = saveName(localStorage, typed);
            if (!saved) return;
            setName(saved);
            toHub();
          }}
          onCancel={name ? toHub : undefined}
        />
      )}
      {view.screen === "hub" && (
        <HubScreen
          name={name ?? ""}
          onOpen={(id) => setView((v) => openModule(v, id))}
          onRename={() => setView({ screen: "name" })}
        />
      )}
      {view.screen === "module" && view.id === "cooling" && (
        <CoolingModule form={form} update={(changes) => setForm((f) => ({ ...f, ...changes }))} />
      )}
    </div>
  );
}
