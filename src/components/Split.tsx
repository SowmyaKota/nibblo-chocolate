// Splits text into words/chars so GSAP can animate each letter.
export default function Split({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`split ${className}`} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span className="word" key={i} aria-hidden>
          {[...w].map((c, j) => <span className="char" key={j}>{c}</span>)}
        </span>
      ))}
    </span>
  )
}
