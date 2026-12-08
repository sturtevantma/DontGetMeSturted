---
title: "On Blogging"
description: "The first post"
pubDate: 2026-12-08
heroImage: "../../assets/blog-placeholder-1.jpg"
---

Welcome to my blog! This is my first post, so it mostly exists for me to test some things out.
But regardless, thanks for coming! I hope you enjoy reading and doing the puzzles I will be publishing!
If you want to learn more about me, check out the [About Me](/about) page!
Otherwise, keep reading to see what to expect in future posts and puzzles.

## Math
I don't know this for a fact, but I imagine every single post on this blog will include some amount of maths. So, this blog supports $\LaTeX$.  

$\LaTeX$ allows me to write equations in a standardized typesetting format as demonstrated below.
For more information check out the [LaTeX Project](https://www.latex-project.org).

$$
\begin{aligned}
5(2x^2-x-5) &= -4(x+1) \\
10x^2-5x-25 &= -4x-4 \\
10x^2-x-21 &= 0 \\
10x^2+14x-15x-21 &= 0 \\
2x(5x+7)-3(5x+7) &= 0 \\
(2x-3)(5x+7)&=0
\end{aligned}
$$

## Code
There will also be code blocks, almost all in Python. 
You can run them right on the page and copy them.

```python
name = input("What's your name? ")
print(f"Hello, {name}!")
```

```python
import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(-3, 3, 200)
plt.plot(x, 10*x**2 - x - 21)
plt.axhline(0, color="gray", linewidth=1)
plt.title("$y = 10x^2 - x - 21$")
plt.show()
```
