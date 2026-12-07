import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowLeft, ArrowRight, ChevronDown, Gift, Heart, Music2, Pause, RotateCcw, X } from 'lucide-react'
import { birthday } from './data'
import { Button, Heading, Photo } from './components/StoryPrimitives.jsx'

const photos = Object.entries(import.meta.glob('/src/assets/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true, query: '?url', import: 'default' }))
  .sort(([a], [b]) => a.localeCompare(b, 'fr'))
  .map(([path, src], index) => ({ src, name: path.split('/').pop(), index }))

const T = birthday
const fire = (count = 100) => confetti({ particleCount: count, spread: 78, startVelocity: 34, origin: { y: 0.68 }, colors: ['#E8DCC4', '#885CF6', '#fff8e9', '#d2ae64', '#1F3D2B'] })
const slideTransition = { duration: 0.5, ease: [0.22, 1, 0.36, 1] }

function App() {
  const [stage, setStage] = useState('opening')
  const [slide, setSlide] = useState(0)
  const [musicOn, setMusicOn] = useState(false)
  const [loadingText, setLoadingText] = useState(0)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [lightbox, setLightbox] = useState(null)
  const [found, setFound] = useState([])
  const [flipped, setFlipped] = useState([])
  const [quizReplies, setQuizReplies] = useState({})
  const [wishCount, setWishCount] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [letterOpen, setLetterOpen] = useState(false)
  const [candlesOut, setCandlesOut] = useState(false)
  const [swipe, setSwipe] = useState(null)
  const audioRef = useRef(null)
  const scratchRef = useRef(null)
  const scratching = useRef(false)
  const gallerySwipeStart = useRef(null)
  const hero = photos.find(photo => photo.index === T.heroIndex) || photos[0]
  const gallery = photos.filter(photo => photo.index !== hero?.index && (photo.index >= 1 && photo.index <= 12 || photo.index >= 19)).slice(0, 12)
  const memoryPhotos = useMemo(() => {
    const reserved = photos.filter(photo => photo.index >= 13 && photo.index <= 18 && photo.index !== hero?.index)
    const available = [...reserved, ...gallery.filter(photo => !reserved.some(item => item.index === photo.index))]
    return available.slice(0, 6)
  }, [])
  const cards = useMemo(() => memoryPhotos.flatMap((photo, i) => [{ id: `${i}a`, pair: i, photo }, { id: `${i}b`, pair: i, photo }]).sort(() => Math.random() - 0.5), [memoryPhotos])
  const totalSlides = 10
  const isStory = stage === 'stories'

  const begin = () => {
    setStage('loading')
    fire(90)
    if (audioRef.current) {
      audioRef.current.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
    }
  }

  useEffect(() => {
    if (stage !== 'loading') return undefined
    const textTimer = window.setInterval(() => setLoadingText(i => (i + 1) % T.opening.loading.length), 650)
    const doneTimer = window.setTimeout(() => setStage('stories'), 2800)
    return () => { clearInterval(textTimer); clearTimeout(doneTimer) }
  }, [stage])

  const move = useCallback((direction) => {
    setSlide(current => Math.max(0, Math.min(totalSlides - 1, current + direction)))
  }, [])

  useEffect(() => {
    if (!isStory || lightbox) return undefined
    const handleKey = event => {
      if (event.key === 'ArrowRight' || event.key === ' ') { event.preventDefault(); move(1) }
      if (event.key === 'ArrowLeft') move(-1)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isStory, lightbox, move])

  const toggleMusic = () => {
    if (!audioRef.current) return
    if (musicOn) { audioRef.current.pause(); setMusicOn(false) }
    else audioRef.current.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
  }

  const handleCard = index => {
    if (flipped.length === 2 || flipped.includes(index) || found.includes(cards[index]?.pair)) return
    const next = [...flipped, index]
    setFlipped(next)
    if (next.length === 2) {
      if (cards[next[0]].pair === cards[next[1]].pair) {
        const pair = cards[next[0]].pair
        window.setTimeout(() => {
          setFound(current => {
            const result = [...current, pair]
            if (result.length === memoryPhotos.length) fire(140)
            return result
          })
          setFlipped([])
        }, 450)
      } else window.setTimeout(() => setFlipped([]), 850)
    }
  }

  const initScratch = () => {
    const canvas = scratchRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)
    ctx.fillStyle = '#b99752'
    ctx.fillRect(0, 0, rect.width, rect.height)
    ctx.fillStyle = 'rgba(255,255,255,.2)'
    for (let i = 0; i < 26; i++) {
      ctx.beginPath(); ctx.arc((i * 43 + 23) % rect.width, (i * 31 + 20) % rect.height, 1.3, 0, Math.PI * 2); ctx.fill()
    }
    ctx.globalCompositeOperation = 'destination-out'
  }

  useEffect(() => {
    if (isStory && slide === 7) {
      const frame = window.requestAnimationFrame(initScratch)
      return () => window.cancelAnimationFrame(frame)
    }
    return undefined
  }, [slide, isStory])

  const scratchMove = event => {
    if (!scratching.current || revealed) return
    const canvas = scratchRef.current
    const rect = canvas.getBoundingClientRect()
    const ctx = canvas.getContext('2d')
    const p = event.nativeEvent
    const x = p.clientX - rect.left
    const y = p.clientY - rect.top
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill()
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let transparent = 0
    for (let i = 3; i < pixels.length; i += 16) if (pixels[i] < 128) transparent++
    if (transparent / (pixels.length / 16) > 0.43) { setRevealed(true); fire(75) }
  }

  const selectQuiz = (question, index) => setQuizReplies(current => ({ ...current, [question]: T.quiz[question].replies[index] }))

  const touchStart = event => {
    if (event.target.closest('button, canvas')) return
    setSwipe(event.touches?.[0]?.clientX ?? event.clientX)
  }
  const touchEnd = event => {
    if (swipe === null) return
    if (event.target.closest('button, canvas')) { setSwipe(null); return }
    const end = event.changedTouches?.[0]?.clientX ?? event.clientX
    const delta = end - swipe
    if (Math.abs(delta) > 55) move(delta < 0 ? 1 : -1)
    setSwipe(null)
  }

  const replay = () => {
    setStage('opening'); setSlide(0); setFound([]); setFlipped([]); setQuizReplies({}); setWishCount(0); setRevealed(false); setLetterOpen(false); setCandlesOut(false); setGalleryIndex(0)
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0 }
    setMusicOn(false)
  }

  const lightboxImage = lightbox !== null ? gallery[lightbox] : null

  return <main className="app-shell">
    <audio ref={audioRef} src={`${import.meta.env.BASE_URL}music.mp3`} loop preload="none" onError={() => setMusicOn(false)} />
    <div className="grain" aria-hidden="true" />
    <div className="ambient ambient-one" aria-hidden="true" /><div className="ambient ambient-two" aria-hidden="true" />

    <AnimatePresence mode="wait">
      {stage === 'opening' && <motion.section className="opening scene" key="opening" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={slideTransition}>
        <div className="opening-stars" aria-hidden="true"><i>✳</i><i>✦</i><i>·</i><i>✧</i><i>✦</i></div>
        <div className="opening-content">
          <div className="brand-mark"><span className="brand-icon"><Heart size={15} fill="currentColor" /></span><span>un petit cadeau numérique</span></div>
          <div className="gift-wrap" aria-hidden="true"><span className="gift-spark spark-a">✦</span><span className="gift-spark spark-b">✧</span><span className="gift-spark spark-c">✳</span><Gift size={104} strokeWidth={1.15} /></div>
          <p className="opening-eyebrow">{T.opening.eyebrow}</p>
          <h1>Quelque chose<br /><em>se prépare…</em></h1>
          <p className="opening-copy">{T.opening.line}</p>
          <Button onClick={begin}>{T.opening.button}<span className="button-arrow">↗</span></Button>
          <span className="opening-date">À ouvrir le {T.date}</span>
        </div>
        <div className="opening-footer"><span>FAIT AVEC AMOUR</span><span>POUR {T.fullName}</span></div>
      </motion.section>}
      {stage === 'loading' && <motion.section className="loading scene" key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={slideTransition}>
        <div className="loading-orbit"><Heart size={32} fill="currentColor" /></div><p className="opening-eyebrow">Préparation spéciale</p><h1>Ton cadeau<br /><em>se prépare</em></h1>
        <p className="loading-line" key={loadingText}>{T.opening.loading[loadingText]}</p><div className="loading-track"><motion.span initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2.65, ease: 'easeInOut' }} /></div><span className="loading-small">emballage de joie en cours</span>
      </motion.section>}
    </AnimatePresence>

    {isStory && <div className="story-shell" onTouchStart={touchStart} onTouchEnd={touchEnd} onMouseDown={touchStart} onMouseUp={touchEnd}>
      <div className="story-topbar"><div className="progress-track" aria-label={`Séquence ${slide + 1} sur ${totalSlides}`}>{Array.from({ length: totalSlides }, (_, i) => <span key={i} className={`progress-segment ${i <= slide ? 'active' : ''}`} />)}</div><div className="story-controls"><span className="sequence-count">{String(slide + 1).padStart(2, '0')} <i>/</i> {String(totalSlides).padStart(2, '0')}</span><button className="icon-button music-button" onClick={toggleMusic} aria-label={musicOn ? 'Mettre la musique en pause' : 'Lire la musique'} title={musicOn ? 'Pause' : 'Lecture'}>{musicOn ? <Pause size={16} /> : <Music2 size={16} />}<span className="music-state">{musicOn ? 'En lecture' : 'Musique'}</span></button></div></div>
      <button className="story-edge prev" aria-label="Séquence précédente" onClick={() => move(-1)} disabled={slide === 0}><ArrowLeft size={21} /></button>
      <button className="story-edge next" aria-label="Séquence suivante" onClick={() => move(1)} disabled={slide === totalSlides - 1}><ArrowRight size={21} /></button>

      <AnimatePresence mode="wait">
        <motion.section className={`story-page slide-${slide}`} key={slide} onClick={event => { if (event.target === event.currentTarget) { const box = event.currentTarget.getBoundingClientRect(); move(event.clientX < box.left + box.width / 2 ? -1 : 1) } }} initial={{ opacity: 0, y: 18, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -14, scale: 0.99 }} transition={slideTransition}>
          {slide === 0 && <div className="title-slide">
            <div className="title-photo-wrap"><Photo photo={hero} className="title-photo" alt={`Photo de ${T.name}`} /><div className="title-photo-shade" /><div className="photo-label"><span>LA STAR DU JOUR</span><Heart size={16} fill="currentColor" /></div></div>
            <div className="title-content"><span className="kicker">08 · 12 · 2026 <span className="kicker-dot">✳</span> TON JOUR À TOI</span><h1>Joyeux<br />anniversaire<br /><em>{T.name} !</em></h1><p>Cette année, on célèbre la plus belle des personnes.</p><button className="scroll-hint" onClick={() => move(1)}>Tourne la page <ChevronDown size={15} /></button></div>
            <span className="title-seal">Une année<br />de plus<br />à briller</span>
          </div>}

          {slide === 1 && <div className="stats-slide content-slide"><Heading kicker="Quelques faits absolument vérifiés">{T.name} en chiffres</Heading><div className="stats-list">{T.stats.map((item, i) => <motion.article className={`stat-row stat-${i}`} key={item.label} initial={{ opacity: 0, x: -26 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15, ...slideTransition }}><span className="stat-value">{item.value}</span><div><h3>{item.label}</h3><p>{item.note}</p></div><span className="stat-flower">{['✳', '✧', '✦'][i]}</span></motion.article>)}</div><p className="margin-note">résultats certifiés par l’amitié <Heart size={12} fill="currentColor" /></p></div>}

          {slide === 2 && <div className="gallery-slide content-slide"><Heading kicker="Un petit album, beaucoup d’amour">Nos petits moments</Heading><div className="gallery-stage" onTouchStart={event => { event.stopPropagation(); gallerySwipeStart.current = event.touches[0].clientX }} onTouchEnd={event => { event.stopPropagation(); if (gallerySwipeStart.current === null) return; const delta = event.changedTouches[0].clientX - gallerySwipeStart.current; if (gallery.length && Math.abs(delta) > 45) setGalleryIndex(i => (i + (delta < 0 ? 1 : -1) + gallery.length) % gallery.length); gallerySwipeStart.current = null }}>
            {gallery.length ? <>{[-1, 0, 1].map(offset => { const idx = (galleryIndex + offset + gallery.length) % gallery.length; const photo = gallery[idx]; const position = offset < 0 ? 'left' : offset > 0 ? 'right' : 'center'; return <button key={`${idx}-${offset}`} className={`polaroid polaroid-${position}`} onClick={() => offset === 0 ? setLightbox(idx) : setGalleryIndex(idx)} aria-label={offset === 0 ? 'Agrandir cette photo' : 'Afficher cette photo'}><Photo photo={photo} alt={`Souvenir ${idx + 1}`} /><span className="polaroid-caption">{T.captions[photo.index] || ['ce joli moment', 'mon rayon de soleil', 'à refaire bientôt'][idx % 3]} <i>♡</i></span></button> })}</> : <div className="empty-note">Les photos arrivent bientôt ♡</div>}
          </div><div className="gallery-controls"><button className="round-control" onClick={() => setGalleryIndex(i => (i - 1 + Math.max(gallery.length, 1)) % Math.max(gallery.length, 1))} aria-label="Photo précédente"><ArrowLeft size={17} /></button><span>{String(galleryIndex + 1).padStart(2, '0')} <i>/</i> {String(gallery.length).padStart(2, '0')}</span><button className="round-control" onClick={() => setGalleryIndex(i => (i + 1) % Math.max(gallery.length, 1))} aria-label="Photo suivante"><ArrowRight size={17} /></button></div><p className="gallery-tip">touche la photo pour la voir en grand</p></div>}

          {slide === 3 && <div className="certificate-slide content-slide"><Heading kicker="Une distinction très sérieuse">Ton titre officiel</Heading><div className="certificate"><div className="cert-inner"><div className="cert-ornament">✳</div><p className="cert-overline">LE GRAND CONSEIL DE L’AMITIÉ</p><div className="cert-rule"><span>✧</span></div><h3>{T.certificate.title}</h3><p className="cert-description">{T.certificate.subtitle}</p><div className="cert-signature"><span className="signature-script">{T.certificate.signature}</span><i></i><small>La directrice des câlins</small></div><motion.div className="cert-stamp" initial={{ opacity: 0, scale: 2, rotate: -28 }} animate={{ opacity: 1, scale: 1, rotate: 10 }} transition={{ type: 'spring', delay: .5 }}>{T.certificate.seal}</motion.div></div></div><span className="cert-note">valable aujourd’hui et tous les jours</span></div>}

          {slide === 4 && <div className="memory-slide content-slide"><Heading kicker="Retrouve les paires cachées">Un petit jeu ?</Heading><p className="memory-instruction">Deux mêmes photos se cachent dans la grille.<br />Chaque paire révèle un compliment.</p><div className="memory-grid">{cards.map((card, i) => { const open = flipped.includes(i) || found.includes(card.pair); return <button key={card.id} className={`memory-card ${open ? 'turned' : ''} ${found.includes(card.pair) ? 'matched' : ''}`} onClick={() => handleCard(i)} aria-label={open ? 'Photo révélée' : 'Retourner la carte'}>{open ? <Photo photo={card.photo} alt="Souvenir à retrouver" /> : <span>✳</span>}</button> })}</div><div className="memory-footer"><span>{found.length} / {memoryPhotos.length} paires</span>{found.length < memoryPhotos.length ? <span>à toi de jouer <i>♡</i></span> : <strong>Gagné ! Tu as l’œil ✨</strong>}</div>{found.length > 0 && <p className="compliment">{T.compliments[found[found.length - 1] % T.compliments.length]}</p>}</div>}

          {slide === 5 && <div className="quiz-slide content-slide"><Heading kicker="Un petit quiz sans piège">À quel point tu me connais ?</Heading><p className="quiz-intro">Spoiler : tu gagnes à tous les coups.</p><div className="quiz-list">{T.quiz.map((item, q) => <article className="quiz-item" key={q}><div className="quiz-number">{String(q + 1).padStart(2, '0')}</div><div className="quiz-body"><h3>{item.question}</h3><div className="quiz-options">{item.answers.map((answer, i) => <button key={answer} className={`quiz-option ${quizReplies[q] === item.replies[i] ? 'selected' : ''}`} onClick={() => selectQuiz(q, i)}>{answer}</button>)}</div>{quizReplies[q] && <motion.p className="quiz-reply" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}><Heart size={12} fill="currentColor" /> {quizReplies[q]}</motion.p>}</div></article>)}</div></div>}

          {slide === 6 && <div className="wishes-slide content-slide"><Heading kicker="Je te souhaite pour cette année">Un mur de vœux</Heading><p className="wishes-intro">À lire doucement, comme de petites enveloppes.</p><div className="wishes-list">{T.wishes.slice(0, Math.min(wishCount + 1, T.wishes.length)).map((wish, i) => <motion.div key={wish} className={`wish-bubble wish-${i % 3}`} initial={{ opacity: 0, y: 14, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={slideTransition}><span className="wish-spark">{['✧', '✳', '♡'][i % 3]}</span>{wish}</motion.div>)}</div>{wishCount < T.wishes.length - 1 && <Button secondary onClick={() => setWishCount(i => i + 1)}>Un autre vœu <span>✦</span></Button>}</div>}

          {slide === 7 && <div className="scratch-slide content-slide"><Heading kicker="Un bon à utiliser sans date limite">Ta carte surprise</Heading><p className="scratch-intro">Quelque chose de chouette t’attend derrière…</p><div className={`scratch-card ${revealed ? 'is-revealed' : ''}`}><div className="scratch-reveal"><span className="scratch-heart"><Heart size={26} fill="currentColor" /></span><p>{T.scratch.reveal}</p><span className="scratch-sign">promis, parole d’amie</span></div>{!revealed && <canvas ref={scratchRef} className="scratch-canvas" onPointerDown={e => { scratching.current = true; e.currentTarget.setPointerCapture(e.pointerId); scratchMove(e) }} onPointerMove={scratchMove} onPointerUp={() => { scratching.current = false }} onPointerCancel={() => { scratching.current = false }} />}</div><p className="scratch-caption">{revealed ? 'BONHEUR DÉBLOQUÉ ♡' : T.scratch.instruction}</p>{!revealed && <button className="scratch-skip" onClick={() => { setRevealed(true); fire(75) }}>Révéler avec un bouton</button>}</div>}

          {slide === 8 && <div className={`letter-slide content-slide ${letterOpen ? 'opened' : ''}`}><Heading kicker="Un mot que je voulais te dire">Une lettre pour toi</Heading>{!letterOpen ? <button className="envelope" onClick={() => setLetterOpen(true)} aria-label="Ouvrir la lettre"><div className="envelope-back"/><div className="envelope-letter-preview"><Heart size={22} fill="currentColor"/><span>Pour Hadja</span></div><div className="envelope-flap"/><div className="envelope-front"/><span className="envelope-seal">H</span><p className="envelope-prompt">Touche pour ouvrir</p></button> : <motion.article className="letter-paper" initial={{ opacity: 0, y: 30, rotate: 1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={slideTransition}><p className="letter-greeting">{T.letter.greeting}</p>{T.letter.paragraphs.map(text => <p key={text}>{text}</p>)}<p>{T.letter.signoff}<br /><span className="letter-signature">{T.letter.signature}</span></p></motion.article>}</div>}

          {slide === 9 && <div className="cake-slide content-slide"><Heading kicker="Fais un vœu, il est pour toi">Le moment gâteau</Heading><div className={`cake-art ${candlesOut ? 'blown' : ''}`} aria-label="Gâteau d’anniversaire avec bougies"><span className="candle candle-one"><i /></span><span className="candle candle-two"><i /></span><span className="candle candle-three"><i /></span><div className="cake-top"/><div className="cake-tier tier-one"><span>✳</span><span>♡</span><span>✳</span></div><div className="cake-tier tier-two"><span>✧</span><span>✿</span><span>✧</span></div><div className="cake-plate"/></div>{!candlesOut ? <><p className="cake-prompt">Ferme les yeux et fais un vœu…</p><Button onClick={() => { setCandlesOut(true); fire(150) }}>Souffler les bougies <span>♡</span></Button></> : <motion.div className="birthday-reveal" initial={{ opacity: 0, scale: .7 }} animate={{ opacity: 1, scale: 1 }}><h3>{T.final.title}<br /><em>{T.name} !</em></h3><p>Que cette nouvelle année soit belle comme toi.</p></motion.div>}</div>}

        </motion.section>
      </AnimatePresence>

      <div className="story-footer"><span>HADJA WRAPPED</span><span className="footer-dots">✳ &nbsp; ♡ &nbsp; ✧</span><button className="footer-next" onClick={() => move(1)} disabled={slide === totalSlides - 1}>Suivant <ArrowRight size={13} /></button></div>
    </div>}

    <AnimatePresence>{lightboxImage && <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}><button className="lightbox-close" onClick={() => setLightbox(null)} aria-label="Fermer"><X /></button><motion.div className="lightbox-frame" initial={{ scale: .9, y: 12 }} animate={{ scale: 1, y: 0 }} onClick={e => e.stopPropagation()}><Photo photo={lightboxImage} alt={`Souvenir ${lightbox + 1}`} loading="eager" /><span>{T.captions[lightboxImage.index] || 'Un moment à garder près du cœur'} ♡</span></motion.div></motion.div>}</AnimatePresence>
  </main>
}

export default App
