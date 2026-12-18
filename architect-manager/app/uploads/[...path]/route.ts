import { NextRequest, NextResponse } from 'next/server'
import { readFile, stat } from 'fs/promises'
import path from 'path'
import { resolveUploadFilePath } from '@/lib/uploads'

export const dynamic = 'force-dynamic'

const MIME_TYPES: { [key: string]: string } = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.dwg': 'application/acad',
  '.zip': 'application/zip'
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const resolvedParams = await params
    const segments = resolvedParams.path || []

    if (segments.length === 0) {
      return NextResponse.json({ error: 'Archivo no encontrado' }, { status: 404 })
    }

    const filePath = resolveUploadFilePath(`/uploads/${segments.join('/')}`)
    if (!filePath) {
      return NextResponse.json({ error: 'Ruta de archivo inválida' }, { status: 400 })
    }

    let stats
    try {
      stats = await stat(filePath)
    } catch {
      return NextResponse.json({ error: 'Archivo no encontrado' }, { status: 404 })
    }

    if (!stats.isFile()) {
      return NextResponse.json({ error: 'Archivo no encontrado' }, { status: 404 })
    }

    const fileBuffer = await readFile(filePath)
    const ext = path.extname(filePath).toLowerCase()
    const contentType = MIME_TYPES[ext] || 'application/octet-stream'

    const { searchParams } = new URL(request.url)
    const download = searchParams.get('download') === 'true'

    const headers: HeadersInit = {
      'Content-Type': contentType,
      'Content-Length': stats.size.toString(),
      'Cache-Control': 'public, max-age=0, must-revalidate'
    }

    if (download) {
      headers['Content-Disposition'] = `attachment; filename="${path.basename(filePath)}"`
    }

    return new NextResponse(fileBuffer as unknown as BodyInit, {
      status: 200,
      headers
    })
  } catch (error) {
    console.error('Error serving uploaded file:', error)
    return NextResponse.json(
      { error: 'Error del servidor' },
      { status: 500 }
    )
  }
}
