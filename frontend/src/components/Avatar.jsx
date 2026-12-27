import React from "react";
export default function Avatar({ name = "Guest", size = "normal" }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "G";
  return (
    <div className={`avatar avatar-${size}`} aria-label={`${name} avatar`}>
      {initials}
    </div>
  );
}
