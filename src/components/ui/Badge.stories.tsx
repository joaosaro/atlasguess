import { Badge } from './Badge'

export const Tones = () => (
  <div className="cluster-md">
    <Badge>Neutral</Badge>
    <Badge tone="accent">Accent</Badge>
    <Badge tone="success">Success</Badge>
    <Badge tone="danger">Danger</Badge>
    <Badge tone="warn">Warn</Badge>
  </div>
)
