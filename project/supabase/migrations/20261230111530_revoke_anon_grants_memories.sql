/*
# Tighten memories table grants

1. Security changes
- Revoke all privileges from the `anon` role on `memories`. This app requires sign-in, and all four RLS policies are scoped `TO authenticated` only, so anon should hold no grants. RLS already blocked anon access; this removes the unused grant surface as defence in depth.
- No data is added, removed, or changed.
*/

REVOKE ALL ON memories FROM anon;
