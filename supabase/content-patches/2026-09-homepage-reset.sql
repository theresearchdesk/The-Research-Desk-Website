-- Optional: apply the new homepage layout on the live site.
--
-- The homepage uses saved Page Builder settings (order, visibility, edited copy) when
-- they exist, and the built-in defaults otherwise. If you have ever saved or reordered
-- a homepage section in /admin-site → Page Builder, those saved rows still hold the OLD
-- order and copy, so the new layout (Services → Work → Websites → Sound familiar? →
-- Process → Commitments → FAQ → CTA, with Technology and Academic hidden) won't show.
--
-- Running this clears the saved homepage rows so the new defaults take over.
-- It deletes any homepage copy you edited in the Page Builder; re-enter anything you
-- want to keep afterwards. Other pages are not affected.

delete from public.page_sections where page = 'home';
