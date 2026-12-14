"use client";

import { useEffect, useRef, useState } from "react";
import { SocialIcon } from "./SocialIcon";
import {
  PLATFORM_LABEL,
  clock,
  embedUrl,
  spokenDuration,
  watchUrl,
  type VideoLike,
} from "@/lib/social";

// Click-to-load short video. Before the click nothing is requested from the
// platform: the card is drawn locally (solid brand panel, title, duration,
// Watch button). On click the official iframe replaces the card inside the
// same reserved box, so the layout never shifts. `poster` is an optional
// doctor-approved local image; platform thumbnails are never used.
export function SocialVideo({ video }: { video: VideoLike }) {
  const [on, setOn] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const label = PLATFORM_LABEL[video.platform];

  useEffect(() => {
    if (on) frame.current?.focus();
  }, [on]);

  return (
    <figure className={["svid", `svid--${video.platform}`].join(" ")}>
      <div className="svid-box">
        {on ? (
          <iframe
            ref={frame}
            src={embedUrl(video, true)}
            title={`${video.title}: video on ${label}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            className={["svid-card", video.poster ? "has-poster" : ""].join(
              " ",
            )}
            onClick={() => setOn(true)}
            aria-label={`Watch: ${video.title}. ${spokenDuration(video.durationSec)}. Loads the ${label} player.`}
          >
            {video.poster ? (
              <img className="svid-poster" src={video.poster} alt="" />
            ) : null}
            <span className="svid-top">
              <span className="svid-plat">
                <SocialIcon name={video.platform} size={18} />
                {label}
              </span>
              <span className="svid-dur">{clock(video.durationSec)}</span>
            </span>
            <span className="svid-wave" aria-hidden="true">
              {Array.from({ length: 13 }, (_, i) => (
                <i key={i} style={{ ["--i" as string]: i }} />
              ))}
            </span>
            <span className="svid-body">
              <span className="svid-by">Dr. Pallavi Rajhans explains</span>
              <b className="svid-title">{video.title}</b>
              <span className="svid-watch">
                <span className="svid-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="14" height="14">
                    <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                  </svg>
                </span>
                Watch
              </span>
              <span className="svid-note">
                Loads from {label} only when you tap.
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption>
        Short educational video by Dr. Pallavi Rajhans. It does not replace a
        consultation.{" "}
        <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer">
          Open on {label}
        </a>
      </figcaption>
    </figure>
  );
}
