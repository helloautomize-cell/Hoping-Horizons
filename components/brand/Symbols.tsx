// The shared <symbol> sprite (sy-brain, sy-lungs, arrowhead marker).
// Rendered once in the root layout; referenced anywhere via
// <use href="#sy-brain">.
export function Symbols() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute" }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <symbol id="sy-brain" viewBox="0 0 240 200" overflow="visible">
          <g id="hemi">
            <path
              pathLength={1}
              d="M118 24C96 10 62 12 46 32C24 36 12 58 18 82C4 100 8 130 28 142C30 166 56 184 82 178C96 190 114 186 118 172"
            />
            <path pathLength={1} d="M100 38C82 42 78 58 92 68" />
            <path pathLength={1} d="M64 44C52 58 66 70 50 84" />
            <path pathLength={1} d="M30 100C48 94 58 108 76 100" />
            <path pathLength={1} d="M100 86C86 100 102 114 90 128" />
            <path pathLength={1} d="M44 136C58 128 70 142 86 136" />
            <path pathLength={1} d="M106 146C96 156 108 166 98 174" />
          </g>
          <use href="#hemi" transform="translate(240 0) scale(-1 1)" />
          <path pathLength={1} d="M120 22C116 64 124 124 120 176" />
          <path
            pathLength={1}
            d="M120 178C120 188 112 196 98 198M120 178C120 188 128 196 142 198"
          />
        </symbol>
        <symbol id="sy-lungs" viewBox="0 0 240 220" overflow="visible">
          <g id="lobe">
            <path
              pathLength={1}
              style={{ fill: "var(--lf, none)" }}
              d="M102 42C82 34 54 50 40 82C26 116 22 160 30 188C36 208 62 212 84 200C100 191 106 172 106 146L106 100C106 78 110 54 102 42Z"
            />
            <g
              style={{
                stroke: "var(--air, currentColor)",
                strokeWidth: "var(--airw, 3)",
              }}
            >
              <path pathLength={1} d="M120 70C112 80 102 88 90 96" />
              <path pathLength={1} d="M90 96C80 108 72 122 68 140" />
              <path pathLength={1} d="M90 96C92 114 90 132 94 152" />
              <path pathLength={1} d="M80 112C68 116 58 122 50 132" />
              <path pathLength={1} d="M71 132C61 142 56 154 54 168" />
              <path pathLength={1} d="M92 132C84 144 80 160 82 176" />
            </g>
          </g>
          <use href="#lobe" transform="translate(240 0) scale(-1 1)" />
          <path pathLength={1} d="M120 6V70" />
          <path pathLength={1} d="M114 20H126M114 34H126M114 48H126" />
        </symbol>
        <marker
          id="ah"
          viewBox="0 0 10 10"
          refX="5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path
            d="M1 1L8 5L1 9"
            fill="none"
            stroke="#F29D0F"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>
    </svg>
  );
}
