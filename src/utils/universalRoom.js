// Uses the EXISTING tile-dimension mapping returned by the TilesCalculator API.
export function calculateSurface(room, surface, dimensions) {
  const n = x => x === '' || x == null ? NaN : Number(x);
  const length=n(room.length), width=n(room.width), height=n(room.height);
  const openings=n(surface.openings ?? 0), waste=n(surface.waste ?? 0), packing=n(surface.packing);
  const tile=dimensions[surface.size];
  const gross=surface.type==='Wall'?2*(length+width)*height:length*width;
  if (![length,width,openings,waste,packing,gross].every(Number.isFinite) || length<=0 || width<=0 || (surface.type==='Wall'&&(!Number.isFinite(height)||height<=0)) || openings<0 || openings>=gross || waste<0 || waste>100 || !Number.isInteger(packing) || packing<=0 || !tile || !(tile.width>0&&tile.height>0)) return null;
  const net=gross-openings, required=net*(1+waste/100), tileArea=tile.width*tile.height;
  const tiles=Math.ceil(required/tileArea),boxes=Math.ceil(tiles/packing);
  return {gross,net,required,tiles,boxes,supplied:boxes*packing*tileArea};
}
