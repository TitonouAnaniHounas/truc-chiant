import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowDown, ArrowLeft, ArrowRight, Music2, Pause, Play } from 'lucide-react'
import { birthday } from './data'
import { Photo } from './components/StoryPrimitives.jsx'

const photos = Object.entries(import.meta.glob('/src/assets/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, query: '?url', import: 'default' }))
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, src], index) => ({ src, name: path.split('/').pop(), index }))
const hero = photos.find(photo => photo.index === birthday.heroIndex) || photos[0]
const gallery = photos.filter(photo => photo.index >= 1 && photo.index <= 12 && photo.index !== hero?.index)
const finalPhotos = photos.filter(photo => photo.index >= 13 && photo.index !== hero?.index)
const closingPhotos = finalPhotos.length ? finalPhotos : gallery.length ? gallery : hero ? [hero] : []
const slideCount = 6
const transition = { duration: .55, ease: [.22, 1, .36, 1] }

function App() {
  const [ready, setReady] = useState(false)
  const [slide, setSlide] = useState(-1)
  const [musicOn, setMusicOn] = useState(false)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [lightbox, setLightbox] = useState(null)
  const [candlesOut, setCandlesOut] = useState(false)
  const [finalIndex, setFinalIndex] = useState(0)
  const audioRef = useRef(null)
  const galleryTouch = useRef(null)
  const swipeTouch = useRef(null)
  const lastTouchAt = useRef(0)

  useEffect(() => {
    let active = true
    const images = photos.map(({ src }) => new Promise(resolve => {
      const image = new Image()
      image.onload = image.onerror = () => resolve()
      image.src = src
      if (image.complete) resolve()
    }))
    Promise.all(images).then(() => window.setTimeout(() => active && setReady(true), 250))
    return () => { active = false }
  }, [])

  const move = useCallback(direction => setSlide(current => Math.max(-1, Math.min(slideCount - 1, current + direction))), [])
  const start = () => {
    setSlide(0)
    confetti({ particleCount: 65, spread: 56, startVelocity: 25, origin: { y: .67 }, colors: ['#F6EFE3', '#FF6B57'] })
    audioRef.current?.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
  }
  const toggleMusic = () => {
    const audio = audioRef.current
    if (!audio) return
    if (musicOn) { audio.pause(); setMusicOn(false) }
    else audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
  }
  const replay = () => { setSlide(-1); setCandlesOut(false); setFinalIndex(0); if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0 }; setMusicOn(false) }
  const blow = () => {
    setCandlesOut(true)
    confetti({ particleCount: 125, spread: 88, startVelocity: 32, origin: { y: .52 }, colors: ['#F6EFE3', '#FF6B57'] })
  }

  useEffect(() => {
    if (slide !== 5 || closingPhotos.length < 2 || candlesOut) return undefined
    const timer = window.setInterval(() => setFinalIndex(index => (index + 1) % closingPhotos.length), 3600)
    return () => clearInterval(timer)
  }, [slide, candlesOut])

  useEffect(() => {
    const keydown = event => {
      if (lightbox !== null) { if (event.key === 'Escape') setLightbox(null); return }
      if (event.key === 'ArrowRight' || event.key === ' ') { event.preventDefault(); move(1) }
      if (event.key === 'ArrowLeft') move(-1)
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [lightbox, move])

  const swipeEnd = event => {
    if (swipeTouch.current === null) return
    lastTouchAt.current = Date.now()
    const end = event.changedTouches?.[0]?.clientX
    if (end != null && Math.abs(end - swipeTouch.current) > 60) move(end < swipeTouch.current ? 1 : -1)
    swipeTouch.current = null
  }

  if (!ready) return <main className="loading-screen"><div className="loading-mark">H.</div><span>{birthday.ui.loading}</span><i /></main>

  return <main className="experience" onTouchStart={event => { if (!event.target.closest('button, .gallery-track, .lightbox')) swipeTouch.current = event.touches[0].clientX }} onTouchEnd={swipeEnd}>
    <audio ref={audioRef} src={`${import.meta.env.BASE_URL}music.mp3`} loop preload="none" onError={() => setMusicOn(false)} />
    {slide >= 0 && <header className="story-header" aria-label={`${birthday.ui.sequence} ${slide + 1} sur ${slideCount}`}>
      <div className="story-progress">{Array.from({ length: slideCount }, (_, i) => <span key={i} className={i <= slide ? 'is-current' : ''} />)}</div>
      <button className="music-toggle" onClick={toggleMusic} aria-label={musicOn ? birthday.ui.musicOn : birthday.ui.musicOff}>{musicOn ? <Pause size={15} /> : <Music2 size={15} />}<span>{musicOn ? birthday.ui.soundOn : birthday.ui.soundOff}</span></button>
    </header>}

    <AnimatePresence mode="wait">
      {slide === -1 && <motion.section key="opening" className="scene opening-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -12 }} transition={transition}>
        <div className="opening-mark">H.</div><span className="date-label">{birthday.dateLabel}</span>
        <h1><motion.span className="reveal-word" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08, ...transition }}>{birthday.ui.openingTitleLead}</motion.span><br /><motion.em className="reveal-word" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .24, ...transition }}>{birthday.ui.openingTitleAccent}</motion.em></h1>
        <p>{birthday.ui.openingLabel}</p>
        <button className="primary-button" onClick={start}>{birthday.ui.openingButton} <ArrowRight size={17} /></button>
        <span className="opening-foot">{birthday.ui.openingFooterPrefix} {birthday.fullName}</span>
      </motion.section>}

      {slide >= 0 && <motion.section key={`slide-${slide}`} className={`scene story-scene slide-${slide}`} onClick={event => { if (Date.now() - lastTouchAt.current < 550 || event.target.closest('button, .lightbox, .gallery-track')) return; move(event.clientX < window.innerWidth * .45 ? -1 : 1) }} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={transition}>
        <div className="scene-inner">
          {slide === 0 && <section className="cover-layout">
            <div className="cover-photo"><Photo photo={hero} alt={birthday.ui.coverAlt} className="cover-image" /><span className="photo-index">{birthday.dateLabel}</span></div>
            <div className="cover-copy"><span className="section-label">{birthday.ui.coverEyebrow}</span><h1><motion.span className="reveal-word" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08, ...transition }}>{birthday.ui.coverTitleLead}</motion.span><br /><motion.em className="reveal-word" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, ...transition }}>{birthday.ui.coverTitleAccent}</motion.em><br /><motion.span className="reveal-word" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .32, ...transition }}>{birthday.name}.</motion.span></h1><p>{birthday.coverSubtitle}</p><button className="text-link" onClick={() => move(1)}>{birthday.ui.continue} <ArrowDown size={15} /></button></div>
          </section>}

          {slide === 1 && <section className="numbers-layout"><span className="section-label">{birthday.ui.threeFacts}</span><h2>{birthday.statsTitle}</h2><div className="number-list">{birthday.stats.map((stat, i) => <motion.article key={stat.label} className="number-row" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...transition, delay: i * .16 }}><span className="number-value">{stat.value}</span><div><h3>{stat.label}</h3><p>{stat.note}</p></div></motion.article>)}</div><span className="margin-caption">{birthday.ui.statsFootnote}</span></section>}

          {slide === 2 && <section className="gallery-layout"><div className="gallery-heading"><span className="section-label">{birthday.ui.galleryEyebrow}</span><h2>{birthday.galleryTitle}</h2><p>{birthday.ui.galleryDescription}</p></div>
            {gallery.length > 0 ? <><div className="gallery-track" onTouchStart={event => { event.stopPropagation(); galleryTouch.current = event.touches[0].clientX }} onTouchEnd={event => { event.stopPropagation(); if (galleryTouch.current === null) return; const delta = event.changedTouches[0].clientX - galleryTouch.current; if (Math.abs(delta) > 40) setGalleryIndex(i => (i + (delta < 0 ? 1 : -1) + gallery.length) % gallery.length); galleryTouch.current = null }}>
              {[-1, 0, 1].map(offset => { const index = (galleryIndex + offset + gallery.length) % gallery.length; const photo = gallery[index]; const caption = birthday.captions[photo.index] || `${birthday.ui.galleryCaptionPrefix} ${String(index + 1).padStart(2, '0')}`; return <button key={`${photo.index}-${offset}`} className={`gallery-photo gallery-photo-${offset === 0 ? 'active' : offset < 0 ? 'prev' : 'next'}`} onClick={() => offset === 0 ? setLightbox(index) : setGalleryIndex(index)} aria-label={offset === 0 ? birthday.ui.galleryPhotoAlt : birthday.ui.galleryNextAlt}><Photo photo={photo} alt={caption} /><span className="photo-caption">{caption}</span></button> })}
            </div><div className="gallery-controls"><button aria-label={birthday.ui.photoPrevious} onClick={() => setGalleryIndex(i => (i - 1 + gallery.length) % gallery.length)}><ArrowLeft size={18} /></button><span>{String(galleryIndex + 1).padStart(2, '0')} <i>/</i> {String(gallery.length).padStart(2, '0')}</span><button aria-label={birthday.ui.photoNext} onClick={() => setGalleryIndex(i => (i + 1) % gallery.length)}><ArrowRight size={18} /></button></div></> : <div className="empty-gallery">{birthday.ui.emptyGallery} <code>src/assets/photos/</code>.</div>}
          </section>}

          {slide === 3 && <section className="wishes-layout"><span className="section-label">{birthday.ui.wishesEyebrow}</span><h2>{birthday.wishesTitle}</h2><div className="wishes-list">{birthday.wishes.map((wish, i) => <motion.article key={wish.title} className="wish-row" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ ...transition, delay: i * .18 }}><span>{String(i + 1).padStart(2, '0')}</span><div><h3>{wish.title}</h3><p>{wish.text}</p></div></motion.article>)}</div></section>}

          {slide === 4 && <section className="note-layout"><span className="section-label">{birthday.ui.noteEyebrow}</span><h2>{birthday.noteHeading}</h2><motion.article className="note-card" initial={{ opacity: 0, rotate: 1.5, y: 16 }} animate={{ opacity: 1, rotate: 0, y: 0 }} transition={transition}><div className="note-topline">{birthday.ui.noteDate}</div><div className="note-rule" /><p>{birthday.note}</p><span className="note-signature">{birthday.author}</span><span className="note-seal">H</span></motion.article></section>}

          {slide === 5 && <section className="final-layout">
            <div className="final-backdrop">{closingPhotos.map((photo, i) => <Photo key={photo.index} photo={photo} alt={birthday.ui.memoryAlt} className={i === finalIndex ? 'final-photo visible' : 'final-photo'} />)}</div>
            <div className="final-shade" />
            <div className="final-content"><span className="section-label">{birthday.ui.finalEyebrow}</span><h2>{birthday.finalMessage}</h2><div className={`cake ${candlesOut ? 'blown' : ''}`} role="img" aria-label={candlesOut ? birthday.ui.candlesOut : birthday.ui.candlesOn}><div className="cake-candles"><i /><i /><i /></div><div className="cake-tier cake-top" /><div className="cake-tier cake-bottom" /><div className="cake-plate" /></div>
              {!candlesOut ? <button className="primary-button" onClick={blow}>{birthday.ui.blow}</button> : <><p className="birthday-line">{birthday.ui.birthday}</p><button className="replay-button" onClick={replay}><Play size={15} /> {birthday.ui.replay}</button></>}
              <span className="final-credit">{birthday.author} · {birthday.footerDateLabel}</span></div>
          </section>}
        </div>
      </motion.section>}
    </AnimatePresence>

    {slide >= 0 && <footer className="story-footer"><button onClick={() => move(-1)} disabled={slide === 0} aria-label={birthday.ui.previous}><ArrowLeft size={18} /></button><span>{String(slide + 1).padStart(2, '0')} <i>—</i> {String(slideCount).padStart(2, '0')}</span><button onClick={() => move(1)} disabled={slide === slideCount - 1} aria-label={birthday.ui.next}><ArrowRight size={18} /></button></footer>}

    <AnimatePresence>{lightbox !== null && gallery[lightbox] && <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}><button className="lightbox-close" onClick={() => setLightbox(null)} aria-label={birthday.ui.close}>×</button><Photo photo={gallery[lightbox]} alt={birthday.captions[gallery[lightbox].index] || birthday.ui.memoryAlt} /></motion.div>}</AnimatePresence>
  </main>
}

export default App
