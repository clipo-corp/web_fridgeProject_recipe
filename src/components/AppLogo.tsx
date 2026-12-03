import { publicAsset } from "../lib/publicAsset";

type AppLogoProps = {
  readonly className?: string;
  readonly size?: number;
};

export function AppLogo({ className = "app-logo", size = 38 }: AppLogoProps): JSX.Element {
  return (
    <img
      className={className}
      src={publicAsset("app-logo.png")}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      loading="eager"
      decoding="sync"
      draggable={false}
    />
  );
}
