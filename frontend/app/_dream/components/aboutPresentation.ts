// [Sync] 2026-12-19: Use one shared Creator & Developer credit for glide-the.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Input] Existing About page content and repository destination.
// [Output] Shared creator credit, release timeline and project copy for Web and native.
// [Pos] Static presentation data; no network request or release status is inferred.
import { BRAND_NAME } from '../constants/brand';

export const ABOUT_CREATOR = {
  name: 'glide-the',
  role: 'Creator & Developer',
} as const;

export const developmentTimeline=[
              {
                version: 'v1.0.0',
                date: 'Oct 2025',
                title: 'Project Start',
                description: 'Core writing interface with voice commentary system'
              },
              {
                version: 'v1.1.0',
                date: 'Oct 2025',
                title: 'Voice Customization',
                description: 'Added settings panel for customizing voice personas'
              },
              {
                version: 'v1.2.0',
                date: 'Oct 2025',
                title: 'Energy Pool System',
                description: 'Introduced weighted character counting and energy-based triggering'
              },
              {
                version: 'v1.3.0',
                date: 'Oct 2025',
                title: 'Calendar & Analysis',
                description: 'Added calendar view for memory browsing and analysis tools'
              }
            ];
export const ABOUT_REPOSITORY_URL='https://github.com/shuxueshuxue/ink-and-memory';
export const ABOUT_SUMMARY='A reflective writing companion that helps you capture thoughts and memories';
export const ABOUT_DESCRIPTION=[
  `${BRAND_NAME} is an experimental writing tool that brings multiple "voices" to your writing process. As you write, AI-powered personas inspired by Disco Elysium provide commentary, insights, and alternative perspectives on your thoughts.`,
  "The system analyzes your writing in real-time and generates contextual comments from different archetypal voices—Logic, Empathy, Drama, Rhetoric, and more. These voices don't just respond to what you write; they help you think differently about it.",
] as const;
