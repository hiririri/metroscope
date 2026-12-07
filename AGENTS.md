# MetroScope design and development guide

Before visual changes, locate and read the installed Unslop skill if available. Do not invent its instructions if absent.

- Atlas is the home screen. Map is the content, not a dashboard card.
- Unvisited edges are subdued; travelled edges use line color and frequency-dependent brightness. Derive counts from shared records, never decorative fake metrics.
- Use train-front SVGs as line navigation. Keep models editable separately from rendering.
- Liquid Glass belongs mainly to navigation, floating controls, fleet strip and sheets. Preserve clear map labels and readable data. Native optical refraction is not implemented in HTML.
- Avoid repetitive card grids, unnecessary gradients, extra dependencies and generic SaaS dashboards.
- Keep HTML/CSS/vanilla JS and offline operation until a framework migration is explicitly requested.
- Test at 320, 402 and 480px widths and with reduced motion. Run `node --test tests/*.test.js` after data model changes.
- Distinguish personal ride frequency from public congestion; never invent live values.
- Replace demo topology with verified and appropriately licensed data before real route calculation. Model branches and transfers explicitly.
