import type { RealWorldCase } from '../types'

const BASIS_LABEL: Record<RealWorldCase['artifactBasis'], string> = {
  verbatim: 'Quoted from the source',
  paraphrased: 'Adapted from the source',
  reconstructed: 'Reconstructed from the source',
}

export function RealWorldReveal({ realWorld }: { realWorld: RealWorldCase }) {
  return (
    <div className="case-reveal">
      <div className="case-badges">
        <span className="badge case">Real-World Case</span>
        <span className="badge muted-badge">{BASIS_LABEL[realWorld.artifactBasis]}</span>
      </div>
      <p>{realWorld.context}</p>
      <p className="case-source">
        Source:{' '}
        <a href={realWorld.sourceUrl} target="_blank" rel="noopener noreferrer">
          {realWorld.sourceName}
        </a>
      </p>
    </div>
  )
}
