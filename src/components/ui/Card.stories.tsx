import { Card } from './Card'
import { Badge } from './Badge'
import { Button } from './Button'

export const Surfaces = () => (
  <div className="info-panel-grid">
    <Card className="stack-sm">
      <p className="panel-kicker">Default</p>
      <h2 className="panel-heading">Shared surface</h2>
      <p className="panel-copy">
        Standard surface for compact information and small interaction blocks.
      </p>
      <div className="cluster-sm">
        <Badge tone="accent">AtlasGuess</Badge>
      </div>
    </Card>
    <Card variant="elevated" className="stack-sm">
      <p className="panel-kicker">Elevated</p>
      <h2 className="panel-heading">Hero emphasis</h2>
      <p className="panel-copy">
        Higher-separation treatment for important state changes and summaries.
      </p>
      <Button>Lock guess</Button>
    </Card>
    <Card variant="inset" className="stack-sm">
      <p className="panel-kicker">Inset</p>
      <h2 className="panel-heading">Muted context</h2>
      <p className="panel-copy">
        Lower-emphasis treatment for support text, notes, and secondary detail.
      </p>
    </Card>
  </div>
)
