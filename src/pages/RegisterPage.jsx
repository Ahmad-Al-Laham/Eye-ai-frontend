import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Stethoscope } from 'lucide-react'
import { useRegisterMutation } from '../services/authApi'

const schema = z.object({
  full_name: z.string().min(2, 'Full name required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export default function RegisterPage() {
  const navigate = useNavigate()
  const [register, { isLoading, error }] = useRegisterMutation()

  const { register: reg, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    const result = await register({
      full_name: data.full_name,
      username: data.username,
      password: data.password,
    })
    if (!result.error) navigate('/login')
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-glow pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 bg-primary rounded-xl flex items-center justify-center shadow-glow-sm">
            <Stethoscope className="w-6 h-6 text-background" />
          </div>
          <span className="font-display font-bold text-2xl text-white">MedAI</span>
        </div>

        <div className="card bg-surface/60 backdrop-blur-sm">
          <h1 className="font-display text-2xl font-bold text-white mb-1">Create account</h1>
          <p className="text-white/40 text-sm mb-6">Join the MedAI platform</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input {...reg('full_name')} className="input" placeholder="Dr. Jane Smith" />
              {errors.full_name && <p className="text-red-400 text-xs mt-1">{errors.full_name.message}</p>}
            </div>
            <div>
              <label className="label">Username</label>
              <input {...reg('username')} className="input" placeholder="jsmith" />
              {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username.message}</p>}
            </div>
            <div>
              <label className="label">Password</label>
              <input {...reg('password')} type="password" className="input" placeholder="Min. 8 characters" />
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input {...reg('confirmPassword')} type="password" className="input" placeholder="Repeat password" />
              {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-red-400 text-sm">
                {error?.data?.detail || 'Registration failed. Please try again.'}
              </div>
            )}

            <button type="submit" disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-2">
              {isLoading && <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />}
              {isLoading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-white/40 text-sm mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:text-primary-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
