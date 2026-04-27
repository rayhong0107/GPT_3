export function TileView({ tile, selected, suggested, onClick }: { tile: any; selected?: boolean; suggested?: boolean; onClick?: () => void }) {
  return (
    <button className={`tile ${selected ? 'selected' : ''} ${suggested ? 'suggested' : ''}`} onClick={onClick}>
      {tile.displayName}
    </button>
  );
}
