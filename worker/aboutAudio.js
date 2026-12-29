// 정적 파일 서버가 Range를 무시하는 경우에도 오디오 탐색과 모바일 재생을 지원합니다.
// 이 처리는 협회 소개에 쓰는 짧은 MP3 한 개에만 적용합니다.
export async function serveAboutAudio(request, assets) {
  const response = await assets.fetch(request)
  if (response.status !== 200 || !['GET', 'HEAD'].includes(request.method)) return response

  const headers = new Headers(response.headers)
  headers.set('Accept-Ranges', 'bytes')
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range') || '')
  const ifRange = request.headers.get('If-Range')
  if (request.method === 'HEAD' || !range || (!range[1] && !range[2]) ||
      (ifRange && ifRange !== headers.get('ETag') && ifRange !== headers.get('Last-Modified'))) {
    return new Response(response.body, { headers })
  }

  const bytes = await response.arrayBuffer()
  const size = bytes.byteLength
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(bytes.slice(start, end + 1), { status: 206, headers })
}
