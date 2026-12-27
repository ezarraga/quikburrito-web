/** A plain grey box where a real photo will go. The label says what to shoot. */
export function PhotoSlot({ label }: { label: string }) {
  return (
    <div className="photo-slot" aria-hidden="true">
      <span>Photo: {label}</span>
    </div>
  );
}
