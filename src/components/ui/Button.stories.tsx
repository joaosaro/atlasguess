import { Button } from './Button'

export const Variants = () => (
  <div className="cluster-md">
    <Button>Primary</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="subtle">Subtle</Button>
    <Button variant="danger">Danger</Button>
    <Button disabled>Disabled</Button>
  </div>
)

export const Sizes = () => (
  <div className="cluster-md">
    <Button size="sm">Small</Button>
    <Button size="md">Medium</Button>
    <Button size="lg">Large</Button>
    <Button fullWidth style={{ maxWidth: '18rem' }}>
      Full width
    </Button>
  </div>
)
