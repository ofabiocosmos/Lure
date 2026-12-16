"use client";

import { ChevronLeft, ExternalLink } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Card, IconButton } from "@/components/ui/primitives";
import { getService, NEWS, serviceColor } from "@/lib/data";
import { t } from "@/lib/i18n";
import { useRouter } from "@/lib/store";
import { Screen, TopBar } from "./shared";

const tile = "absolute size-24 rotate-[-14deg] rounded-[26px]";

/** Notícia completa: capa na cor do serviço, texto e um link para a página oficial do serviço. */
export function NewsDetail({ id }: { id: string }) {
  const { back } = useRouter();
  const n = NEWS.find((x) => x.id === id);
  const svc = n ? getService(n.serviceId) : undefined;
  const top = <TopBar left={<IconButton icon={ChevronLeft} label={t("Voltar")} variant="ghost" onClick={() => back("/novidades")} />} title={t("Novidades")} />;

  if (!n) {
    return (
      <Screen label={t("Notícia")}>
        {top}
        <Card className="p-5 text-center">
          <p className="t-strong text-text">{t("Notícia não encontrada")}</p>
        </Card>
      </Screen>
    );
  }

  // Marcas pretas viram var(--text), que no tema escuro é claro: na capa usam o preto da marca.
  const color = serviceColor(n.serviceId);
  const cover = color.startsWith("var(") ? "var(--brand)" : color;
  const host = new URL(n.source.url).host.replace(/^www\./, "");

  return (
    <Screen label={t("Notícia")}>
      {top}

      <div aria-hidden="true" className="relative h-[200px] overflow-hidden rounded-lg" style={{ backgroundColor: cover }}>
        <span className={`${tile} left-5 top-[70px] bg-white/15`} />
        <span className={`${tile} left-[250px] top-2.5 bg-white/15`} />
        <span className={`${tile} left-[300px] top-[130px] bg-white/15`} />
        <span className={`${tile} left-1/2 top-[52px] flex -translate-x-1/2 items-center justify-center bg-white shadow-[0_10px_24px_rgb(0_0_0/0.18)]`}>
          <span className="rotate-[14deg]">
            <Logo logo={svc?.logo ?? null} name={svc?.name ?? ""} size={56} />
          </span>
        </span>
      </div>

      <article className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Logo logo={svc?.logo ?? null} name={svc?.name ?? ""} size={40} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="t-strong text-text">{svc?.name}</span>
            <span className="t-caption text-text-2">{t(n.when)}</span>
          </div>
          <span className="t-nav shrink-0 rounded-full bg-subtle px-2 py-0.5 text-text">{t(n.tag)}</span>
        </div>
        <h2 className="text-[26px] font-semibold leading-8 tracking-[-0.02em] text-text">{t(n.title)}</h2>
        <p className="text-[17px] font-medium leading-[26px] text-text">{t(n.body)}</p>
        {n.content.map((p) => (
          <p key={p} className="t-body text-text">
            {t(p)}
          </p>
        ))}
      </article>

      <Card className="flex flex-col gap-1 p-5" aria-label={t("Fonte da notícia")}>
        <span className="t-caps text-text-2">{t("Fonte")}</span>
        <span className="t-strong text-text">{t(n.source.name)}</span>
        <span className="t-caption text-text-2">{host}</span>
        <a
          href={n.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="t-strong mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-subtle text-text transition-transform duration-150 active:scale-[0.97] motion-reduce:active:scale-100"
        >
          {t("Abrir a fonte")}
          <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">{t("(abre em outra aba)")}</span>
        </a>
      </Card>
      <p className="t-caption px-1 text-text-2">{t("A fonte abre no navegador, fora do app.")}</p>
    </Screen>
  );
}
