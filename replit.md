# Twinpeakin_os by Connor Belanger

## Overview

Twinpeakin_os is an AI-powered chat platform that adapts communication style based on Myers-Briggs Type Indicator (MBTI) personality types. The application uses OpenAI's API via Replit AI Integrations to generate responses tailored to each of the 16 MBTI personality types, creating a unique conversational experience for different personality profiles. The platform is expanding beyond simple chat to include user profiles, persistent chat history, persona customization, and psychological insights.

**Current Status**: Phase 1 Complete - Branding, landing page, and terms acceptance implemented. Production-ready chat functionality with MBTI test and personalized AI responses. File attachment icon added to chat interface.

**Recent Updates** (November 14, 2025):
- **MBTI Research Library** (Research Page):
  - Implemented comprehensive personality psychology research library
  - 10 curated academic articles about MBTI covering 6 categories
  - Categories: MBTI Validity & Reliability, Personality Theory, Career & Workplace, Relationships & Communication, Cognitive Functions, Type Development
  - Features: category filtering, real-time search (title/author/summary), article cards with summaries and key findings
  - External links to original research sources where available
  - Blue/black theme styling consistent with app design
  - Fully functional and tested with E2E validation
  
- **Dropbox File Attachment Integration**:
  - Added full Dropbox Chooser SDK integration for file selection
  - Users can click Paperclip icon to browse and select files from their Dropbox
  - Supports multiple file selection with direct download links
  - Selected files display below chat input with file name, size, and remove buttons
  - Uses Dropbox Chooser API (requires VITE_DROPBOX_APP_KEY environment variable)
  - Error handling for missing SDK or app key configuration
  - Ready to extend: file links can be sent with chat messages in future updates
  
- **Complete Blue & Black Theme Redesign**:
  - Converted entire app from gold/green/teal spiritual theme to professional blue and black
  - Updated all CSS variables in both light and dark modes to use blue color palette
  - Changed radial gradient background from gold→green→teal to blue→dark blue→black
  - Updated chat message text from gold to blue (`text-blue-400`)
  - Applied blue theme to sidebar navigation (black background, blue text and borders)
  - Updated MBTI selector to match theme (black background, blue text, blue border)
  - Changed success icons from green to blue
  - Professional tech aesthetic throughout entire application
  
- **Database Migration to PostgreSQL**:
  - Migrated from in-memory storage (MemStorage) to PostgreSQL database (Neon)
  - Implemented DatabaseStorage class using Drizzle ORM
  - Created chat_sessions and chat_messages tables with proper relations
  - Chat history now persists across server restarts
  - All messages stored in database with cascade deletion
  
- **Chat Interface Styling Update**:
  - Updated chat thread background to black (`bg-black`)
  - Updated chat message bubbles to black backgrounds (`bg-black`)
  - Changed message text to blue color (`text-blue-400`)
  - Applied consistently to user messages, assistant messages, and streaming messages
  
- **Phase 2 Navigation & UX Improvements**:
  - Implemented Shadcn sidebar navigation with client-side routing (Wouter Link)
  - Created 5 navigation pages: Chat, Profile, Memory, Research, Settings
  - Fixed text overflow in chat messages with break-words wrapping for long URLs/tokens
  - Chat state persists across navigation via backend session storage and localStorage sessionId
  - Added placeholder pages for upcoming features (Settings, Profile, Memory, Research)
  - Removed duplicate header from chat page (unified layout in App.tsx)
  
- **Phase 1 Branding & Landing Page**:
  - Rebranded application to "Twinpeakin_os by Connor Belanger"
  - Implemented spiritual/meditation-inspired design with radial gradient background (gold/yellow center → green → teal edges)
  - Beige/tan chat cards (#E8D4A0 palette) with dark brown text for warm, earthy aesthetic
  - Sunburst gradient effect visible across all pages (landing, chat, test)
  - Created landing page with 6 feature previews (MBTI test, adaptive AI, customization, memory, insights, research)
  - Added terms & conditions acceptance flow with educational disclaimers
  - Applied color theme to both light and dark modes with proper contrast
  - Semi-transparent header with backdrop blur for improved visual flow
  
**Previous Updates** (November 13, 2025):
- Implemented 20-question MBTI personality test with balanced scoring across all dimensions
- Built complete chat interface with real-time streaming AI responses
- Added MBTI personality selector with 16 personality types
- Implemented retake test functionality (from results screen and chat interface)
- Implemented graceful session recovery after server restarts
- Added comprehensive error handling and user feedback
- Tested and verified all functionality end-to-end

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Component Library**: shadcn/ui (Radix UI primitives) with Tailwind CSS
- Utilizes a comprehensive set of pre-built, accessible components
- Material Design 3 inspired design system with custom theming
- Responsive layout with mobile-first approach
- Dark mode support through CSS variables

**State Management**:
- React Query (@tanstack/react-query) for server state management and API communication
- Local React state (useState/useEffect) for UI-specific state
- Browser localStorage for session persistence

**Routing**: Wouter for lightweight client-side routing

**Key Design Decisions**:
- Component-based architecture with reusable UI elements
- Type-safe development with TypeScript throughout
- Centralized styling using Tailwind CSS utility classes
- Path aliases (@/, @shared/) for cleaner imports

### Backend Architecture

**Runtime**: Node.js with Express.js framework

**API Design**: RESTful endpoints
- POST `/api/chat/session` - Create new chat sessions (optional MBTI type)
- POST `/api/chat/message` - Send messages and receive streaming AI responses
- GET `/api/chat/history/:sessionId` - Retrieve chat history for a session
- DELETE `/api/chat/history/:sessionId` - Clear chat history for a session
- Session-based conversation management with automatic session creation

**Data Flow**:
- Real-time streaming responses from OpenAI API to client via Server-Sent Events (SSE)
- Immediate display of user messages on the frontend
- Server-side validation using Zod schemas
- Shared schema definitions between client and server
- Graceful session recovery when backend restarts (detects 404, clears stale session, creates new one)

**Key Design Decisions**:
- Express middleware for request logging and JSON parsing
- In-memory storage implementation (MemStorage class) for development
- Modular route registration pattern
- Raw body preservation for potential webhook integrations

### Data Storage

**Current Implementation**: In-memory storage (MemStorage class)
- Session data stored in Map data structures
- Ephemeral storage that resets on server restart
- Suitable for development and production (with session recovery)
- Frontend gracefully handles server restarts by detecting stale sessions

**Schema Design** (shared/schema.ts):
- Chat sessions with optional MBTI type association
- Message history with role-based distinction (user/assistant)
- Timestamp tracking for all entities
- UUID-based identifiers
- Complete Zod validation schemas for type safety

**Storage Interface**:
- `createSession(mbtiType?)` - Create new chat session
- `getSession(sessionId)` - Retrieve session by ID
- `addMessage(message)` - Add message to session
- `getMessages(sessionId)` - Get all messages for session
- `clearSession(sessionId)` - Clear all messages from session
- `updateSessionMBTI(sessionId, mbtiType)` - Update session personality type

**Key Design Decisions**:
- Abstract storage interface (IStorage) allows easy swapping between in-memory and database implementations
- Schema validation using Zod ensures type safety across the stack
- Frontend implements session recovery logic to handle backend restarts gracefully

### MBTI Personality System

**Personality Types**: Support for all 16 MBTI types (INTJ, INTP, ENTJ, ENTP, INFJ, INFP, ENFJ, ENFP, ISTJ, ISFJ, ESTJ, ESFJ, ISTP, ISFP, ESTP, ESFP)

**20-Question Personality Test** (shared/mbti-test.ts):
- Comprehensive test covering all 4 MBTI dimensions (E/I, S/N, T/F, J/P)
- 5 questions per dimension with balanced scoring
- Each dimension has questions that score for both poles (e.g., some score for E, others for I)
- Calculation algorithm produces accurate personality types based on answer patterns
- Users can retake the test at any time from results screen or chat interface

**Test Flow**:
- New users see the test on first visit
- Option to skip test and select type manually
- Test results automatically applied to chat sessions
- localStorage persistence for test completion and results
- Retake functionality clears stored data and restarts from question 1

**System Prompt Strategy**:
- Each MBTI type has a dedicated system prompt that defines conversational characteristics
- Prompts stored in server/mbti-prompts.ts as a type-safe Record
- System prompts guide AI behavior to match personality traits

**Conversation Personalization**:
- Sessions can be created with or without an MBTI type
- MBTI type can be changed mid-conversation via dropdown
- System prompts dynamically applied based on selected personality type
- Users can retake test to update their type at any time

**Key Design Decisions**:
- Balanced question design prevents scoring bias toward any particular type
- Separation of test logic (shared/mbti-test.ts) from UI (MBTITest component)
- Type-safe prompt retrieval prevents runtime errors
- Flexible user flow: test, skip, or manual selection
- Retake functionality provides correction mechanism for mistyped users

## External Dependencies

### AI Integration

**OpenAI API**:
- Integration through Replit AI Integrations
- Custom base URL configuration (AI_INTEGRATIONS_OPENAI_BASE_URL)
- API key management via environment variables
- Streaming response support for real-time chat experience

### UI Framework Dependencies

**Radix UI**: Complete suite of accessible, unstyled UI primitives
- Dialog, Dropdown, Popover, Toast, Tooltip components
- Form controls (Checkbox, Radio, Select, Switch, Slider)
- Navigation components (Accordion, Tabs, Menu)

**Tailwind CSS**: Utility-first CSS framework
- Custom theme configuration with CSS variables
- Design tokens for colors, spacing, typography
- Responsive breakpoints and dark mode support

**Lucide React**: Icon library for consistent iconography

### Development Tools

**Vite**: Fast development server and build tool
- Hot Module Replacement (HMR)
- TypeScript support
- Replit-specific plugins for development experience

**TypeScript**: Static type checking
- Strict mode enabled
- Path aliases configured
- Shared types between client and server

**Drizzle Kit**: Database migration and schema management tool
- PostgreSQL schema generation
- Type-safe database queries preparation

### Third-Party Services

**Neon Database** (@neondatabase/serverless): 
- Serverless PostgreSQL provider
- Configured but not yet activated
- Connection pooling support

**Replit Platform Services**:
- Runtime error modal plugin
- Cartographer plugin for code navigation
- Development banner for environment awareness

### Key Integration Decisions

- Environment-based configuration for API keys and database URLs
- Separation of development and production dependencies
- Replit-specific tooling only loaded in development mode
- Type definitions shared across client/server boundary
- CSS-in-JS avoided in favor of utility classes for better performance