# Gmail DOM Structure Notes

## Compose Window Elements
- Message body: `div[aria-label="Message Body"]`
- Formatting toolbar: `div[aria-label="Formatting options"]`
- Send button: `div[aria-label="Send"]`

## Potential Injection Points
1. After formatting toolbar
2. As a new toolbar row
3. As a floating element

## Dynamic Loading Behavior
- Gmail loads content dynamically as user interacts
- Need to observe DOM changes when composing new email