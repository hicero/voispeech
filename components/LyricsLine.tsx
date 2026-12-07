import type { CSSProperties } from "react";

/* Synced-lyrics style line, adapted: a real review quote rendered as an
   elegant serif-italic line whose words light up in sequence (bronze),
   like lyrics syncing to a voice. Pure CSS animation; loops gently. */

export default function LyricsLine({
  words,
  author,
  source,
}: {
  words: string[];
  author: string;
  source: string;
}) {
  return (
    <figure className="lyrics-line" aria-label={`수강생 후기: ${words.join(" ")}`}>
      <blockquote>
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span
              className="lw"
              style={{ "--i": i } as CSSProperties}
            >
              {word}
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </blockquote>
      <figcaption>
        {author} · {source}
      </figcaption>
    </figure>
  );
}
