import { domAnimation } from 'framer-motion'

// Isolated into its own module so Vite/Rollup splits it into a separate
// chunk for LazyMotion's dynamic `features` loader (see layouts/AppShell.tsx).
export default domAnimation
