import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function NotFound() {
  return (
    <div className="grid place-items-center py-24 text-center">
      <div>
        <h1 className="font-display text-4xl text-speed">Off track</h1>
        <p className="mt-2 text-ink-dim">That page spun off into the gravel.</p>
        <Link to="/" className="mt-6 inline-block">
          <Button variant="primary">Back to the pits</Button>
        </Link>
      </div>
    </div>
  )
}
