// The Fiblee wordmark's strokes (viewBox 0 0 911 110, stroke 14). Shared by the logo and the hero scene.
const E = (x: number) => `M${x + 88} 7H${x + 23}Q${x} 7 ${x} 30V80Q${x} 103 ${x + 23} 103H${x + 88}M${x} 55H${x + 83}`;
export const wordmarkPath = `M7 110V30Q7 7 30 7H95M7 55H88 M210 0V110 M316 7H382A24 24 0 0 1 382 55H322M322 48V103H382A24 24 0 0 0 382 55 M497 0V80Q497 103 520 103H588 ${E(657)} ${E(812)}`;
