import { createFileRoute } from '@tanstack/react-router'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { SelectField } from '../components/ui/SelectField'
import { ToggleGroup } from '../components/ui/ToggleGroup'
import { buildCanonicalLink, buildSocialMetadata } from '../lib/metadata'
import { useLocalizedPageMetadata } from '../lib/useLocalizedPageMetadata'

export const Route = createFileRoute('/design-system')({
  head: () => ({
    meta: buildSocialMetadata({
      title: 'AtlasGuess Design System',
      description:
        'Internal AtlasGuess design system inventory for shared tokens, primitives, and layout patterns.',
      path: '/design-system',
    }),
    links: [buildCanonicalLink('/design-system')],
  }),
  component: DesignSystemPage,
})

export function DesignSystemPage() {
  useLocalizedPageMetadata({
    title: 'AtlasGuess Design System',
    description:
      'Internal AtlasGuess design system inventory for shared tokens, primitives, and layout patterns.',
    path: '/design-system',
  })

  return (
    <main className="app-page">
      <div className="app-frame">
        <header className="stack-sm">
          <p className="panel-kicker">Internal Inventory</p>
          <h1 className="brand">Design System</h1>
          <p className="body-copy">
            Single-theme MVP primitives for AtlasGuess. This route is for visual
            inventory and regression checks.
          </p>
        </header>

        <section className="stack-md">
          <div className="split-header">
            <div className="stack-sm">
              <p className="section-heading">Buttons</p>
              <p className="body-copy">
                Primary actions stay teal. Secondary actions sit on warm raised
                surfaces.
              </p>
            </div>
          </div>
          <div className="cluster-md">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="subtle">Subtle</Button>
            <Button variant="danger">Danger</Button>
            <Button disabled>Disabled</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
          </div>
        </section>

        <section className="stack-md">
          <p className="section-heading">Cards And Badges</p>
          <div className="info-panel-grid">
            <Card className="stack-sm">
              <p className="panel-kicker">Default</p>
              <h2 className="panel-heading">Shared card surface</h2>
              <p className="panel-copy">
                Use this for compact game panels, legal sections, and support
                blocks.
              </p>
              <div className="cluster-sm">
                <Badge>Neutral</Badge>
                <Badge tone="accent">Accent</Badge>
                <Badge tone="success">Success</Badge>
                <Badge tone="danger">Danger</Badge>
                <Badge tone="warn">Warn</Badge>
              </div>
            </Card>
            <Card variant="elevated" className="stack-sm">
              <p className="panel-kicker">Elevated</p>
              <h2 className="panel-heading">Hero or summary surface</h2>
              <p className="panel-copy">
                Stronger separation for major state changes and summary moments.
              </p>
            </Card>
            <Card variant="inset" className="stack-sm">
              <p className="panel-kicker">Inset</p>
              <h2 className="panel-heading">Muted information surface</h2>
              <p className="panel-copy">
                Use for supportive context, notes, and lower-emphasis details.
              </p>
            </Card>
          </div>
        </section>

        <section className="stack-md">
          <p className="section-heading">Controls</p>
          <div className="cluster-md">
            <ToggleGroup
              label="Mode toggle preview"
              value="globe"
              onChange={() => {}}
              options={[
                { value: 'globe', label: 'Globe' },
                { value: 'map', label: 'Map' },
              ]}
            />
            <ToggleGroup
              label="Compact step preview"
              size="sm"
              value="country"
              onChange={() => {}}
              options={[
                { value: 'country', label: 'Country' },
                { value: 'capital', label: 'Capital' },
              ]}
            />
          </div>
          <div className="design-system-field-demo">
            <SelectField
              id="design-system-select"
              label="Language field"
              hint="Example field shell, note, and control sizing."
              defaultValue="en"
            >
              <option value="en">English</option>
              <option value="pt">Portuguese</option>
              <option value="es">Spanish</option>
            </SelectField>
          </div>
        </section>
      </div>
    </main>
  )
}
