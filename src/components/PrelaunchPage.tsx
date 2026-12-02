import { useEffect } from "react";
import { Clock3 } from "lucide-react";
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
        <div className="prelaunch-brand" aria-label="Keep Cook by Palmier Lab">
          <span className="prelaunch-mark">
            <AppLogo size={40} />
          </span>
          <span className="prelaunch-brand__copy">
            <strong>Keep Cook</strong>
            <small>by Palmier Lab</small>
          </span>
        </div>
        <p className="prelaunch-status">
          <Clock3 size={16} aria-hidden="true" />
          서비스 준비 중
        </p>
        <h1 id="prelaunch-title">Keep Cook 웹사이트를 준비하고 있습니다.</h1>
        <p className="prelaunch-copy">
          Keep Cook은 팔미에랩(Palmier Lab)이 만드는 요리 앱입니다.
          <br />
          현재 웹 기능은 공개하지 않고 있으며, 곧 새로운 모습으로 찾아뵙겠습니다.
        </p>
        <a className="prelaunch-home-link" href="/">
          Keep Cook 소개 보기 · About Keep Cook <span aria-hidden="true">→</span>
        </a>
        <footer className="prelaunch-footer">Palmier Lab | Keep Cook Service</footer>
      </section>
    </main>
  );
}
