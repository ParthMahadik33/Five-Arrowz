-- Additive, non-destructive enum extension to distinguish in-progress CLEANING
-- from DIRTY and INSPECTING in the Phase 3 housekeeping workflow.
ALTER TYPE "HousekeepingStatus" ADD VALUE IF NOT EXISTS 'CLEANING';
