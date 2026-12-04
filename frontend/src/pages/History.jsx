import { useEffect, useState } from 'react'
import {
  Loader2,
  Trash2,
  X,
  AlertTriangle,
  History as HistoryIcon,
  Recycle,
  Leaf,
  ImageOff,
  Link as LinkIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import { apiRequest } from '../services/api'

function statusClass(status) {
  if (status === 'Recyclable') return 'bg-green-100 text-green-800'
  if (status === 'Non-recyclable') return 'bg-red-100 text-red-800'
  if (status === 'Depends on local recycling facilities') return 'bg-amber-100 text-amber-800'
  return 'bg-gray-100 text-gray-700'
}

function formatDate(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function Thumb({ scan, className }) {
  if (!scan.image_signed_url) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 text-gray-400 ${className}`}>
        <ImageOff size={22} />
      </div>
    )
  }
  return <img src={scan.image_signed_url} alt={scan.item_name} className={`object-cover ${className}`} />
}

export default function History() {
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    apiRequest('/api/scans')
      .then((data) => setScans(data.scans))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleDelete() {
    if (!confirmDelete) return
    setDeleting(true)
    setError('')
    try {
      await apiRequest(`/api/scans/${confirmDelete.id}`, { method: 'DELETE' })
      setScans((prev) => prev.filter((s) => s.id !== confirmDelete.id))
      if (selected?.id === confirmDelete.id) setSelected(null)
      setConfirmDelete(null)
    } catch (err) {
      setError(err.message)
      setConfirmDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold text-green-900">Scan history</h1>
      <p className="mt-2 text-gray-600">Everything you have scanned. Only you can see this.</p>

      {error && (
        <div className="mt-6 flex gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="mt-16 flex justify-center">
          <Loader2 className="animate-spin text-green-600" size={36} />
        </div>
      )}

      {!loading && !error && scans.length === 0 && (
        <div className="mt-10 flex flex-col items-center rounded-2xl bg-white p-12 text-center shadow-sm ring-1 ring-green-100">
          <HistoryIcon size={40} className="text-green-200" />
          <p className="mt-4 font-semibold text-green-900">No scans yet</p>
          <p className="mt-1 text-sm text-gray-600">Scan your first item to see it here.</p>
          <Link
            to="/scanner"
            className="mt-5 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Start scanning
          </Link>
        </div>
      )}

      {scans.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {scans.map((scan) => (
            <div
              key={scan.id}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-green-100"
            >
              <Thumb scan={scan} className="h-40 w-full" />
              <div className="p-4">
                <h2 className="truncate font-semibold text-green-900">{scan.item_name}</h2>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-green-100 px-2.5 py-1 font-semibold text-green-800">
                    {scan.category}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 font-semibold ${statusClass(scan.recyclable_status)}`}>
                    {scan.recyclable_status}
                  </span>
                </div>
                <p className="mt-3 text-xs text-gray-500">{formatDate(scan.created_at)}</p>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setSelected(scan)}
                    className="flex-1 rounded-xl border border-green-200 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-50"
                  >
                    View details
                  </button>
                  <button
                    onClick={() => setConfirmDelete(scan)}
                    aria-label="Delete scan"
                    className="rounded-xl border border-gray-200 px-3 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details window */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-green-900">{selected.item_name}</h2>
              <button
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="rounded-full p-1 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <Thumb scan={selected} className="mt-4 h-52 w-full rounded-xl" />

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-green-100 px-2.5 py-1 font-semibold text-green-800">
                {selected.category}
              </span>
              {selected.material_type && (
                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-gray-700">
                  {selected.material_type}
                </span>
              )}
              <span className={`rounded-full px-2.5 py-1 font-semibold ${statusClass(selected.recyclable_status)}`}>
                {selected.recyclable_status}
              </span>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-gray-700">
                Confidence: {selected.confidence_level}
              </span>
            </div>

            {[
              { icon: Recycle, title: 'How to recycle', text: selected.recycling_instructions },
              { icon: Trash2, title: 'How to dispose', text: selected.disposal_instructions },
              { icon: Leaf, title: 'Eco tip', text: selected.environmental_recommendation },
            ].map(
              (section) =>
                section.text && (
                  <div key={section.title} className="mt-4 rounded-xl bg-green-50 p-4">
                    <h3 className="flex items-center gap-2 font-semibold text-green-900">
                      <section.icon size={18} /> {section.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-700">{section.text}</p>
                  </div>
                ),
            )}

            <p className="mt-4 text-xs text-gray-500">Scanned on {formatDate(selected.created_at)}</p>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-green-900">Delete this scan?</h2>
            <p className="mt-2 text-sm text-gray-600">
              &quot;{confirmDelete.item_name}&quot; and its image will be removed permanently.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 size={16} className="animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}