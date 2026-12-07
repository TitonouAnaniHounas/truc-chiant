import { useState } from 'react'

export function Photo({ photo, className = '', alt = 'Souvenir avec Hadja', onClick, ...props }) {
  const [loaded, setLoaded] = useState(false)
  if (!photo) return <div className={`photo-placeholder ${className}`} aria-label="Ajoute une photo dans src/assets/photos">♡</div>
  return <img className={`photo ${loaded ? 'loaded' : ''} ${className}`} src={photo.src} alt={alt} loading="lazy" onLoad={() => setLoaded(true)} onClick={onClick} {...props} />
}

export function Button({ children, secondary = false, className = '', ...props }) {
  return <button className={`action-button ${secondary ? 'secondary' : ''} ${className}`} {...props}>{children}</button>
}

export function Heading({ kicker, children, light = false }) {
  return <div className={`heading ${light ? 'light' : ''}`}><span className="kicker">{kicker}</span><h2>{children}</h2></div>
}
