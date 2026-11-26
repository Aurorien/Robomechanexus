import { useId } from "react";
import { Link } from "react-router-dom";
import "./OctaButton.css";

interface OctaButtonProps {
  text: string;
  linkPath: string;
}

function OctaButton({ text, linkPath }: OctaButtonProps) {
  // Unique per instance so multiple buttons don't share (and fight over)
  // the same SVG gradient/filter. useId() returns e.g. ":r0:"; strip the
  // colons so the id is safe inside url(#...).
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const glowId = `insetGlow-${uid}`;
  const fillId = `buttonFill-${uid}`;

  return (
    <Link to={linkPath} className="nav-button" aria-label={text}>
      <svg
        width="120"
        height="70"
        viewBox="0 0 120 67"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter id={glowId}>
            <feOffset dx="0" dy="0" result="offsetblur" />
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite
              in="SourceGraphic"
              in2="blur"
              operator="out"
              result="shadowDiff"
            />
            {/* Colour set in CSS (.glow-flood): CSS variables don't work
                reliably in SVG presentation attributes. */}
            <feFlood className="glow-flood" result="glowColor" />
            <feComposite
              in="glowColor"
              in2="shadowDiff"
              operator="in"
              result="softGlow"
            />
            <feComposite in="softGlow" in2="SourceGraphic" operator="over" />
          </filter>

          <radialGradient
            id={fillId}
            cx="50%"
            cy="50%"
            r="100%"
            fx="50%"
            fy="50%"
          >
            <stop offset="0%" className="stop-dark" />
            <stop offset="80%" className="stop-dark" />
            <stop offset="100%" className="stop-dark-2" />
          </radialGradient>
        </defs>

        <polygon
          points="25,5 95,5 115,35 95,65 25,65 5,35"
          className="octagon-outer"
          fill={`url(#${fillId})`}
          filter={`url(#${glowId})`}
        />

        <polygon
          points="30,10 90,10 105,35 90,60 30,60 15,35"
          className="octagon-inner"
          filter={`url(#${glowId})`}
        />

        <text x="61" y="37" className="button-text">
          {text}
        </text>
      </svg>
    </Link>
  );
}

export default OctaButton;
