import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/media";

export function useMediaUrl(path: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    resolveMediaUrl(path).then((u) => active && setUrl(u));
    return () => {
      active = false;
    };
  }, [path]);
  return url;
}

export function MediaImage({
  path,
  alt,
  className,
  imgClassName,
}: {
  path: string | null | undefined;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const url = useMediaUrl(path);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  return (
    <div className={cn("overflow-hidden bg-secondary", className)}>
      {url && failedUrl !== url ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          className={cn("h-full w-full object-cover", imgClassName)}
          onError={() => setFailedUrl(url)}
        />
      ) : url ? (
        <div className="relative grid h-full w-full place-items-center overflow-hidden bg-linear-to-br from-secondary via-background to-accent/10">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
          <div className="relative flex flex-col items-center gap-2 px-4 text-center text-muted-foreground">
            <ImageOff className="size-6 text-accent" aria-hidden="true" />
            <span className="text-xs">Preview unavailable</span>
          </div>
        </div>
      ) : (
        <div className="grid h-full w-full place-items-center text-xs text-muted-foreground">
          {path ? "Loading…" : "No image"}
        </div>
      )}
    </div>
  );
}
