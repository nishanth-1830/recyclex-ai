import { useRef, useState, useEffect } from 'react'
import {
  Upload,
  X,
  Loader2,
  ScanSearch,
  RefreshCw,
  AlertTriangle,
  Recycle,
  Trash2,
  Leaf,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import { apiRequest } from '../services/api'

const MAX_SIZE = 5 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

function statusStyle(status) {
  if (status === 'Recyclable')
    return { icon: CheckCircle2, cls: 'bg-green-100 text-green-800' }
  if (status === 'Non-recyclable')
    return { icon: XCircle, cls: 'bg-red-100 text-red-800' }
  if (status === 'Depends on local recycling facilities')
    return { icon: HelpCircle, cls: 'bg-amber-100 text-amber-800' }
  return { icon: HelpCircle, cls: 'bg-gray-100 text-gray-700' }
}

function Section({ icon: Icon, title, text }) {
  if (!text) return null
  return (
    <div className="rounded-xl bg-green-50 p-4">
      <h3 className="flex items-center gap-2 font-semibold text-green-900">
        <Icon size={18} /> {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-700">{text}</p>
    </div>
  )
}

export default function Scanner() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  // Free the preview memory when the image changes or the page closes
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  function chooseFile(e) {
    const chosen = e.target.files?.[0]
    e.target.value = ''
    if (!chosen) return

    setError('')
    setResult(null)

    if (!TYPES.includes(chosen.type)) {
      setError('Please choose a JPG, PNG or WEBP image.')
      return
    }
    if (chosen.size > MAX_SIZE) {
      setError('The image is too large. Please choose one smaller than 5 MB.')
      return
    }

    setFile(chosen)
    setPreview(URL.createObjectURL(chosen))
  }

  function removeFile() {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError('')
  }

  async function analyze() {
    if (!file) return
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const form = new FormData()
      form.append('image', file)
      const data = await apiRequest('/api/scan', { method: 'POST', body: form })
      setResult(data.scan)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const style = result ? statusStyle(result.recyclable_status) : null

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold text-green-900">AI Waste Scanner</h1>
      <p className="mt-2 text-gray-600">
        Upload a clear photo of one waste item to learn how to dispose of it.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Upload panel */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-green-100">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={chooseFile}
            className="hidden"
          />

          {!preview ? (
            <button
              onClick={() => inputRef.current.click()}
              className="flex h-72 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-200 bg-green-50 text-green-700 transition hover:bg-green-100"
            >
              <Upload size={36} />
              <span className="mt-3 font-semibold">Choose an image</span>
              <span className="mt-1 text-xs text-gray-500">JPG, PNG or WEBP, up to 5 MB</span>
            </button>
          ) : (
            <div className="relative">
              <img
                src={preview}
                alt="Selected waste item"
                className="h-72 w-full rounded-2xl object-contain bg-gray-50"
              />
              <button
                onClick={removeFile}
                disabled={loading}
                aria-label="Remove image"
                className="absolute right-3 top-3 rounded-full bg-white p-2 text-gray-700 shadow hover:text-red-600 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {error && (
            <div className="mt-4 flex gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            {preview && (
              <button
                onClick={() => inputRef.current.click()}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-green-200 px-4 py-3 font-semibold text-green-800 transition hover:bg-green-50 disabled:opacity-50"
              >
                <RefreshCw size={18} /> Replace
              </button>
            )}
            <button
              onClick={analyze}
              disabled={!file || loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <ScanSearch size={18} />}
              {loading ? 'Analyzing...' : 'Analyze item'}
            </button>
          </div>
        </div>

        {/* Result panel */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-green-100">
          {loading && (
            <div className="flex h-full min-h-72 flex-col items-center justify-center text-center text-gray-600">
              <Loader2 size={40} className="animate-spin text-green-600" />
              <p className="mt-4 font-medium text-green-900">Analyzing your image...</p>
              <p className="mt-1 text-sm">This usually takes a few seconds.</p>
            </div>
          )}

          {!loading && !result && (
            <div className="flex h-full min-h-72 flex-col items-center justify-center text-center text-gray-500">
              <Recycle size={40} className="text-green-200" />
              <p className="mt-3 text-sm">Your result will appear here.</p>
            </div>
          )}

          {!loading && result && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Identified item
                </p>
                <h2 className="mt-1 text-2xl font-bold text-green-900">{result.item_name}</h2>
              </div>

              <div className="flex flex-wrap gap-2 text-sm">
                <span className="rounded-full bg-green-100 px-3 py-1 font-semibold text-green-800">
                  {result.category}
                </span>
                {result.material_type && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">
                    {result.material_type}
                  </span>
                )}
                <span className={`flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${style.cls}`}>
                  <style.icon size={14} /> {result.recyclable_status}
                </span>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">
                  Confidence: {result.confidence_level}
                </span>
              </div>

              <Section icon={Recycle} title="How to recycle" text={result.recycling_instructions} />
              <Section icon={Trash2} title="How to dispose" text={result.disposal_instructions} />
              <Section icon={Leaf} title="Eco tip" text={result.environmental_recommendation} />

              <p className="text-xs text-gray-500">
                Recycling rules differ by location. Check with your local waste authority.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}