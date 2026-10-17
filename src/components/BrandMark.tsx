import { client } from '../clients'

export function BrandMark() {
  return (
    <>
      {client.brand.name}
      {client.brand.highlight && (
        <span className="text-zinc-400">{client.brand.highlight}</span>
      )}
    </>
  )
}
