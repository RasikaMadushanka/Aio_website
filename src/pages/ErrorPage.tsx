import { RotateCcw } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

/** Route-level error screen: a calm recovery path instead of a raw stack trace. */
export default function ErrorPage() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  if (import.meta.env.DEV) console.error(error)

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4 text-center text-bone">
      <div className="max-w-md">
        <p className="display text-[28vw] leading-none text-char md:text-[14vw]">{notFound ? '404' : 'Oops'}</p>
        <p className="mt-2 font-serif text-3xl italic">{notFound ? 'This page has left the rail.' : 'Something slipped a stitch.'}</p>
        <p className="mt-4 text-sm text-mute">
          {notFound ? 'The page you were looking for does not exist.' : 'Your bag and details are saved. Reloading the page usually fixes this.'}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          {!notFound && (
            <button onClick={() => window.location.reload()} className="label inline-flex items-center gap-2 bg-bone px-6 py-3 text-ink hover:bg-sand">
              <RotateCcw size={14} /> Reload page
            </button>
          )}
          <a href="/" className="label border border-bone/40 px-6 py-3 hover:border-bone">
            Back to home
          </a>
        </div>
      </div>
    </div>
  )
}
