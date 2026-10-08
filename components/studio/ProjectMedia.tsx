import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ShowcaseView } from "@/lib/studio";

export function ScreenshotImage({ view }: { view: ShowcaseView }) {
  return (
    <picture>
      <source
        media="(max-width: 767px)"
        srcSet={view.image.mobileSrcSet}
        sizes="92vw"
      />
      <Image
        src={view.image.src}
        alt={view.image.alt}
        width={view.image.width}
        height={view.image.height}
        sizes="(max-width: 767px) 92vw, 82vw"
        loading="lazy"
        unoptimized
      />
    </picture>
  );
}

export function ScreenshotDetail({ view }: { view: ShowcaseView }) {
  return (
    <>
      <div className="detail-crop">
        <Image
          src={view.detailImage}
          alt=""
          fill
          sizes="240px"
          loading="lazy"
          unoptimized
        />
      </div>
      <p>
        {view.detailLabel}
        <ArrowUpRight size={14} />
      </p>
    </>
  );
}

export function StaticProjectMedia({ view }: { view: ShowcaseView }) {
  return (
    <>
      <div className="showcase-screen" data-motion-state="static">
        <div className="showcase-image">
          <ScreenshotImage view={view} />
        </div>
      </div>
      <div className="showcase-detail" aria-hidden>
        <ScreenshotDetail view={view} />
      </div>
    </>
  );
}
