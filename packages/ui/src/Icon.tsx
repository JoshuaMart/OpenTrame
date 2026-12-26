import { ICONS, type IconName } from './icons.ts'

/** Always decorative: the word next to it says what it means. */
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d={ICONS[name]} /></svg>
)
