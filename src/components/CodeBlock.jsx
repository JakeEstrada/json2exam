import { useEffect, useState } from 'react'
import { getHighlighter } from '../highlight.js'

export default function CodeBlock({ code, lang }) {
  const requestKey = `${lang}:${code}`
  const [highlighted, setHighlighted] = useState({ key: '', html: '' })
  const html = highlighted.key === requestKey ? highlighted.html : ''

  useEffect(() => {
    let cancelled = false

    getHighlighter().then((highlighter) => {
      if (cancelled) return
      setHighlighted({
        key: `${lang}:${code}`,
        html: highlighter.codeToHtml(code, {
          lang,
          theme: 'poimandres',
        }),
      })
    })

    return () => {
      cancelled = true
    }
  }, [code, lang])

  return (
    <div className="code-block">
      {html ? (
        <div className="code-html" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre>
          <code>{code}</code>
        </pre>
      )}
    </div>
  )
}
