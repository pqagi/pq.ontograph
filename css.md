# Markdown API for CSS

## Where the textbox is

The textbox is in `flowcharts.html`, inside the sandwich button dropdown
(`button#cosToggle` opens `div#designOptions`). It sits under the Google Font
controls and the "Live interface" font buttons, labelled **Markdown CSS · applies as you type**
(`textarea#mdCssBox`). It stays hidden while the dropdown is closed and shows when the sandwich opens.
The light viewer `index.html` is unchanged and has no sandwich.

## When it resolves

Every change resolves as you type. Each `input` event on the textbox compiles its
contents and applies the result straight away. There is no button to press.
Clearing the box removes the override.

## Where the CSS is written

JavaScript writes the resolved CSS into `<style id="pq-md-css">`, placed directly
after the main `<style>` in `<head>`. It therefore comes after the main CSS and can override it.
If the element already exists, its text is replaced.

The main CSS itself is left as it was. Coming later is not enough on its own, because a more
specific main rule, or a main rule marked `!important`, would still win. So when JavaScript writes
the resolved CSS, it marks each declaration `!important`. A typed rule such as `.costitle { color: ... }`
then wins over the main rule `.cosbar .costitle { ... }`, and a typed `letter-spacing` wins over the
main `letter-spacing: ... !important`. Declarations inside `@keyframes` are left unchanged.
With an empty box the page matches the original; computed styles were compared.

## Markdown forms accepted

1. **Fenced CSS.** A block fenced with three backticks, with or without `css`, is CSS as written:

    ```css
    body { background: #050b12; }
    ```

2. **Headings are selectors.** The heading text is the selector, exactly as written.
   CommonMark needs a space after the `#` marks, so an id selector is written `# #top`:

   | Markdown heading | Selector |
   |---|---|
   | `# #designOptions` | `#designOptions` |
   | `## .costitle` | `.costitle` |
   | `### svg` | `svg` |

3. **Declarations follow the heading** until the next heading. A leading `- ` or `* ` is optional,
   and the trailing `;` may be left out.

4. **Raw CSS passes through.** If the text has CSS braces and no headings or fences, it is used as CSS.

5. **Safety and typing.** Any `</style` is stripped so the text cannot close the style element.
   Half-typed lines, such as `- col` or `- color:`, are left out until they are complete.
   An unclosed fence uses what has been typed so far. Nothing throws; the browser ignores invalid rules.

## Examples

Change the colour of "Cosmetics & settings":

```
## .costitle
- color: #ff3355
```

resolves to

```css
.costitle {
  color: #ff3355;
}
```

Style the dropdown panel:

```
# #designOptions
- background: #101820
- border: 1px solid #4d7394;
```

Several selectors and a raw rule together:

```
body { letter-spacing: 0; }

## .costitle
* color: #b7f3e6
* font-size: 14px

### #tabs button
- border-radius: 4px
```

Fenced CSS:

    ```css
    .cosbar .costitle { color: rgb(0, 128, 255); }
    ```
