"use client";

import { ChevronLeft, ChevronRight, Globe, Pencil, ShieldCheck, UserRound } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useId, useState } from "react";
import { SettingsRow } from "@/components/ui/blocks";
import { Button, Card, Divider, IconButton, TextField } from "@/components/ui/primitives";
import { Sheet } from "@/components/ui/Sheet";
import { LANGS, t } from "@/lib/i18n";
import { useRouter, useStore, type Profile as ProfileData } from "@/lib/store";
import { Screen, TopBar } from "./shared";

const PROVIDER: Record<ProfileData["provider"], string> = { apple: "Apple", google: "Google", email: "E-mail" };

/** Foto da pessoa, ou as iniciais sobre o vinho; sem conta, um ícone. */
export function Avatar({ size }: { size: number }) {
  const { state } = useStore();
  const p = state.profile;
  const initials = p?.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-action font-semibold text-on-action"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {p?.photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto local (data:), já reduzida
        <img src={p.photo} alt="" className="size-full object-cover" />
      ) : initials ? (
        initials
      ) : (
        <UserRound size={size * 0.5} strokeWidth={1.75} />
      )}
    </span>
  );
}

/** Reduz a foto para 192 px antes de guardar (cabe no armazenamento do navegador). */
function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = 192;
      const c = document.createElement("canvas");
      c.width = c.height = side;
      const s = Math.min(img.width, img.height);
      c.getContext("2d")!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, side, side);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = url;
  });
}

/** Perfil: foto, nome, e-mail, idioma e conta conectada. Sem conta, oferece entrar. */
export function Profile() {
  const { state, dispatch } = useStore();
  const { back } = useRouter();
  const [langSheet, setLangSheet] = useState(false);
  const photoId = useId();
  const p = state.profile;
  const set = (patch: Partial<ProfileData>) => p && dispatch({ type: "profile", profile: { ...p, ...patch } });
  const lang = LANGS.find((l) => l.value === state.lang)!;

  const prefs = (
    <Card className="px-4 py-1" aria-labelledby="prefs">
      <h2 id="prefs" className="t-caps pb-1 pt-3 text-text-2">
        {t("Preferências da conta")}
      </h2>
      <button type="button" aria-haspopup="dialog" onClick={() => setLangSheet(true)} className="w-full cursor-pointer text-left">
        <SettingsRow
          icon={Globe}
          title={t("Idioma")}
          value={lang.label}
          trailing={<ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-2" />}
        />
      </button>
      {p && (
        <>
          <Divider />
          <SettingsRow icon={ShieldCheck} title={t("Conta conectada")} value={t(PROVIDER[p.provider])} />
        </>
      )}
    </Card>
  );

  return (
    <>
      <Screen label={t("Perfil")}>
        <TopBar left={<IconButton icon={ChevronLeft} label={t("Voltar")} onClick={() => back("/ajustes")} />} title={t("Perfil")} />

        {p ? (
          <>
            <div className="flex flex-col items-center gap-2.5 pt-2">
              <label htmlFor={photoId} className="relative cursor-pointer rounded-full">
                <Avatar size={96} />
                <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 flex size-9 items-center justify-center rounded-full border border-divider bg-card text-text shadow-card">
                  <Pencil size={18} strokeWidth={1.75} />
                </span>
                <span className="sr-only">{t("Trocar foto")}</span>
              </label>
              <label htmlFor={photoId} className="t-strong flex h-11 cursor-pointer items-center rounded-full px-3 text-text" aria-hidden="true">
                {t("Trocar foto")}
              </label>
              <input
                id={photoId}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) set({ photo: await shrink(f) });
                }}
              />
            </div>
            <TextField label={t("Nome")} value={p.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" />
            <TextField
              label={t("E-mail")}
              type="email"
              value={p.email}
              onChange={(e) => set({ email: e.target.value })}
              autoComplete="email"
              hint={t("Entrou com {p}.", { p: t(PROVIDER[p.provider]) })}
            />
            {prefs}
            <Button variant="secondary" onClick={() => dispatch({ type: "profile", profile: null })}>
              {t("Sair da conta")}
            </Button>
          </>
        ) : (
          <>
            <Card className="flex flex-col items-center gap-2 px-5 py-6 text-center">
              <Avatar size={72} />
              <p className="t-title-md pt-1 text-text">{t("Você está sem conta")}</p>
              <p className="t-caption text-text-2">{t("Entre para salvar suas inscrições e ver em qualquer aparelho.")}</p>
              <div className="flex w-full flex-col gap-2 pt-2">
                <Button onClick={() => dispatch({ type: "profile", profile: { name: "Lia Souza", email: "lia.souza@icloud.com", provider: "apple" } })}>
                  {t("Continuar com Apple")}
                </Button>
                <Button variant="secondary" onClick={() => dispatch({ type: "profile", profile: { name: "Lia Souza", email: "lia.souza@gmail.com", provider: "google" } })}>
                  {t("Continuar com Google")}
                </Button>
              </div>
            </Card>
            {prefs}
          </>
        )}
      </Screen>

      <AnimatePresence>
        {langSheet && (
          <Sheet title={t("Idioma")} onClose={() => setLangSheet(false)}>
            <div role="radiogroup" aria-label={t("Idioma")} className="flex flex-col gap-2">
              {LANGS.map((l) => {
                const on = l.value === state.lang;
                return (
                  <button
                    key={l.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    lang={l.htmlLang}
                    onClick={() => dispatch({ type: "lang", lang: l.value })}
                    className={`t-strong flex min-h-14 cursor-pointer items-center justify-between rounded-md bg-card px-4 text-left text-text ${
                      on ? "border-2 border-action" : "border border-divider"
                    }`}
                  >
                    {l.label}
                    <span aria-hidden="true" className={`flex size-5 items-center justify-center rounded-full border-2 ${on ? "border-action" : "border-text-2"}`}>
                      {on && <span className="size-2.5 rounded-full bg-action" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </Sheet>
        )}
      </AnimatePresence>
    </>
  );
}
