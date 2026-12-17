import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const isSupabaseConfigured = Boolean(url && key && !url.includes('YOUR_PROJECT'))
export const supabase = isSupabaseConfigured ? createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : null

export const DEFAULT_CONTENT = {
  profile: { name: 'Badr', title: 'AI & Machine Learning Developer', intro: 'I build intelligent applications and explore the world of Artificial Intelligence, Machine Learning and Deep Learning.', about: 'Add your professional story from the Admin dashboard.', image_url: '', location: '', email: '' },
  skills: [], projects: [], experience: [], education: [], certificates: [], socialLinks: [],
  sections: [
    { id: 'home', label: 'Home', visible: true }, { id: 'about', label: 'About', visible: true },
    { id: 'skills', label: 'Skills', visible: true }, { id: 'projects', label: 'Projects', visible: true },
    { id: 'experience', label: 'Experience', visible: true }, { id: 'education', label: 'Education', visible: true },
    { id: 'certificates', label: 'Certificates', visible: true }, { id: 'contact', label: 'Contact', visible: true },
  ],
}

const toTags = v =>
  Array.isArray(v)
    ? v
    : typeof v === 'string'
      ? v.split(',').map(t => t.trim()).filter(Boolean)
      : []

export async function loadContent() {
  if (!supabase) return DEFAULT_CONTENT

  const { data, error } = await supabase
    .from('portfolio_content')
    .select('content')
    .eq('id', 1)
    .maybeSingle()

  if (error) throw error

  const content = data?.content
    ? { ...DEFAULT_CONTENT, ...data.content }
    : DEFAULT_CONTENT

  return {
    ...content,
    projects: (content.projects || []).map(project => ({
      ...project,
      tags: toTags(project.tags),
    })),
  }
}

export async function saveContent(content) {
  if (!supabase) throw new Error('Connect Supabase first. Check frontend/.env.')

  const normalized = {
    ...content,
    projects: (content.projects || []).map(p => ({ ...p, tags: toTags(p.tags) })),
  }

  const { error } = await supabase
    .from('portfolio_content')
    .upsert({ id: 1, content: normalized, updated_at: new Date().toISOString() })
  if (error) throw error
}

export async function uploadAsset(file, folder = 'uploads') {
  if (!supabase) throw new Error('Connect Supabase first.')
  if (!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)) throw new Error('Use a JPG, PNG, WebP or GIF image.')
  if (file.size > 8 * 1024 * 1024) throw new Error('Image must be smaller than 8 MB.')
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('portfolio-assets').upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(path)
  return data.publicUrl
}