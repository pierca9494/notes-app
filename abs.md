# Math.abs Brainstorm

Approaches for recreating `Math.abs` in TypeScript without calling the built-in method.

## My Reasoning Process

When approaching this problem during the 30-minute brainstorming session, my strategy was to explore different conceptual approaches rather than exhaustively generating every possible implementation. I focused on:

1. **Branching logic** - The most straightforward way to handle the "if negative, flip it" logic
2. **Mathematical identities** - Leveraging mathematical properties that naturally eliminate negative signs
3. **Functional/array transformations/creative solutions** - Using higher-order functions to express the problem differently

The selected solutions below represent a diverse cross-section of these strategies, showing both practical implementations and creative thinking within the time constraint.

---

1. **Ternary flip** – `return x < 0 ? -x : x;` or `return x < 0 ? x * -1 : x;` *(Branching logic)* - Use conditional logic to check if the value is negative, and if so, multiply by negative one to flip the sign.

2. **Math.max trick** – `return Math.max(x, -x);` *(Mathematical identities)* - Leverage the fact that between a number and its negative, the larger one is always the absolute value.

3. **Square root of square** – `return Math.sqrt(x * x);` or `return (x ** 2) ** 0.5;` *(Mathematical identities)* - Square the number to remove the negative sign, then take the square root to restore the magnitude without the sign.

4. **Manual sign function** – `const sign = x < 0 ? -1 : x > 0 ? 1 : 0; return x * sign;` *(Branching logic)* - Create a custom sign function that returns -1 for negatives, 1 for positives, and 0 for zero, then multiply the number by this sign factor.

5. **Array reduce** – `[x, -x].reduce((a, b) => (b > a ? b : a));` *(Functional/)* - Create an array containing both the original value and its negative, then use reduce to find and return the maximum between them.

6. **String replace** – `Number(String(x).replace(/^-/u, '') || '0');` *(Functional)* - Convert the number to a string, use regular expression to remove the leading minus sign if present, then convert back to a number.

7. **Sorting approach** – `[x, -x].sort((a, b) => a - b)[1];` *(Functional)* - Create an array with the value and its negative, sort them in ascending order, then return the second element which will always be the positive magnitude.

8. **Absolute difference from zero** – `return Math.max(x, 0) - Math.min(x, 0);` *(Mathematical identities)* - Taking the maximum value between x and 0 and subtracting it by the minumun value between 0 and x will automatically give back the assoulute value of x. 

