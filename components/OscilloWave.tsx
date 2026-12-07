/* Oscilloscope-style studio motion, adapted: a bronze oscilloscope trace
   flowing over a dark grid (navy/dark background, bronze line).
   Decorative SVG + CSS only — no video. Placed behind the hero metrics. */

const TRACE =
  "M 0 60.0 L 8 60.2 L 16 60.7 L 24 61.2 L 32 61.4 L 40 60.9 L 48 59.7 L 56 58.0 L 64 56.4 L 72 55.5 L 80 55.8 L 88 57.5 L 96 60.3 L 104 63.5 L 112 66.5 L 120 68.3 L 128 68.3 L 136 66.5 L 144 63.1 L 152 58.6 L 160 53.9 L 168 50.0 L 176 47.5 L 184 46.9 L 192 48.4 L 200 51.8 L 208 56.7 L 216 62.3 L 224 67.9 L 232 72.8 L 240 76.3 L 248 77.9 L 256 77.5 L 264 74.9 L 272 70.5 L 280 64.6 L 288 58.0 L 296 51.3 L 304 45.3 L 312 40.7 L 320 38.2 L 328 38.3 L 336 41.0 L 344 46.1 L 352 53.3 L 360 61.7 L 368 70.3 L 376 77.7 L 384 82.8 L 392 84.5 L 400 82.4 L 408 76.5 L 416 67.4 L 424 56.7 L 432 46.3 L 440 38.2 L 448 34.4 L 456 36.0 L 464 42.9 L 472 53.9 L 480 66.6 L 488 77.9 L 496 84.9 L 504 85.6 L 512 79.6 L 520 68.1 L 528 54.3 L 536 42.0 L 544 34.7 L 552 34.6 L 560 41.8 L 568 54.3 L 576 68.4 L 584 80.1 L 592 85.8 L 600 84.2 L 608 75.7 L 616 62.8 L 624 49.4 L 632 39.0 L 640 34.4 L 648 36.4 L 656 44.4 L 664 56.0 L 672 68.4 L 680 78.5 L 688 84.2 L 696 84.7 L 704 80.0 L 712 71.5 L 720 61.1 L 728 50.8 L 736 42.4 L 744 37.2 L 752 35.9 L 760 38.3 L 768 43.8 L 776 51.4 L 784 60.0 L 792 68.2 L 800 75.2 L 808 80.1 L 816 82.4 L 824 82.0 L 832 79.1 L 840 74.2 L 848 67.8 L 856 60.7 L 864 53.7 L 872 47.7 L 880 43.1 L 888 40.5 L 896 40.3 L 904 42.3 L 912 46.4 L 920 52.1 L 928 58.7 L 936 65.2 L 944 70.9 L 952 74.9 L 960 76.6 L 968 75.6 L 976 72.2 L 984 66.9 L 992 60.6 L 1000 54.5 L 1008 49.7 L 1016 47.2 L 1024 47.4 L 1032 50.3 L 1040 55.1 L 1048 60.6 L 1056 65.6 L 1064 68.8 L 1072 69.6 L 1080 67.8 L 1088 64.3 L 1096 60.0 L 1104 56.2 L 1112 54.0 L 1120 53.7 L 1128 55.2 L 1136 57.8 L 1144 60.5 L 1152 62.5 L 1160 63.4 L 1168 63.1 L 1176 62.1 L 1184 60.7 L 1192 59.6 L 1200 58.9";

export default function OscilloWave() {
  return (
    <svg
      className="oscillo"
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <g className="oscillo-grid">
        <line x1="0" y1="30" x2="1200" y2="30" />
        <line x1="0" y1="60" x2="1200" y2="60" />
        <line x1="0" y1="90" x2="1200" y2="90" />
      </g>
      <path className="oscillo-trace oscillo-trace-ghost" d={TRACE} opacity={0.35} />
      <path className="oscillo-trace" d={TRACE} />
    </svg>
  );
}
