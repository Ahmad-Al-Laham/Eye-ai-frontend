import { useState, useRef, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Upload, Image as ImageIcon, Activity, Trash2,
  CheckCircle, AlertCircle, ChevronDown, ChevronUp, MessageSquare, X
} from 'lucide-react'
import { useGetPatientByIdQuery } from '../services/patientsApi'
import { useUploadImageMutation, useGetImagesQuery, useDeleteImageMutation } from '../services/imagesApi'
import { useRunAnalysisMutation, useGetAnalysesQuery } from '../services/analysesApi'
import Spinner from '../components/ui/Spinner'

/* ── Confidence Bar ─────────────────────────────────────────────── */
function ConfidenceBar({ value }) {
  const pct = Math.round((value || 0) * 100)
  const color = pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'
  return (
    <div className="mt-2">
      <div className="flex justify-between text-xs text-white/40 mb-1">
        <span>Confidence</span><span>{pct}%</span>
      </div>
      <div className="h-1.5 bg-surface-border rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </div>
  )
}

/* ── Analysis Card ──────────────────────────────────────────────── */
function AnalysisCard({ analysis }) {
  const [expanded, setExpanded] = useState(false)
  const result = analysis.result || {}

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card text-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
          <span className="font-medium text-white">
            Analysis #{analysis.id?.slice(0, 8) || '—'}
          </span>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-white/30 hover:text-white transition-colors"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      <ConfidenceBar value={result.confidence} />

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-3 border-t border-surface-border space-y-3">
              {result.findings && (
                <div>
                  <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-1.5">Findings</p>
                  <p className="text-white/80 leading-relaxed">{result.findings}</p>
                </div>
              )}
              {result.recommendations && (
                <div>
                  <p className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-1.5">Recommendations</p>
                  <p className="text-white/80 leading-relaxed">{result.recommendations}</p>
                </div>
              )}
              {!result.findings && !result.recommendations && (
                <p className="text-white/30 italic">No detailed results available.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── Image Card ─────────────────────────────────────────────────── */
function ImageCard({ image, patientId, onAnalyze, analyzing }) {
  const [deleteImage] = useDeleteImageMutation()

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="card p-0 overflow-hidden group"
    >
      <div className="relative aspect-video bg-background-200">
        {image.url ? (
          <img src={image.url} alt={image.filename} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-10 h-10 text-white/10" />
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            onClick={() => onAnalyze(image.id)}
            disabled={analyzing}
            className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5"
          >
            {analyzing ? <Spinner size="sm" /> : <Activity className="w-3.5 h-3.5" />}
            Analyze
          </button>
          <button
            onClick={() => deleteImage({ patientId, imageId: image.id })}
            className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="px-3 py-2">
        <p className="text-xs text-white/60 truncate">{image.filename || 'Unnamed image'}</p>
        <p className="text-xs text-white/30 mt-0.5">
          {image.created_at ? new Date(image.created_at).toLocaleDateString() : ''}
        </p>
      </div>
    </motion.div>
  )
}

/* ── Upload Zone ────────────────────────────────────────────────── */
function UploadZone({ patientId }) {
  const [uploadImage, { isLoading }] = useUploadImageMutation()
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)
  const fileRef = useRef()

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return
    const url = URL.createObjectURL(file)
    setPreview({ url, file })
  }, [])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleUpload = async () => {
    if (!preview) return
    await uploadImage({ patientId, file: preview.file })
    setPreview(null)
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !preview && fileRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer
          ${dragging ? 'border-primary bg-primary/10' : 'border-surface-border hover:border-primary/50 hover:bg-primary/5'}`}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {preview ? (
          <div className="relative inline-block">
            <img src={preview.url} alt="Preview" className="max-h-40 rounded-lg mx-auto" />
            <button
              onClick={(e) => { e.stopPropagation(); setPreview(null) }}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div>
            <Upload className="w-8 h-8 text-white/20 mx-auto mb-2" />
            <p className="text-sm text-white/50">Drop an image here or <span className="text-primary">browse</span></p>
            <p className="text-xs text-white/30 mt-1">PNG, JPG, WEBP up to 20MB</p>
          </div>
        )}
      </div>

      {preview && (
        <button
          onClick={handleUpload}
          disabled={isLoading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {isLoading ? <Spinner size="sm" /> : <Upload className="w-4 h-4" />}
          {isLoading ? 'Uploading…' : 'Upload Image'}
        </button>
      )}
    </div>
  )
}

/* ── Main Page ──────────────────────────────────────────────────── */
export default function PatientDetailPage() {
  const { id } = useParams()
  const [analyzingId, setAnalyzingId] = useState(null)

  const { data: patient, isLoading: loadingPatient } = useGetPatientByIdQuery(id)
  const { data: images = [], isLoading: loadingImages } = useGetImagesQuery(id)
  const { data: analyses = [], isLoading: loadingAnalyses } = useGetAnalysesQuery(id)
  const [runAnalysis] = useRunAnalysisMutation()

  const handleAnalyze = async (imageId) => {
    setAnalyzingId(imageId)
    await runAnalysis({ patientId: id, image_id: imageId })
    setAnalyzingId(null)
  }

  if (loadingPatient) {
    return <div className="flex items-center justify-center h-full"><Spinner size="lg" /></div>
  }

  if (!patient) {
    return (
      <div className="p-6 text-center text-white/40">
        <p className="text-lg font-semibold text-white/60">Patient not found</p>
        <Link to="/patients" className="text-primary text-sm mt-2 inline-block">← Back to Patients</Link>
      </div>
    )
  }

  const initials = patient.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Back */}
      <Link to="/patients" className="inline-flex items-center gap-2 text-white/40 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Patients
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start gap-4 mb-8"
      >
        <div className="w-16 h-16 bg-primary/15 rounded-2xl flex items-center justify-center text-primary font-bold text-xl flex-shrink-0">
          {initials}
        </div>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold text-white">{patient.name}</h1>
          <p className="text-white/40 text-sm mt-0.5">
            {patient.age} yrs · {patient.gender} · {patient.phone || 'No phone'}
          </p>
          {patient.notes && (
            <p className="text-white/50 text-sm mt-2 max-w-xl">{patient.notes}</p>
          )}
        </div>
        <Link
          to={`/chat?patientId=${id}`}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <MessageSquare className="w-4 h-4" />
          Open Chat
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Upload + Images */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upload */}
          <div>
            <h2 className="font-display text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <Upload className="w-4 h-4 text-primary" /> Upload Image
            </h2>
            <UploadZone patientId={id} />
          </div>

          {/* Image Gallery */}
          <div>
            <h2 className="font-display text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-primary" /> Images
              <span className="text-sm font-normal text-white/30">({images.length})</span>
            </h2>
            {loadingImages ? (
              <div className="flex items-center justify-center py-10"><Spinner /></div>
            ) : images.length === 0 ? (
              <div className="text-center py-10 text-white/30 card">
                <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No images uploaded yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <AnimatePresence mode="popLayout">
                  {images.map(img => (
                    <ImageCard
                      key={img.id}
                      image={img}
                      patientId={id}
                      onAnalyze={handleAnalyze}
                      analyzing={analyzingId === img.id}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* Right: Analyses */}
        <div>
          <h2 className="font-display text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" /> Analyses
            <span className="text-sm font-normal text-white/30">({analyses.length})</span>
          </h2>
          {loadingAnalyses ? (
            <div className="flex items-center justify-center py-10"><Spinner /></div>
          ) : analyses.length === 0 ? (
            <div className="text-center py-10 text-white/30 card">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Run an analysis on an image to see results here</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {analyses.map(a => <AnalysisCard key={a.id} analysis={a} />)}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
