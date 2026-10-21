export default function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" style={{ flex: "none" }}>
      <rect width="32" height="32" rx="7" fill="#1e5a48" />
      <rect x="7" y="17" width="4.5" height="8" rx="1.5" fill="#ffffff" />
      <rect x="13.75" y="12" width="4.5" height="13" rx="1.5" fill="#ffffff" />
      <rect x="20.5" y="7" width="4.5" height="18" rx="1.5" fill="#86c9ad" />
    </svg>
  );
}