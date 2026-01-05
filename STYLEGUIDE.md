# Style Guide

This document defines the design system and styling conventions for replicating this website's visual identity.

---

## 1. Typography

### Font Family

The entire site uses a single monospace font:

```
Font: Berkeley Mono
Fallback: monospace
```

**Font Files Required:**
- `BerkeleyMono-Regular.woff2`
- `BerkeleyMono-Bold.woff2`
- `BerkeleyMono-Oblique.woff2`
- `BerkeleyMono-Bold-Oblique.woff2`

**CSS Font-Face Declarations:**
```css
@font-face {
    font-family: "Berkeley Mono";
    src: url("/fonts/BerkeleyMono-Regular.woff2") format("woff2");
    font-weight: normal;
    font-style: normal;
}

@font-face {
    font-family: "Berkeley Mono";
    src: url("/fonts/BerkeleyMono-Oblique.woff2") format("woff2");
    font-weight: normal;
    font-style: oblique;
}

@font-face {
    font-family: "Berkeley Mono";
    src: url("/fonts/BerkeleyMono-Bold.woff2") format("woff2");
    font-weight: bold;
    font-style: normal;
}

@font-face {
    font-family: "Berkeley Mono";
    src: url("/fonts/BerkeleyMono-Bold-Oblique.woff2") format("woff2");
    font-weight: bold;
    font-style: oblique;
}
```

### Type Scale

| Element | Size | Notes |
|---------|------|-------|
| Page Title (h1) | `text-2xl` (mobile) / `text-3xl` (desktop) | Main page heading |
| Section Heading (h2) | Default size | Always italic |
| Body Text | Default (1rem) | - |
| Metadata/Dates | `text-sm` | Muted color |

---

## 2. Color Palette

### Core Colors

| Usage | Color | Tailwind Class |
|-------|-------|----------------|
| Background | White `#FFFFFF` | `bg-white` |
| Primary Text | Black `#000000` | `text-black` |
| Muted Text | Neutral 400 | `text-neutral-400` |
| Secondary Muted | Neutral 500 | `text-neutral-500` |
| String/Description Accent | Green 600 | `text-green-600` |
| Content Links | Blue 600 | `text-blue-600` |
| Borders | Black | `border-black` |
| Inline Code Background | Gray 100 | `bg-gray-100` |

### Interactive States

| State | Style |
|-------|-------|
| Link Hover | `hover:bg-black hover:text-white` |
| Content Link Hover | `hover:underline` |
| Cursor | `hover:cursor-pointer` |

---

## 3. Code Syntax Highlighting (USGC-RETICLE-ST Theme)

Dark theme for code blocks:

```css
/* Base */
background: #000000
text: #dff6e5

/* Tokens */
comment/prolog/doctype:     #474748 (italic)
punctuation:                #474748
namespace/keyword/atrule:   #6b40ef
property/tag/boolean/const: #cd0427
number:                     #f5c44f
string/char/builtin:        #f6c4c4
operator/entity/url:        #968d8a
function/class-name:        #ebc23f
regex/variable:             #459a63
```

**Code Block Styling:**
```css
pre[class*="language-"] {
    padding: 1rem;
    margin: 1rem 0;
    overflow: auto;
    line-height: 1.5;
    tab-size: 4;
}
```

**Inline Code:**
```css
code {
    background-color: #f3f4f6; /* gray-100 */
    padding: 0 0.25rem;
}
```

---

## 4. Layout

### Page Structure

```
┌─────────────────────────────────────────────┐
│  px-4 (mobile) / px-8 (desktop)  pt-6       │
│  ┌───────────────────────────────────────┐  │
│  │  Content (max-w-3xl)                  │  │
│  │                                       │  │
│  │  • Sections with gap-6                │  │
│  │  • Items within sections gap-2        │  │
│  │                                       │  │
│  └───────────────────────────────────────┘  │
│                                             │
│  Footer (flex justify-between)  my-6        │
└─────────────────────────────────────────────┘
```

### Spacing System

| Context | Value | Tailwind |
|---------|-------|----------|
| Page horizontal padding | 16px / 32px | `px-4 sm:px-8` |
| Page top padding | 24px | `pt-6` |
| Section gap | 24px | `gap-6` |
| Item gap (mobile) | 8px | `gap-2` |
| Item gap (desktop) | 0 (grid) | `sm:gap-0` |
| Footer margin | 24px | `my-6` |
| Section title to content | 8px | `mt-2` |

### Content Width

```css
max-width: 48rem; /* max-w-3xl = 768px */
```

---

## 5. Components

### Section Pattern

```html
<div class="w-full">
    <h2 class="italic">Section Title</h2>
    <div class="border-b border-black"></div>
    <ul class="mt-2 flex flex-col gap-2 sm:gap-0">
        
    </ul>
</div>
```

### Navigation Link

```html
<a href="..." class="hover:cursor-pointer hover:bg-black hover:text-white inline-block">
    Link Text
</a>
```

### Back Button

```html
<a href="/" class="hover:bg-black hover:text-white inline-block px-2">
    ← back
</a>
```

### Content Link (within articles)

```html
<a href="..." class="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
    Link Text
</a>
```

### List Item with Date

```html
<li class="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
    <a href="..." class="hover:cursor-pointer hover:bg-black hover:text-white wrap-break-words">
        <h3>Item Title</h3>
    </a>
    <div class="flex flex-row gap-2 text-neutral-500 text-sm whitespace-nowrap">
        <span>/*</span>
        <p>DD/MM/YYYY</p>
        <span>*/</span>
    </div>
</li>
```

### Item with Description

```html
<li class="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
    <div class="flex flex-col sm:flex-row gap-1 sm:gap-2 sm:items-baseline">
        <a href="..." class="hover:cursor-pointer hover:bg-black hover:text-white whitespace-nowrap">
            <h3>Item Name</h3>
        </a>
        <span class="text-neutral-400 text-sm">
            &lcub;<span class="text-green-600">"description text"</span>&rcub;
        </span>
    </div>
    <div class="flex flex-row gap-2 text-neutral-500 text-sm whitespace-nowrap">
        <span>/*</span>
        <p>DD/MM/YYYY</p>
        <span>*/</span>
    </div>
</li>
```

### Arrow Separator (Work Experience)

```html
<span>-&gt;&gt;</span>  
```

### Footer

```html
<footer class="flex justify-between my-6 w-full max-w-3xl font-mono">
    <div>© 2025 Name</div>
    <div class="flex flex-row gap-6">
        <a href="..." class="hover:cursor-pointer hover:bg-black hover:text-white">
            Link
        </a>
    </div>
</footer>
```

---

## 6. Responsive Behavior

### Breakpoint

Single breakpoint at `sm` (640px):

| Property | Mobile (<640px) | Desktop (≥640px) |
|----------|-----------------|------------------|
| Padding | `px-4` | `px-8` |
| Title size | `text-2xl` | `text-3xl` |
| List layout | Stacked (flex-col) | Inline (flex-row or grid) |
| Item gaps | `gap-2` | `gap-0` (uses grid gap) |
| Arrow separator | Inline with text | Separate column |

---

## 7. Date Format

All dates use the format: `DD/MM/YYYY`

Displayed within comment-style markers:
```
/* 28/01/2025 */
```

---

## 8. Form Elements (if applicable)

### Range Input

```css
input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    background: transparent;
    cursor: pointer;
    height: 20px;
}

input[type="range"]::-webkit-slider-runnable-track {
    background: white;
    border: 1px solid black;
    height: 8px;
}

input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    background: black;
    border: none;
    height: 16px;
    width: 8px;
    margin-top: -5px;
}
```

### Button

```html
<button class="bg-black text-white px-4 py-2 hover:bg-neutral-800 hover:cursor-pointer transition-colors">
    BUTTON TEXT →
</button>
```

---

## 9. Notes Content Styling

Notes/articles use:
- `whitespace-pre-wrap` for preserving formatting
- Stripped HTML tags (no p, strong, em, headings rendered)
- Links styled with `text-blue-600 hover:underline`
- Inline code with `bg-gray-100 px-1`

---

## 10. Technical Stack Reference

- **Framework**: Astro
- **Styling**: Tailwind CSS 4 (CSS-based configuration)
- **Code Highlighting**: Prism.js with custom theme

### Tailwind Configuration

```css
@import "tailwindcss";

@theme {
    --font-mono: "Berkeley Mono", monospace;
}
```

### Base Styles

```css
html, body {
    width: 100%;
    height: 100%;
}

body {
    @apply text-black bg-white;
}
```
