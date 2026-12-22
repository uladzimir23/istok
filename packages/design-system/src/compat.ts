/**
 * Compat layer — legacy names from pre-port era control-plane.
 *
 * DO NOT grow this file. New code uses canonical names from index.ts.
 * This exists to keep existing consumers working during the port of
 * playable-mcp DS into clariva-spa (2026-12-17).
 */

// PageHeading → PageHeader (same purpose, different API shape)
// Old API: { title, subtitle }
// New API: { title, subtitle, eyebrow, actions, meta }
// Overlap = { title, subtitle } — direct passthrough works.
export { PageHeader as PageHeading } from './composites/nav/PageHeader/PageHeader.tsx';
export type { PageHeaderProps as PageHeadingProps } from './composites/nav/PageHeader/PageHeader.tsx';

// PageSpinner → Spinner
export { Spinner as PageSpinner } from './primitives/Spinner/Spinner.tsx';
