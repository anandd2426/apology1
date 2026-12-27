import { useEffect, useRef, useState } from 'react'
import { PageFlip } from 'page-flip'
import letter from './letter.txt?raw'
import front from './front.jpg'
import back from './back.jpg'

const TITLE = 'My Apology'
const fontPx = w => Math.max(13.5, w / 22)
const el = (cls, html = '') => Object.assign(document.createElement('div'), { className: cls, innerHTML: html })

function size() {
  const single = innerWidth < 760
  const room = innerHeight - 190
  const w = Math.floor(Math.min(single ? innerWidth - 28 : (innerWidth - 60) / 2, room * 0.68, 460))
  const width = Math.max(w, 270)
  return { single, width, height: Math.round(width / 0.68) }
}

// Whole paragraphs are placed by measuring them; "===" in letter.txt starts a new page.
function paginate({ width, height }) {
  const probe = el('page'); const body = el('body'); probe.append(body)
  probe.style.cssText = `width:${width}px;height:${height}px;font-size:${fontPx(width)}px;position:absolute;visibility:hidden`
  document.body.append(probe)
  const pages = []
  for (const section of letter.split(/^===\s*$/m)) {
    body.innerHTML = ''
    for (const text of section.trim().split(/\n\s*\n/)) {
      const p = document.createElement('p'); p.textContent = text; body.append(p)
      if (body.scrollHeight > body.clientHeight && body.children.length > 1) {
        p.remove(); pages.push(body.innerHTML); body.innerHTML = ''; body.append(p)
      }
    }
    pages.push(body.innerHTML)
  }
  probe.remove()
  return pages
}

function rustle() {
  const ctx = (rustle.ctx ||= new AudioContext())
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.35, ctx.sampleRate)
  const d = buf.getChannelData(0)
  d.forEach((_, i) => (d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / d.length) * 0.12))
  const src = ctx.createBufferSource(); const f = ctx.createBiquadFilter()
  f.type = 'bandpass'; f.frequency.value = 2500; src.buffer = buf
  src.connect(f).connect(ctx.destination); src.start()
}

export default function Book() {
  const host = useRef(), flip = useRef(), at = useRef(0), sound = useRef(false)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [dims, setDims] = useState(size)
  const [soundOn, setSoundOn] = useState(false)

  useEffect(() => {
    let t
    const resize = () => { clearTimeout(t); t = setTimeout(() => setDims(d => {
      const n = size(); return n.width === d.width && n.single === d.single ? d : n }), 200) }
    addEventListener('resize', resize)
    return () => removeEventListener('resize', resize)
  }, [])

  useEffect(() => {
    let dead = false, root
    document.fonts.load('16px "EB Garamond"').then(() => document.fonts.ready).then(() => {
      if (dead) return
      const texts = paginate(dims)
      if (texts.length % 2) texts.push('')
      const nodes = [
        el('page cover', `<img src="${front}" alt="Front cover"><h1>${TITLE}</h1><small>Right-click or turn the page to begin reading.</small>`),
        ...texts.map((h, i) => el('page', `<div class="body">${h}</div>${h ? `<span>${i + 1}</span>` : ''}`)),
        el('page cover', `<img src="${back}" alt="Back cover">`),
      ]
      nodes.forEach((n, i) => { if (i === 0 || i === nodes.length - 1) n.dataset.density = 'hard' })
      root = el(''); root.style.fontSize = fontPx(dims.width) + 'px'; root.style.width = (dims.single ? 1 : 2) * dims.width + 'px'
      host.current.append(root)
      const pf = new PageFlip(root, { width: dims.width, height: dims.height, size: 'fixed', showCover: true,
        usePortrait: dims.single, maxShadowOpacity: 0.45, flippingTime: 900, mobileScrollSupport: false,
        startPage: Math.min(at.current, nodes.length - 1) })
      pf.loadFromHTML(nodes)
      pf.on('flip', e => { at.current = e.data; setPage(e.data) })
      pf.on('changeState', e => { if (e.data === 'flipping' && sound.current) rustle() })
      flip.current = pf; setTotal(nodes.length); setPage(pf.getCurrentPageIndex())
    })
    return () => { dead = true; flip.current = null; root?.remove() }
  }, [dims])

  useEffect(() => {
    const key = e => {
      if (e.target.closest?.('.player')) return
      if (e.key === 'ArrowRight') flip.current?.flipNext()
      if (e.key === 'ArrowLeft') flip.current?.flipPrev()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])

  const last = total - 1
  const shift = dims.single ? 0 : page === 0 ? -25 : page >= last ? 25 : 0
  return (
    <main>
      <div className={'book' + (page === 0 ? ' closed' : '')} ref={host} style={{ transform: `translateX(${shift}%)` }}
        onContextMenu={e => { e.preventDefault(); flip.current?.flipNext() }} />
      <nav>
        <button onClick={() => flip.current?.flipPrev()} disabled={page === 0}>Back</button>
        <span>{total ? `Page ${page + 1} of ${total}` : 'Opening…'}</span>
        <button onClick={() => flip.current?.flipNext()} disabled={page >= last}>Next</button>
        <button onClick={() => { flip.current?.turnToPage(0); at.current = 0; setPage(0) }}>Start again</button>
        <button aria-pressed={soundOn} onClick={() => { sound.current = !soundOn; setSoundOn(!soundOn) }}>Page sound {soundOn ? 'on' : 'off'}</button>
      </nav>
    </main>
  )
}
