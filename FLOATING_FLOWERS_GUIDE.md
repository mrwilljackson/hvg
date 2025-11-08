# Floating Flowers System - Complete Guide

## 🌸 Overview

The Floating Flowers system creates a beautiful, animated background of randomly scattered flower illustrations throughout your wedding website. Flowers float into view when sections are scrolled into the viewport.

## 📁 File Structure

```
src/
├── assets/
│   └── flowers/
│       ├── flower1.png
│       ├── flower2.png
│       ├── flower3.png
│       └── ... (up to flower30.png)
└── components/
    └── FloatingFlowers.astro
```

## 🎨 Flower Image Requirements

### Format & Quality
- **Format**: PNG with transparent background
- **Size**: 200-400px recommended (will be scaled dynamically)
- **Quality**: High resolution for crisp display
- **Variety**: Mix different flower types, sizes, and orientations

### Naming Convention
Files MUST follow this exact pattern:
- `flower1.png`
- `flower2.png`
- `flower3.png`
- ... up to `flower30.png`

**Important**: Start from 1, not 0. Use sequential numbering.

## 🔧 Component Props

The `FloatingFlowers` component accepts these props:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `density` | number | 15 | Number of flowers to display |
| `excludeCenter` | boolean | false | Keep center area clear (for hero section) |
| `flowerCount` | number | 30 | Total number of flower images available |
| `minSize` | number | 40 | Minimum flower size in pixels |
| `maxSize` | number | 120 | Maximum flower size in pixels |
| `sectionId` | string | 'floating-flowers' | Unique ID for this instance |

## 📍 Current Implementation

### Hero Section
```astro
<FloatingFlowers 
  density={12} 
  excludeCenter={true} 
  minSize={50} 
  maxSize={150} 
  sectionId="hero-flowers" 
/>
```
- **12 flowers** scattered around edges
- **Center kept clear** for the gold invitation box
- **Larger flowers** (50-150px) for impact

### Location Section
```astro
<FloatingFlowers 
  density={18} 
  excludeCenter={false} 
  minSize={60} 
  maxSize={140} 
  sectionId="location-flowers" 
/>
```
- **18 flowers** for medium-high density
- **Medium-large flowers** (60-140px)

### Schedule Section
```astro
<FloatingFlowers 
  density={10} 
  excludeCenter={false} 
  minSize={50} 
  maxSize={120} 
  sectionId="schedule-flowers" 
/>
```
- **10 flowers** for lighter density
- **Medium flowers** (50-120px)

### Cambridge Section
```astro
<FloatingFlowers 
  density={20} 
  excludeCenter={false} 
  minSize={40} 
  maxSize={100} 
  sectionId="cambridge-flowers" 
/>
```
- **20 flowers** for higher density
- **Smaller flowers** (40-100px) to avoid overwhelming content

## ✨ Animation Features

### Float-In Effect
- Flowers fade in and float up when section enters viewport
- Staggered animation (100ms delay between each flower)
- Duration: 1-2.5 seconds (randomized)
- Smooth easing for natural movement

### Random Properties
Each flower gets randomized:
- **Position**: Random X/Y coordinates
- **Rotation**: 0-360 degrees
- **Scale**: 70-100% of base size
- **Opacity**: 15-40% (subtle, non-distracting)
- **Animation timing**: Varied delays and durations

### Center Exclusion (Hero Section)
When `excludeCenter={true}`:
- Flowers avoid the center 60% width × 70% height
- Ensures invitation box remains clear and readable
- Up to 50 attempts to find valid position

## 🎯 Adding Flowers to New Sections

To add floating flowers to any section:

1. **Import the component** in your section file:
```astro
---
import FloatingFlowers from "@/components/FloatingFlowers.astro";
---
```

2. **Make section relative positioned**:
```astro
<section class="relative py-20 px-4 overflow-hidden">
```

3. **Add the component** at the top of the section:
```astro
<section class="relative py-20 px-4 overflow-hidden">
  <FloatingFlowers 
    density={15} 
    excludeCenter={false} 
    minSize={50} 
    maxSize={120} 
    sectionId="my-section-flowers" 
  />
  
  <!-- Your section content -->
</section>
```

## 🎨 Customization Tips

### Density Guidelines
- **Sparse**: 5-10 flowers (minimal distraction)
- **Medium**: 12-18 flowers (balanced)
- **Dense**: 20-30 flowers (lush, garden feel)

### Size Guidelines
- **Small**: 30-80px (subtle accents)
- **Medium**: 50-120px (balanced presence)
- **Large**: 80-180px (bold statement)

### Section-Specific Recommendations

**Text-Heavy Sections** (Schedule, Transport):
- Lower density (8-12)
- Smaller sizes (40-100px)
- Lower opacity range

**Visual Sections** (Location, Cambridge):
- Higher density (15-25)
- Larger sizes (60-150px)
- Can handle more visual elements

**Hero Section**:
- Medium density (10-15)
- Larger sizes (60-180px)
- Always use `excludeCenter={true}`

## 🐛 Troubleshooting

### Flowers Not Appearing
1. Check that flower images exist in `src/assets/flowers/`
2. Verify naming: `flower1.png`, `flower2.png`, etc.
3. Check browser console for 404 errors
4. Ensure section has `position: relative` and `overflow: hidden`

### Too Many/Few Flowers
- Adjust the `density` prop
- If you have fewer than 30 images, update `flowerCount` prop

### Flowers Covering Content
- Reduce `density`
- Reduce `maxSize`
- For hero section, ensure `excludeCenter={true}`
- Flowers have `z-index: 0` and `pointer-events: none`

### Animation Not Working
- Check that Intersection Observer is supported (modern browsers)
- Verify section is scrollable/visible
- Check browser console for JavaScript errors

## 📱 Responsive Behavior

The system is fully responsive:
- Works on mobile, tablet, and desktop
- Flowers scale proportionally
- Density remains consistent across screen sizes
- Touch-friendly (pointer-events: none)

## 🎭 Performance Considerations

- Flowers use CSS transforms (GPU accelerated)
- `will-change` property for smooth animations
- Intersection Observer prevents off-screen rendering
- Minimal JavaScript overhead
- Images should be optimized (use PNG compression)

## 🔄 Future Enhancements

Possible additions you could make:
- Subtle floating animation (gentle up/down movement)
- Parallax effect on scroll
- Seasonal flower variations
- Color tinting based on section theme
- Interactive hover effects (optional)

## 📝 Notes

- Flowers are decorative only (`pointer-events: none`)
- Low z-index ensures they stay behind content
- Each section instance is independent
- Safe for screen readers (purely visual)
- No impact on SEO or page load performance

---

**Created for**: Hannah & Damiano's Wedding Website
**Component**: FloatingFlowers.astro
**Version**: 1.0

