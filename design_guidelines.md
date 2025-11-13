# Design Guidelines: ZIP File Extraction Web Application

## Design Approach
**Selected Approach:** Design System - Material Design 3
**Justification:** This utility-focused application prioritizes clear information hierarchy, intuitive interactions, and efficient file management. Material Design's elevation system and component patterns are ideal for distinguishing upload zones, file trees, and action states.

## Core Design Elements

### A. Typography
- **Primary Font:** Inter (Google Fonts)
- **Headings:** 
  - H1: 2xl (24px), font-semibold - Main app title
  - H2: xl (20px), font-semibold - Section headers (Upload Area, Extracted Files)
  - H3: lg (18px), font-medium - Folder names
- **Body Text:**
  - Base (16px), font-normal - File names, descriptions
  - sm (14px), font-normal - File metadata (size, type, date)
  - xs (12px), font-medium - Labels, status badges

### B. Layout System
**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, and 12
- Container padding: p-6 to p-8
- Component gaps: gap-4 to gap-6
- Section spacing: mb-8 to mb-12
- Tight spacing for file lists: gap-2

**Grid Structure:**
- Single column mobile layout (always)
- Desktop: Two-column when file tree is active (40/60 split for tree/preview)
- Max container width: max-w-6xl centered

### C. Component Library

#### Upload Zone
- Large dropzone area: min-h-64 on desktop, min-h-48 on mobile
- Dashed border (border-2 border-dashed) with rounded-xl corners
- Center-aligned content with upload icon (use Heroicons via CDN)
- Primary text: "Drag and drop ZIP file here"
- Secondary text: "or click to browse" (text-sm)
- File size limit indicator below (text-xs)
- Active drag state: Transform dropzone with subtle scale effect and border emphasis

#### Progress Indicator
- Horizontal progress bar: h-2, rounded-full, w-full
- Percentage display above: text-sm, font-medium
- File name being processed: text-base, truncate with ellipsis
- Positioned between upload and results sections

#### File Tree Viewer
- Hierarchical indentation: Each level indents by pl-6
- Folder rows: flex items with folder icon + name + chevron toggle
- File rows: flex items with file type icon + name + size + download button
- Row height: min-h-10 for touch targets
- Hover state: Subtle background treatment on rows
- Expandable folders: Rotate chevron icon on toggle

#### File List Item
- Grid layout: `grid grid-cols-[auto_1fr_auto_auto]` with gap-4
- Icon (24px): File type indicator (Heroicons)
- Name: flex-1, truncate
- Size: text-sm, text-right, min-w-20
- Download button: Icon button, p-2

#### Action Buttons
- Primary button (Download All, Extract): px-6 py-3, rounded-lg, font-medium
- Icon buttons (individual downloads): p-2, rounded-md
- Button group spacing: gap-3

#### Information Cards
- Border: border, rounded-lg
- Padding: p-4 to p-6
- Shadow: subtle elevation with shadow-sm
- Used for: extraction summary, error messages, file statistics

#### Empty States
- Centered content: flex flex-col items-center justify-center
- Icon size: 64px (Heroicons cloud-arrow-up)
- Text hierarchy: heading + supporting text
- min-h-96 for adequate whitespace

### Layout Composition

**Main Application Structure:**
1. **Header Section** (sticky top-0, z-10)
   - App title (H1) + brief description
   - Padding: py-4 to py-6
   - Border bottom for separation

2. **Upload Section** (mb-8)
   - Dropzone component (full width)
   - Accepted file types indicator below
   - Progress bar (when active)

3. **Results Section** (flex-1)
   - Summary card at top: Total files, total size, folder count (grid grid-cols-3 gap-4 on desktop)
   - Action bar: "Download All" + "Clear" buttons (flex justify-between, mb-6)
   - File tree container: border, rounded-lg, p-4, max-h-[600px] overflow-y-auto

4. **Footer** (mt-12, pt-6, border-top)
   - Usage instructions or tips
   - Supported formats list

### Icons
**Library:** Heroicons (Outline style) via CDN
- Upload: cloud-arrow-up
- Folder: folder, folder-open
- File: document, document-text
- Download: arrow-down-tray
- Close/Clear: x-mark
- Chevron: chevron-right, chevron-down
- Check (success): check-circle

### Responsive Behavior
- **Mobile (< 768px):** Stack all elements, full-width components, min-h-48 upload zone
- **Tablet (768px - 1024px):** Maintain single column, larger touch targets (min-h-12)
- **Desktop (> 1024px):** Two-column file tree/preview split when applicable

### Accessibility
- Keyboard navigation for file tree (arrow keys, enter to toggle/download)
- Focus visible states on all interactive elements (ring-2 ring-offset-2)
- ARIA labels for icon-only buttons
- Screen reader announcements for upload progress
- Sufficient color contrast (checked in implementation phase)

### Images
**No hero image** - This is a utility application where immediate access to upload functionality is paramount. The upload dropzone serves as the visual anchor.

### Animations
**Minimal and purposeful only:**
- Upload zone scale on drag-over (scale-105)
- Progress bar fill animation (smooth transition)
- Folder expand/collapse (chevron rotation, max-height transition)
- File tree item appearance (stagger fade-in after extraction)
**Duration:** 200-300ms for all transitions