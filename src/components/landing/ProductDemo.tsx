import { useState } from "react";
import { publicAsset } from "../../lib/publicAsset";
import { publicationSettings } from "../../lib/publicationSettings";
import type { UiLanguage } from "../../lib/languageStorage";

function demoMedia(input: string) {
  const source = input.trim();
  if (!source) return null;

  let url: URL;
  try {
    url = new URL(source, "https://keep-cook.com/");
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || source.startsWith("//")) return null;
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  if (["youtube.com", "youtube-nocookie.com", "youtu.be"].includes(host)) {
    const id = host === "youtu.be" ? url.pathname.slice(1)
      : url.pathname === "/watch" ? url.searchParams.get("v")
      : /^\/(?:embed|shorts|live)\/([^/]+)\/?$/.exec(url.pathname)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? { kind: "youtube" as const, id } : null;
  }
  if (!/\.(mp4|webm|m4v|ogv|mov)$/i.test(url.pathname)) return null;
  return { kind: "file" as const, src: /^https:\/\//i.test(source) ? url.href : publicAsset(source) };
}

export function ProductDemo({ lang }: { readonly lang: UiLanguage }): JSX.Element | null {
  const [showPlayer, setShowPlayer] = useState(false);
  const media = demoMedia(publicationSettings.demoSource);
  if (!media) return null;

  const title = lang === "ko" ? "KeepCook 앱 데모" : "KeepCook app demo";
  const poster = publicAsset(`og/keepcook-og-${lang}.png`);
  return (
    <div className="lp-wrap lp-demo">
      <h3 className="lp-h3">{title}</h3>
      {media.kind === "file" ? (
        <video controls muted playsInline preload="none" poster={poster} src={media.src} aria-label={title} />
      ) : showPlayer ? (
        <iframe
          title={title}
          src={`https://www.youtube-nocookie.com/embed/${media.id}?autoplay=0&mute=1&playsinline=1`}
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <a className="lp-demo__poster" href={`https://www.youtube.com/watch?v=${media.id}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setShowPlayer(true);
          }}>
          <img src={poster} alt="" width={1200} height={630} />
          <span className="lp-button">{lang === "ko" ? "영상 열기" : "Open video"}</span>
        </a>
      )}
    </div>
  );
}
