import { Children, cloneElement, isValidElement, useCallback, useEffect, useId, useRef } from "react";

const WORD_DURATION = 620;
const MAX_STAGGER = 260;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function renderWords(nodes, text) {
  return Children.map(nodes, (node) => {
    if (typeof node === "string" || typeof node === "number") {
      const value = String(node);
      text.push(value);
      return value.split(/([ \t\n\r\f]+)/).map((part, index) => {
        if (!part || /^[ \t\n\r\f]+$/.test(part) || /^\p{P}+$/u.test(part)) return part;
        // A neutral tag keeps these wrappers out of existing heading span styles.
        return <word-drop-token className="word-drop-token" key={index}>{part}</word-drop-token>;
      });
    }

    if (!isValidElement(node)) return node;
    if (node.type === "br") text.push("\n");
    if (node.props.children == null) return node;
    return cloneElement(node, undefined, renderWords(node.props.children, text));
  });
}

export function WordDropHeading({
  as: Heading = "h1",
  id,
  className,
  children,
  paused = false,
  replay = true,
  ...headingProps
}) {
  const generatedId = useId();
  const headingId = id ?? generatedId;
  const headingRef = useRef(null);
  const entryText = useRef(null);
  const animations = useRef([]);
  const text = [];
  const words = renderWords(children, text);
  const headingText = text.join("").replace(/\s+/g, " ").trim();

  const stop = useCallback(() => {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
  }, []);

  const play = useCallback(() => {
    if (paused || window.matchMedia?.(REDUCED_MOTION)?.matches) return;
    const tokens = Array.from(headingRef.current?.querySelectorAll(".word-drop-token") ?? []);
    if (typeof tokens[0]?.animate !== "function") return;

    stop();
    const stagger = Math.min(44, MAX_STAGGER / Math.max(1, tokens.length - 1));
    animations.current = tokens.map((token, index) => token.animate([
      { transform: "translateY(-.45em)", opacity: .14 },
      { transform: "translateY(.035em)", opacity: 1, offset: .8 },
      { transform: "translateY(0)", opacity: 1 },
    ], {
      duration: WORD_DURATION,
      delay: index * stagger,
      easing: "cubic-bezier(.2, .72, .25, 1)",
      fill: "backwards",
    }));
  }, [paused, stop]);

  useEffect(() => {
    const motion = window.matchMedia?.(REDUCED_MOTION);
    const honorPreference = ({ matches }) => { if (matches) stop(); };
    motion?.addEventListener?.("change", honorPreference);
    return () => {
      motion?.removeEventListener?.("change", honorPreference);
      stop();
    };
  }, [stop]);

  useEffect(() => {
    if (paused || entryText.current === headingText || typeof IntersectionObserver === "undefined") return;
    const heading = headingRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      entryText.current = headingText;
      play();
    }, { threshold: .15 });
    observer.observe(heading);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [headingText, paused, play, stop]);

  return (
    <div className="word-drop-heading">
      <Heading aria-label={headingText} {...headingProps} id={headingId} ref={headingRef} className={className}>
        {words}
      </Heading>
      {replay && !paused && (
        <button
          type="button"
          className="word-drop-replay"
          aria-label="Replay heading animation"
          aria-controls={headingId}
          title="Replay heading animation"
          onClick={play}
        >
          <span aria-hidden="true">↻</span> Replay
        </button>
      )}
    </div>
  );
}
