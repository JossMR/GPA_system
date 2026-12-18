import path from 'path'

// Uploaded files live at <project-root>/uploads, outside of /public.
// Public URL path is /uploads/... and is served by app/uploads/[...path]/route.ts
export const UPLOADS_DIR = path.join(process.cwd(), 'uploads')
export const PROJECTS_UPLOADS_DIR = path.join(UPLOADS_DIR, 'projects')
export const UPLOADS_URL_PREFIX = '/uploads'

export function getProjectUploadDir(projectId: string | number): string {
  return path.join(PROJECTS_UPLOADS_DIR, String(projectId))
}

export function toProjectUploadUrl(
  projectId: string | number,
  fileName: string
): string {
  return path.posix.join(
    UPLOADS_URL_PREFIX,
    'projects',
    String(projectId),
    fileName
  )
}

/**
 * Resolve a stored DOC_file_path such as "/uploads/projects/1/file.jpg" to its
 * physical location under <project-root>/uploads.
 *
 * Also tolerates legacy values stored as "public/uploads/..." or
 * "/public/uploads/..." so existing database rows keep working.
 * Returns null when the path escapes the uploads directory.
 */
export function resolveUploadFilePath(storedPath: string): string | null {
  const normalized = storedPath.replace(/\\/g, '/').replace(/^\/+/, '')
  const withoutPublic = normalized.startsWith('public/uploads/')
    ? normalized.slice('public/'.length)
    : normalized
  const relative = withoutPublic.startsWith('uploads/')
    ? withoutPublic.slice('uploads/'.length)
    : withoutPublic

  const resolved = path.resolve(UPLOADS_DIR, relative)
  if (resolved !== UPLOADS_DIR && !resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null
  }
  return resolved
}
