// @comet/ui/theme — public entry point (AO-2321).
//
// THEME_CSS     the theme variables (light set + empty dark set) and the glass
//               classes. PlatformTopBar already renders it on every signed-in
//               page, so apps do not need to load it themselves.
// SidebarPill   the sliding highlight for the left sidebar.
//
// Class names an app uses (the styles come from THEME_CSS):
//   av-btn + av-btn-primary | av-btn-secondary | av-btn-dark | av-btn-danger | av-btn-danger-quiet
//   sizes: av-btn-sm, av-btn-xs, av-btn-lg, av-btn-icon
//   av-chip (+ data-selected="true" or aria-pressed="true")
//   av-filter-panel, av-page-wash
export { THEME_CSS } from './styles'
export { SidebarPill } from './SidebarPill'

export type GlassButtonVariant = 'primary' | 'secondary' | 'dark' | 'danger' | 'danger-quiet'
export type GlassButtonSize = 'default' | 'sm' | 'xs' | 'lg' | 'icon' | 'icon-sm' | 'icon-xs'

/** The class names for a glass button, e.g. glassButton('primary', 'sm') -> 'av-btn av-btn-primary av-btn-sm'. */
export function glassButton(variant: GlassButtonVariant = 'primary', size: GlassButtonSize = 'default'): string {
  const sizeClass: Record<GlassButtonSize, string> = {
    default: '',
    sm: ' av-btn-sm',
    xs: ' av-btn-xs',
    lg: ' av-btn-lg',
    icon: ' av-btn-icon',
    'icon-sm': ' av-btn-sm av-btn-icon',
    'icon-xs': ' av-btn-xs av-btn-icon',
  }
  return `av-btn av-btn-${variant}${sizeClass[size]}`
}
