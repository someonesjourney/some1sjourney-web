import {
  backgroundFallbackSrc,
  backgroundSrcSet,
  type BackgroundScene,
} from "@/lib/backgrounds";

type ParallaxBackgroundProps = {
  scene: BackgroundScene;
  priority?: boolean;
  variant?: "section" | "page" | "hero";
};

export function ParallaxBackground({
  scene,
  priority = false,
  variant = "page",
}: ParallaxBackgroundProps) {
  return (
    <div
      className={`journey-photo journey-photo--${variant}`}
      data-parallax-bg=""
      data-scene={scene}
      aria-hidden="true"
    >
      <div className="journey-photo-shift">
        <picture>
          <source type="image/avif" srcSet={backgroundSrcSet(scene, "avif")} sizes="100vw" />
          <source type="image/webp" srcSet={backgroundSrcSet(scene, "webp")} sizes="100vw" />
          <img
            src={backgroundFallbackSrc(scene)}
            srcSet={backgroundSrcSet(scene, "jpg")}
            sizes="100vw"
            alt=""
            width={3840}
            height={2160}
            decoding={priority ? "sync" : "async"}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "low"}
          />
        </picture>
      </div>
      <div className="journey-photo-shade" />
    </div>
  );
}
