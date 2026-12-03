import { useEffect } from "react";
import { Clock3 } from "lucide-react";
import { publicAsset } from "../lib/publicAsset";
import { AppLogo } from "./AppLogo";

export function PrelaunchPage(): JSX.Element {
  // Closed pages (catalog, install, support) stay out of search results. Netlify also sends
  // X-Robots-Tag: noindex for these paths (netlify.toml); this also marks the rendered page.
  useEffect(() => {
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (robots === null) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = "noindex, nofollow";
    // The static HTML carries the homepage's canonical and hreflang links; this card is not
    // the homepage, so drop them.
    document.head
      .querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]')
      .forEach((link) => link.remove());
  }, []);

  return (
    <main className="prelaunch-page" aria-labelledby="prelaunch-title">
      <section className="prelaunch-panel">
        <div className="prelaunch-brand" aria-label="KeepCook by Palmier Lab">
          <span className="prelaunch-mark">
            <AppLogo size={40} />
          </span>
          <span className="prelaunch-brand__copy">
            <strong>KeepCook</strong>
            <small>by Palmier Lab</small>
          </span>
        </div>
        <p className="prelaunch-status">
          <Clock3 size={16} aria-hidden="true" />
          Coming soon · 준비 중
        </p>
        <h1 id="prelaunch-title">This page isn&apos;t available yet.</h1>
        <p className="prelaunch-copy">
          KeepCook is a cooking app made by Palmier Lab.
          <br />
          <span lang="ko">이 페이지는 아직 준비 중입니다. KeepCook은 팔미에랩(Palmier Lab)이 만드는 요리 앱입니다.</span>
        </p>
        <a className="prelaunch-home-link" href={publicAsset("/")}>
          About KeepCook · KeepCook 소개 <span aria-hidden="true">→</span>
        </a>
        <footer className="prelaunch-footer">Palmier Lab | KeepCook Service</footer>
      </section>
    </main>
  );
}
