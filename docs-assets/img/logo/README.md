# NDS Vanilla Logo

A vanilla flower seen from the side, above two crossed leaves. Every part has a reason, and a part without one is left out.

## Design Rules

| Rule | Reason |
|---|---|
| Five petals | A vanilla flower has five. |
| The petals are one shape, repeated, and drawn the same way | They are the same kind of petal. |
| The front petal is whole, and the others tuck in behind it | The flower is seen from the side, so its center does not show. |
| The petals are open lines | "Vanilla" means plain, with nothing added. |
| Two crossed leaves, joined on one side | An abstract hint at the crossed swords of Saudi Arabia, the home of the design system. |
| Two circle sizes draw every outer curve, and the second is 1.618 times the first, the golden ratio | One ratio ties the flower to its base. |
| All nine tips touch one larger circle | The logo sits evenly in a round or square icon. |
| The gap is as wide as the line | The parts stay separate at small sizes. |
| The small circle draws the top of a leaf, and the large one draws the bottom | The leaves get full tips, so the flower stands on a solid base. |
| The large circle, the small circle, a leaf, and the line are whole golden steps apart | One ratio sets them all. |

## Files

The lined logo is the logo, at every size. The solid files are the same shape filled in, for special cases such as a stamp or an engraving.

| Background | Lined | Solid |
|---|---|---|
| Light | `logo-color.svg` | `logo-solid-color.svg` |
| Dark | `logo-color-dark.svg` | `logo-solid-color-dark.svg` |
| One color | `logo.svg` | `logo-solid.svg` |

The one-color files take the text color when the SVG code is inline. In an `<img>` they are black.

`favicon.svg` is the logo for the browser tab, and it switches colors with the browser's dark mode.

`scripts/logo/nds_logo.py` draws all seven files.
