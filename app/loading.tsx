export default function Loading() {
  // Keep the shared layout's canopy visible while Next streams the destination.
  return <span hidden data-page-pending="" />;
}
