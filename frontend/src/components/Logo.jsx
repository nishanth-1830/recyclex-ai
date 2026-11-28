import { Link } from 'react-router-dom'
import { Recycle } from 'lucide-react'

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-600 text-white">
        <Recycle size={20} />
      </span>
      <span className="text-xl font-bold text-green-900">
        Recycle<span className="text-green-600">X</span>
      </span>
    </Link>
  )
}