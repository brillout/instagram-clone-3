import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold">Sorry, this page isn&apos;t available.</h1>
      <p className="mt-2 text-sm text-ig-muted">
        The link you followed may be broken, or the page may have been removed.
      </p>
      <Link to="/" className="link-blue mt-4">
        Go back to Instagram
      </Link>
    </div>
  )
}
