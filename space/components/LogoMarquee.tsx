import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * LogoMarquee — seamless infinite logo strip.
 *
 * Usage:
 *   <LogoMarquee
 *     logos={[
 *       { kind: "img",  src: openaiSvgUrl, alt: "OpenAI" },
 *       { kind: "img",  src: stripeSvgUrl, alt: "Stripe" },
 *       { kind: "node", node: <span className="pui-marquee__text">NASA</span> },
 *     ]}
 *     speed={30}
 *   />
 *
 * `speed` is pixels per second (30 = slow, premium drift). The loop
 * duration is derived from the measured width of one logo set, so the
 * visual speed stays exactly `speed` px/s at any viewport width and
 * with any number of logos. The set is repeated until one half of the
 * track covers the container, then duplicated once for a seamless
 * -50% loop. Pauses on hover/focus; with prefers-reduced-motion the
 * strip stops and becomes horizontally scrollable instead.
 */
export type LogoMarqueeItem =
  | { kind: "img"; src: string; alt: string }
  | { kind: "node"; node: ReactNode; alt?: string };

export default function LogoMarquee({
  logos,
  speed = 30,
  label,
  className = "",
  itemClassName = "px-8",
}: {
  logos: LogoMarqueeItem[];
  /** Pixels per second. */
  speed?: number;
  label?: string;
  className?: string;
  itemClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const [repeat, setRepeat] = useState(2);
  const [duration, setDuration] = useState<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const set = setRef.current;
    if (!container || !set) return;

    const measure = () => {
      const setWidth = set.getBoundingClientRect().width;
      const containerWidth = container.getBoundingClientRect().width;
      if (setWidth <= 0 || containerWidth <= 0) return;
      const needed = Math.max(1, Math.ceil(containerWidth / setWidth));
      setRepeat((prev) => (prev === needed ? prev : needed));
      const halfWidth = setWidth * needed;
      const pxPerSecond = speed > 0 ? speed : 30;
      setDuration(halfWidth / pxPerSecond);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(set);
    return () => observer.disconnect();
  }, [logos.length, speed, repeat]);

  const renderSet = (half: number, setIndex: number) => (
    <div
      key={`${half}-${setIndex}`}
      ref={half === 0 && setIndex === 0 ? setRef : undefined}
      aria-hidden={half === 1 || setIndex > 0 || undefined}
      className="flex shrink-0 items-stretch"
    >
      {logos.map((logo, i) => (
        <div
          key={i}
          className={`flex shrink-0 items-center justify-center ${itemClassName}`}
        >
          {logo.kind === "img" ? (
            <img
              src={logo.src}
              alt={half === 0 && setIndex === 0 ? logo.alt : ""}
              className="logo-marquee__img h-8 w-auto max-w-[180px] object-contain"
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          ) : (
            logo.node
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div
      ref={containerRef}
      role={label ? "group" : undefined}
      aria-label={label}
      className={`logo-marquee overflow-hidden ${className}`}
    >
      <div
        className="logo-marquee-track flex w-max items-stretch"
        style={
          duration
            ? { animationDuration: `${duration}s` }
            : { animationPlayState: "paused" }
        }
      >
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-stretch">
            {Array.from({ length: repeat }, (_, setIndex) =>
              renderSet(half, setIndex),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
