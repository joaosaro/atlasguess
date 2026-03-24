export function RequiredStorageNotice() {
  return (
    <section className="required-storage-card detail-card" aria-labelledby="required-storage-title">
      <p className="panel-kicker">Storage Required</p>
      <h2 id="required-storage-title" className="panel-heading">
        AtlasGuess requires browser storage to play
      </h2>
      <p className="panel-copy">
        This game needs essential local browser storage to generate a stable
        player identifier, enforce one guess per day, and restore your current
        session after a reload.
      </p>
      <p className="panel-copy">
        If browser storage is disabled or blocked on this device, AtlasGuess
        cannot provide the daily game. Enable local storage and reload to
        continue.
      </p>
    </section>
  )
}
