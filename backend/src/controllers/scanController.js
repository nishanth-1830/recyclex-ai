import { randomUUID } from 'crypto'
import { supabaseAdmin } from '../config/supabase.js'
import { analyzeWasteImage } from '../services/geminiService.js'

const BUCKET = 'waste-images'
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const SIGNED_URL_SECONDS = 60 * 60 // image links last 1 hour

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  error.expose = true
  return error
}

// Check the real file bytes, not just the type the browser claims
function looksLikeImage(buffer, mimeType) {
  if (mimeType === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8
  if (mimeType === 'image/png') return buffer.subarray(0, 4).toString('hex') === '89504e47'
  if (mimeType === 'image/webp') {
    return buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP'
  }
  return false
}

// Replace the stored file path with a temporary viewing link
async function withSignedUrl(scan) {
  if (!scan.image_url) return { ...scan, image_signed_url: null }
  const { data } = await supabaseAdmin.storage
    .from(BUCKET)
    .createSignedUrl(scan.image_url, SIGNED_URL_SECONDS)
  return { ...scan, image_signed_url: data?.signedUrl || null }
}

export async function createScan(req, res, next) {
  try {
    const file = req.file
    if (!file) throw httpError(400, 'Please choose an image to scan.')
    if (!looksLikeImage(file.buffer, file.mimetype)) {
      throw httpError(400, 'This file is not a valid image. Please upload a JPG, PNG or WEBP photo.')
    }

    // 1. Ask Gemini. If this fails, nothing is saved and the user sees the error.
    const analysis = await analyzeWasteImage(file.buffer, file.mimetype)

    // 2. Unclear photo: ask for a better one, save nothing
    if (!analysis.image_clear) {
      return res.status(422).json({
        error:
          analysis.clarity_message ||
          'The image is not clear enough. Please upload a clearer photo of a single item.',
        needs_clearer_image: true,
      })
    }

    // 3. Upload the image into this user's own folder
    const path = `${req.user.id}/${randomUUID()}.${EXTENSIONS[file.mimetype]}`
    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(path, file.buffer, { contentType: file.mimetype, upsert: false })

    if (uploadError) {
      console.error('Storage upload failed:', uploadError.message)
      throw httpError(500, 'The image could not be saved. Please try again.')
    }

    // 4. Save the scan record, always tied to the logged-in user
    const { data: scan, error: insertError } = await supabaseAdmin
      .from('waste_scans')
      .insert({
        user_id: req.user.id,
        image_url: path,
        item_name: analysis.item_name,
        material_type: analysis.material_type,
        category: analysis.category,
        recyclable_status: analysis.recyclable_status,
        recycling_instructions: analysis.recycling_instructions,
        disposal_instructions: analysis.disposal_instructions,
        environmental_recommendation: analysis.environmental_recommendation,
        confidence_level: analysis.confidence_level,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Database insert failed:', insertError.message)
      // Do not leave an orphan image behind
      await supabaseAdmin.storage.from(BUCKET).remove([path])
      throw httpError(500, 'The scan result could not be saved. Please try again.')
    }

    res.status(201).json({ scan: await withSignedUrl(scan) })
  } catch (err) {
    next(err)
  }
}

export async function listScans(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('waste_scans')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })

    if (error) throw httpError(500, 'Could not load your scans.')

    const scans = await Promise.all(data.map(withSignedUrl))
    res.json({ scans })
  } catch (err) {
    next(err)
  }
}

export async function getScan(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('waste_scans')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .maybeSingle()

    if (error) throw httpError(400, 'Invalid scan id.')
    if (!data) throw httpError(404, 'Scan not found.')

    res.json({ scan: await withSignedUrl(data) })
  } catch (err) {
    next(err)
  }
}

export async function deleteScan(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('waste_scans')
      .select('id, image_url')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .maybeSingle()

    if (error) throw httpError(400, 'Invalid scan id.')
    if (!data) throw httpError(404, 'Scan not found.')

    const { error: deleteError } = await supabaseAdmin
      .from('waste_scans')
      .delete()
      .eq('id', data.id)
      .eq('user_id', req.user.id)

    if (deleteError) throw httpError(500, 'Could not delete this scan.')

    if (data.image_url) {
      await supabaseAdmin.storage.from(BUCKET).remove([data.image_url])
    }

    res.json({ success: true })
  } catch (err) {
    next(err)
  }
}
export async function getStats(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('waste_scans')
      .select('recyclable_status')
      .eq('user_id', req.user.id)

    if (error) throw httpError(500, 'Could not load your statistics.')

    const stats = {
      total: data.length,
      recyclable: data.filter((s) => s.recyclable_status === 'Recyclable').length,
      non_recyclable: data.filter((s) => s.recyclable_status === 'Non-recyclable').length,
      depends: data.filter((s) => s.recyclable_status === 'Depends on local recycling facilities').length,
    }

    res.json({ stats })
  } catch (err) {
    next(err)
  }
}