export default function Spinner({ size = 32 }: { size?: number }) {
  return (
    <div
      className="animate-spin rounded-full border-2 border-ig-border border-t-ig-muted"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  )
}

export function FullSpinner() {
  return (
    <div className="flex justify-center py-10">
      <Spinner />
    </div>
  )
}
