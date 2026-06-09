import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { Plus, Search, User, Calendar, Phone, Trash2, Pencil, X, ChevronRight } from 'lucide-react'
import {
  useGetPatientsQuery,
  useCreatePatientMutation,
  useDeletePatientMutation,
} from '../services/patientsApi'
import Spinner from '../components/ui/Spinner'

const patientSchema = z.object({
  name: z.string().min(2, 'Name required').regex(/^[a-zA-Z\s'-]+$/, 'Name must not contain numbers'),
  age: z.coerce.number().min(0, 'Age must be ≥ 0').max(130, 'Age must be ≤ 130'),
  gender: z.enum(['male', 'female', 'other']),
  phone: z.string().optional(),
  notes: z.string().optional(),
})

function PatientFormModal({ onClose }) {
  const [createPatient, { isLoading }] = useCreatePatientMutation()
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: { gender: 'male' },
  })

  const onSubmit = async (data) => {
    const result = await createPatient(data)
    if (!result.error) onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 16 }}
        className="bg-surface border border-surface-border rounded-2xl p-6 w-full max-w-md shadow-card-hover"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl font-bold text-white">New Patient</h2>
          <button onClick={onClose} className="p-1.5 text-white/40 hover:text-white hover:bg-surface-hover rounded-lg transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Full Name *</label>
            <input {...register('name')} className="input" placeholder="Jane Smith" />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Age *</label>
              <input {...register('age')} type="number" className="input" placeholder="45" />
              {errors.age && <p className="text-red-400 text-xs mt-1">{errors.age.message}</p>}
            </div>
            <div>
              <label className="label">Gender *</label>
              <select {...register('gender')} className="input">
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Phone</label>
            <input {...register('phone')} className="input" placeholder="+1 555 0000" />
          </div>
          <div>
            <label className="label">Clinical Notes</label>
            <textarea {...register('notes')} className="input resize-none" rows={3} placeholder="Initial notes…" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={isLoading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {isLoading && <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />}
              {isLoading ? 'Saving…' : 'Add Patient'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

function PatientCard({ patient, onDelete }) {
  const [deletePatient, { isLoading }] = useDeletePatientMutation()

  const handleDelete = async (e) => {
    e.preventDefault()
    if (confirm('Delete this patient? This action cannot be undone.')) {
      await deletePatient(patient.id)
    }
  }

  const initials = patient.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
  const genderColor = { male: 'bg-blue-500/20 text-blue-300', female: 'bg-pink-500/20 text-pink-300', other: 'bg-purple-500/20 text-purple-300' }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="card group hover:border-primary/30 hover:shadow-glow-sm transition-all duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-primary/15 rounded-xl flex items-center justify-center flex-shrink-0 text-primary font-semibold text-sm">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-white text-sm truncate">{patient.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${genderColor[patient.gender] || genderColor.other}`}>
              {patient.gender}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-white/40">
            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{patient.age} yrs</span>
            {patient.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{patient.phone}</span>}
          </div>
          {patient.notes && (
            <p className="text-xs text-white/30 mt-2 line-clamp-2">{patient.notes}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-surface-border">
        <Link
          to={`/patients/${patient.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-white/60 hover:text-white bg-surface-hover hover:bg-background-50 py-2 rounded-lg transition-all"
        >
          View Details <ChevronRight className="w-3 h-3" />
        </Link>
        <button
          onClick={handleDelete}
          disabled={isLoading}
          className="p-2 text-white/30 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  )
}

export default function PatientsPage() {
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const { data: patients, isLoading, isError } = useGetPatientsQuery()

  const filtered = patients?.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  ) || []

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Patients</h1>
          <p className="text-white/40 text-sm mt-0.5">{patients?.length || 0} total</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Patient
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input pl-9"
          placeholder="Search patients…"
        />
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Spinner size="lg" />
        </div>
      ) : isError ? (
        <div className="text-center py-24 text-white/40">
          <p className="text-lg font-semibold text-white/60 mb-1">Connection Error</p>
          <p className="text-sm">Could not reach the server. Make sure the API is running at {import.meta.env.VITE_API_URL || 'http://localhost:8000'}.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-white/40">
          <User className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-white/60 mb-1">{search ? 'No results found' : 'No patients yet'}</p>
          <p className="text-sm">{search ? 'Try a different search term' : 'Add your first patient to get started'}</p>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map(p => <PatientCard key={p.id} patient={p} />)}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {showModal && <PatientFormModal onClose={() => setShowModal(false)} />}
      </AnimatePresence>
    </div>
  )
}
