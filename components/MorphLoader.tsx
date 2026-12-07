/* Morphing UI states, adapted: one shape in the lesson player that
   morphs through loading (ring) -> ready (play) -> done (check).
   Navy/bronze only, pure CSS. Used in the player loading overlay. */

export default function MorphLoader() {
  return (
    <div className="morph" aria-hidden="true">
      <span className="m-icon m-icon-1">
        <span className="m-ring" />
      </span>
      <span className="m-icon m-icon-2">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span className="m-icon m-icon-3">
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </span>
    </div>
  );
}
